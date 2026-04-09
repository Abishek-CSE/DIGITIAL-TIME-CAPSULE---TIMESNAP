import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";
import capsuleRoutes from "./routes/capsuleRoutes.js";
import chatRoutes from "./routes/chatRoutes.js";
import storyRoutes from "./routes/storyRoutes.js";
import noteRoutes from "./routes/noteRoutes.js";
import networkRoutes from "./routes/networkRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import setupCronJobs from "./jobs/unlockCron.js";
import notificationRoutes from "./routes/notificationRoutes.js";
import setupSurpriseJob from "./jobs/surpriseJob.js";
import { Server } from "socket.io";
import http from "http";
import Message from "./models/Message.js";
import Conversation from "./models/Conversation.js";

dotenv.config();
connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  pingTimeout: 60000,
  cors: {
    origin: "http://localhost:5173", // Vite default port
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// Set up routes
app.use("/api/auth", authRoutes);
app.use("/api/capsules", capsuleRoutes);
app.use("/api/chat", chatRoutes);
app.use("/api/stories", storyRoutes);
app.use("/api/notes", noteRoutes);
app.use("/api/network", networkRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/notifications", notificationRoutes);

// Root route
app.get("/", (req, res) => {
  res.send("Digital Time Capsule API is running...");
});

// Setup scheduled jobs
setupCronJobs();
setupSurpriseJob();

const PORT = process.env.PORT || 5000;

// Socket.io integration
io.on("connection", (socket) => {
  console.log("Connected to socket.io");

  socket.on("setup", (userData) => {
    socket.join(userData._id);
    socket.emit("connected");
  });

  socket.on("joinChat", (room) => {
    socket.join(room);
    console.log("User Joined Room: " + room);
  });

  socket.on("newMessage", async (newMessageReceived) => {
    var chat = newMessageReceived.conversationId;

    if (!chat.participants) return console.log("chat.participants not defined");

    chat.participants.forEach((user) => {
      if (user._id == newMessageReceived.sender._id) return;

      socket.in(user._id).emit("messageReceived", newMessageReceived);
    });
  });

  socket.on("disconnect", () => {
    console.log("USER DISCONNECTED");
  });
});


server.listen(PORT, () => console.log(`Server running on port ${PORT}`));

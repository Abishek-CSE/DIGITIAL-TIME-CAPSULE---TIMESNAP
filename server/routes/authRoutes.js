import express from "express";
import { registerUser, authUser, getUsers, getUserProfile, updateUserProfile } from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/register", registerUser);
router.post("/login", authUser);
router.get("/users", protect, getUsers);
router.get("/profile/:username", protect, getUserProfile);
router.put("/profile", protect, updateUserProfile);

export default router;

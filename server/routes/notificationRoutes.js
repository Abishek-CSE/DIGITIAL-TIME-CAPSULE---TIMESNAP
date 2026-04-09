import express from "express";
import { getMyNotifications, markAsRead } from "../controllers/notificationController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.route("/").get(protect, getMyNotifications);
router.route("/:id/read").patch(protect, markAsRead);

export default router;

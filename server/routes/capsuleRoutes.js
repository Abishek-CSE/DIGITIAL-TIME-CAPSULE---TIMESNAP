import express from "express";
import {
  createCapsule,
  getMyCapsules,
  getCapsuleById,
  getPublicFeed,
  likeCapsule,
  addComment,
  getComments,
  addReaction,
  getExploreFeed,
  addCapsuleReply,
  forceUnlock,
  getUserCapsules
} from "../controllers/capsuleController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.route("/").post(protect, createCapsule).get(protect, getMyCapsules);
router.route("/feed").get(protect, getPublicFeed);
router.route("/explore").get(protect, getExploreFeed);
router.route("/:id").get(protect, getCapsuleById);
router.route("/:id/like").post(protect, likeCapsule);
router.route("/:id/react").post(protect, addReaction);
router.route("/:id/reply").post(protect, addCapsuleReply);
router.route("/:id/force-unlock").post(protect, forceUnlock);
router.route("/:id/comments").post(protect, addComment).get(protect, getComments);
router.route("/user/:username").get(protect, getUserCapsules);

export default router;

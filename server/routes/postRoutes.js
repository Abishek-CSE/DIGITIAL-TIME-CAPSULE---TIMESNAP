import express from "express";
import {
  createPost,
  getFeed,
  likePost,
  addComment,
  getUserPosts,
  repost,
  getExploreFeed,
} from "../controllers/postController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.route("/").post(protect, createPost);
router.route("/feed").get(protect, getFeed);
router.route("/explore").get(protect, getExploreFeed);
router.route("/:id/like").put(protect, likePost);
router.route("/:id/comment").post(protect, addComment);
router.route("/:id/repost").post(protect, repost);
router.route("/user/:username").get(protect, getUserPosts);

export default router;

import Post from "../models/Post.js";
import User from "../models/User.js";

// @desc    Create a new post
// @route   POST /api/posts
// @access  Private
export const createPost = async (req, res) => {
  const { caption, imageUrl, videoUrl, mediaType } = req.body;

  try {
    const post = await Post.create({
      user: req.user._id,
      caption,
      imageUrl,
      videoUrl,
      mediaType: mediaType || (videoUrl ? "video" : (imageUrl ? "image" : "text")),
    });

    const fullPost = await Post.findById(post._id).populate("user", "name username");
    res.status(201).json(fullPost);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Get feed (posts from following)
// @route   GET /api/posts/feed
// @access  Private
export const getFeed = async (req, res) => {
  try {
    const currentUser = await User.findById(req.user._id);
    const following = currentUser.following;

    // In a real Instagram, feed includes your own posts too
    const feedUsers = [...following, req.user._id];

    const posts = await Post.find({ user: { $in: feedUsers } })
      .populate("user", "name username")
      .populate("comments.user", "name username")
      .sort({ createdAt: -1 });

    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Like/Unlike a post
// @route   PUT /api/posts/:id/like
// @access  Private
export const likePost = async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const isLiked = post.likes.includes(req.user._id);

    if (isLiked) {
      post.likes = post.likes.filter((id) => id.toString() !== req.user._id.toString());
    } else {
      post.likes.push(req.user._id);
    }

    await post.save();
    res.json(post);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add a comment
// @route   POST /api/posts/:id/comment
// @access  Private
export const addComment = async (req, res) => {
  const { text } = req.body;
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ message: "Post not found" });

    const comment = {
      user: req.user._id,
      text,
    };

    post.comments.push(comment);
    await post.save();

    const updatedPost = await Post.findById(post._id)
      .populate("user", "name username")
      .populate("comments.user", "name username");

    res.json(updatedPost);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's posts
// @route   GET /api/posts/user/:username
// @access  Public (Check privacy in real app, simplified for now)
export const getUserPosts = async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username });
    if (!user) return res.status(404).json({ message: "User not found" });

    // Privacy check
    const isFollowing = user.followers.includes(req.user._id);
    const isMe = user._id.toString() === req.user._id.toString();

    if (user.isPrivate && !isFollowing && !isMe) {
      return res.status(403).json({ message: "Account is private", isPrivate: true });
    }

    const posts = await Post.find({ user: user._id })
      .populate("user", "name username")
      .populate("comments.user", "name username")
      .sort({ createdAt: -1 });

    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Repost a post (Twitter-style share)
// @route   POST /api/posts/:id/repost
// @access  Private
export const repost = async (req, res) => {
  try {
    const originalPost = await Post.findById(req.params.id).populate("user", "name username");
    if (!originalPost) return res.status(404).json({ message: "Post not found" });

    const post = await Post.create({
      user: req.user._id,
      caption: `Reposted from @${originalPost.user.username}: ${originalPost.caption}`,
      imageUrl: originalPost.imageUrl,
      videoUrl: originalPost.videoUrl,
      mediaType: originalPost.mediaType,
    });

    const fullPost = await Post.findById(post._id).populate("user", "name username");
    res.status(201).json(fullPost);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get all public posts (Discovery)
// @route   GET /api/posts/explore
// @access  Private
export const getExploreFeed = async (req, res) => {
  try {
    const posts = await Post.find({})
      .populate("user", "name username")
      .populate("comments.user", "name username")
      .sort({ createdAt: -1 })
      .limit(50);

    res.json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

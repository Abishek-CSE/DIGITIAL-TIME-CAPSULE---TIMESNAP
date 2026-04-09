import Capsule from "../models/Capsule.js";
import Comment from "../models/Comment.js";
import User from "../models/User.js";
import crypto from "crypto";
import { addXP, updateStreak } from "../utils/gamification.js";

const generateHash = (data) => {
  return crypto.createHash("sha256").update(data).digest("hex");
};

// @desc    Create a new capsule
// @route   POST /api/capsules
// @access  Private
export const createCapsule = async (req, res) => {
  try {
    const { title, message, mediaUrl, voiceNoteUrl, unlockDate, privacy, recipients, isAnonymous, musicUrl, isStory } = req.body;

    // Generate hash for integrity check
    const dataToHash = message + (mediaUrl || "") + (voiceNoteUrl || "") + title;
    const hash = generateHash(dataToHash);

    const capsule = new Capsule({
      userId: req.user._id,
      title,
      message,
      mediaUrl,
      voiceNoteUrl,
      unlockDate,
      privacy: privacy || "private",
      isPublic: privacy === "public",
      recipients,
      hash,
      status: new Date(unlockDate) > new Date() ? "locked" : "unlocked",
      isAnonymous: isAnonymous || false,
      musicUrl,
      isStory: isStory || false,
    });

    const createdCapsule = await capsule.save();
    
    // Gamification
    await addXP(req.user._id, 50); // 50 XP for creating a capsule
    await updateStreak(req.user._id);

    res.status(201).json(createdCapsule);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get non-private capsules for logged in user (their own or public ones if exploring)
// @route   GET /api/capsules
// @access  Private
export const getMyCapsules = async (req, res) => {
  try {
    const capsules = await Capsule.find({
      $or: [
        { userId: req.user._id },
        { recipients: req.user.email }
      ]
    })
      .populate("userId", "name email")
      .sort({ unlockDate: 1 });
    res.json(capsules);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get capsule by ID
// @route   GET /api/capsules/:id
// @access  Private
export const getCapsuleById = async (req, res) => {
  try {
    const capsule = await Capsule.findById(req.params.id);

    if (capsule) {
      // Check if user is owner or if it's public
      if (capsule.userId.toString() !== req.user._id.toString() && !capsule.isPublic) {
        return res.status(403).json({ message: "Not authorized to view this capsule" });
      }

      // If locked, hide content
      if (capsule.status === "locked" && new Date(capsule.unlockDate) > new Date()) {
         return res.json({
           _id: capsule._id,
           title: capsule.title, // maybe hide title too? We'll leave it for UI
           unlockDate: capsule.unlockDate,
           status: capsule.status,
           userId: capsule.userId,
           message: "🔒 This capsule is locked.",
           mediaUrl: null,
         });
      }

      // Check integrity (optional, but good for "blockchain-like" feel)
      const dataToHash = capsule.message + (capsule.mediaUrl || "") + capsule.title;
      const currentHash = generateHash(dataToHash);
      const isVerified = currentHash === capsule.hash;

      res.json({ ...capsule._doc, isVerified });
    } else {
      res.status(404).json({ message: "Capsule not found" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get public feed (all unlocked and public capsules)
// @desc    Get public capsules feed
// @route   GET /api/capsules/feed
// @access  Private
export const getPublicFeed = async (req, res) => {
  try {
    const { mode } = req.query;
    let query = { privacy: "public" };
    let sort = { createdAt: -1 };

    if (mode === "explore") {
      // Mystery content: Locked capsules soon to unlock
      query.status = "locked";
      sort = { unlockDate: 1 };
    } else if (mode === "trending") {
      // Resonance: Unlocked capsules with most likes
      query.status = "unlocked";
      sort = { "likes.length": -1, createdAt: -1 };
    }

    const capsules = await Capsule.find(query)
      .populate("userId", "name username avatar xp streaks")
      .limit(30)
      .sort(sort);

    // Sanitize locked capsules: hide message/media if locked
    const sanitizedCapsules = capsules.map(capsule => {
      const isActuallyLocked = capsule.status === "locked" && new Date(capsule.unlockDate) > new Date() && capsule.userId?._id?.toString() !== req.user?._id?.toString();
      
      if (isActuallyLocked) {
        return {
          ...capsule._doc,
          message: "🔒 Mystery Content Locked",
          mediaUrl: null,
          voiceNoteUrl: null,
          isLocked: true // flag for UI
        };
      }
      return { ...capsule._doc, isLocked: false };
    });

    res.json(sanitizedCapsules);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Like or Unlike a capsule
// @route   POST /api/capsules/:id/like
// @access  Private
export const likeCapsule = async (req, res) => {
  try {
    const capsule = await Capsule.findById(req.params.id);
    if (!capsule) return res.status(404).json({ message: "Capsule not found" });

    // Ensure it's unlocked or owner
    if (capsule.status === "locked" && capsule.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Cannot like a locked capsule" });
    }

    const isLiked = capsule.likes.includes(req.user._id);
    if (isLiked) {
      capsule.likes = capsule.likes.filter(id => id.toString() !== req.user._id.toString());
    } else {
      capsule.likes.push(req.user._id);
    }
    
    await capsule.save();

    // Gamification for interaction
    await addXP(req.user._id, 10); 

    res.json({ likes: capsule.likes });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add comment to a capsule
// @route   POST /api/capsules/:id/comments
// @access  Private
export const addComment = async (req, res) => {
  try {
    const capsule = await Capsule.findById(req.params.id);
    if (!capsule) return res.status(404).json({ message: "Capsule not found" });

    if (capsule.status === "locked" && capsule.userId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Cannot comment on a locked capsule" });
    }

    const { text } = req.body;
    const comment = new Comment({
      capsule: capsule._id,
      user: req.user._id,
      text
    });

    await comment.save();
    
    // Gamification for meaningful interaction
    await addXP(req.user._id, 20);

    const populatedComment = await Comment.findById(comment._id).populate("user", "name username");
    res.status(201).json(populatedComment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add reaction to a capsule
// @route   POST /api/capsules/:id/react
// @access  Private
export const addReaction = async (req, res) => {
  try {
    const { emoji } = req.body;
    const capsule = await Capsule.findById(req.params.id);
    if (!capsule) return res.status(404).json({ message: "Capsule not found" });

    // Reactions are allowed even if locked
    const existingReactionIndex = capsule.reactions.findIndex(r => r.user.toString() === req.user._id.toString());
    
    if (existingReactionIndex > -1) {
      if (capsule.reactions[existingReactionIndex].emoji === emoji) {
        // Toggle off if same emoji
        capsule.reactions.splice(existingReactionIndex, 1);
      } else {
        // Update emoji
        capsule.reactions[existingReactionIndex].emoji = emoji;
      }
    } else {
      capsule.reactions.push({ user: req.user._id, emoji });
    }

    await capsule.save();
    res.json(capsule.reactions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get comments for a capsule
// @route   GET /api/capsules/:id/comments
// @access  Private
export const getComments = async (req, res) => {
  try {
    const comments = await Comment.find({ capsule: req.params.id })
      .populate("user", "name username")
      .sort({ createdAt: 1 });
    res.json(comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get explore feed (trending, highly engaged, recently unlocked)
// @route   GET /api/capsules/explore
// @access  Private
export const getExploreFeed = async (req, res) => {
  try {
    const mode = req.query.mode || "trending";
    let query = { isPublic: true };
    let sort = { createdAt: -1 };

    if (mode === "mysterious") {
      // Prioritize locked capsules with reactions
      query.status = "locked";
      sort = { "reactions.length": -1, createdAt: -1 };
    } else if (mode === "unlocked") {
      query.status = "unlocked";
      sort = { unlockDate: -1 };
    }

    const capsules = await Capsule.find(query)
      .populate("userId", "name username email")
      .limit(20)
      .sort(sort);

    // Sanitize
    const sanitized = capsules.map(c => {
      const isLocked = c.status === "locked" && new Date(c.unlockDate) > new Date() && c.userId._id.toString() !== req.user._id.toString();
      return {
        ...c._doc,
        message: isLocked ? "🔒 Mystery Content Locked" : c.message,
        mediaUrl: isLocked ? null : c.mediaUrl,
        isLocked
      };
    });

    res.json(sanitized);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Add a reply to a capsule (Thread System)
// @route   POST /api/capsules/:id/reply
// @access  Private
export const addCapsuleReply = async (req, res) => {
  try {
    const parentId = req.params.id;
    const { message, title, unlockDate } = req.body;

    const parent = await Capsule.findById(parentId);
    if (!parent) return res.status(404).json({ message: "Parent capsule not found" });

    const reply = new Capsule({
      userId: req.user._id,
      parentCapsule: parentId,
      title: title || `Reply to ${parent.title}`,
      message,
      unlockDate: unlockDate || parent.unlockDate, // default to parent's unlock date or custom
      privacy: parent.privacy,
      isPublic: parent.isPublic,
      status: new Date(unlockDate || parent.unlockDate) > new Date() ? "locked" : "unlocked"
    });

    await reply.save();
    
    // Gamification
    await addXP(req.user._id, 30);

    res.status(201).json(reply);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Force unlock a capsule using XP (Quantum Burst)
// @route   POST /api/capsules/:id/force-unlock
// @access  Private
export const forceUnlock = async (req, res) => {
  try {
    const capsule = await Capsule.findById(req.params.id);
    const user = await User.findById(req.user._id);

    if (!capsule) return res.status(404).json({ message: "Capsule not found" });
    if (capsule.status === "unlocked") return res.status(400).json({ message: "Already unlocked" });

    const COST = 200;
    if (user.xp < COST) {
        return res.status(400).json({ message: `Insufficient XP. Need ${COST}, you have ${user.xp}` });
    }

    user.xp -= COST;
    capsule.status = "unlocked";
    // We don't change unlockDate, just status
    
    await user.save();
    await capsule.save();

    res.json({ message: "Quantum Burst Successful!", capsule, xp: user.xp });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user capsules by username
// @route   GET /api/capsules/user/:username
// @access  Private
export const getUserCapsules = async (req, res) => {
  try {
    const user = await User.findOne({ username: req.params.username });
    if (!user) return res.status(404).json({ message: "User not found" });

    // Privacy logic
    const isMe = req.user._id.toString() === user._id.toString();
    const isFollowing = user.followers.includes(req.user._id);

    let query = { userId: user._id };

    if (!isMe && !isFollowing && user.isPrivate) {
      // If private and not following, only show public capsules
      query.privacy = "public";
    } else if (!isMe && !isFollowing) {
      // If public account but not following, show public and potentially shared if user is a recipient
      query.$or = [{ privacy: "public" }, { recipients: req.user.email }];
    }
    // If following or isMe, show all (except maybe some specific logic)
    
    const capsules = await Capsule.find(query)
      .populate("userId", "name username avatar")
      .sort({ createdAt: -1 });

    res.json(capsules);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};


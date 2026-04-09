import User from "../models/User.js";

// @desc    Get user's network graph (all users with connection status context)
// @route   GET /api/network
// @access  Private
export const getNetwork = async (req, res) => {
  try {
    const currentUserId = req.user._id;

    const allUsers = await User.find({ _id: { $ne: currentUserId } }).select("_id name username email isPrivate");
    
    const currentUser = await User.findById(currentUserId)
        .select("followers following followRequests")
        .populate("followers", "_id name username email isPrivate")
        .populate("following", "_id name username email isPrivate")
        .populate("followRequests", "_id name username email isPrivate");

    res.json({
        allUsers,
        me: currentUser
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Follow User or Send Request
// @route   POST /api/network/request/:id
// @access  Private
export const sendRequest = async (req, res) => {
  try {
    const targetUserId = req.params.id;
    const currentUserId = req.user._id;

    if (targetUserId === currentUserId.toString()) {
        return res.status(400).json({ message: "Cannot follow yourself" });
    }

    const currentUser = await User.findById(currentUserId);
    const targetUser = await User.findById(targetUserId);

    if (!targetUser) return res.status(404).json({ message: "User not found" });

    if (currentUser.following.includes(targetUserId)) {
        return res.status(400).json({ message: "Already following" });
    }

    if (targetUser.followRequests.includes(currentUserId)) {
        return res.status(400).json({ message: "Request already sent" });
    }

    if (targetUser.isPrivate) {
        targetUser.followRequests.push(currentUserId);
        await targetUser.save();
        res.json({ message: "Follow request sent" });
    } else {
        currentUser.following.push(targetUserId);
        targetUser.followers.push(currentUserId);
        await currentUser.save();
        await targetUser.save();
        res.json({ message: "Successfully followed" });
    }
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Accept Follow Request
// @route   POST /api/network/accept/:id
// @access  Private
export const acceptRequest = async (req, res) => {
  try {
    const targetUserId = req.params.id; // User who requested to follow ME
    const currentUserId = req.user._id;

    const currentUser = await User.findById(currentUserId);
    const targetUser = await User.findById(targetUserId);

    if (!targetUser) return res.status(404).json({ message: "User not found" });

    if (!currentUser.followRequests.includes(targetUserId)) {
        return res.status(400).json({ message: "No pending request from this user" });
    }

    currentUser.followers.push(targetUserId);
    targetUser.following.push(currentUserId);

    currentUser.followRequests = currentUser.followRequests.filter(id => id.toString() !== targetUserId);

    await currentUser.save();
    await targetUser.save();

    res.json({ message: "Follow request accepted" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Decline Request / Unfollow / Remove Follower
// @route   POST /api/network/decline/:id
// @access  Private
export const declineRequest = async (req, res) => {
  try {
    const targetUserId = req.params.id;
    const currentUserId = req.user._id;

    const currentUser = await User.findById(currentUserId);
    const targetUser = await User.findById(targetUserId);

    if (!targetUser) return res.status(404).json({ message: "User not found" });

    // Decline incoming request
    if (currentUser.followRequests.includes(targetUserId)) {
        currentUser.followRequests = currentUser.followRequests.filter(id => id.toString() !== targetUserId);
    } 
    // Unfollow target user
    else if (currentUser.following.includes(targetUserId)) {
        currentUser.following = currentUser.following.filter(id => id.toString() !== targetUserId);
        targetUser.followers = targetUser.followers.filter(id => id.toString() !== currentUserId.toString());
    }
    // Remove a follower (target user is removed from current user's followers)
    else if (currentUser.followers.includes(targetUserId)) {
        currentUser.followers = currentUser.followers.filter(id => id.toString() !== targetUserId);
        targetUser.following = targetUser.following.filter(id => id.toString() !== currentUserId.toString());
    }
    // Cancel sent request
    else if (targetUser.followRequests.includes(currentUserId)) {
        targetUser.followRequests = targetUser.followRequests.filter(id => id.toString() !== currentUserId.toString());
    }

    await currentUser.save();
    await targetUser.save();

    res.json({ message: "Network graph adjusted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

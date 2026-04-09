import Story from "../models/Story.js";

// @desc    Create a new story
// @route   POST /api/stories
// @access  Private
export const createStory = async (req, res) => {
  try {
    const { content, mediaUrl } = req.body;
    const story = new Story({
      user: req.user._id,
      content,
      mediaUrl,
    });
    const createdStory = await story.save();
    res.status(201).json(createdStory);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get active stories
// @route   GET /api/stories
// @access  Private
export const getStories = async (req, res) => {
  try {
    // Return stories that haven't expired
    const stories = await Story.find({ expiresAt: { $gt: new Date() } })
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.json(stories);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

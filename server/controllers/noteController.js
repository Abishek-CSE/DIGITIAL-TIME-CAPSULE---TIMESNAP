import Note from "../models/Note.js";

// @desc    Create a new note
// @route   POST /api/notes
// @access  Private
export const createNote = async (req, res) => {
  try {
    const { content, color } = req.body;
    const note = new Note({
      user: req.user._id,
      content,
      color,
    });
    const createdNote = await note.save();
    res.status(201).json(createdNote);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get user's notes
// @route   GET /api/notes
// @access  Private
export const getMyNotes = async (req, res) => {
  try {
    const notes = await Note.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(notes);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete a note
// @route   DELETE /api/notes/:id
// @access  Private
export const deleteNote = async (req, res) => {
    try {
        const note = await Note.findById(req.params.id);
        if (note && note.user.toString() === req.user._id.toString()) {
            await note.deleteOne();
            res.json({ message: "Note removed" });
        } else {
            res.status(404).json({ message: "Note not found or authorized" });
        }
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
}

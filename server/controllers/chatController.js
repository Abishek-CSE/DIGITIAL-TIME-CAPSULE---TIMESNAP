import Message from "../models/Message.js";
import Conversation from "../models/Conversation.js";
import User from "../models/User.js";

// @desc    Access or Create 1-on-1 Chat
// @route   POST /api/chat
// @access  Private
export const accessChat = async (req, res) => {
  const { userId } = req.body;

  if (!userId) {
    return res.status(400).json({ message: "UserId param not sent with request" });
  }

  var isChat = await Conversation.find({
    isGroupChat: false,
    $and: [
      { participants: { $elemMatch: { $eq: req.user._id } } },
      { participants: { $elemMatch: { $eq: userId } } },
    ],
  })
    .populate("participants", "-password")
    .populate("latestMessage");

  isChat = await User.populate(isChat, {
    path: "latestMessage.sender",
    select: "name email username",
  });

  if (isChat.length > 0) {
    res.send(isChat[0]);
  } else {
    var chatData = {
      groupName: "sender",
      isGroupChat: false,
      participants: [req.user._id, userId],
    };

    try {
      const createdChat = await Conversation.create(chatData);
      const FullChat = await Conversation.findOne({ _id: createdChat._id }).populate(
        "participants",
        "-password"
      );
      res.status(200).json(FullChat);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  }
};

// @desc    Fetch all chats for a user
// @route   GET /api/chat
// @access  Private
export const fetchChats = async (req, res) => {
  try {
    Conversation.find({ participants: { $elemMatch: { $eq: req.user._id } } })
      .populate("participants", "-password")
      .populate("groupAdmin", "-password")
      .populate("latestMessage")
      .sort({ updatedAt: -1 })
      .then(async (results) => {
        results = await User.populate(results, {
          path: "latestMessage.sender",
          select: "name email username",
        });
        res.status(200).send(results);
      });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Create Group Chat
// @route   POST /api/chat/group
// @access  Private
export const createGroupChat = async (req, res) => {
  if (!req.body.users || !req.body.name) {
    return res.status(400).send({ message: "Please fill all the fields" });
  }

  var users = JSON.parse(req.body.users);

  if (users.length < 2) {
    return res
      .status(400)
      .send("More than 2 users are required to form a group chat");
  }

  users.push(req.user);

  try {
    const groupChat = await Conversation.create({
      groupName: req.body.name,
      participants: users,
      isGroupChat: true,
      groupAdmin: req.user,
    });

    const fullGroupChat = await Conversation.findOne({ _id: groupChat._id })
      .populate("participants", "-password")
      .populate("groupAdmin", "-password");

    res.status(200).json(fullGroupChat);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// @desc    Rename Group
// @route   PUT /api/chat/rename
// @access  Private
export const renameGroup = async (req, res) => {
  const { chatId, groupName } = req.body;

  const updatedChat = await Conversation.findByIdAndUpdate(
    chatId,
    {
      groupName: groupName,
    },
    {
      new: true,
    }
  )
    .populate("participants", "-password")
    .populate("groupAdmin", "-password");

  if (!updatedChat) {
    res.status(404).json({ message: "Chat Not Found" });
  } else {
    res.json(updatedChat);
  }
};

// @desc    Add member to Group
// @route   PUT /api/chat/groupadd
// @access  Private
export const addToGroup = async (req, res) => {
  const { chatId, userId } = req.body;

  const added = await Conversation.findByIdAndUpdate(
    chatId,
    {
      $push: { participants: userId },
    },
    {
      new: true,
    }
  )
    .populate("participants", "-password")
    .populate("groupAdmin", "-password");

  if (!added) {
    res.status(404).json({ message: "Chat Not Found" });
  } else {
    res.json(added);
  }
};

// @desc    Remove member from Group
// @route   PUT /api/chat/groupremove
// @access  Private
export const removeFromGroup = async (req, res) => {
  const { chatId, userId } = req.body;

  const removed = await Conversation.findByIdAndUpdate(
    chatId,
    {
      $pull: { participants: userId },
    },
    {
      new: true,
    }
  )
    .populate("participants", "-password")
    .populate("groupAdmin", "-password");

  if (!removed) {
    res.status(404).json({ message: "Chat Not Found" });
  } else {
    res.json(removed);
  }
};

// @desc    Get messages for a conversation
// @route   GET /api/chat/messages/:chatId
// @access  Private
export const allMessages = async (req, res) => {
  try {
    const messages = await Message.find({ conversationId: req.params.chatId })
      .populate("sender", "name email username")
      .populate("conversationId");
    res.json(messages);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Send a message in a conversation
// @route   POST /api/chat/messages
// @access  Private
export const sendMessage = async (req, res) => {
  const { content, chatId } = req.body;

  if (!content || !chatId) {
    return res.status(400).json({ message: "Invalid data passed into request" });
  }

  try {
    let message = await Message.create({
      sender: req.user._id,
      content: content,
      conversationId: chatId,
    });

    message = await message.populate("sender", "name username");
    message = await message.populate("conversationId");
    message = await User.populate(message, {
      path: "conversationId.participants",
      select: "name username email",
    });

    await Conversation.findByIdAndUpdate(chatId, {
      latestMessage: message,
    });

    res.json(message);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

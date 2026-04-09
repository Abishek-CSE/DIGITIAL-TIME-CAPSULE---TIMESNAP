import mongoose from "mongoose";

const capsuleSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      ref: "User",
    },
    title: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    mediaUrl: {
      type: String,
    },
    voiceNoteUrl: {
      type: String,
    },
    unlockDate: {
      type: Date,
      required: true,
    },
    privacy: {
      type: String,
      enum: ["private", "shared", "public"],
      default: "private",
    },
    isPublic: {
      type: Boolean,
      default: false,
    },
    recipients: [
      {
        type: String, // emails
      },
    ],
    reminderSent: {
      threeDay: { type: Boolean, default: false },
      oneDay: { type: Boolean, default: false },
      oneHour: { type: Boolean, default: false },
    },
    hash: {
      type: String, // integrity check
    },
    status: {
      type: String,
      enum: ["locked", "unlocked"],
      default: "locked",
    },
    likes: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      }
    ],
    isAnonymous: {
      type: Boolean,
      default: false
    },
    musicUrl: {
      type: String
    },
    isStory: {
      type: Boolean,
      default: false
    },
    coAuthors: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }],
    reactions: [{
      user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      emoji: { type: String }
    }],
    parentCapsule: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Capsule"
    },
    aiCaption: {
      type: String
    },
    prediction: {
      type: String
    }
  },
  {
    timestamps: true,
  }
);

const Capsule = mongoose.model("Capsule", capsuleSchema);

export default Capsule;

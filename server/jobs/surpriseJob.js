import cron from "node-cron";
import Capsule from "../models/Capsule.js";
import User from "../models/User.js";
import Notification from "../models/Notification.js";

const setupSurpriseJob = () => {
  // Run every Sunday at midnight
  cron.schedule("0 0 * * 0", async () => {
    try {
      console.log("🎁 Running Surprise Capsule Generator...");
      
      const users = await User.find({});
      const surpriseMessages = [
        "A letter from the universe: You are doing great. Look back at this in a year.",
        "System Check: What is one goal you haven't told anyone yet?",
        "Time Traveler Alert: If you could change one thing today, what would it be?",
        "Memory Prompt: Describe the smell of your favorite place right now.",
        "Future You says: Keep going. The best is yet to come."
      ];

      for (const user of users) {
        // 20% chance to receive a surprise capsule each week
        if (Math.random() > 0.8) {
          const unlockDate = new Date();
          unlockDate.setFullYear(unlockDate.getFullYear() + 1); // Unlock in 1 year

          const capsule = new Capsule({
            userId: user._id,
            title: "🎁 Surprise from TimeSnap",
            message: surpriseMessages[Math.floor(Math.random() * surpriseMessages.length)],
            unlockDate,
            privacy: "private",
            status: "locked",
            isAnonymous: false
          });

          await capsule.save();

          await Notification.create({
            recipient: user._id,
            type: "system",
            title: "A Surprise Capsule just arrived! 🎁",
            message: "The system sent a message to your future self. It's locked for 1 year.",
            capsuleId: capsule._id
          });

          console.log(`[SURPRISE] Sent to ${user.username}`);
        }
      }
    } catch (err) {
      console.error("[SURPRISE JOB] Error:", err);
    }
  });
};

export default setupSurpriseJob;

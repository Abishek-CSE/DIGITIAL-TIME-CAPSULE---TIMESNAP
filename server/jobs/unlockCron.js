import cron from "node-cron";
import Capsule from "../models/Capsule.js";
import Notification from "../models/Notification.js";

const setupCronJobs = () => {
  // Run every minute (or hourly in production)
  cron.schedule("* * * * *", async () => {
    try {
      const now = new Date();

      // --- 1. UNLOCKING ---
      const capsulesToUnlock = await Capsule.find({
        status: "locked",
        unlockDate: { $lte: now },
      });

      if (capsulesToUnlock.length > 0) {
        for (const capsule of capsulesToUnlock) {
          capsule.status = "unlocked";
          await capsule.save();
          console.log(`✅ Unlocked Capsule ID: ${capsule._id}`);

          // Notify owner
          await Notification.create({
            recipient: capsule.userId,
            type: "unlock",
            title: "Capsule Unlocked! 🔓",
            message: `Your capsule "${capsule.title}" is now open.`,
            capsuleId: capsule._id,
          });

          // Notify recipients if shared
          if (capsule.privacy === "shared" && capsule.recipients?.length > 0) {
             // In a real app, you'd find users by email or ID
             console.log(`[NOTIFY] Alerting shared recipients for capsule ${capsule._id}`);
          }
        }
      }

      // --- 2. STORY AUTO-DELETION (24h after unlock) ---
      const twentyFourHoursAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
      const storiesToDelete = await Capsule.find({
        isStory: true,
        status: "unlocked",
        unlockDate: { $lte: twentyFourHoursAgo }
      });

      if (storiesToDelete.length > 0) {
        for (const story of storiesToDelete) {
          await Capsule.findByIdAndDelete(story._id);
          console.log(`🗑️ Deleted Story Capsule ID: ${story._id}`);
        }
      }

      // --- 3. REMINDERS (1 Hour) ---
      const oneHourFromNow = new Date(now.getTime() + 60 * 60 * 1000);
      const oneHourReminders = await Capsule.find({
        status: "locked",
        unlockDate: { $lte: oneHourFromNow, $gt: now },
        "reminderSent.oneHour": { $ne: true } // Need to add this field if not present
      });

      for (const capsule of oneHourReminders) {
        await Notification.create({
          recipient: capsule.userId,
          type: "reminder",
          title: "Almost Ready! ⏳",
          message: `Your capsule "${capsule.title}" unlocks in 1 hour.`,
          capsuleId: capsule._id,
        });
        capsule.reminderSent = { ...capsule.reminderSent, oneHour: true };
        await capsule.save();
        console.log(`[REMINDER] 1-hour reminder sent for ${capsule._id}`);
      }

      // --- 4. REMINDERS (1 Day) ---
      const oneDayFromNow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
      const oneDayReminders = await Capsule.find({
        status: "locked",
        unlockDate: { $lte: oneDayFromNow, $gt: now },
        "reminderSent.oneDay": false,
      });

      for (const capsule of oneDayReminders) {
        await Notification.create({
          recipient: capsule.userId,
          type: "reminder",
          title: "Unlocks Tomorrow! ⏳",
          message: `Your capsule "${capsule.title}" will unlock in 24 hours.`,
          capsuleId: capsule._id,
        });
        capsule.reminderSent.oneDay = true;
        await capsule.save();
        console.log(`[REMINDER] 1-day reminder sent for ${capsule._id}`);
      }

      // --- 3. REMINDERS (3 Days) ---
      const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
      const threeDayReminders = await Capsule.find({
        status: "locked",
        unlockDate: { $lte: threeDaysFromNow, $gt: oneDayFromNow },
        "reminderSent.threeDay": false,
      });

      for (const capsule of threeDayReminders) {
        await Notification.create({
          recipient: capsule.userId,
          type: "reminder",
          title: "3 Days Remaining! 🗓️",
          message: `Your capsule "${capsule.title}" unlocks in 3 days.`,
          capsuleId: capsule._id,
        });
        capsule.reminderSent.threeDay = true;
        await capsule.save();
        console.log(`[REMINDER] 3-day reminder sent for ${capsule._id}`);
      }

    } catch (error) {
      console.error(`[CRON] Error in cron jobs: ${error.message}`);
    }
  });
};

export default setupCronJobs;

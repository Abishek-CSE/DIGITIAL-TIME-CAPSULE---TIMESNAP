import User from "../models/User.js";

export const addXP = async (userId, amount) => {
  try {
    const user = await User.findById(userId);
    if (!user) return;

    user.xp = (user.xp || 0) + amount;
    
    // Simple logic for badges based on XP or activity
    if (user.xp >= 1000 && !user.badges.includes("Time Traveler")) {
      user.badges.push("Time Traveler");
    }
    if (user.xp >= 5000 && !user.badges.includes("Chronicle Master")) {
      user.badges.push("Chronicle Master");
    }

    await user.save();
    return user;
  } catch (err) {
    console.error("Error adding XP:", err);
  }
};

export const updateStreak = async (userId) => {
  try {
    const user = await User.findById(userId);
    if (!user) return;

    const now = new Date();
    const lastActive = new Date(user.streaks.lastActive);
    
    // Check if it's the same day
    const isSameDay = 
      now.getDate() === lastActive.getDate() &&
      now.getMonth() === lastActive.getMonth() &&
      now.getFullYear() === lastActive.getFullYear();

    if (isSameDay) return;

    // Check if it's the next day
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);
    const isNextDay = 
      yesterday.getDate() === lastActive.getDate() &&
      yesterday.getMonth() === lastActive.getMonth() &&
      yesterday.getFullYear() === lastActive.getFullYear();

    if (isNextDay) {
      user.streaks.current += 1;
    } else {
      user.streaks.current = 1;
    }

    user.streaks.lastActive = now;
    
    // Badge for streaks
    if (user.streaks.current >= 30 && !user.badges.includes("Memory Keeper")) {
      user.badges.push("Memory Keeper");
    }

    await user.save();
    return user;
  } catch (err) {
    console.error("Error updating streak:", err);
  }
};

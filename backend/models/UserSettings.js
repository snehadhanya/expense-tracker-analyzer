const mongoose = require("mongoose");

const userSettingsSchema = new mongoose.Schema({
  userId:      { type: mongoose.Schema.Types.ObjectId, ref: "User", unique: true },
  dailyLimit:  { type: Number, default: 0 },
  weeklyLimit: { type: Number, default: 0 },
  savingGoal:  { type: Number, default: 0 },
  savingMonths:{ type: Number, default: 1 },
  budget:      { type: Number, default: 5000 },
}, { timestamps: true });

module.exports = mongoose.model("UserSettings", userSettingsSchema);

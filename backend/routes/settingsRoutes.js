const express      = require("express");
const router       = express.Router();
const UserSettings = require("../models/UserSettings");
const auth         = require("../middleware/auth");

router.use(auth);

// GET settings
router.get("/", async (req, res) => {
  let settings = await UserSettings.findOne({ userId: req.userId });
  if (!settings) settings = await UserSettings.create({ userId: req.userId });
  res.json(settings);
});

// PUT update settings
router.put("/", async (req, res) => {
  const settings = await UserSettings.findOneAndUpdate(
    { userId: req.userId },
    req.body,
    { new: true, upsert: true }
  );
  res.json(settings);
});

module.exports = router;

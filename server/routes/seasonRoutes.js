const express = require('express');
const router = express.Router();
const Season = require('../models/Season');
const Week = require('../models/Week');

// GET all seasons
router.get('/', async (req, res) => {
  try {
    const seasons = await Season.find().sort({ createdAt: -1 });
    // Attach week count and weeks summary
    const result = [];
    for (const season of seasons) {
      const weeks = await Week.find({ seasonId: season._id })
        .populate('winnerTeamId')
        .sort({ weekNumber: 1 });
      result.push({ ...season.toObject(), weeks });
    }
    res.json(result);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single season with weeks
router.get('/:id', async (req, res) => {
  try {
    const season = await Season.findById(req.params.id);
    if (!season) return res.status(404).json({ error: 'Season not found' });
    const weeks = await Week.find({ seasonId: season._id })
      .populate('winnerTeamId')
      .sort({ weekNumber: 1 });
    res.json({ ...season.toObject(), weeks });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create season
router.post('/', async (req, res) => {
  try {
    const season = new Season(req.body);
    await season.save();
    res.status(201).json(season);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT update season
router.put('/:id', async (req, res) => {
  try {
    const season = await Season.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!season) return res.status(404).json({ error: 'Season not found' });
    res.json(season);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE season
router.delete('/:id', async (req, res) => {
  try {
    await Week.deleteMany({ seasonId: req.params.id });
    const season = await Season.findByIdAndDelete(req.params.id);
    if (!season) return res.status(404).json({ error: 'Season not found' });
    res.json({ message: 'Season and associated weeks deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

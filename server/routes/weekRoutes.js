const express = require('express');
const router = express.Router();
const Week = require('../models/Week');
const Match = require('../models/Match');

// GET all weeks (optionally filter by seasonId)
router.get('/', async (req, res) => {
  try {
    const filter = req.query.seasonId ? { seasonId: req.query.seasonId } : {};
    const weeks = await Week.find(filter)
      .populate('seasonId')
      .populate('winnerTeamId')
      .sort({ weekNumber: 1 });
    res.json(weeks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single week with matches
router.get('/:id', async (req, res) => {
  try {
    const week = await Week.findById(req.params.id)
      .populate('seasonId')
      .populate('winnerTeamId');
    if (!week) return res.status(404).json({ error: 'Week not found' });
    const matches = await Match.find({ weekId: week._id })
      .populate('winnerTeamId')
      .populate('placements.teamId')
      .sort({ matchNumber: 1 });
    res.json({ ...week.toObject(), matches });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET leaderboard for a week
router.get('/:id/leaderboard', async (req, res) => {
  try {
    const week = await Week.findById(req.params.id);
    if (!week) return res.status(404).json({ error: 'Week not found' });

    const matches = await Match.find({ weekId: week._id })
      .populate('winnerTeamId')
      .populate('placements.teamId');

    const teamStats = {};

    for (const match of matches) {
      if (match.matchType === 'chicken_dinner' || match.matchType === 'chicken_dinner_kills') {
        if (match.winnerTeamId) {
          const tid = match.winnerTeamId._id.toString();
          if (!teamStats[tid]) {
            teamStats[tid] = { team: match.winnerTeamId, wins: 0, kills: 0, points: 0 };
          }
          teamStats[tid].wins += 1;
          teamStats[tid].points += 1;
          if (match.matchType === 'chicken_dinner_kills') {
            teamStats[tid].kills += match.winnerKills || 0;
          }
        }
      } else if (match.matchType === 'placement') {
        for (const p of match.placements) {
          if (p.teamId) {
            const tid = p.teamId._id.toString();
            if (!teamStats[tid]) {
              teamStats[tid] = { team: p.teamId, wins: 0, kills: 0, points: 0 };
            }
            teamStats[tid].points += p.points;
            if (p.position === 1) {
              teamStats[tid].wins += 1;
            }
          }
        }
      }
    }

    // Sort: points desc → wins desc → kills desc
    const leaderboard = Object.values(teamStats).sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.wins !== a.wins) return b.wins - a.wins;
      return b.kills - a.kills;
    });

    // Add rank and slot
    leaderboard.forEach((entry, i) => {
      entry.rank = i + 1;
      entry.slot = i + 1;
    });

    res.json(leaderboard);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create week
router.post('/', async (req, res) => {
  try {
    const week = new Week(req.body);
    await week.save();
    res.status(201).json(week);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT update week
router.put('/:id', async (req, res) => {
  try {
    const week = await Week.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!week) return res.status(404).json({ error: 'Week not found' });
    res.json(week);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE week
router.delete('/:id', async (req, res) => {
  try {
    await Match.deleteMany({ weekId: req.params.id });
    const week = await Week.findByIdAndDelete(req.params.id);
    if (!week) return res.status(404).json({ error: 'Week not found' });
    res.json({ message: 'Week and associated matches deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;

const express = require('express');
const router = express.Router();
const Match = require('../models/Match');
const Week = require('../models/Week');

// GET all matches (optionally filter by weekId)
router.get('/', async (req, res) => {
  try {
    const filter = req.query.weekId ? { weekId: req.query.weekId } : {};
    const matches = await Match.find(filter)
      .populate('winnerTeamId')
      .populate('placements.teamId')
      .populate('weekId')
      .sort({ matchNumber: 1 });
    res.json(matches);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET single match
router.get('/:id', async (req, res) => {
  try {
    const match = await Match.findById(req.params.id)
      .populate('winnerTeamId')
      .populate('placements.teamId')
      .populate('weekId');
    if (!match) return res.status(404).json({ error: 'Match not found' });
    res.json(match);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST create match
router.post('/', async (req, res) => {
  try {
    const { weekId, matchType, placements } = req.body;

    // Auto-assign placement points if placement type
    if (matchType === 'placement' && placements) {
      const pointsMap = { 1: 10, 2: 9, 3: 8, 4: 7, 5: 6 };
      req.body.placements = placements.map(p => ({
        ...p,
        points: pointsMap[p.position] || 0
      }));
    }

    const match = new Match(req.body);
    await match.save();

    // Auto-update week winner after each match
    await updateWeekWinner(weekId);

    const populated = await Match.findById(match._id)
      .populate('winnerTeamId')
      .populate('placements.teamId');

    res.status(201).json(populated);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// PUT update match
router.put('/:id', async (req, res) => {
  try {
    const { matchType, placements } = req.body;

    if (matchType === 'placement' && placements) {
      const pointsMap = { 1: 10, 2: 9, 3: 8, 4: 7, 5: 6 };
      req.body.placements = placements.map(p => ({
        ...p,
        points: pointsMap[p.position] || 0
      }));
    }

    const match = await Match.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true })
      .populate('winnerTeamId')
      .populate('placements.teamId');

    if (!match) return res.status(404).json({ error: 'Match not found' });

    await updateWeekWinner(match.weekId);

    res.json(match);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// DELETE match
router.delete('/:id', async (req, res) => {
  try {
    const match = await Match.findByIdAndDelete(req.params.id);
    if (!match) return res.status(404).json({ error: 'Match not found' });
    await updateWeekWinner(match.weekId);
    res.json({ message: 'Match deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Helper: Update week winner based on current leaderboard
async function updateWeekWinner(weekId) {
  const matches = await Match.find({ weekId })
    .populate('winnerTeamId')
    .populate('placements.teamId');

  const teamStats = {};

  for (const match of matches) {
    if (match.matchType === 'chicken_dinner' || match.matchType === 'chicken_dinner_kills') {
      if (match.winnerTeamId) {
        const tid = match.winnerTeamId._id.toString();
        if (!teamStats[tid]) {
          teamStats[tid] = { teamId: match.winnerTeamId._id, wins: 0, kills: 0, points: 0 };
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
            teamStats[tid] = { teamId: p.teamId._id, wins: 0, kills: 0, points: 0 };
          }
          teamStats[tid].points += p.points;
          if (p.position === 1) {
            teamStats[tid].wins += 1;
          }
        }
      }
    }
  }

  const sorted = Object.values(teamStats).sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.wins !== a.wins) return b.wins - a.wins;
    return b.kills - a.kills;
  });

  if (sorted.length > 0) {
    await Week.findByIdAndUpdate(weekId, { winnerTeamId: sorted[0].teamId });
  }
}

module.exports = router;

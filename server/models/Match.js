const mongoose = require('mongoose');

const placementSchema = new mongoose.Schema({
  teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
  position: { type: Number, required: true },
  points: { type: Number, required: true }
}, { _id: false });

const matchSchema = new mongoose.Schema({
  weekId: { type: mongoose.Schema.Types.ObjectId, ref: 'Week', required: true },
  matchNumber: { type: Number, required: true },
  matchType: {
    type: String,
    enum: ['chicken_dinner', 'chicken_dinner_kills', 'placement'],
    required: true
  },
  winnerTeamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
  winnerKills: { type: Number, default: 0 },
  placements: [placementSchema],
  date: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now }
});

matchSchema.index({ weekId: 1, matchNumber: 1 }, { unique: true });

module.exports = mongoose.model('Match', matchSchema);

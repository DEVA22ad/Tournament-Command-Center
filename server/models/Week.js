const mongoose = require('mongoose');

const weekSchema = new mongoose.Schema({
  seasonId: { type: mongoose.Schema.Types.ObjectId, ref: 'Season', required: true },
  weekNumber: { type: Number, required: true },
  trophyName: { type: String, required: true },
  sponsorName: { type: String, default: '' },
  prizeAmount: { type: Number, default: 0 },
  matchType: {
    type: String,
    enum: ['chicken_dinner', 'chicken_dinner_kills', 'placement'],
    default: 'chicken_dinner'
  },
  status: { type: String, enum: ['upcoming', 'ongoing', 'completed'], default: 'upcoming' },
  winnerTeamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
  createdAt: { type: Date, default: Date.now }
});

weekSchema.index({ seasonId: 1, weekNumber: 1 }, { unique: true });

module.exports = mongoose.model('Week', weekSchema);

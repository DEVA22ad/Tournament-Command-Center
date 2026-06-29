const mongoose = require('mongoose');
const Team = require('../models/Team');
const Season = require('../models/Season');
const Week = require('../models/Week');
const Match = require('../models/Match');

const teams = [
  { name: 'GodLike', tag: 'GODL', color: '#ff6b00' },
  { name: 'Soul', tag: 'SOUL', color: '#00f0ff' },
  { name: 'Team Orange', tag: 'ORG', color: '#ff8c00' },
  { name: 'TSM Entity', tag: 'TSM', color: '#e63946' },
  { name: 'Fnatic', tag: 'FNC', color: '#ff5500' },
  { name: 'Enigma Gaming', tag: 'ENG', color: '#b829ff' },
  { name: 'Team XSpark', tag: 'TXS', color: '#00ff88' },
  { name: 'Marcos Gaming', tag: 'MRG', color: '#ffd700' },
  { name: 'Skylightz Gaming', tag: 'SLG', color: '#4ecdc4' },
  { name: 'Hydra Esports', tag: 'HYD', color: '#ff2d55' },
  { name: '8Bit Esports', tag: '8BT', color: '#7b68ee' },
  { name: 'Gladiators Esports', tag: 'GLD', color: '#20b2aa' },
];

const weekConfigs = [
  { weekNumber: 1, trophyName: 'Titan Trophy', sponsorName: 'RedBull', prizeAmount: 10000, matchType: 'chicken_dinner_kills' },
  { weekNumber: 2, trophyName: 'Phantom Trophy', sponsorName: 'Monster Energy', prizeAmount: 15000, matchType: 'chicken_dinner' },
  { weekNumber: 3, trophyName: 'Dragon Trophy', sponsorName: 'Asus ROG', prizeAmount: 20000, matchType: 'placement' },
  { weekNumber: 4, trophyName: 'Thunder Trophy', sponsorName: 'Logitech G', prizeAmount: 12000, matchType: 'chicken_dinner_kills' },
  { weekNumber: 5, trophyName: 'Shadow Trophy', sponsorName: 'SteelSeries', prizeAmount: 18000, matchType: 'chicken_dinner' },
  { weekNumber: 6, trophyName: 'Blaze Trophy', sponsorName: 'HyperX', prizeAmount: 25000, matchType: 'placement' },
  { weekNumber: 7, trophyName: 'Venom Trophy', sponsorName: 'Corsair', prizeAmount: 15000, matchType: 'chicken_dinner_kills' },
  { weekNumber: 8, trophyName: 'Omega Trophy', sponsorName: 'NVIDIA', prizeAmount: 50000, matchType: 'placement' },
];

// Generates realistic match results for a week
function generateMatches(weekId, matchType, teamIds) {
  const matches = [];
  const matchCount = 10; // 5 per day, 2 days

  for (let m = 1; m <= matchCount; m++) {
    const match = {
      weekId,
      matchNumber: m,
      matchType,
      date: new Date()
    };

    if (matchType === 'chicken_dinner') {
      match.winnerTeamId = teamIds[Math.floor(Math.random() * teamIds.length)];
    } else if (matchType === 'chicken_dinner_kills') {
      match.winnerTeamId = teamIds[Math.floor(Math.random() * teamIds.length)];
      match.winnerKills = Math.floor(Math.random() * 15) + 5;
    } else if (matchType === 'placement') {
      // Pick 5 random unique teams for top 5
      const shuffled = [...teamIds].sort(() => Math.random() - 0.5);
      const pointsMap = { 1: 10, 2: 9, 3: 8, 4: 7, 5: 6 };
      match.placements = shuffled.slice(0, 5).map((tid, i) => ({
        teamId: tid,
        position: i + 1,
        points: pointsMap[i + 1]
      }));
      match.winnerTeamId = shuffled[0];
      match.winnerKills = 0;
    }

    matches.push(match);
  }
  return matches;
}

async function seed() {
  try {
    // Clear existing data
    await Team.deleteMany({});
    await Season.deleteMany({});
    await Week.deleteMany({});
    await Match.deleteMany({});

    console.log('🗑️  Cleared existing data');

    // Create teams
    const createdTeams = await Team.insertMany(teams);
    const teamIds = createdTeams.map(t => t._id);
    console.log(`✅ Created ${createdTeams.length} teams`);

    // Create season
    const season = await Season.create({
      name: 'Season 1',
      description: 'BOTSQUAD WAR Season 1 – The Ultimate BGMI Championship. 8 weeks of intense battles!',
      totalWeeks: 8,
      status: 'ongoing',
      startDate: new Date('2026-01-01'),
      endDate: new Date('2026-02-28')
    });
    console.log('✅ Created Season 1');

    // Create weeks and matches
    for (const wc of weekConfigs) {
      const week = await Week.create({
        seasonId: season._id,
        ...wc,
        status: wc.weekNumber <= 6 ? 'completed' : (wc.weekNumber === 7 ? 'ongoing' : 'upcoming')
      });

      if (wc.weekNumber <= 7) {
        const matchDocs = generateMatches(week._id, wc.matchType, teamIds);
        await Match.insertMany(matchDocs);

        // Calculate winner for completed weeks
        const matches = await Match.find({ weekId: week._id });
        const stats = {};
        for (const match of matches) {
          if (match.matchType === 'chicken_dinner' || match.matchType === 'chicken_dinner_kills') {
            if (match.winnerTeamId) {
              const tid = match.winnerTeamId.toString();
              if (!stats[tid]) stats[tid] = { wins: 0, kills: 0, points: 0 };
              stats[tid].wins += 1;
              stats[tid].points += 1;
              stats[tid].kills += match.winnerKills || 0;
            }
          } else if (match.matchType === 'placement') {
            for (const p of match.placements) {
              const tid = p.teamId.toString();
              if (!stats[tid]) stats[tid] = { wins: 0, kills: 0, points: 0 };
              stats[tid].points += p.points;
              if (p.position === 1) stats[tid].wins += 1;
            }
          }
        }
        const sorted = Object.entries(stats).sort(([, a], [, b]) => {
          if (b.points !== a.points) return b.points - a.points;
          if (b.wins !== a.wins) return b.wins - a.wins;
          return b.kills - a.kills;
        });
        if (sorted.length > 0) {
          await Week.findByIdAndUpdate(week._id, { winnerTeamId: sorted[0][0] });
        }
      }

      console.log(`✅ Created Week ${wc.weekNumber} – ${wc.trophyName}`);
    }

    console.log('\n🎮 Seed complete! BOTSQUAD WAR is ready.');
  } catch (err) {
    console.error('❌ Seed error:', err);
  }
}

module.exports = seed;

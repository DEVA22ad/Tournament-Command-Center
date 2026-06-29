const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const seed = require('./seed/seedData');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/botsquad-war';

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'uploads', 'logos');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/teams', require('./routes/teamRoutes'));
app.use('/api/seasons', require('./routes/seasonRoutes'));
app.use('/api/weeks', require('./routes/weekRoutes'));
app.use('/api/matches', require('./routes/matchRoutes'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'BOTSQUAD WAR API is running 🎮' });
});

// Seed endpoint (POST /api/seed)
app.post('/api/seed', async (req, res) => {
  try {
    await seed();
    res.json({ message: 'Database seeded successfully!' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Connect to MongoDB and start server
mongoose.connect(MONGO_URI)
  .then(async () => {
    console.log('📦 Connected to MongoDB');

    // Auto-seed if database is empty
    const Team = require('./models/Team');
    const count = await Team.countDocuments();
    if (count === 0) {
      console.log('🌱 Empty database detected, seeding...');
      await seed();
    }

    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });
  })
  .catch(err => {
    console.error('❌ MongoDB connection error:', err.message);
    process.exit(1);
  });

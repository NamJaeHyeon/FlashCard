const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { sequelize } = require('./models');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

const { authMiddleware } = require('./middlewares/auth');

const authRoutes = require('./routes/auth');
const deckRoutes = require('./routes/decks');
const cardRoutes = require('./routes/cards');
const studyRoutes = require('./routes/study');
const postRoutes = require('./routes/posts');

app.use(authMiddleware);

app.use('/api/auth', authRoutes);
app.use('/api/decks', deckRoutes);
app.use('/api/decks/:deckId/cards', cardRoutes);
app.use('/api/study/decks/:deckId/cards', studyRoutes);
app.use('/api/posts', postRoutes);

// Test route
app.get('/', (req, res) => {
  res.send('FlashCard API is running...');
});

const PORT = process.env.PORT || 5000;

// Sync database and start server
sequelize.sync({ alter: true })
  .then(() => {
    console.log('Database connected and synced');
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to sync database: ', err);
  });

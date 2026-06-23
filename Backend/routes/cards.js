const express = require('express');
const { Card, Deck, CardProgress } = require('../models');
const { requireAuth } = require('../middlewares/auth');

const router = express.Router({ mergeParams: true }); // to merge deckId from parent router

// Get cards for a deck
router.get('/', async (req, res) => {
  try {
    const userId = req.user ? req.user.id : null;
    let cards;
    if (userId) {
      cards = await Card.findAll({
        where: { deck_id: req.params.deckId },
        include: [{
          model: CardProgress,
          where: { user_id: userId },
          required: false
        }],
        order: [['created_at', 'ASC']]
      });
    } else {
      cards = await Card.findAll({
        where: { deck_id: req.params.deckId },
        order: [['created_at', 'ASC']]
      });
    }
    res.json(cards);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '서버 오류' });
  }
});

// Create a card
router.post('/', requireAuth, async (req, res) => {
  try {
    const deck = await Deck.findByPk(req.params.deckId);
    if (!deck) return res.status(404).json({ error: '덱을 찾을 수 없습니다.' });
    if (deck.user_id !== req.user.id) return res.status(403).json({ error: '권한이 없습니다.' });

    const { front_content, back_content } = req.body;
    const card = await Card.create({
      deck_id: req.params.deckId,
      front_content,
      back_content
    });

    res.status(201).json(card);
  } catch (err) {
    res.status(500).json({ error: '서버 오류' });
  }
});

module.exports = router;

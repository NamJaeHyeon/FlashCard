const express = require('express');
const { Deck, Tag, User } = require('../models');
const { requireAuth } = require('../middlewares/auth');

const router = express.Router();

// Get public decks
router.get('/', async (req, res) => {
  try {
    let decks = await Deck.findAll({
      where: { is_public: true },
      include: [{ model: Tag }, { model: User, attributes: ['username'] }],
      order: [['created_at', 'DESC']]
    });

    if (req.query.tag) {
      const searchTag = req.query.tag.toLowerCase();
      decks = decks.filter(deck => 
        deck.Tags && deck.Tags.some(t => t.name.toLowerCase() === searchTag)
      );
    }

    res.json(decks);
  } catch (err) {
    res.status(500).json({ error: '서버 오류' });
  }
});

// Create a deck
router.post('/', requireAuth, async (req, res) => {
  try {
    const { title, description, is_public, tags } = req.body;
    const newDeck = await Deck.create({
      title,
      description,
      is_public,
      user_id: req.user.id
    });

    // Handle tags if provided
    if (tags && tags.length > 0) {
      for (const tagName of tags) {
        const [tag] = await Tag.findOrCreate({ where: { name: tagName } });
        await newDeck.addTag(tag);
      }
    }

    res.status(201).json(newDeck);
  } catch (err) {
    res.status(500).json({ error: '서버 오류' });
  }
});

// Get user's decks
router.get('/my', requireAuth, async (req, res) => {
  try {
    const decks = await Deck.findAll({
      where: { user_id: req.user.id },
      include: [{ model: Tag }]
    });
    res.json(decks);
  } catch (err) {
    res.status(500).json({ error: '서버 오류' });
  }
});

// Get a single deck details
router.get('/:id', async (req, res) => {
  try {
    const deck = await Deck.findByPk(req.params.id, {
      include: [{ model: Tag }]
    });
    if (!deck) return res.status(404).json({ error: '덱을 찾을 수 없습니다.' });
    res.json(deck);
  } catch (err) {
    res.status(500).json({ error: '서버 오류' });
  }
});

// Delete a deck
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const deck = await Deck.findByPk(req.params.id);
    if (!deck) return res.status(404).json({ error: '덱을 찾을 수 없습니다.' });
    if (deck.user_id !== req.user.id) return res.status(403).json({ error: '권한이 없습니다.' });

    await deck.destroy();
    res.json({ message: '삭제 완료' });
  } catch (err) {
    res.status(500).json({ error: '서버 오류' });
  }
});

module.exports = router;

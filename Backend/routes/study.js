const express = require('express');
const { Card, CardProgress, CardStudyLog } = require('../models');
const { requireAuth } = require('../middlewares/auth');
const { Op } = require('sequelize');

const router = express.Router({ mergeParams: true });

// Get due cards for study
router.get('/due', requireAuth, async (req, res) => {
  try {
    const deckId = req.params.deckId;
    const userId = req.user.id;
    const today = new Date();

    // Find all cards in deck
    const cards = await Card.findAll({ where: { deck_id: deckId } });
    
    // Find due progress records for this user and these cards
    const cardIds = cards.map(c => c.id);
    const progressRecords = await CardProgress.findAll({
      where: {
        user_id: userId,
        card_id: { [Op.in]: cardIds },
        next_review_date: { [Op.lte]: today }
      }
    });

    const progressCardIds = progressRecords.map(p => p.card_id);
    
    // Cards not yet studied (no progress record)
    const newCards = cards.filter(c => !progressCardIds.includes(c.id));
    
    // Cards due for review
    const dueCards = cards.filter(c => progressCardIds.includes(c.id));

    res.json({ newCards, dueCards });
  } catch (err) {
    res.status(500).json({ error: '서버 오류' });
  }
});

// Update card progress (FSRS/SM-2 Hybrid Algorithm with Soft Penalty & RT Dynamic Penalty)
// quality: 1 (Hard), 3 (Good), 5 (Easy)
router.post('/:cardId/review', requireAuth, async (req, res) => {
  try {
    const { quality, response_time } = req.body; // response_time in ms
    const userId = req.user.id;
    const cardId = req.params.cardId;

    let progress = await CardProgress.findOne({
      where: { user_id: userId, card_id: cardId }
    });

    if (!progress) {
      progress = await CardProgress.create({
        user_id: userId,
        card_id: cardId,
      });
    }

    const prev_interval = progress.interval;
    const prev_ease_factor = progress.ease_factor;
    const prev_repetitions = progress.repetitions;
    const prev_consecutive_failures = progress.consecutive_failures || 0;

    let interval = prev_interval;
    let ease_factor = prev_ease_factor;
    let repetitions = prev_repetitions;
    let consecutive_failures = prev_consecutive_failures;

    // Apply Response Time (RT) Dynamic Difficulty adjustment
    // Limit is 6.0 seconds (6000 ms)
    const rtSeconds = response_time ? (response_time / 1000) : 0;
    const rtLimit = 6.0;
    const rtPenalty = Math.min(1.5, Math.max(0, (rtSeconds - rtLimit) / 4.0));
    const adjustedQuality = Math.max(0, quality - rtPenalty);

    if (adjustedQuality >= 3) {
      // Pass
      consecutive_failures = 0;
      if (repetitions === 0) {
        interval = 1;
      } else if (repetitions === 1) {
        interval = 6;
      } else {
        interval = Math.round(interval * ease_factor);
      }
      repetitions += 1;
    } else {
      // Fail (Soft Penalty)
      consecutive_failures += 1;
      // Penalty factor decays with consecutive failures: 0.25 -> 0.125 -> 0.0625 etc.
      const penaltyFactor = 0.25 * Math.pow(0.5, consecutive_failures - 1);
      interval = Math.max(1, Math.round(interval * penaltyFactor));
      repetitions = 0;
    }

    // Update ease factor based on adjusted quality
    ease_factor = ease_factor + (0.1 - (5 - adjustedQuality) * (0.08 + (5 - adjustedQuality) * 0.02));
    if (ease_factor < 1.3) ease_factor = 1.3;

    const next_review_date = new Date();
    next_review_date.setDate(next_review_date.getDate() + interval);

    progress.interval = interval;
    progress.ease_factor = ease_factor;
    progress.repetitions = repetitions;
    progress.consecutive_failures = consecutive_failures;
    progress.next_review_date = next_review_date;

    await progress.save();

    // Log the study session
    await CardStudyLog.create({
      user_id: userId,
      card_id: cardId,
      quality: quality, // Log original user quality choice
      response_time: response_time || 0,
      previous_interval: prev_interval,
      previous_ease_factor: prev_ease_factor,
      previous_repetitions: prev_repetitions,
    });

    res.json(progress);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '서버 오류' });
  }
});

module.exports = router;

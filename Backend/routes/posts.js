const express = require('express');
const { Post, Comment, User } = require('../models');
const { requireAuth } = require('../middlewares/auth');

const router = express.Router();

// Get all posts (optionally filtered by category)
router.get('/', async (req, res) => {
  try {
    const { category } = req.query;
    const where = {};
    if (category && ['free', 'tips', 'inquiries'].includes(category)) {
      where.category = category;
    }

    const posts = await Post.findAll({
      where,
      include: [{ model: User, attributes: ['username'] }],
      order: [['created_at', 'DESC']],
    });

    res.json(posts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '서버 오류' });
  }
});

// Get a single post and its comments
router.get('/:id', async (req, res) => {
  try {
    const post = await Post.findByPk(req.params.id, {
      include: [
        { model: User, attributes: ['username'] },
        {
          model: Comment,
          include: [{ model: User, attributes: ['username'] }],
        },
      ],
      order: [[Comment, 'created_at', 'ASC']],
    });

    if (!post) {
      return res.status(404).json({ error: '게시글을 찾을 수 없습니다.' });
    }

    res.json(post);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '서버 오류' });
  }
});

// Create a post
router.post('/', requireAuth, async (req, res) => {
  try {
    const { title, content, category } = req.body;
    if (!title || !content || !category) {
      return res.status(400).json({ error: '모든 필드를 입력해야 합니다.' });
    }
    if (!['free', 'tips', 'inquiries'].includes(category)) {
      return res.status(400).json({ error: '올바르지 않은 카테고리입니다.' });
    }

    const post = await Post.create({
      title,
      content,
      category,
      user_id: req.user.id,
    });

    res.status(201).json(post);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '서버 오류' });
  }
});

// Delete a post
router.delete('/:id', requireAuth, async (req, res) => {
  try {
    const post = await Post.findByPk(req.params.id);
    if (!post) {
      return res.status(404).json({ error: '게시글을 찾을 수 없습니다.' });
    }
    if (post.user_id !== req.user.id) {
      return res.status(403).json({ error: '권한이 없습니다.' });
    }

    await post.destroy();
    res.json({ message: '게시글이 삭제되었습니다.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '서버 오류' });
  }
});

// Add a comment to a post
router.post('/:id/comments', requireAuth, async (req, res) => {
  try {
    const { content } = req.body;
    if (!content) {
      return res.status(400).json({ error: '댓글 내용을 입력해야 합니다.' });
    }

    const post = await Post.findByPk(req.params.id);
    if (!post) {
      return res.status(404).json({ error: '게시글을 찾을 수 없습니다.' });
    }

    const comment = await Comment.create({
      content,
      post_id: post.id,
      user_id: req.user.id,
    });

    // Fetch comment with user details for immediate client rendering
    const commentWithUser = await Comment.findByPk(comment.id, {
      include: [{ model: User, attributes: ['username'] }],
    });

    res.status(201).json(commentWithUser);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '서버 오류' });
  }
});

// Delete a comment
router.delete('/comments/:commentId', requireAuth, async (req, res) => {
  try {
    const comment = await Comment.findByPk(req.params.commentId);
    if (!comment) {
      return res.status(404).json({ error: '댓글을 찾을 수 없습니다.' });
    }
    if (comment.user_id !== req.user.id) {
      return res.status(403).json({ error: '권한이 없습니다.' });
    }

    await comment.destroy();
    res.json({ message: '댓글이 삭제되었습니다.' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: '서버 오류' });
  }
});

module.exports = router;

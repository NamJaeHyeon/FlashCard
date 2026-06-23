const sequelize = require('../config/db');
const User = require('./User');
const Deck = require('./Deck');
const Card = require('./Card');
const Tag = require('./Tag');
const DeckTag = require('./DeckTag');
const CardProgress = require('./CardProgress');
const CardStudyLog = require('./CardStudyLog');

// User <-> Deck (1:N)
User.hasMany(Deck, { foreignKey: 'user_id', onDelete: 'SET NULL' });
Deck.belongsTo(User, { foreignKey: 'user_id' });

// Deck <-> Card (1:N)
Deck.hasMany(Card, { foreignKey: 'deck_id', onDelete: 'CASCADE' });
Card.belongsTo(Deck, { foreignKey: 'deck_id' });

// Deck <-> Tag (N:M)
Deck.belongsToMany(Tag, { through: DeckTag, foreignKey: 'deck_id' });
Tag.belongsToMany(Deck, { through: DeckTag, foreignKey: 'tag_id' });

// User <-> CardProgress (1:N)
User.hasMany(CardProgress, { foreignKey: 'user_id', onDelete: 'CASCADE' });
CardProgress.belongsTo(User, { foreignKey: 'user_id' });

// Card <-> CardProgress (1:N)
Card.hasMany(CardProgress, { foreignKey: 'card_id', onDelete: 'CASCADE' });
CardProgress.belongsTo(Card, { foreignKey: 'card_id' });

// User <-> CardStudyLog (1:N)
User.hasMany(CardStudyLog, { foreignKey: 'user_id', onDelete: 'CASCADE' });
CardStudyLog.belongsTo(User, { foreignKey: 'user_id' });

// Card <-> CardStudyLog (1:N)
Card.hasMany(CardStudyLog, { foreignKey: 'card_id', onDelete: 'CASCADE' });
CardStudyLog.belongsTo(Card, { foreignKey: 'card_id' });

const Post = require('./Post');
const Comment = require('./Comment');

// User <-> Post (1:N)
User.hasMany(Post, { foreignKey: 'user_id', onDelete: 'CASCADE' });
Post.belongsTo(User, { foreignKey: 'user_id' });

// Post <-> Comment (1:N)
Post.hasMany(Comment, { foreignKey: 'post_id', onDelete: 'CASCADE' });
Comment.belongsTo(Post, { foreignKey: 'post_id' });

// User <-> Comment (1:N)
User.hasMany(Comment, { foreignKey: 'user_id', onDelete: 'CASCADE' });
Comment.belongsTo(User, { foreignKey: 'user_id' });

module.exports = {
  sequelize,
  User,
  Deck,
  Card,
  Tag,
  DeckTag,
  CardProgress,
  CardStudyLog,
  Post,
  Comment,
};

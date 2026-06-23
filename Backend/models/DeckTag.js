const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const DeckTag = sequelize.define('DeckTag', {
  // Bridge table
}, {
  timestamps: false,
});

module.exports = DeckTag;

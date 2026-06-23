const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const CardProgress = sequelize.define('CardProgress', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  // interval in days
  interval: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  ease_factor: {
    type: DataTypes.FLOAT,
    defaultValue: 2.5,
  },
  repetitions: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  consecutive_failures: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
  },
  next_review_date: {
    type: DataTypes.DATE,
    defaultValue: DataTypes.NOW,
  },
}, {
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

module.exports = CardProgress;

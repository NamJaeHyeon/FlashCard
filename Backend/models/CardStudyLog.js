const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const CardStudyLog = sequelize.define('CardStudyLog', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true,
  },
  quality: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  response_time: {
    type: DataTypes.INTEGER,
    allowNull: false, // in milliseconds
  },
  previous_interval: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
  previous_ease_factor: {
    type: DataTypes.FLOAT,
    allowNull: false,
  },
  previous_repetitions: {
    type: DataTypes.INTEGER,
    allowNull: false,
  },
}, {
  timestamps: true,
  createdAt: 'created_at',
  updatedAt: 'updated_at',
});

module.exports = CardStudyLog;

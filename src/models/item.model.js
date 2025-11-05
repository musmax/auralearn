const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Item = sequelize.define(
  'item',
  {
    type: {
      type: DataTypes.ENUM('lecture', 'quiz', 'exercise', 'article'),
    },
    title: {
      type: DataTypes.TEXT,
    },
    articleBody: {
      type: DataTypes.TEXT,
    },
    description: {
      type: DataTypes.TEXT,
    },
    isFree: {
      type: DataTypes.BOOLEAN,
    },
    url: {
      type: DataTypes.TEXT,
    },
    status: {
      type: DataTypes.ENUM('draft', 'published', 'review-ready', 'inReview', 'rejected'),
      defaultValue: 'draft',
      allowNull: false,
    },
    submissionCount: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    noMoreSubmissionAllowed: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    paranoid: true,
  }
);

module.exports = { Item };

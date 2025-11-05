const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const SectionItems = sequelize.define(
  'section_items',
  {
    type: {
      type: DataTypes.ENUM('lecture', 'quiz', 'exercise', 'articleBody'),
    },
    title: {
      type: DataTypes.TEXT,
    },
    articleBody: {
      type: DataTypes.TEXT,
    },
    order: {
      type: DataTypes.INTEGER,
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

module.exports = { SectionItems };

const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const ProgressTracker = sequelize.define(
  'progress_tracker',
  {
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'users', // name of the User table
        key: 'id',
      },
    },
    curriculumId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'curriculums', // name of the Curriculum table
        key: 'id',
      },
    },
    itemId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'section_items', // name of the SectionItems table
        key: 'id',
      },
    },
    completedAt: {
      type: DataTypes.DATE,
      allowNull: false,
      defaultValue: DataTypes.NOW,
    },
  },
  {
    paranoid: true, // soft deletes
    indexes: [
      {
        unique: true,
        fields: ['userId', 'curriculumId', 'itemId'], // One record per user per item
      },
    ],
  }
);

module.exports = { ProgressTracker };
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const CurriculumSection = sequelize.define(
  'curriculum_section',
  {
    order: {
      type: DataTypes.INTEGER,
      // allowNull: false,
    },
    title: {
      type: DataTypes.TEXT,
    },
    isPublished: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
  },
  {
    paranoid: true,
  }
);

module.exports = { CurriculumSection };

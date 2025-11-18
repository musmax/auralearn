const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const { CURRICULUM_STATUS } = require('../utils/constants');
const Curriculum = sequelize.define(
  'curriculum',
  {
    overview: {
      type: DataTypes.TEXT,
    },
    title: {
      type: DataTypes.STRING,
    },
    inOrder: {                             
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: false,                  
      comment: 'If true, items must be completed in sequence'
    },
    status: {
      type: DataTypes.ENUM(
        CURRICULUM_STATUS.DRAFT,
        CURRICULUM_STATUS.SUBMITTED,
        CURRICULUM_STATUS.UNDER_REVIEW,
        CURRICULUM_STATUS.REJECTED,
        CURRICULUM_STATUS.APPROVED,
      ),
      allowNull: false,
      defaultValue: CURRICULUM_STATUS.DRAFT,
      comment: 'Current status of the curriculum in the review process'
    },
  },
  {
    paranoid: true,
  }
);

module.exports = { Curriculum };
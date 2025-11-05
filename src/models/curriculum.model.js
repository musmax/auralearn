const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Curriculum = sequelize.define(
  'curriculum',
  {
    overview: {
      type: DataTypes.TEXT,
    },
    title: {
      type: DataTypes.STRING,
    },
  },
  {
    paranoid: true,
  }
);

module.exports = { Curriculum };

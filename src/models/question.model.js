const { DataTypes } = require('sequelize');
const sequelizePaginate = require('sequelize-paginate');
const { sequelize } = require('../config/database');

const Question = sequelize.define(
  'question',
  {
    body: {
      type: DataTypes.STRING,
    },
    instructions: {
      type: DataTypes.STRING,
    },
    url: {
      type: DataTypes.STRING,
    },
    isActive: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    provideSearchEngine: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    provideCodeEditor: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    duration: {
      type: DataTypes.INTEGER,
    },
    durationType: {
      type: DataTypes.ENUM('day', 'hour', 'minutes'),
    },
    questionType: {
      type: DataTypes.ENUM(
        'multiple-choice-single',
        'multiple-choice-multiple',
        'coding',
        'german',
        'theory',
        'drag-and-drop'
      ),
    },
    displayType: {
      type: DataTypes.ENUM('partial', 'empty'),
    },
    levelOfDifficulty: {
      type: DataTypes.ENUM('very difficult', 'difficult', 'normal', 'simple'),
    },
  },
  {
    paranoid: true,
  }
);

sequelizePaginate.paginate(Question);

module.exports = { Question };

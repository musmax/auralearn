const { DataTypes } = require('sequelize');
const sequelizePaginate = require('sequelize-paginate');
const { sequelize } = require('../config/database');

const QuestionOptions = sequelize.define(
  'question_options',
  {
    body: {
      type: DataTypes.STRING,
    },
    assignedScore: {
      type: DataTypes.INTEGER,
    },
    isCorrect: {
      type: DataTypes.BOOLEAN,
    },
    type: {
      type: DataTypes.ENUM('text', 'image'),
      defaultValue: 'text',
    },
    optionType: {
      type: DataTypes.ENUM('question', 'option'),
      defaultValue: 'option',
    },
    correctOptionId: {
      type: DataTypes.INTEGER,
    },
    explanation: {
      type: DataTypes.TEXT,
    },
  },
  {
    paranoid: true,
  }
);

sequelizePaginate.paginate(QuestionOptions);

module.exports = { QuestionOptions };

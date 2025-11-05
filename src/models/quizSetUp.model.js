const { DataTypes } = require('sequelize');
const sequelizePaginate = require('sequelize-paginate');
const { sequelize } = require('../config/database');

const QuizSetUp = sequelize.define(
  'quiz_set_up',
  {
    quizId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'quiz',
        key: 'id',
      },
    },
    questionId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: {
        model: 'question',
        key: 'id',
      },
    },
  },
  {
    paranoid: true,
  }
);

sequelizePaginate.paginate(QuizSetUp);

module.exports = { QuizSetUp };

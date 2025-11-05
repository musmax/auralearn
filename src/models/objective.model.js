const { DataTypes } = require('sequelize');
const sequelizePaginate = require('sequelize-paginate');
const { sequelize } = require('../config/database');

const Objective = sequelize.define(
  'objectives',
  {
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
    },
  },
  {
    paranoid: true,
  }
);

sequelizePaginate.paginate(Objective);

module.exports = { Objective };

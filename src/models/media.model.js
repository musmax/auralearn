const sequelizePaginate = require('sequelize-paginate');
const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Media = sequelize.define('media', {
  url: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  publicId: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  type: {
    type: DataTypes.ENUM('image', 'video', 'file'),
    allowNull: false,
  },
  title: {
    type: DataTypes.STRING,
  },
});

sequelizePaginate.paginate(Media);

module.exports = { Media };

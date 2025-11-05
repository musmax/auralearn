// const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');
const { DataTypes } = require('sequelize');


const AdditionalMaterial = sequelize.define('additional_material', {
    title: {
        type: DataTypes.TEXT,
        allowNull: false,
    },
    description: {
        type: DataTypes.TEXT,
    },
    url: {
        type: DataTypes.STRING,
    },
});

module.exports = { AdditionalMaterial };

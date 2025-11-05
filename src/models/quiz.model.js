const { DataTypes } = require('sequelize');
const sequelizePaginate = require('sequelize-paginate');
const slugify = require('slugify');
const { sequelize } = require('../config/database');

const Quiz = sequelize.define(
  'quiz',
  {
    title: {
      type: DataTypes.STRING,
      allowNull: false,
    },
    description: {
      type: DataTypes.STRING,
    },
    url: {
      type: DataTypes.STRING,
    },
    isAMustPass: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    passMark: {
      type: DataTypes.FLOAT,
      defaultValue: 50,
    },
    trialThresold: {
      type: DataTypes.INTEGER,
      defaultValue: 3,
    },
    nextTrial: {
      type: DataTypes.INTEGER,
      defaultValue: 100, // in minutes
    },
    duration: {
      type: DataTypes.INTEGER,
      defaultValue: 10, // in hours
    },
    durationType: {
      type: DataTypes.ENUM('day', 'hour', 'minutes'),
    },
    slug: {
      type: DataTypes.STRING,
      unique: true,
    },
    isLocked: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    isDisabled: {
      type: DataTypes.BOOLEAN,
      defaultValue: false,
    },
    testStarts: {
      type: DataTypes.DATE,
    },
    endDate: {
      type: DataTypes.DATE,
    },
    logo: {
      type: DataTypes.STRING,
    },
    testIntroUrl: {
      type: DataTypes.STRING,
    },
    status: {
      type: DataTypes.ENUM('published', 'unpublished'),
      defaultValue: 'unpublished',
    },
    viewResult: {
      type: DataTypes.BOOLEAN,
    },
    
  },
  {
    paranoid: true,
  }
);

const generateUniqueSlug = async (baseSlug, count) => {
  const slug = count === 0 ? baseSlug : `${baseSlug}-${count}`;
  const existingQuiz = await Quiz.findOne({ where: { slug } });

  if (!existingQuiz) {
    return slug;
  }

  return generateUniqueSlug(baseSlug, count + 1);
};

Quiz.beforeCreate(async (quiz) => {
  const baseSlug = slugify(quiz.title, { lower: true });
  const uniqueSlug = await generateUniqueSlug(baseSlug, 0);

  // Make a copy of the 'quiz' parameter before modifying its properties
  const quizCopy = { ...quiz };
  quizCopy.slug = uniqueSlug;

  // Now, update the original 'quiz' parameter
  Object.assign(quiz, quizCopy);
});

sequelizePaginate.paginate(Quiz);

module.exports = { Quiz };

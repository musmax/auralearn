/* eslint-disable camelcase */
const httpStatus = require('http-status');
const { Op } = require('sequelize');
const ApiError = require('../utils/ApiError');
const { Curriculum } = require('../models/curriculum.model');
const { CurriculumSection } = require('../models/curriculumSection.model');
const { SectionItems } = require('../models/sectionItem.model');
const { AdditionalMaterial } = require('../models/additionalMaterial.model');
const { Item } = require('../models/item.model');
const logger = require('../config/logger');
const { Quiz } = require('../models/quiz.model');
const { Question } = require('../models/question.model');
const { QuestionOptions } = require('../models/questionOptions.model');
const { buildWhereCondition } = require('../utils/FilterSort');
const { Objective } = require('../models/objective.model');
const { sequelize } = require('../config/database');
const { QuizSetUp } = require('../models/quizSetUp.model');
const { ProgressTracker } = require('../models/progressTracker.model');

/**
 * @typedef {Object} CreateCurriculumObject
 * @property {string} overview
 * @property {number} courseId
 */

/**
 * @typedef {Object} curriculumSectionItemObject
 * @property {number} curriculum_section_id
 * @property {string} title
 * @property {string} description
 * @property {number} order
 * @property {boolean} isFree
 * @property {boolean} isPublished
 * @property {Object[]} items
 */

/**
 * @typedef {Object} CurriculumSection
 * @property {Object[]} CurriculumSection
 * @property {string} CurriculumSection[].title
 * @property {number} CurriculumSection[].order
 * @property {boolean} CurriculumSection[].isPublished
 * @property {Object[]} CurriculumSection[].curriculumSectionItems
 * @property {string} CurriculumSection[].curriculumSectionItems[].type - 'lecture' | 'quiz'
 * @property {number} CurriculumSection[].curriculumSectionItems[].order
 * @property {boolean} CurriculumSection[].curriculumSectionItems[].isFree
 * @property { LectureObject | QuizObject } curriculumSection[].curriculumSectionItems[].item
 * @property {SectionAttachmentObject[]} curriculumSection[].curriculumSectionItems[].sectionAttachments
 */

/**
 * Create a curriculum
 * @param {CreateCurriculumObject}
 * @param {number} createdBy
 * @param { number} courseId
 */
const createCurriculum = async (curriculumObject, createdBy) => {
  // check if the course already have an already existing curriculum
  const curriculumExist = await Curriculum.findOne({
    where: {
      title: curriculumObject.title,
    },
  });

  if (curriculumExist) {
    throw new ApiError(httpStatus.NOT_ACCEPTABLE, 'Curriculum already exists');
  }

  return Curriculum.create({ ...curriculumObject, createdBy });
};

/**
 * Get a curriculum by id
 * @param {number} id
 * @returns {Promise<CreateCurriculumObject}
 */
const getCurriculumById = async (id) => {
  const curriculum = await Curriculum.findByPk(id, {
    include: [
      {
        association: 'CurriculumSection',
        include: [
          {
            association: 'CurriculumSectionObjectives',
          },
          {
            association: 'CurriculumSectionAdditionalMaterial'
          },
          {
            association: 'CurriculumSectionItem',
            include: [
              {
                association: 'SectionItemsObjectives'
              },
              {
                association: 'SectionItemAdditionalMaterial',
              },
              {
                association: 'SectionItemQuiz',
                include: [
                  {
                    association: 'quizQuestions',
                    include: [
                      {
                        association: 'question',
                        include: [
                          {
                            association: 'QuestionOptions',
                            attributes: ['body', 'id', 'isCorrect', 'assignedScore', 'type', 'optionType', 'explanation'],
                          },
                        ],
                      },
                    ],
                  },
                ],
              }
            ],
          },
        ],
      },
    ],
  });

  if (!curriculum) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Curriculum not found');
  }
  return curriculum;
};

/**
 * Update curriculum by id (with status check)
 * @param {number} id
 * @param {Object} curriculumObject
 * @param {number} userId
 * @returns {Promise<Object>}
 */
const updateCurriculumById = async (id, curriculumObject, userId) => {
  const curriculum = await Curriculum.findByPk(id);
  
  if (!curriculum) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Curriculum not found');
  }
  if (curriculum.createdBy !== userId) {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      'You can only edit curricula that you created'
    );
  }
  if (curriculum.status !== 'draft' && curriculum.status !== 'rejected') {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      `Cannot edit curriculum with status: ${curriculum.status}. You can only edit curricula with 'draft' or 'rejected' status.`
    );
  }

  // If curriculum was rejected and is being edited, set back to draft
  if (curriculum.status === 'rejected') {
    curriculum.status = 'draft';
  }

  Object.assign(curriculum, curriculumObject);
  await curriculum.save();
  
  return curriculum;
};

/**
 * create curriculum section without attachment
 * @param {curriculumId}
 * @returns {Promise<Object>} curriculumSectionObject
 */
const curriculumSection = async (curriculumSectionBody) => {
  // initiate transaction
  const transaction = await sequelize.transaction();
  try {
    // code
    const { curriculumId, attachments, objectiveIds } = curriculumSectionBody;
    // verify that the curriculum exist
    const curriculumExist = await Curriculum.findByPk(curriculumId);
    if (!curriculumExist) {
      throw new ApiError(httpStatus.NOT_FOUND, 'curriculum not found');
    }
    // create the section
    const section = await CurriculumSection.create({ ...curriculumSectionBody, curriculum_id: curriculumId }, { transaction });
    // create attachment
    if (attachments) {
      await attachments.map(async (index) => {
        await AdditionalMaterial.create({ ...index, curriculumSectionId: section.id }, { transaction });
      });
    }

    if (objectiveIds) {
      await section.setCurriculumSectionObjectives(objectiveIds, { transaction });
    }
    // commit transaction
    await transaction.commit();
    return section;
  } catch (error) {
    // rollback transaction
    await transaction.rollback();
    throw error;
  }
};

/**
 * Get a curriculum section by id
 * @param {number} id
 * @returns {Promise<CreateCurriculumObject}
 */
const getCurriculumSectionById = async (id) => {
  const section = await CurriculumSection.findByPk(id, {
    include: [
      {
        association: 'CurriculumSectionItem',
        include: [
          {
            association: 'SectionItemsObjectives',
          },
          {
            association: 'SectionItemAdditionalMaterial',
          },
          {
            association: 'SectionItemQuiz',
            include: [
              {
                association: 'QuizQuestions',
              },
            ],
          },
          {
            association: 'SectionItemQuestions',
          },
        ],
      },
    ],
  });
  if (!section) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Curriculum section not found');
  }
  return section;
};

/**
 * Update curriculum by id
 * @param {number} id
 * @returns {Promise<CreateCurriculumObject}
 */
//This is Mr Musa's code. I left it in comments in case we need to refer to it later.
/**const updateCurriculumSectionById = async (id, curriculumSectionObject) => {
  const sectionItem = await CurriculumSection.findByPk(id);
  if (!sectionItem) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Section not found');
  }
  Object.assign(sectionItem, curriculumSectionObject);
  await sectionItem.save();
  return sectionItem;
};**/
/**
 * Update curriculum section by id
 * @param {number} id
 * @param {Object} curriculumSectionObject
 * @returns {Promise<Object>}
 */
const updateCurriculumSectionById = async (id, curriculumSectionObject) => {
  const sectionItem = await CurriculumSection.findByPk(id, {
    include: [
      {
        association: 'CurriculumSection', // This gets the parent Curriculum
        attributes: ['id', 'status'],
      },
    ],
  });
  
  if (!sectionItem) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Section not found');
  }

  // Check if parent curriculum exists and get its status
  if (!sectionItem.CurriculumSection) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Parent curriculum not found');
  }

  // SIMPLE STATUS CHECK
  if (sectionItem.CurriculumSection.status !== 'draft' && sectionItem.CurriculumSection.status !== 'rejected') {
    throw new ApiError(
      httpStatus.FORBIDDEN,
      `Cannot edit section when parent curriculum status is: ${sectionItem.CurriculumSection.status}. You can only edit when curriculum is 'draft' or 'rejected'.`
    );
  }

  Object.assign(sectionItem, curriculumSectionObject);
  await sectionItem.save();
  return sectionItem;
};

/**
 * create curriculum section without attachment
 * @param {curriculumId}
 * @returns {Promise<Object>} curriculumSectionObject
 */
const curriculumSectionItem = async (curriculumSectionItemBody) => {
  const transaction = await sequelize.transaction();
  try {
    const { curriculumSectionId, items } = curriculumSectionItemBody;

    // Verify that the curriculum section exists
    const section = await CurriculumSection.findByPk(curriculumSectionId);
    if (!section) {
      throw new ApiError(httpStatus.NOT_FOUND, 'Section not found');
    }

    // Create all items in parallel
    const createdItems = await Promise.all(
      items.map(async (item) => {
        const { objectiveIds, additionalMaterial, ...rest } = item;
        // Determine the type of the item
        let sectionItem;
        if (item.type === 'quiz') {
          // Create the quiz
          const quiz = await Quiz.create(
            {
              title: item.title,
            },
            { transaction }
          );
          sectionItem = await SectionItems.create(
            {
              ...rest,
              curriculum_section_id: curriculumSectionId,
              quizId: quiz.id,
            },
            { transaction }
          );
        } else {
          sectionItem = await SectionItems.create(
            {
              ...rest,
              curriculum_section_id: curriculumSectionId,
            },
            { transaction }
          );
        }

        // Set objectives if provided
        if (objectiveIds && objectiveIds.length > 0) {
          await sectionItem.setSectionItemsObjectives(objectiveIds, { transaction });
        }

        // Create additional materials if provided
        if (additionalMaterial && additionalMaterial.length > 0) {
          await Promise.all(
            additionalMaterial.map(async (material) => {
              await AdditionalMaterial.create(
                { ...material, sectionItemId: sectionItem.id },
                { transaction }
              );
            })
          );
        }

        return sectionItem;
      })
    );

    // Commit transaction
    await transaction.commit();
    return {
      section,
      items: createdItems,
    };
  } catch (error) {
    // Rollback transaction
    await transaction.rollback();
    throw error;
  }
};

/**
 * Get a curriculum section by id
 * @param {number} id
 * @returns {Promise<CreateCurriculumObject}
 */
const getCurriculumSectionItemsById = async (id) => {
  const section = await SectionItems.findByPk(id, {
    include: [
      {
        association: 'SectionItemsObjectives',
      },
      {
        association: 'SectionItemAdditionalMaterial',
      },
      {
        association: 'SectionItemQuiz',
        include: [
          {
            association: 'QuizQuestions',
          },
        ],
      },
      {
        association: 'SectionItemQuestions',
      },
    ],
  });
  if (!section) {
    throw new ApiError(httpStatus.NOT_FOUND, 'section item not found');
  }
  return section;
};

/**
 * Update curriculum by id
 * @param {number} id
 * @returns {Promise<CreateCurriculumObject}
 */
const updateCurriculumSectionItemById = async (id, curriculumSectionObject, currentUser) => {
  const sectionItem = await SectionItems.findByPk(id, {
    include: [
      {
        association: 'CurriculumSectionItem',
        attributes: ['curriculum_id'],
        include: [
          {
            association: 'CurriculumSection',
            attributes: ['courseId'],
          },
        ],
      },
    ],
  });
  const sectionItemData = {
    type: sectionItem.type,
    title: sectionItem.title,
    order: sectionItem.order,
    description: sectionItem.description,
    isFree: sectionItem.isFree,
    url: sectionItem.url,
    submissionCount: 0,
    noMoreSubmissionAllowed: 0,
  };
  const course = await Course.findByPk(sectionItem.CurriculumSectionItem.CurriculumSection.courseId);
  // Check the course status
  if (course.status === 'review-ready') {
    throw new ApiError(httpStatus.NOT_ACCEPTABLE, 'You cannot edit an item for a course you have submitted for review.');
  }
  if (course.status === 'inReview') {
    throw new ApiError(httpStatus.NOT_ACCEPTABLE, 'You cannot edit an item for a course currently in review');
  }
  if (sectionItem.status === 'review-ready') {
    throw new ApiError(httpStatus.NOT_ACCEPTABLE, 'Sorry!! you cannot edit an item you already submit for review');
  }
  if (sectionItem.status === 'inReview') {
    throw new ApiError(httpStatus.NOT_ACCEPTABLE, 'Sorry!! you cannot edit an item in review');
  }
  // lets see if we are to update the shadow
  if (sectionItem.status === 'published' || sectionItem.status === 'rejected') {
    // Find the shadow associated with the section item
    const shadow = await Shadow.findOne({ where: { sectionItemId: sectionItem.id } });
    if (shadow) {
      await shadow.update({
        hasBeenApproved: false,
        title: curriculumSectionObject.title ? curriculumSectionObject.title : shadow.title,
        order: curriculumSectionObject.order ? curriculumSectionObject.order : shadow.order,
        description: curriculumSectionObject.description ? curriculumSectionObject.description : shadow.description,
        isFree: curriculumSectionObject.isFree ? curriculumSectionObject.isFree : shadow.isFree,
        url: curriculumSectionObject.url ? curriculumSectionObject.url : shadow.url,
        articleBody: curriculumSectionObject.articleBody ? curriculumSectionObject.articleBody : shadow.articleBody,
        status: 'draft'
      }); // Update and save in one step

      console.log('musa onject', curriculumSectionObject);
      console.log('ojo ', curriculumSectionObject.additionalMaterial);
      // Update additionalMaterials if they exist
      if (curriculumSectionObject.additionalMaterials != null) {
        await shadow.setMediaShadow(curriculumSectionObject.additionalMaterials);
      }
      // Update itemObjectives if they exist
      // Ensure itemObjectives are properly formatted as IDs
      if (curriculumSectionObject.itemObjectives != null) {
        if (curriculumSectionObject.itemObjectives.length > 0) {
          const objectiveIds = await Promise.all(
            curriculumSectionObject.itemObjectives.map(async (obj) => {
              if (obj.id) {
                return obj.id;
              }
              // Otherwise, find or create the objective and get its ID
              const [objective] = await Objective.findOrCreate({
                where: { title: obj.title },
                defaults: obj,
              });
              return objective.id;
            })
          );

          await shadow.setShadowObjectives(objectiveIds);
        }
      }

      return 'okay';
    }

    return null;
  }
  if (course.status === 'published' && sectionItem.status !== 'published') {
    Object.assign(sectionItem, curriculumSectionObject);
    await sectionItem.save();
    if (curriculumSectionObject.itemObjectives) {
      // filter out objectives payloads to sort out new ones and updatables
      const newObjectives = curriculumSectionObject.itemObjectives.filter((index) => !index.id);

      const updatableObjectives = curriculumSectionObject.itemObjectives.filter((index) => index.id);

      // create new objectives
      await Promise.all(
        newObjectives.map(async (index) => {
          const objective = await Objective.create({
            title: index.title,
            curriculumId: sectionItem.CurriculumSectionItem.CurriculumSection.id,
            userId: currentUser,
          });
          await objective.addItemObjectives(sectionItem.id);
        })
      );

      // update existing objectives
      await Promise.all(
        updatableObjectives.map(async (index) => {
          await Objective.update({ title: index.title }, { where: { id: index.id } });
        })
      );
    }
    return {
      sectionItem,
    };
  }
  if (course.status === 'published') {
    return {
      sectionItem,
      sectionItemData,
      curriculumSectionObject,
      courseId: sectionItem.CurriculumSectionItem.CurriculumSection.courseId,
      educatorId: currentUser,
    };
  }
  Object.assign(sectionItem, curriculumSectionObject);
  await sectionItem.save();
  if (curriculumSectionObject.itemObjectives) {
    // filter out objectives payloads to sort out new ones and updatables
    const newObjectives = curriculumSectionObject.itemObjectives.filter((index) => !index.id);

    const updatableObjectives = curriculumSectionObject.itemObjectives.filter((index) => index.id);

    // create new objectives
    await Promise.all(
      newObjectives.map(async (index) => {
        const existingObjective = await Objective.findOne({
          where: {
            title: index.title,
            curriculumId: sectionItem.CurriculumSectionItem.curriculum_id,
            userId: currentUser,
          },
        });

        if (existingObjective) {
          await existingObjective.addItemObjectives(sectionItem.id);

          return;
        }

        const objective = await Objective.create({
          title: index.title,
          curriculumId: sectionItem.CurriculumSectionItem.curriculum_id,
          userId: currentUser,
        });
        await objective.addItemObjectives(sectionItem.id);
      })
    );

    // update existing objectives
    await Promise.all(
      updatableObjectives.map(async (index) => {
        await Objective.update({ title: index.title }, { where: { id: index.id } });
      })
    );
  }
  return {
    sectionItem,
  };
};

/**
 * Create curriculum section item
 * @param {curriculumSectionItemObject} curriculumSectionItemObject
 * @returns {Promise<Object>}
 */
const createCurriculumSectionItem = async (curriculumSectionItemObject, currentUser) => {
  const { curriculumSectionId, additionalMaterials, itemObjectives, ...rest } = curriculumSectionItemObject;
  // lets get the course
  const curriculumSections = await CurriculumSection.findByPk(curriculumSectionId, {
    include: [
      {
        association: 'CurriculumSection',
        attributes: ['id', 'overview', 'courseId', 'createdBy'],
      },
      {
        association: 'CurriculumSectionItem',
        attributes: ['id', 'title', 'order'],
      },
    ],
  });

  // get course and select only isPaid attribute
  const courseData = await Course.findByPk(curriculumSections.CurriculumSection.courseId, { attributes: ['isPaid'] });

  if (courseData.isPaid === false) {
    // lets get all the items and ensure that u cannot add more than 5 items at most
    if (curriculumSections.CurriculumSectionItem.length >= 3) {
      throw new ApiError(
        httpStatus.NOT_ACCEPTABLE,
        'Sorry you have reach your limitation for items you can add for a free course'
      );
    }
  }
  // Verify that the curriculum section exists
  await getCurriculumSectionById(curriculumSectionId);
  if (curriculumSectionItemObject.type === 'quiz') {
    // Create the section item
    const sectionItem = await SectionItems.create({
      ...rest,
      curriculum_section_id: curriculumSectionId,
    });
    // lets set the additional material
    if (additionalMaterials) {
      await sectionItem.setAdditionalMaterials(additionalMaterials);
    }
    // instantiate the quiz
    await Quiz.create({
      title: curriculumSectionItemObject.title,
      sectionItemsId: sectionItem.id,
      createdBy: currentUser,
    });
    return getCourseById(curriculumSections.CurriculumSection.courseId);
  }
  // Create the section item
  const sectionItem = await SectionItems.create({
    ...rest,
    curriculum_section_id: curriculumSectionId,
    createdBy: currentUser,
  });
  // lets set the additional material
  if (additionalMaterials) {
    await sectionItem.setAdditionalMaterials(additionalMaterials);
  }
  // notify the reviewer if this is a new item
  // await notifyReviewerForNewItem(curriculumSectionId);
  if (itemObjectives) {
    const existingRecord = await Objective.findOne({
      where: {
        title: itemObjectives.title,
        curriculumId: curriculumSections.CurriculumSection.id,
        userId: curriculumSections.CurriculumSection.createdBy,
      },
    });
    if (!existingRecord) {
      // lets create the objective
      const objective = await Objective.create({
        title: itemObjectives.title,
        curriculumId: curriculumSections.CurriculumSection.id,
        userId: curriculumSections.CurriculumSection.createdBy,
      });
      await objective.addItemObjectives(sectionItem.id);
    }
  }

  return getCourseById(curriculumSections.CurriculumSection.courseId);
};

const getQuizById = async (id) => {
  const quiz = await QuizSetUp.findAll({
    where: { quizId: id },
    include: [
      {
        association: 'question',
        include: [
          {
            association: 'QuestionOptions',
            attributes: ['body', 'id'],
          },
        ],
      },
      {
        association: 'quizQuestions',
        attributes: ['id'],
      },
    ],
  });
  if (!quiz || quiz.length === 0) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Quiz not found');
  }
  return quiz;
};

const updateQuizById = async (quizBody, id) => {
  const { testCategories, grading } = quizBody;
  const quiz = await Quiz.findByPk(id, {
  });
  Object.assign(quiz, quizBody);
  await quiz.save();
  return { quiz };
};

/**
 * create a question Bank
 */
const createQuestionBank = async (questionBankBody, currentUser) => {
  // Array to store the created questions
  const createdQuestions = await Promise.all(
    questionBankBody.map(async (question) => {
      const createdQuestion = await Question.create({ ...question, createdBy: currentUser });
      // create the options for the question
      await Promise.all(
        question.options.map(async (option) => {
          await QuestionOptions.create({ ...option, questionId: createdQuestion.id });
        })
      );
      return question;
    })
  );

  return createdQuestions;
};

/**
 * get all your questions in the bank
 */
const getMyQuestions = async (filter, options, currentUser) => {
  const { docs, pages, total } = await Question.paginate({
    where: buildWhereCondition({
      ...filter,
      createdBy: currentUser,
      isActive: true,
      // body: { [Op.like]: %${filter.body}% },
    }),
    include: [
      // option
      {
        association: 'QuestionOptions',
      },
    ],
    ...options,
  });
  return {
    questions: docs,
    pagination: {
      limit: options.paginate,
      page: options.page,
      totalResults: total,
      totalPages: pages,
    },
  };
};
/**
 * get all your questions in the bank
 */
const getMyQuestionsById = async (id) => {
  const question = await Question.findByPk(id, {
    include: [
      {
        association: 'QuestionOptions',
      },
    ],
  });
  if (!question) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Question not found');
  }
  return question;
};

const updateQuestionById = async (questionBody, id) => {
  const quiz = await getMyQuestionsById(id);
  Object.assign(quiz, questionBody);
  await quiz.save();
  return quiz;
};

const createQuizSection = async (quizSectionBody) => {
  const { quizId, sectionsBody } = quizSectionBody;
  // Verify that the curriculum section exists
  await getQuizById(quizId);
  // Create the section item
  const quizSection = await Promise.all(
    sectionsBody.map(async (section) => {
      await QuizSection.create({
        ...section,
        quizId,
      });
    })
  );
  return quizSection;
};

const getAllQuizSections = async (id) => {
  const quizeSection = await QuizSection.findAll({ where: { quizId: id } });
  return quizeSection;
};

const setUpTheQuiz = async (setUpBody) => {
  // eslint-disable-next-line camelcase
  const { quizId, question_setUp } = setUpBody;
  
  // Validate that the quiz exists before starting transaction
  await validateQuiz(quizId);
  
  const transaction = await sequelize.transaction();
  try {
    const results = await Promise.all(
      question_setUp.map(async (setUp) => {
        await getMyQuestionsById(setUp.questionId);
        const foundQuizQuestion = await QuizSetUp.findOne({ 
          where: { quizId, questionId: setUp.questionId }, 
          transaction 
        });
        // update or create the quiz setup
        // Only use quizId and questionId as those are the only fields in the table
        const quizSetUpData = {
          quizId,
          questionId: setUp.questionId,
        };
        if (foundQuizQuestion) {
          await QuizSetUp.update(
            quizSetUpData, 
            { where: { quizId, questionId: setUp.questionId }, transaction }
          );
          // Reload to get updated values
          await foundQuizQuestion.reload({ transaction });
          return foundQuizQuestion;
        } else {
          const created = await QuizSetUp.create(quizSetUpData, { transaction });
          return created;
        }
      })
    );
    // Commit transaction
    await transaction.commit();
    return results;
  } catch (error) {
    await transaction.rollback();
    throw error;
  }
};

const updateTheQuizSetUp = async (setUpBody) => {
  // eslint-disable-next-line camelcase
  const { quizId, questionId, objectiveId, relatedMaterialId } = setUpBody;
  const question = await getMyQuestionsById(questionId);
  if (!question) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Question not found');
  }
  const quiz = await Quiz.findByPk(quizId);
  if (!quiz) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Quiz not found');
  }
  const record = await QuizSetUp.findOne({ where: { quizId, questionId } });
  await record.update({ quizId, questionId });
  if (objectiveId) {
    await question.update({ objectiveId });
  }
  if (relatedMaterialId) {
    await question.setQuestion_related_materials(relatedMaterialId);
  }
};

const TakeTheQuiz = async (setUpBody, currentUser) => {
  try {
    // lets ensure that the quiz is categorised into one category atleast
    // const gradingRecords = await Grading.findAll({ where: { quizId: setUpBody.quizId } });
    // const categorisedQuiz = gradingRecords.filter((index) => index.questionCategoryId !== null);
    // if (categorisedQuiz.length === 0) {
    //   throw new ApiError(httpStatus.NOT_FOUND, 'Quiz need to be categorised to atleast one category by an educator');
    // }
    // Check if the quiz exists
    const quiz = await Quiz.findByPk(setUpBody.quizId);
    // get the curriculumSection from the section item
    const sectionItem = await SectionItems.findByPk(quiz.sectionItemsId);
    // Create the attempt for the quiz
    const attempt = await Attempt.create({
      quizId: setUpBody.quizId,
      studentId: currentUser,
    });
    console.log('quiz is good', JSON.stringify(quiz));
    // Get all of the questions in this Quiz and shuffle them up
    await Promise.all(
      setUpBody.question_response.map(async (setUp) => {
        try {
          // Check if the question exists in the given quizSection
          const question = await getMyQuestionsById(setUp.questionId);
          const objectiveObject = await QuizSetUp.findOne({ where: { quizId: quiz.id, questionId: question.id } });
          // Set the options to their questions
          await Promise.all(
            setUp.optionIds.map(async (optionId) => {
              const option = await QuestionOptions.findByPk(optionId);
              if (!option) {
                throw new Error(`Option with ID ${optionId} not found.`);
              }
              // Create the response for the user's choice
              await QuestionUserOptionsResponse.create({
                quizId: setUpBody.quizId,
                questionId: question.id,
                questionOptionsId: option.id,
                studentId: currentUser,
                AttemptId: attempt.id,
                questionCategoryId: question.questionCategoryId,
                objectiveId: objectiveObject.objectiveId ? objectiveObject.objectiveId : null,
                score: option.isCorrect ? option.assignedScore : 0,
              });
            })
          );
        } catch (error) {
          console.log('error is happening', error);
          return;
          // throw new ApiError(error);
        }
      })
    );
    console.log('promise get work');
    const takerRecord = await QuestionUserOptionsResponse.findAll({
      where: {
        studentId: currentUser,
        quizId: setUpBody.quizId,
        isShown: false,
      },
    });
    const totalScoreAvailable = await takerRecord.reduce(async (accPromise, record) => {
      const acc = await accPromise;
      const option = await QuestionOptions.findByPk(record.questionOptionsId);
      const scores = option.assignedScore + acc;
      return scores;
    }, Promise.resolve(0));
    const totalUserScoreAvailable = takerRecord.reduce((acc, record) => {
      const scores = record.score + acc;
      return scores;
    }, 0);
    const userGrade = (totalUserScoreAvailable * 100) / totalScoreAvailable;

    console.log('user score', userGrade);
    // lets get the questionCategory of the quiz taken
    const categoryData = (await Grading.findAll({ where: { quizId: quiz.id } })).filter(
      (index) => index.questionCategoryId !== null
    );
    const objectiveData = (await Grading.findAll({ where: { quizId: quiz.id } })).filter(
      (index) => index.objectiveId !== null
    );
    // lets now map through the category and grade it
    const categoryResult = await Promise.all(
      categoryData.map(async (category) => {
        const takerRecordPerCategory = await QuestionUserOptionsResponse.findAll({
          where: {
            studentId: currentUser,
            quizId: setUpBody.quizId,
            isShown: false,
            questionCategoryId: category.questionCategoryId,
          },
        });

        const totalUserScoreAvailableCategory = takerRecordPerCategory.reduce((acc, record) => {
          const scores = record.score + acc;
          return scores;
        }, 0);
        const userGradeCategory = (totalUserScoreAvailableCategory * 100) / totalScoreAvailable;
        const quizCat = await QuestionCategories.findByPk(category.questionCategoryId);
        const categoryPassMark = category.passPercentage;
        let hasPassed;
        if (categoryPassMark === null) {
          hasPassed = null;
        } else if (userGradeCategory < categoryPassMark) {
          hasPassed = false;
        } else {
          hasPassed = true;
        }
        // Return an object with categoryId and userGradeCategory
        return {
          categoryId: category.questionCategoryId,
          categoryName: quizCat.title,
          score: userGradeCategory,
          hasPassed,
          isAMustPass: category.isAMustPass,
          categoryPassMark,
        };
      })
    );
    const requiredCategoryDoneByUser = categoryResult.filter((index) => index.isAMustPass === true);
    const passedRequiredCategoryByUser = requiredCategoryDoneByUser.filter((index) => index.hasPassed === true);
    const mustPassedConfiguredCategory = categoryData.filter((index) => index.isAMustPass);
    if (categoryData && (objectiveData === undefined || objectiveData === null)) {
      const alreadyTaken = await QuizUser.findOne({ where: { quizId: quiz.id, userId: currentUser } });
      let hasPassed;
      let grade;
      let pointer;
      if (!alreadyTaken) {
        await Promise.all([
          ...categoryResult.map(async (index) => {
            const recordCategory = await QuizUser.create({
              userId: currentUser,
              quizId: quiz.id,
              categoryId: index.categoryId,
              yourScore: index.score,
              setScore: index.categoryPassMark,
              type: 'category',
              isAMustPass: index.isAMustPass,
            });

            // Record this in the log
            await QuizLog.create({
              quizUserId: recordCategory.id,
              userId: currentUser,
              quizId: quiz.id,
              categoryId: index.categoryId,
              yourScore: index.score,
              setScore: index.categoryPassMark,
              type: 'category',
              isAMustPass: index.isAMustPass,
            });
          }),
        ]);
        // lets see if the user has fulfilled all necessary requirement to move forward or not.
        /**
         * if the quiz is a must pass, and you fail it obviously you are going no where
         * if the quiz is not a must pass but you fail one or more required category or objective then you are going no where
         */
        // lets see if the quiz has breakdown with required
        if (mustPassedConfiguredCategory.length >= 1) {
          if (mustPassedConfiguredCategory.length !== passedRequiredCategoryByUser.length) {
            hasPassed = false;
            grade = 'below-average';
            pointer = false;
          }
        }
      }
      if (alreadyTaken) {
        // lets see if the user has passed the quiz before

        await Promise.all([
          ...categoryResult.map(async (index) => {
            await QuizUser.update(
              {
                userId: currentUser,
                quizId: quiz.id,
                categoryId: index.categoryId,
                yourScore: index.score,
                setScore: index.categoryPassMark,
                type: 'category',
                isAMustPass: index.isAMustPass,
              },
              { where: { userId: currentUser, quizId: quiz.id, categoryId: index.categoryId } }
            );

            // Fetch the updated record
            const updatedRecordCategory = await QuizUser.findOne({
              where: { userId: currentUser, quizId: quiz.id, categoryId: index.categoryId },
            });

            // Record this in the log
            await QuizLog.create({
              quizUserId: updatedRecordCategory.id,
              userId: currentUser,
              quizId: quiz.id,
              categoryId: index.categoryId,
              yourScore: index.score,
              setScore: index.categoryPassMark,
              type: 'category',
              isAMustPass: index.isAMustPass,
            });
          }),
        ]);

        /**
         * if user has already previously passed the quiz then let move forward irrespective of what happened
         */

        const latestRecordResult = await QuizResult.findOne({
          where: { quizId: quiz.id, studentId: currentUser },
          order: [['createdAt', 'DESC']], // Sorting by createdAt in descending order to get the latest record
        });
        if (latestRecordResult.grade === 'above-average') {
          return {
            totalScore: totalScoreAvailable,
            yourScore: totalUserScoreAvailable,
            percentage: userGrade,
            breakdown: {
              scorePerCategory: categoryResult,
              // scorePerObjective: objectiveResult,
            },
            grade: 'above-average',
            hasPassed: true,
            sectionItemId: sectionItem.id,
            quiz: {
              isAMustPass: quiz.isAMustPass,
              trialThresold: quiz.trialThresold,
              nextTrial: quiz.nextTrial,
            },
          };
        }

        // lets see if the user has fulfilled all necessary requirements to move forward or not.
        /**
         * if the quiz is a must pass, and you fail it obviously you are going nowhere
         * if the quiz is not a must pass but you fail one or more required categories or objectives then you are going nowhere
         */

        // lets see if the quiz has a breakdown with required
        if (mustPassedConfiguredCategory.length >= 1) {
          if (mustPassedConfiguredCategory.length !== passedRequiredCategoryByUser.length) {
            hasPassed = false;
            grade = 'below-average';
            pointer = false;
          }
        }
      }
      if (pointer === false) {
        grade = 'below-average';
        hasPassed = false;
      } else {
        pointer = true;
        if (quiz.isAMustPass === true) {
          if (userGrade < quiz.passMark) {
            hasPassed = false;
            grade = 'below-average';
          } else {
            grade = 'above-average';
            hasPassed = true;
          }
        } else {
          grade = 'above-average';
          hasPassed = true;
        }
      }

      // lets record the quiz in the result model
      await QuizResult.create({
        quizId: setUpBody.quizId,
        studentId: currentUser,
        totalScore: totalUserScoreAvailable,
        grade,
        curriculum_section_id: sectionItem.curriculum_section_id,
        attemptId: attempt.id,
      });
      // Update the isShown field to true for the records
      await QuestionUserOptionsResponse.update(
        { isShown: true },
        {
          where: {
            studentId: currentUser,
            quizId: setUpBody.quizId,
            isShown: false,
          },
        }
      );

      return {
        totalScore: totalScoreAvailable,
        yourScore: totalUserScoreAvailable,
        percentage: userGrade,
        breakdown: {
          scorePerCategory: categoryResult,
          // scorePerObjective: objectiveResult,
        },
        grade,
        hasPassed,
        sectionItemId: sectionItem.id,
        quiz: {
          isAMustPass: quiz.isAMustPass,
          trialThresold: quiz.trialThresold,
          nextTrial: quiz.nextTrial,
        },
      };
    }
    const objectiveResult = await Promise.all(
      objectiveData.map(async (objective) => {
        const takerRecordPerCategory = await QuestionUserOptionsResponse.findAll({
          where: {
            studentId: currentUser,
            quizId: setUpBody.quizId,
            isShown: false,
            objectiveId: objective.objectiveId,
          },
        });

        const totalUserScoreAvailableObjective = takerRecordPerCategory.reduce((acc, record) => {
          const scores = record.score + acc;
          return scores;
        }, 0);
        const userGradeObjective = (totalUserScoreAvailableObjective * 100) / totalScoreAvailable;
        const quizObj = await Objective.findByPk(objective.objectiveId);
        let hasPassed;
        const objectivePassMark = objective.passPercentage;
        if (objectivePassMark === null) {
          hasPassed = null;
        } else if (userGradeObjective < objectivePassMark) {
          hasPassed = false;
        } else {
          hasPassed = true;
        }

        // Return an object with categoryId and userGradeObjective
        return {
          objectiveId: objective.objectiveId,
          objectiveName: quizObj.title,
          score: userGradeObjective,
          hasPassed,
          isAMustPass: objective.isAMustPass,
          objectivePassMark: objective.passPercentage ? objective.passPercentage : null,
        };
      })
    );
    const requiredObjective = objectiveResult.filter((index) => index.isAMustPass === true);
    const passedRequiredObjectiveByUser = requiredObjective.filter((index) => index.hasPassed === true);
    // const requiredObj = await Grading.findAll({ where: { objectiveId: objectiveIds } });
    const mustPassedConfiguredObj = objectiveData.filter((index) => index.isAMustPass);
    // lets now save your result in the quizuser and record the history
    const alreadyTaken = await QuizUser.findOne({ where: { quizId: quiz.id, userId: currentUser } });
    let hasPassed;
    let grade;
    let pointer;
    if (!alreadyTaken) {
      await Promise.all([
        ...categoryResult.map(async (index) => {
          const recordCategory = await QuizUser.create({
            userId: currentUser,
            quizId: quiz.id,
            categoryId: index.categoryId,
            yourScore: index.score,
            setScore: index.categoryPassMark,
            type: 'category',
            isAMustPass: index.isAMustPass,
          });

          // Record this in the log
          await QuizLog.create({
            quizUserId: recordCategory.id,
            userId: currentUser,
            quizId: quiz.id,
            categoryId: index.categoryId,
            yourScore: index.score,
            setScore: index.categoryPassMark,
            type: 'category',
            isAMustPass: index.isAMustPass,
          });
        }),
        ...objectiveResult.map(async (index) => {
          const objectiveScore = await Grading.findOne({ where: { objectiveId: index.objectiveId, quizId: quiz.id } });
          const objectiveRecord = await QuizUser.create({
            userId: currentUser,
            quizId: quiz.id,
            objectiveId: index.objectiveId,
            yourScore: index.score,
            setScore: objectiveScore ? objectiveScore.passPercentage : null,
            type: 'objective',
            isAMustPass: objectiveScore ? objectiveScore.isAMustPass : null,
          });

          // Record this log
          await QuizLog.create({
            quizUserId: objectiveRecord.id,
            userId: currentUser,
            quizId: quiz.id,
            objectiveId: index.objectiveId,
            yourScore: index.score,
            setScore: objectiveScore ? objectiveScore.passPercentage : null,
            type: 'objective',
            isAMustPass: objectiveScore ? objectiveScore.isAMustPass : null,
          });
        }),
      ]);
      // lets see if the user has fulfilled all necessary requirement to move forward or not.
      /**
       * if the quiz is a must pass, and you fail it obviously you are going no where
       * if the quiz is not a must pass but you fail one or more required category or objective then you are going no where
       */
      if (mustPassedConfiguredCategory.length >= 1 && mustPassedConfiguredObj.length >= 1) {
        // eslint-disable-next-line no-console
        console.log('musa');
        if (
          mustPassedConfiguredCategory.length !== passedRequiredCategoryByUser.length ||
          mustPassedConfiguredObj.length !== passedRequiredObjectiveByUser.length
        ) {
          hasPassed = false;
          grade = 'below-average';
          pointer = false;
        }
      } else if (mustPassedConfiguredCategory.length >= 1 && mustPassedConfiguredObj.length === 0) {
        if (mustPassedConfiguredCategory.length !== passedRequiredCategoryByUser.length) {
          hasPassed = false;
          grade = 'below-average';
          pointer = false;
        }
      } else if (mustPassedConfiguredCategory.length === 0 && mustPassedConfiguredObj.length >= 1) {
        if (mustPassedConfiguredObj.length !== passedRequiredObjectiveByUser.length) {
          hasPassed = false;
          grade = 'below-average';
          pointer = false;
        }
      }
    }
    if (alreadyTaken) {
      // lets see if the user has passed the quiz before

      await Promise.all([
        ...categoryResult.map(async (index) => {
          await QuizUser.update(
            {
              userId: currentUser,
              quizId: quiz.id,
              categoryId: index.categoryId,
              yourScore: index.score,
              setScore: index.categoryPassMark,
              type: 'category',
              isAMustPass: index.isAMustPass,
            },
            { where: { userId: currentUser, quizId: quiz.id, categoryId: index.categoryId } }
          );

          // Fetch the updated record
          const updatedRecordCategory = await QuizUser.findOne({
            where: { userId: currentUser, quizId: quiz.id, categoryId: index.categoryId },
          });

          // Record this in the log
          await QuizLog.create({
            quizUserId: updatedRecordCategory.id,
            userId: currentUser,
            quizId: quiz.id,
            categoryId: index.categoryId,
            yourScore: index.score,
            setScore: index.categoryPassMark,
            type: 'category',
            isAMustPass: index.isAMustPass,
          });
        }),
        ...objectiveResult.map(async (index) => {
          const objectiveScore = await Grading.findOne({ where: { objectiveId: index.objectiveId, quizId: quiz.id } });

          await QuizUser.update(
            {
              userId: currentUser,
              quizId: quiz.id,
              objectiveId: index.objectiveId,
              yourScore: index.score,
              setScore: objectiveScore ? objectiveScore.passPercentage : null,
              type: 'objective',
              isAMustPass: objectiveScore ? objectiveScore.isAMustPass : null,
            },
            { where: { userId: currentUser, quizId: quiz.id, objectiveId: index.objectiveId } }
          );

          // Fetch the updated record
          const updatedObjectiveRecord = await QuizUser.findOne({
            where: { userId: currentUser, quizId: quiz.id, objectiveId: index.objectiveId },
          });

          // Record this log
          await QuizLog.create({
            quizUserId: updatedObjectiveRecord.id,
            userId: currentUser,
            quizId: quiz.id,
            objectiveId: index.objectiveId,
            yourScore: index.score,
            setScore: objectiveScore ? objectiveScore.passPercentage : null,
            type: 'objective',
            isAMustPass: objectiveScore ? objectiveScore.isAMustPass : null,
          });
        }),
      ]);

      /**
       * if user has already previously passed the quiz then let move forward irrespective of what happened
       */

      const latestRecordResult = await QuizResult.findOne({
        where: { quizId: quiz.id, studentId: currentUser },
        order: [['createdAt', 'DESC']], // Sorting by createdAt in descending order to get the latest record
      });
      if (latestRecordResult.grade === 'above-average') {
        return {
          totalScore: totalScoreAvailable,
          yourScore: totalUserScoreAvailable,
          percentage: userGrade,
          breakdown: {
            scorePerCategory: categoryResult,
            scorePerObjective: objectiveResult,
          },
          grade: 'above-average',
          hasPassed: true,
          sectionItemId: sectionItem.id,
          quiz: {
            isAMustPass: quiz.isAMustPass,
            trialThresold: quiz.trialThresold,
            nextTrial: quiz.nextTrial,
          },
        };
      }

      // lets see if the user has fulfilled all necessary requirements to move forward or not.
      /**
       * if the quiz is a must pass, and you fail it obviously you are going nowhere
       * if the quiz is not a must pass but you fail one or more required categories or objectives then you are going nowhere
       */

      // lets see if the quiz has a breakdown with required
      if (mustPassedConfiguredCategory.length >= 1 && mustPassedConfiguredObj.length >= 1) {
        // eslint-disable-next-line no-console
        console.log('musa');
        if (
          mustPassedConfiguredCategory.length !== passedRequiredCategoryByUser.length ||
          mustPassedConfiguredObj.length !== passedRequiredObjectiveByUser.length
        ) {
          hasPassed = false;
          grade = 'below-average';
          pointer = false;
        }
      } else if (mustPassedConfiguredCategory.length >= 1 && mustPassedConfiguredObj.length === 0) {
        if (mustPassedConfiguredCategory.length !== passedRequiredCategoryByUser.length) {
          hasPassed = false;
          grade = 'below-average';
          pointer = false;
        }
      } else if (mustPassedConfiguredCategory.length === 0 && mustPassedConfiguredObj.length >= 1) {
        if (mustPassedConfiguredObj.length !== passedRequiredObjectiveByUser.length) {
          hasPassed = false;
          grade = 'below-average';
          pointer = false;
        }
      }
    }
    if (pointer === false) {
      grade = 'below-average';
      hasPassed = false;
    } else {
      pointer = true;
      if (quiz.isAMustPass === true) {
        if (userGrade < quiz.passMark) {
          hasPassed = false;
          grade = 'below-average';
        } else {
          grade = 'above-average';
          hasPassed = true;
        }
      } else {
        grade = 'above-average';
        hasPassed = true;
      }
    }

    // lets record the quiz in the result model
    await QuizResult.create({
      quizId: setUpBody.quizId,
      studentId: currentUser,
      totalScore: totalUserScoreAvailable,
      grade,
      curriculum_section_id: sectionItem.curriculum_section_id,
      attemptId: attempt.id,
    });
    // Update the isShown field to true for the records
    await QuestionUserOptionsResponse.update(
      { isShown: true },
      {
        where: {
          studentId: currentUser,
          quizId: setUpBody.quizId,
          isShown: false,
        },
      }
    );

    return {
      totalScore: totalScoreAvailable,
      yourScore: totalUserScoreAvailable,
      percentage: userGrade,
      breakdown: {
        scorePerCategory: categoryResult,
        scorePerObjective: objectiveResult,
      },
      grade,
      hasPassed,
      sectionItemId: sectionItem.id,
      quiz: {
        isAMustPass: quiz.isAMustPass,
        trialThresold: quiz.trialThresold,
        nextTrial: quiz.nextTrial,
      },
    };
  } catch (error) {
    console.log('error starting', error);
    throw new ApiError(httpStatus.NOT_FOUND, 'Quiz need to be categorised to atleast one category by an educator as it helps in breaking down grading to the student');
  }
};


const createQuestionCategories = async (categoryBodies, userId) => {
  return QuestionCategories.bulkCreate(categoryBodies.map((body) => ({ ...body, createdBy: userId })));
};

const getAllCategories = async (currentUser) => {
  return QuestionCategories.findAll({ where: { createdBy: currentUser } });
};

const getQuestionCategoriesById = async (id) => {
  const questionCategory = QuestionCategories.findByPk(id);
  if (!questionCategory) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Question category');
  }
  return questionCategory;
};

const updateQuestionCategory = async (questionCategoryBody, id) => {
  const questionCategory = await getQuestionCategoriesById(id);
  Object.assign(questionCategory, questionCategoryBody);
  await questionCategory.save();
  return questionCategory;
};

const deleteQuestionCategory = async (id) => {
  const quizSection = await getQuestionCategoriesById(id);
  await quizSection.destroy();
  return quizSection;
};

const updateAnOption = async (id, optionBody) => {
  const option = await QuestionOptions.findByPk(id);
  if (!option) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Option not found');
  }
  Object.assign(option, optionBody);
  await option.save();
  return option;
};

const getAllQuizSummary = async (filter, options, currentUser) => {
  const { docs, pages, total } = await QuestionUserOptionsResponse.paginate({
    where: buildWhereCondition({ ...filter, studentId: currentUser }),
    ...options,
    include: [
      {
        association: 'quiz_taken',
      },
      {
        association: 'Question_taken',
      },
      {
        association: 'QuestionOptions_taken',
      },
    ],
  });
  return {
    courses: docs,
    pagination: {
      limit: options.paginate,
      page: options.page,
      totalResults: total,
      totalPages: pages,
    },
  };
};

const moveToNextSection = async (id, currentUser) => {
  try {
    // Get all items in the current curriculum section
    const allSectionItems = await SectionItems.findAll({ where: { curriculum_section_id: id } });
    // Filter out the items that are quizzes
    const quizItems = allSectionItems.filter((item) => item.type === 'quiz');
    // Get the quizzes associated with the quiz items
    const itemQuizzes = await Promise.all(
      quizItems.map(async (itemQuiz) => {
        const quiz = await Quiz.findOne({ where: { sectionItemsId: itemQuiz.id } });
        return quiz;
      })
    );
    // Filter out quizzes that have isAMustPass set to true
    const mustPassQuizzes = itemQuizzes.filter((item) => item && item.isAMustPass === true);

    // If there are no must-pass quizzes, user can move to the next section
    if (mustPassQuizzes.length === 0) {
      return true;
    }

    // Get all quiz results for the current user
    const quizResults = await QuizResult.findAll({ where: { studentId: currentUser } });

    // Check if the user has passed at least one attempt for each must-pass quiz
    const hasPassedAtLeastOneAttemptForAllMustPassQuizzes = mustPassQuizzes.every((mustPassQuiz) => {
      const matchingResults = quizResults.filter((result) => result.quizId === mustPassQuiz.id);
      return matchingResults.some((result) => result.grade !== 'below-average');
    });

    if (hasPassedAtLeastOneAttemptForAllMustPassQuizzes) {
      return true;
    }
    throw new ApiError(httpStatus.NOT_ACCEPTABLE, 'Sorry, you cannot move on to the next module');
  } catch (e) {
    throw new ApiError(httpStatus.NOT_ACCEPTABLE, e);
  }
};

const viewMyResult = async (filter, options, currentUser) => {
  const { docs, pages, total } = await QuizResult.paginate({
    where: buildWhereCondition({ ...filter, studentId: currentUser }),
    ...options,
    include: [
      {
        association: 'user_result',
        attributes: ['firstName', 'lastName'],
      },
      {
        association: 'curriculumSection_QuizResult',
        attributes: ['title'],
      },
    ],
  });

  return {
    results: docs,
    pagination: {
      limit: options.paginate,
      page: options.page,
      totalResults: total,
      totalPages: pages,
    },
  };
};

const viewStudentQuizResult = async (filter, options, currentUser) => {
  const findAllYourQuiz = await Quiz.findAll({ where: { createdBy: currentUser } });
  const studentResults = await Promise.all(
    findAllYourQuiz.map(async (quizResult) => {
      const results = await QuizResult.findAll({
        where: { quizId: quizResult.id },
        include: [
          {
            association: 'user_result',
            attributes: ['firstName', 'lastName'],
          },
          {
            association: 'quizResults',
            attributes: ['title'],
          },
        ],
      });
      return {
        quizId: quizResult.id,
        results,
      };
    })
  );

  return {
    studentResults,
  };
};

const removeQuestion = async (body) => {
  const { quizId, questionId } = body;

  // Check if question exists
  const questionExist = await Question.findByPk(questionId);
  if (!questionExist) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Question not found');
  }

  // Check if quiz exists
  const quizExist = await Quiz.findByPk(quizId);
  if (!quizExist) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Quiz not found');
  }

  await QuizSetUp.destroy({ where: { quizId, questionId } });
};

const createObjectives = async (objective, userId) => {
  const transaction = await sequelize.transaction();
  try {
    const { curriculumId, objectiveBody } = objective;
    // Ensure that a particular user cannot create the same record twice for the same curriculumId
    const objectives = await Promise.all(
      objectiveBody.map(async (body) => {
        const [createdObjective] = await Objective.findOrCreate({
          where: {
            curriculumId,
            ...body,
          },
          defaults: {
            userId,
            curriculumId,
            ...body,
          },
          transaction,
        });
        return createdObjective;
      })
    );
    // commit transaction
    await transaction.commit();
    return objectives;
  } catch (error) {
    // rollback transaction
    await transaction.rollback();
    throw error;
  }
};

const getAllObjectives = async (currentUser, curriculumId) => {
  const objectives = await Objective.findAll({ where: { userId: currentUser, curriculumId } });
  return objectives;
};

const getObjectiveById = async (id) => {
  const objective = Objective.findByPk(id);
  if (!objective) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Objective not found');
  }
  return objective;
};

const updateObjective = async (objectiveBody, id) => {
  const objective = await getObjectiveById(id);
  Object.assign(objective, objectiveBody);
  await objective.save();
  return objective;
};

const deleteObjective = async (id) => {
  const objective = await getObjectiveById(id);
  await objective.destroy();
  return objective;
};

/**
 * validate quiz
 * @param {number} quizId
 * @returns {Object} quiz
 */
const validateQuiz = async (quizId) => {
  const quizExist = await Quiz.findByPk(quizId);
  if (!quizExist) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Quiz not found');
  }
  return quizExist;
};

const getRandomQuestions = (questions, count) => {
  const shuffled = [...questions].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
};

/**
 * Handle automatic quiz mapping of questions
 */
const mapQuestionsToQuiz = async (createdBy, setUpBody) => {
  const { quizId, set_up } = setUpBody;
  await validateQuiz(quizId);
  // Fetch all questions that belong to this user along with their categories
  const userQuestionBanks = await Question.findAll({
    attributes: ['id', 'body', 'questionCategoryId'],
    where: { createdBy },
    include: [
      {
        association: 'questions_cetegories',
        attributes: ['id', 'title'],
      },
    ],
  });

  if (userQuestionBanks.length === 0) {
    throw new ApiError(httpStatus.NOT_FOUND, 'No questions found for you in the question bank');
  }

  // Group questions by category ID
  const questionsByCategory = userQuestionBanks.reduce((acc, question) => {
    const categoryId = question.questionCategoryId;
    if (!acc[categoryId]) acc[categoryId] = [];
    acc[categoryId].push(question);
    return acc;
  }, {});

  const availableCategoryIds = Object.keys(questionsByCategory).map(Number);
  const incomingCategories = set_up.map((item) => item.categoryId);

  // Validate categories
  if (incomingCategories.length > availableCategoryIds.length) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'You have more categories in your request than available categories.');
  }

  const isValidCategories = incomingCategories.every((categoryId) => availableCategoryIds.includes(categoryId));
  if (!isValidCategories) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'You have categories in your request that are not associated with you.');
  }

  // Validate question quantity for each category
  set_up.forEach(({ categoryId, questionQuantity }) => {
    const questionsPerCategory = questionsByCategory[categoryId];
    if (questionsPerCategory.length < questionQuantity) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        `Category '${questionsByCategory[categoryId][0].questions_cetegories.title}' has fewer questions than requested.`
      );
    }
  });

  // Map questions to the quiz, selecting random questions per category
  await Promise.all(
    set_up.map(async ({ categoryId, questionQuantity }) => {
      const questionsPerCategory = questionsByCategory[categoryId];
      const selectedQuestions = getRandomQuestions(questionsPerCategory, questionQuantity);

      await Promise.all(
        selectedQuestions.map(async (question) => {
          await QuizSetUp.create({
            quizId,
            questionId: question.id,
          });
        })
      );
    })
  );
};
/**
 * Track user progress on curriculum items
 * @param {Object} progressData
 * @param {number} currentUser
 * @returns {Promise<Object>}
 */
const progressTracker = async (progressData, currentUser) => {
  const { curriculumId, itemId } = progressData;

  // STEP 1: Verify curriculum exists
  const curriculum = await Curriculum.findByPk(curriculumId);
  if (!curriculum) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Curriculum not found');
  }

  // STEP 2: Verify item exists
  const item = await SectionItems.findByPk(itemId);
  if (!item) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Item not found');
  }

  // STEP 3: Check if curriculum requires sequential order
  if (curriculum.inOrder === true) {
    // Get all items in this curriculum, ordered by their sequence
    const allItems = await SectionItems.findAll({
      include: [{
        model: CurriculumSection,
        as: 'CurriculumSectionItem',
        where: { curriculum_id: curriculumId },
        required: true,
      }],
      order: [
        [{ model: CurriculumSection, as: 'CurriculumSectionItem' }, 'order', 'ASC'],
        ['order', 'ASC']
      ],
    });

    // Get all completed items by this user
    const completedProgress = await ProgressTracker.findAll({
      where: {
        userId: currentUser,
        curriculumId: curriculumId,
      },
    });

    // Create a set of completed item IDs for quick lookup
    const completedItemIds = new Set(completedProgress.map(p => p.itemId));

    // Find the index of the item the user is trying to complete
    const targetItemIndex = allItems.findIndex(i => i.id === itemId);
    
    if (targetItemIndex === -1) {
      throw new ApiError(httpStatus.NOT_FOUND, 'Item not found in curriculum');
    }

    // Check if all previous items have been completed
    for (let i = 0; i < targetItemIndex; i++) {
      if (!completedItemIds.has(allItems[i].id)) {
        // Found an incomplete item before the target item
        const nextRequiredItem = allItems[i];
        throw new ApiError(
          httpStatus.FORBIDDEN, 
          `This curriculum requires sequential completion. Please complete: "${nextRequiredItem.title}" first.`
        );
      }
    }
  }

  // STEP 4: Create or update progress record (same as before)
  const [progress, created] = await ProgressTracker.findOrCreate({
    where: {
      userId: currentUser,
      curriculumId,
      itemId,
    },
    defaults: {
      userId: currentUser,
      curriculumId,
      itemId,
      completedAt: new Date(),
    },
  });

  if (!created) {
    progress.completedAt = new Date();
    await progress.save();
  }

  return progress;
};

/**
 * Get user progress for a curriculum
 * @param {number} curriculumId
 * @param {number} userId
 * @returns {Promise<Object>}
 */
const getProgressTracker = async (curriculumId, userId) => {
  const curriculum = await Curriculum.findByPk(curriculumId, {
    include: [
      {
        association: 'CurriculumSection',
        include: [
          {
            association: 'CurriculumSectionItem',
          },
        ],
      },
    ],
  });

  if (!curriculum) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Curriculum not found');
  }

  // Get all progress records for this user and curriculum
  const progressRecords = await ProgressTracker.findAll({
    where: {
      userId,
      curriculumId,
    },
  });

  // Calculate total items and completed items
  let totalItems = 0;
  curriculum.CurriculumSection.forEach((section) => {
    totalItems += section.CurriculumSectionItem.length;
  });

  const completedItems = progressRecords.length;
  const progressPercentage = totalItems > 0 ? (completedItems / totalItems) * 100 : 0;

  return {
    curriculumId,
    userId,
    totalItems,
    completedItems,
    progressPercentage: Math.round(progressPercentage * 100) / 100,
    progressRecords,
  };
};
// Helper function to get random questions
/**
 * Get all progress for a user across all curricula
 * @param {number} userId
 * @returns {Promise<Array>}
 */
const getAllUserProgress = async (userId) => {
  // Get all curricula
  const allCurricula = await Curriculum.findAll({
    include: [
      {
        association: 'CurriculumSection',
        include: [
          {
            association: 'CurriculumSectionItem',
          },
        ],
      },
    ],
  });

  // Get all progress records for this user
  const allProgress = await ProgressTracker.findAll({
    where: { userId },
    include: [
      {
        association: 'item',
        attributes: ['id', 'title', 'type'],
      },
    ],
  });

  // Group progress by curriculum
  const progressByCurriculum = allProgress.reduce((acc, progress) => {
    if (!acc[progress.curriculumId]) {
      acc[progress.curriculumId] = [];
    }
    acc[progress.curriculumId].push(progress);
    return acc;
  }, {});

  // Build response with progress for each curriculum
  const result = allCurricula.map(curriculum => {
    // Calculate total items
    let totalItems = 0;
    curriculum.CurriculumSection.forEach(section => {
      totalItems += section.CurriculumSectionItem.length;
    });

    // Get completed items for this curriculum
    const completedItems = progressByCurriculum[curriculum.id] || [];
    const completedCount = completedItems.length;
    
    // Calculate percentage
    const progressPercentage = totalItems > 0 
      ? Math.round((completedCount / totalItems) * 100 * 100) / 100 
      : 0;

    return {
      curriculumId: curriculum.id,
      curriculumTitle: curriculum.title,
      inOrder: curriculum.inOrder,
      totalItems,
      completedItems: completedCount,
      progressPercentage,
      completedItemsList: completedItems.map(p => ({
        itemId: p.itemId,
        itemTitle: p.item?.title,
        itemType: p.item?.type,
        completedAt: p.completedAt,
      })),
    };
  });

  return result;
};
/**
 * Submit curriculum for review
 * @param {number} curriculumId
 * @param {number} instructorId
 * @param {Object} submissionData
 * @returns {Promise<Object>}
 */
const submitCurriculum = async (curriculumId, instructorId, submissionData = {}) => {
  //Get the curriculum
  const curriculum = await Curriculum.findByPk(curriculumId);
  
  if (!curriculum) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Curriculum not found');
  }

  //Verify ownership (only creator can submit)
  if (curriculum.createdBy !== instructorId) {
    throw new ApiError(
      httpStatus.FORBIDDEN, 
      'You can only submit curricula that you created'
    );
  }

  //Check if curriculum can be submitted
  if (curriculum.status !== 'draft' && curriculum.status !== 'rejected') {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      `Cannot submit curriculum with status: ${curriculum.status}. Only 'draft' or 'rejected' curricula can be submitted.`
    );
  }

  //Validate curriculum has content
  const sections = await CurriculumSection.findAll({
    where: { curriculum_id: curriculumId },
    include: [{
      association: 'CurriculumSectionItem',
    }],
  });

  if (sections.length === 0) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Cannot submit empty curriculum. Please add at least one section.'
    );
  }

  const totalItems = sections.reduce((sum, section) => {
    return sum + (section.CurriculumSectionItem?.length || 0);
  }, 0);

  if (totalItems === 0) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Cannot submit curriculum without items. Please add content to your sections.'
    );
  }

  //Update status to 'submitted'
  curriculum.status = 'submitted';
  await curriculum.save();

  return curriculum;
};

module.exports = {
  createCurriculum,
  getCurriculumById,
  updateCurriculumById,
  curriculumSection,
  getCurriculumSectionById,
  updateCurriculumSectionById,
  curriculumSectionItem,
  getCurriculumSectionItemsById,
  updateCurriculumSectionItemById,
  createCurriculumSectionItem,
  getQuizById,
  updateQuizById,
  createQuestionBank,
  getMyQuestions,
  getAllQuizSections,
  updateQuestionById,
  createQuizSection,
  setUpTheQuiz,
  TakeTheQuiz,
  createQuestionCategories,
  getAllCategories,
  updateQuestionCategory,
  deleteQuestionCategory,
  updateAnOption,
  getAllQuizSummary,
  moveToNextSection,
  viewMyResult,
  viewStudentQuizResult,
  removeQuestion,
  createObjectives,
  updateObjective,
  getObjectiveById,
  getAllObjectives,
  deleteObjective,
  updateTheQuizSetUp,
  mapQuestionsToQuiz,
  progressTracker,
  getProgressTracker,
  getAllUserProgress,
  submitCurriculum,
};
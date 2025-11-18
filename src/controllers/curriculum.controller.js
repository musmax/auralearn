const httpStatus = require('http-status');
const catchAsync = require('../utils/catchAsync');
const { curriculumService, progressService } = require('../services');
const pick = require('../utils/pick');
const { get } = require('lodash');

const createCurriculum = catchAsync(async (req, res) => {
  const curriculum = await curriculumService.createCurriculum(req.body, req.user.id);
  res.status(httpStatus.CREATED).send({
    success: true,
    messsage: 'You successfully created a curriculum',
    data: curriculum,
  });
});

const mapQuestionsToQuiz = catchAsync(async (req, res) => {
  const quiz = await curriculumService.mapQuestionsToQuiz(req.user.id, req.body);
  res.status(httpStatus.CREATED).send({
    success: true,
    messsage: 'You successfully created an automatic quiz',
    data: quiz,
  });
});

const getCurriculumById = catchAsync(async (req, res) => {
  const curriculum = await curriculumService.getCurriculumById(req.params.id);
  res.status(httpStatus.CREATED).send({
    success: true,
    messsage: 'You successfully get a curriculum',
    data: curriculum,
  });
});

const updateCurriculumById = catchAsync(async (req, res) => {
  await curriculumService.updateCurriculumById(req.params.id, req.body, req.user.id);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully update a curriculum',
  });
});
const removeQuestion = catchAsync(async (req, res) => {
  const data = await curriculumService.removeQuestion(req.body);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully remove a question from a quiz',
    data,
  });
});

const createQuiz = catchAsync(async (req, res) => {
  const quiz = await curriculumService.createQuiz(req.body, req.user.id);
  res.status(httpStatus.CREATED).send({
    success: true,
    messsage: 'You successfully created a quiz',
    data: quiz,
  });
});

const getCurrentUserQuiz = catchAsync(async (req, res) => {
  const curriculum = await curriculumService.getCurrentUserQuiz(req.user.id);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully get all your quizes',
    data: curriculum,
  });
});

const getQuizById = catchAsync(async (req, res) => {
  const quiz = await curriculumService.getQuizById(req.params.id);
  res.status(httpStatus.CREATED).send({
    success: true,
    messsage: 'You successfully get a quiz',
    data: quiz,
  });
});

const updateQuizById = catchAsync(async (req, res) => {
  const quiz = await curriculumService.updateQuizById(req.body, req.params.id);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully update a quiz',
    data: quiz,
  });
});

const deleteQuizById = catchAsync(async (req, res) => {
  const quiz = await curriculumService.deleteQuizById(req.params.id);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully delete a quiz',
    data: quiz,
  });
});

const curriculumSection = catchAsync(async (req, res) => {
  const section = await curriculumService.curriculumSection(req.body);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully created a curriculum section',
    data: section,
  });
});

const getCurriculumSectionById = catchAsync(async (req, res) => {
  const section = await curriculumService.getCurriculumSectionById(req.params.id);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully fetched a curriculum section',
    data: section,
  });
});

const updateCurriculumSectionById = catchAsync(async (req, res) => {
  await curriculumService.updateCurriculumSectionById(req.params.id, req.body);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully updated a curriculum section',
  });
});

const deleteCurriculumSectionById = catchAsync(async (req, res) => {
  await curriculumService.deleteCurriculumSectionById(req.params.id);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully deleted a curriculum section',
  });
});
const createQuestionCategories = catchAsync(async (req, res) => {
  const section = await curriculumService.createQuestionCategories(req.body, req.user.id);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully created a question category',
    data: section,
  });
});
const getAllCategories = catchAsync(async (req, res) => {
  const section = await curriculumService.getAllCategories(req.user.id);
  res.status(httpStatus.CREATED).send({
    success: true,
    messsage: 'You successfully fetch  question category',
    data: section,
  });
});
const updateQuestionCategory = catchAsync(async (req, res) => {
  const section = await curriculumService.updateQuestionCategory(req.body, req.params.id);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully updated a question category',
    data: section,
  });
});
const deleteQuestionCategory = catchAsync(async (req, res) => {
  const section = await curriculumService.deleteQuestionCategory(req.params.id);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully deleted a question category',
    data: section,
  });
});

const createObjectives = catchAsync(async (req, res) => {
  const objectives = await curriculumService.createObjectives(req.body, req.user.id);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully add objectives to your curriculum',
    data: objectives,
  });
});

const getAllObjectives = catchAsync(async (req, res) => {
  const { curriculumId } = req.query;
  const objective = await curriculumService.getAllObjectives(req.user.id, curriculumId);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully fetch  all curriculum objectives',
    data: objective,
  });
});
const updateObjective = catchAsync(async (req, res) => {
  const section = await curriculumService.updateObjective(req.body, req.params.id);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully updated an objective',
    data: section,
  });
});
const deleteObjective = catchAsync(async (req, res) => {
  const section = await curriculumService.deleteObjective(req.params.id);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully deleted an objective',
    data: section,
  });
});

const curriculumSectionItem = catchAsync(async (req, res) => {
  const section = await curriculumService.curriculumSectionItem(req.body);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully created a curriculum section items',
    data: section,
  });
});

const curriculumSectionItemItem = catchAsync(async (req, res) => {
  await curriculumService.curriculumSectionItemItem(req.body);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully created items',
    // data: section,
  });
});

const getCurriculumSectionItemsById = catchAsync(async (req, res) => {
  const section = await curriculumService.getCurriculumSectionItemsById(req.params.id, req.body);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully fetched a curriculum section item',
    data: section,
  });
});

const createQuestionBank = catchAsync(async (req, res) => {
  const questionBank = await curriculumService.createQuestionBank(req.body, req.user.id);
  res.status(httpStatus.CREATED).send({
    success: true,
    messsage: 'You successfully created Question Bank',
    data: questionBank,
  });
});

const updateCurriculumSectionItemById = catchAsync(async (req, res) => {
  await curriculumService.updateCurriculumSectionItemById(req.params.id, req.body, req.user.id);

  if (req.body.additionalMaterials) {
    await curriculumService.updateAdditionalMaterial(req.params.id, req.body.additionalMaterials);
  }
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully updated a curriculum section item',
  });
});

const updateItem = catchAsync(async (req, res) => {
  await curriculumService.updateItem(req.params.id, req.body);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully updated an item',
  });
});

const createCurriculumSectionItem = catchAsync(async (req, res) => {
  const course = await curriculumService.createCurriculumSectionItem(req.body, req.user.id);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'Success',
    data: course,
  });
});

const deleteCurriculumSectionItemById = catchAsync(async (req, res) => {
  await curriculumService.deleteCurriculumSectionItemById(req.params.id);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully deleted a curriculum section item',
  });
});

const getMyQuestions = catchAsync(async (req, res) => {
  const filter = pick(req.query, ['questionType', 'questionCategoryId', 'levelOfDifficulty', 'body']);
  const options = pick(req.query, ['page', 'paginate']);
  const result = await curriculumService.getMyQuestions(filter, options, req.user.id);
  res.send({
    success: true,
    message: 'Questions fetched successfully musa',
    data: result,
  });
});

const createQuizSection = catchAsync(async (req, res) => {
  const quiz = await curriculumService.createQuizSection(req.body);
  res.status(httpStatus.CREATED).send({
    success: true,
    messsage: 'You successfully created a quiz section',
    data: quiz,
  });
});

const getAllQuizSections = catchAsync(async (req, res) => {
  const curriculum = await curriculumService.getAllQuizSections(req.params.id);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully fetch sections belong to a quiz',
    data: curriculum,
  });
});
const getQuizSectionById = catchAsync(async (req, res) => {
  const quiz = await curriculumService.getQuizSectionById(req.params.id);
  res.status(httpStatus.CREATED).send({
    success: true,
    messsage: 'You successfully get a quiz section',
    data: quiz,
  });
});

const updateQuizSectionById = catchAsync(async (req, res) => {
  const quiz = await curriculumService.updateQuizSectionById(req.body, req.params.id);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully update a quiz section',
    data: quiz,
  });
});
const updateAnOption = catchAsync(async (req, res) => {
  const option = await curriculumService.updateAnOption(req.params.id, req.body);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully update an option',
    data: option,
  });
});

const deleteQuizSectionById = catchAsync(async (req, res) => {
  const quiz = await curriculumService.deleteQuizSectionById(req.params.id);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully delete a quiz section',
    data: quiz,
  });
});
const deleteQuestionById = catchAsync(async (req, res) => {
  const quiz = await curriculumService.deleteQuestionById(req.params.id);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully delete a question',
    data: quiz,
  });
});

const updateQuestionById = catchAsync(async (req, res) => {
  const quiz = await curriculumService.updateQuestionById(req.body, req.params.id);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully update a question',
    data: quiz,
  });
});
const getMyQuestionsById = catchAsync(async (req, res) => {
  const quiz = await curriculumService.updateQuestionById(req.params.id, req.body);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully update a question',
    data: quiz,
  });
});

const setUpTheQuiz = catchAsync(async (req, res) => {
  const quiz = await curriculumService.setUpTheQuiz(req.body);
  res.status(httpStatus.CREATED).send({
    success: true,
    messsage: 'You successfully set up quiz with questions',
    data: quiz,
  });
});
const updateTheQuizSetUp = catchAsync(async (req, res) => {
  const quiz = await curriculumService.updateTheQuizSetUp(req.body);
  res.status(httpStatus.CREATED).send({
    success: true,
    messsage: 'You successfully update quiz set up',
    data: quiz,
  });
});
const TakeTheQuiz = catchAsync(async (req, res) => {
  const quizResultObj = await curriculumService.TakeTheQuiz(req.body, req.user.id);
  // record progress
  await progressService.handleQuizProgress(
    req.user.id,
    quizResultObj.hasPassed,
    quizResultObj.sectionItemId,
    quizResultObj.quiz
  );
  res.status(httpStatus.CREATED).send({
    success: true,
    messsage: 'You successfully taken the quiz',
    data: quizResultObj,
  });
});

const moveToNextSection = catchAsync(async (req, res) => {
  await curriculumService.moveToNextSection(req.params.id, req.user.id);
  res.status(httpStatus.OK).send({
    success: true,
    messsage: 'You successfully move to next section',
  });
});
const getAllQuizSummary = catchAsync(async (req, res) => {
  const options = pick(req.query, ['paginate', 'page']);
  const filter = pick(req.query, ['quizId', 'studentId', 'AttemptId']);
  const result = await curriculumService.getAllQuizSummary(filter, options, req.user.id);
  res.status(httpStatus.OK).send({
    status: true,
    message: 'Quiz summary fetched successfully',
    data: result,
  });
});
const viewMyResult = catchAsync(async (req, res) => {
  const options = pick(req.query, ['paginate', 'page']);
  const filter = pick(req.query, ['quizId', 'studentId', 'AttemptId']);
  const result = await curriculumService.viewMyResult(filter, options, req.user.id);
  res.status(httpStatus.OK).send({
    status: true,
    message: 'Quiz result fetched successfully',
    data: result,
  });
});
const viewStudentQuizResult = catchAsync(async (req, res) => {
  const options = pick(req.query, ['paginate', 'page']);
  const filter = pick(req.query, ['quizId', 'studentId']);
  const result = await curriculumService.viewStudentQuizResult(filter, options, req.user.id);
  res.status(httpStatus.OK).send({
    status: true,
    message: 'Quiz result fetched successfully',
    data: result,
  });
});
const progressTracker = catchAsync(async (req, res) => {
  const progress = await curriculumService.progressTracker(req.body, req.user.id);
  res.status(httpStatus.OK).send({
    success: true,
    message: 'Progress tracked successfully',
    data: progress,
  });
});

const getProgressTracker = catchAsync(async (req, res) => {
  const { curriculumId, userId } = req.query;
  const progress = await curriculumService.getProgressTracker(
    curriculumId,
    userId || req.user.id
  );
  res.status(httpStatus.OK).send({
    success: true,
    message: 'Progress fetched successfully',
    data: progress,
  });
});
const getAllUserProgress = catchAsync(async (req, res) => {
  // Allow userId from query (for admins) or default to current user
  const userId = req.query.userId || req.user.id;
  
  const progresses = await curriculumService.getAllUserProgress(userId);
  
  res.status(httpStatus.OK).send({
    success: true,
    message: 'All user progress fetched successfully',
    data: progresses,
  });
});
const submitCurriculum = catchAsync(async (req, res) => {
  const curriculumId = req.params.id;
  const instructorId = req.user.id;
  
  const curriculum = await curriculumService.submitCurriculum(
    curriculumId, 
    instructorId, 
    req.body
  );
  
  res.status(httpStatus.OK).send({
    success: true,
    message: 'Curriculum submitted for review successfully',
    data: curriculum,
  });
});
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
  updateItem,
  curriculumSectionItemItem,
  deleteCurriculumSectionById,
  createCurriculumSectionItem,
  deleteCurriculumSectionItemById,
  createQuiz,
  getCurrentUserQuiz,
  getQuizById,
  updateQuizById,
  deleteQuizById,
  createQuestionBank,
  getMyQuestions,
  updateQuestionById,
  getMyQuestionsById,
  createQuizSection,
  getAllQuizSections,
  updateQuizSectionById,
  deleteQuizSectionById,
  getQuizSectionById,
  deleteQuestionById,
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
  // getObjectiveById,
  getAllObjectives,
  deleteObjective,
  updateTheQuizSetUp,
  mapQuestionsToQuiz,
  progressTracker,
  getProgressTracker,
  getAllUserProgress,
  submitCurriculum,
};

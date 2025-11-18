const express = require('express');
const auth = require('../../middlewares/auth');
const validate = require('../../middlewares/validate');
const { curriculumValidation } = require('../../validations');
const { curriculumController } = require('../../controllers');

const router = express.Router();

router.post('/', auth(), validate(curriculumValidation.createCurriculum), curriculumController.createCurriculum);

router.post(
  '/section',
  auth(),
  validate(curriculumValidation.curriculumSection),
  curriculumController.curriculumSection
);

router.post(
  '/section/item',
  auth(),
  validate(curriculumValidation.curriculumSectionItem),
  curriculumController.curriculumSectionItem
);

router.post(
  '/quiz/questions-bank',
  auth(),
  validate(curriculumValidation.createQuestionBank),
  curriculumController.createQuestionBank
);

router.patch(
  '/quiz/set-up-quiz',
  auth(),
  validate(curriculumValidation.setUpTheQuiz),
  curriculumController.setUpTheQuiz
);
router.patch(
  '/quiz/update-quiz-setup',
  auth(),
  validate(curriculumValidation.updateTheQuizSetUp),
  curriculumController.updateTheQuizSetUp
);
router.patch('/quiz/take-the-quiz', auth(), validate(curriculumValidation.TakeTheQuiz), curriculumController.TakeTheQuiz);
router.post(
  '/quiz/quiz-section',
  auth(),
  validate(curriculumValidation.createQuizSection),
  curriculumController.createQuizSection
);
router.get('/quiz/current-user', auth(), curriculumController.getCurrentUserQuiz);

router.get(
  '/quiz/questions-bank/currentUser',
  auth(),
  validate(curriculumValidation.queryQuestions),
  curriculumController.getMyQuestions
);
router.post(
  '/quiz/questions-bank/remove-question',
  auth(),
  validate(curriculumValidation.addOrRemoveQuestion),
  curriculumController.removeQuestion
);
router.post(
  '/quiz/automatic-quiz',
  auth(),
  validate(curriculumValidation.mapQuestionsToQuiz),
  curriculumController.mapQuestionsToQuiz
);

router
  .route('/:id')
  .get(auth(), validate(curriculumValidation.getCurriculum), curriculumController.getCurriculumById)
  .patch(auth(), validate(curriculumValidation.updateCurriculum), curriculumController.updateCurriculumById);


router
  .route('/quiz/:id')
  .get(auth(), validate(curriculumValidation.getQuizById), curriculumController.getQuizById)
  .patch(auth(), validate(curriculumValidation.updateQuizById), curriculumController.updateQuizById)
  .delete(auth(), validate(curriculumValidation.deleteQuizById), curriculumController.deleteQuizById);
router
  .route('/item-objectives/:id')
  .patch(auth(), validate(curriculumValidation.updateObjective), curriculumController.updateObjective)
  .delete(auth(), validate(curriculumValidation.deleteObjective), curriculumController.deleteObjective);

router
  .route('/quiz/questions-bank/:id')
  .patch(auth(), validate(curriculumValidation.updateQuestionById), curriculumController.updateQuestionById)
  .delete(auth(), curriculumController.deleteQuestionById);

router.route('/quiz/quiz-section/sections/:id').get(auth(), curriculumController.getAllQuizSections);

router
  .route('/quiz/option/:id')
  .patch(auth(), validate(curriculumValidation.updateAnOption), curriculumController.updateAnOption);

router.get('/quiz/quiz-result/students', auth(), curriculumController.viewStudentQuizResult);
// router.get('/quiz/quiz-result/students/:quizId', auth(), curriculumController.viewStudentQuizResult);

router
  .route('/section/:id') // Added a leading slash
  .get(auth(), validate(curriculumValidation.fetchCurriculumSection), curriculumController.getCurriculumSectionById)
  .patch(
    auth(),
    validate(curriculumValidation.updateCurriculumSectionById),
    curriculumController.updateCurriculumSectionById
  )
  .delete(auth(), validate(curriculumValidation.fetchCurriculumSection), curriculumController.deleteCurriculumSectionById);

router
  .route('/section/items/:id') // Added a leading slash
  .get(auth(), validate(curriculumValidation.fetchCurriculumSectionItem), curriculumController.getCurriculumSectionItemsById)
  .patch(
    auth(),
    validate(curriculumValidation.updateSectionItems),
    curriculumController.updateCurriculumSectionItemById
  )
  .delete(
    auth(),
    validate(curriculumValidation.fetchCurriculumSectionItem),
    curriculumController.deleteCurriculumSectionItemById
  );
router.post(
  '/progress-tracker',
  auth(),
  validate(curriculumValidation.progressTracker),
  curriculumController.progressTracker
);

router.get(
  '/progress-tracker',
  auth(),
  validate(curriculumValidation.getProgressTracker),
  curriculumController.getProgressTracker
);
router.get(
  '/progress-tracker/all',
  auth(),
  validate(curriculumValidation.getAllUserProgress),
  curriculumController.getAllUserProgress
);
router.post(
  '/:id/submit',
  auth(),
  validate(curriculumValidation.submitCurriculum),
  curriculumController.submitCurriculum
);
module.exports = router;

/**
 * @swagger
 * tags:
 *   name: Curriculum
 *   description: curriculum management
 */

/**
 * @swagger
 * /curriculums:
 *   post:
 *     summary: Create a Curriculum
 *     description: Only instructor  can create curriculum.
 *     tags: [Curriculum]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Curriculum'
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Curriculum created successfully
 *                 data:
 *                   $ref: '#/components/schemas/Curriculum'
 */
/**
 * @swagger
 * /curriculums/objectives:
 *   post:
 *     summary: Create objectives
 *     description: Only instructors can create objectives for a curriculum
 *     tags: [Curriculum]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - curriculumId
 *               - objectiveBody
 *             properties:
 *               curriculumId:
 *                 type: number
 *                 description: The curriculum ID
 *               objectiveBody:
 *                 type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - title
 *                   properties:
 *                     title:
 *                       type: string
 *                       description: The objective title
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: You successfully add objectives to your curriculum
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *       "401":
 *         description: Unauthorized
 *       "404":
 *         description: Not Found
 *
 *   get:
 *     summary: Get all objectives for a curriculum
 *     description: Instructors can retrieve all objectives for their curriculum
 *     tags: [Curriculum]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: curriculumId
 *         required: true
 *         schema:
 *           type: number
 *         description: The curriculum ID to fetch objectives for
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: You successfully fetch all curriculum objectives
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *       "401":
 *         description: Unauthorized
 *       "404":
 *         description: Not Found
 */
/**
 * @swagger
 * /curriculums/{id}/submit:
 *   post:
 *     summary: Submit curriculum for review
 *     description: Instructors can submit their draft or rejected curricula for review
 *     tags: [Curriculum]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Curriculum ID
 *       
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Curriculum submitted for review successfully
 *                 data:
 *                   type: object
 *       "400":
 *         description: Bad Request - Curriculum cannot be submitted (wrong status or empty)
 *       "403":
 *         description: Forbidden - Not the curriculum owner
 *       "404":
 *         description: Not Found
 *       "401":
 *         description: Unauthorized
 */

/**
 * @swagger
 * /curriculums/progress-tracker/all:
 *   get:
 *     summary: Get all progress for current user across all curricula
 *     description: Users can view their progress on all curricula
 *     tags: [Curriculum]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: userId
 *         required: false
 *         schema:
 *           type: number
 *         description: The user ID (for admins only, defaults to current user)
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: All user progress fetched successfully
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       curriculumId:
 *                         type: number
 *                       curriculumTitle:
 *                         type: string
 *                       inOrder:
 *                         type: boolean
 *                       totalItems:
 *                         type: number
 *                       completedItems:
 *                         type: number
 *                       progressPercentage:
 *                         type: number
 *                       completedItemsList:
 *                         type: array
 *                         items:
 *                           type: object
 *       "401":
 *         description: Unauthorized
 */
/**
 * @swagger
 * /curriculums/section:
 *   post:
 *     summary: Create a Curriculum section.
 *     description: Only instructor  can create curriculum section.
 *     tags: [Curriculum]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CurriculumSection'
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Curriculum created successfully
 *                 data:
 *                   $ref: '#/components/schemas/CurriculumSection'
 */

/**
 * @swagger
 * /curriculums/section/item:
 *   post:
 *     summary: Create a Curriculum section item
 *     description: Only instructor  can create curriculum section item.
 *     tags: [Curriculum]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CurriculumSectionItemsItem'
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Curriculum section item created successfully
 *                 data:
 *                   $ref: '#/components/schemas/CurriculumSectionItemsItem'
 */


/**
 * @swagger
 * /curriculums/{id}:
 *   get:
 *     summary: Get a Curriculum
 *     description: Get a Curriculum by ID.
 *     tags: [Curriculum]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Curriculum id
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Curriculum fetched successfully
 *                 data:
 *                   $ref: '#/components/schemas/Curriculum'
 *       "404":
 *         description: Not Found
 *       "401":
 *         description: Unauthorized
 *
 *   patch:
 *     summary: Update curriculum
 *     description: Only admins can update curriculum
 *     tags: [Curriculum]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Curriculum id
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Curriculum'
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Curriculum updated successfully
 *       "404":
 *         description: Not Found
 *       "401":
 *         description: Unauthorized
 */

/**
 * @swagger
 * /curriculums/section/{id}:
 *   get:
 *     summary: Get a Curriculum section
 *     description: Get curriculum section by id.
 *     tags: [Curriculum]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Curriculum section id
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Curriculum fetched successfully
 *                 data:
 *                   $ref: '#/components/schemas/Curriculum'
 *       "404":
 *         description: Not Found
 *       "401":
 *         description: Unauthorized
 *
 *   patch:
 *     summary: Update curriculum section
 *     description: Only admins can update curriculum section
 *     tags: [Curriculum]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Curriculum section id
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CurriculumSectionUpdate'
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Curriculum updated successfully
 *       "404":
 *         description: Not Found
 *       "401":
 *         description: Unauthorized
 */

/**
 * @swagger
 * /curriculums/section/items/{id}:
 *   get:
 *     summary: Get a Curriculum section item
 *     description: Get curriculum section by id.
 *     tags: [Curriculum]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Curriculum section item id
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Curriculum fetched successfully
 *                 data:
 *                   $ref: '#/components/schemas/Curriculum'
 *       "404":
 *         description: Not Found
 *       "401":
 *         description: Unauthorized
 *
 *   patch:
 *     summary: Update curriculum section item
 *     description: Only admins can update curriculum section
 *     tags: [Curriculum]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Curriculum section item id
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CurriculumSectionItemsUpdate'
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Curriculum updated successfully
 *       "404":
 *         description: Not Found
 *       "401":
 *         description: Unauthorized
 */


/**
 * @swagger
 * /curriculums/quiz/questions-bank:
 *   post:
 *     summary: Create question bank
 *     description: Only instructor can create  question bank
 *     tags: [Curriculum]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/QuestionBank'
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Quiz created successfully
 *                 data:
 *                   $ref: '#/components/schemas/QuestionBank'
 */

/**
 * @swagger
 * /curriculums/quiz/questions-bank/{id}:
 *   patch:
 *     summary: Update question
 *     description: Only admins can update question
 *     tags: [Curriculum]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: questionId
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateQuestion'
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Curriculum updated successfully
 *       "404":
 *         description: Not Found
 *       "401":
 *         description: Unauthorized
 */

/**
 * @swagger
 * /curriculums/quiz/questions-bank/currentUser:
 *   get:
 *     summary: Get  all my questions
 *     description: Get all my questions by id.
 *     tags: [Curriculum]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         required: false
 *         schema:
 *           type: integer
 *         description: page number
 *       - in: query
 *         name: paginate
 *         required: false
 *         schema:
 *           type: integer
 *         description: number of items per page
 *       - in: query
 *         name: questionCategoryId
 *         required: false
 *         schema:
 *           type: integer
 *         description: question category id
 *       - in: query
 *         name: body
 *         required: false
 *         schema:
 *           type: string
 *         description: filter by question body
 *       - in: query
 *         name: questionType
 *         required: false
 *         schema:
 *           type: string
 *           enum: ['multiple-choice-single', 'multiple-choice-multiple', 'coding', 'german', 'theory']
 *         description: question type
 *       - in: query
 *         name: levelOfDifficulty
 *         required: false
 *         schema:
 *           type: string
 *           enum: ['very difficult', 'difficult', 'normal', 'simple']
 *         description: question level of difficulty
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Curriculum fetched successfully
 *                 data:
 *                   $ref: '#/components/schemas/QuizList'
 *       "404":
 *         description: Not Found
 *       "401":
 *         description: Unauthorized
 */

/**
 * @swagger
 * /curriculums/quiz/{id}:
 *   get:
 *     summary: Get a quiz
 *     description: Get a quiz by ID.
 *     tags: [Curriculum]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: quiz id
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Quiz fetched successfully
 *                 data:
 *                   $ref: '#/components/schemas/QuizList'
 *       "404":
 *         description: Not Found
 *       "401":
 *         description: Unauthorized
 *
 *   patch:
 *     summary: Update Quiz
 *     description: Only admins can update Quiz
 *     tags: [Curriculum]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: quiz id
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateQuiz'
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Curriculum updated successfully
 *       "404":
 *         description: Not Found
 *       "401":
 *         description: Unauthorized
 */


/**
 * @swagger
 * /curriculums/quiz/option/{id}:
 *   patch:
 *     summary: Update an aoption
 *     description: Only educators can update an aoption
 *     tags: [Curriculum]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: option id
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateOption'
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Curriculum updated successfully
 *       "404":
 *         description: Not Found
 *       "401":
 *         description: Unauthorized
 */

/**
 * @swagger
 * /curriculums/quiz/quiz-section/sections/{id}:
 *   get:
 *     summary: Get all quiz section belonging to a particular quiz
 *     description: Get a quiz section by ID.
 *     tags: [Curriculum]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: quiz id
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Quiz fetched successfully
 *                 data:
 *                   $ref: '#/components/schemas/QuizSectionList'
 *       "404":
 *         description: Not Found
 *       "401":
 *         description: Unauthorized
 */

/**
 * @swagger
 * /curriculums/quiz/set-up-quiz:
 *   patch:
 *     summary: Set the quiz.
 *     description: Only admins can Set the quiz.
 *     tags: [Curriculum]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/QuizSetUp'
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Curriculum updated successfully
 *       "404":
 *         description: Not Found
 *       "401":
 *         description: Unauthorized
 */

/**
 * @swagger
 * /curriculums/quiz/update-quiz-setup:
 *   patch:
 *     summary: Update the quiz set up
 *     description: Only admins can Set the quiz.
 *     tags: [Curriculum]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateSetUp'
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Curriculum updated successfully
 *       "404":
 *         description: Not Found
 *       "401":
 *         description: Unauthorized
 */

/**
 * @swagger
 * /curriculums/quiz/take-the-quiz:
 *   patch:
 *     summary: Take the quiz.
 *     description: All user can Take the quiz.
 *     tags: [Curriculum]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/TakeTheQuiz'
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Curriculum updated successfully
 *       "404":
 *         description: Not Found
 *       "401":
 *         description: Unauthorized
 */

/**
 * @swagger
 * /curriculums/quiz/quiz-summary/me:
 *   get:
 *     summary: Get all your quiz summary
 *     description: All users can retrieve all quiz summary.
 *     tags: [Curriculum]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: quizId
 *         schema:
 *           type: number
 *         description: Filter by question
 *       - in: query
 *         name: AttemptId
 *         schema:
 *           type: number
 *         description: Filter by attempt id
 *       - in: query
 *         name: createdBy
 *         schema:
 *           type: number
 *         description: Course createdBy
 *       - in: query
 *         name: page
 *         schema:
 *           type: number
 *         description: Page number
 *       - in: query
 *         name: paginate
 *         schema:
 *           type: number
 *         description: Number of courses per page
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: courses fetched successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     courses:
 *                       $ref: '#/components/schemas/CourseList'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 */

/**
 * @swagger
 * /curriculums/quiz/quiz-result/me:
 *   get:
 *     result: Get all your quiz result
 *     description: All users can retrieve all quiz result.
 *     tags: [Curriculum]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: quizId
 *         schema:
 *           type: number
 *         description: Filter by question
 *       - in: query
 *         name: AttemptId
 *         schema:
 *           type: number
 *         description: Filter by attempt id
 *       - in: query
 *         name: createdBy
 *         schema:
 *           type: number
 *         description: Course createdBy
 *       - in: query
 *         name: page
 *         schema:
 *           type: number
 *         description: Page number
 *       - in: query
 *         name: paginate
 *         schema:
 *           type: number
 *         description: Number of courses per page
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: courses fetched successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     courses:
 *                       $ref: '#/components/schemas/CourseList'
 *                     pagination:
 *                       $ref: '#/components/schemas/Pagination'
 */
/**
 * @swagger
 * /curriculums/progress-tracker:
 *   post:
 *     summary: Track user progress on a curriculum item
 *     description: Students can track their progress on curriculum items
 *     tags: [Curriculum]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - curriculumId
 *               - userId
 *               - itemId
 *             properties:
 *               curriculumId:
 *                 type: number
 *                 description: The curriculum ID
 *               userId:
 *                 type: number
 *                 description: The user ID
 *               itemId:
 *                 type: number
 *                 description: The item ID being completed
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Progress tracked successfully
 *       "401":
 *         description: Unauthorized
 *       "404":
 *         description: Not Found
 *
 *   get:
 *     summary: Get user progress for a curriculum
 *     description: Users can view their progress on a curriculum
 *     tags: [Curriculum]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: curriculumId
 *         required: true
 *         schema:
 *           type: number
 *         description: The curriculum ID
 *       - in: query
 *         name: userId
 *         required: false
 *         schema:
 *           type: number
 *         description: The user ID (defaults to current user)
 *     responses:
 *       "200":
 *         description: OK
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Progress fetched successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     curriculumId:
 *                       type: number
 *                     userId:
 *                       type: number
 *                     totalItems:
 *                       type: number
 *                     completedItems:
 *                       type: number
 *                     progressPercentage:
 *                       type: number
 *       "401":
 *         description: Unauthorized
 *       "404":
 *         description: Not Found
 */


const Joi = require('joi');

const createCurriculum = {
  body: Joi.object().keys({
    title: Joi.string().required(),
    overview: Joi.string().required(),
    inOrder: Joi.boolean().default(false),
    status: Joi.string().valid('draft').default('draft'),
  }),
};

const getCurriculum = {
  params: Joi.object().keys({
    id: Joi.number().required(),
  }),
};

const updateCurriculum = {
  params: Joi.object().keys({
    id: Joi.number().required(),
  }),
  body: Joi.object().keys({
    overview: Joi.string(),
    courseId: Joi.number(),
    inOrder: Joi.boolean(),
    title: Joi.string(),
  }),
};

const curriculumSection = {
  body: Joi.object().keys({
    curriculumId: Joi.number().required(),
    title: Joi.string().required(),
    order: Joi.number().required(),
    isPublished: Joi.boolean(),
    attachments: Joi.array().items(Joi.object().keys({
      title: Joi.string().required(),
      description: Joi.string(),
      url: Joi.string(),
    })),
    objectiveIds: Joi.array().items(Joi.number()),
  }),
};

const fetchCurriculumSection = {
  params: Joi.object().keys({
    id: Joi.number().required(),
  }),
};

const updateCurriculumSectionById = {
  params: Joi.object().keys({
    id: Joi.number().required(),
  }),
  body: Joi.object().keys({
    title: Joi.string(),
    order: Joi.number(),
  }),
};

const createQuestionCategories = {
  body: Joi.array().items(
    Joi.object().keys({
      title: Joi.string(),
    })
  ),
};

const deleteQuestionCategories = {
  params: Joi.object().keys({
    id: Joi.number().required(),
  }),
};

const updateQuestionCategories = {
  params: Joi.object().keys({
    id: Joi.number().required(),
  }),
  body: Joi.object().keys({
    title: Joi.string(),
  }),
};
const createObjective = {
  // body: Joi.array().items(
  body: Joi.object().keys({
    curriculumId: Joi.number().required(),
    objectiveBody: Joi.array().items(
      Joi.object().keys({
        title: Joi.string(),
      })
    ),
  }),
  // ),
};

const deleteObjective = {
  params: Joi.object().keys({
    id: Joi.number().required(),
  }),
};

const updateObjective = {
  params: Joi.object().keys({
    id: Joi.number().required(),
  }),
  body: Joi.object().keys({
    title: Joi.string(),
  }),
};

const curriculumSectionItem = {
  body: Joi.object().keys({
    curriculumSectionId: Joi.number().required(),
    items: Joi.array()
      .items(
        Joi.object().keys({
          type: Joi.string().valid('lecture', 'quiz', 'exercise'),
          title: Joi.string(),
          description: Joi.string(),
          order: Joi.number().required(),
          isFree: Joi.boolean(),
          url: Joi.string(),
          additionalMaterial: Joi.array().items(
            Joi.object().keys({
              title: Joi.string(),
              description: Joi.string(),
              url: Joi.string(),
            })
          ),
          objectiveIds: Joi.array().items(Joi.number()),
        })
      )
      .min(1),
  }),
};


const fetchCurriculumSectionItem = {
  params: Joi.object().keys({
    id: Joi.number().required(),
  }),
};

const mapQuestionsToQuiz = {
  body: Joi.object().keys({
    quizId: Joi.number().required(),
    set_up: Joi.array().items(
      Joi.object().keys({
        categoryId: Joi.number().required(),
        questionQuantity: Joi.number().required(),
      })
    ),
  }),
};

const updateSectionItems = {
  params: Joi.object().keys({
    id: Joi.number().required(),
  }),
  body: Joi.object().keys({
    title: Joi.string(),
    type: Joi.string().valid('lecture', 'quiz', 'exercise'),
    url: Joi.any(),
    description: Joi.string(),
    articleBody: Joi.string(),
    order: Joi.number(),
    isPublish: Joi.boolean(),
    isFree: Joi.boolean(),
    additionalMaterials: Joi.array().items(Joi.number()),
    itemObjectives: Joi.array().items(
      Joi.object().keys({
        title: Joi.string(),
        id: Joi.optional(),
      })
    ),
  }),
};

const createQuiz = {
  body: Joi.object().keys({
    sectionItemObject: Joi.object().keys({
      curriculumSectionId: Joi.number().required(),
      title: Joi.string(),
      type: Joi.string().valid('lecture', 'quiz', 'exercise'),
      url: Joi.string(),
      description: Joi.string(),
      order: Joi.number(),
      isPublish: Joi.boolean(),
      isFree: Joi.boolean(),
    }),
    quizBodyObject: Joi.object().keys({
      title: Joi.string().required(),
      description: Joi.string(),
      url: Joi.string(),
      isAMustPass: Joi.boolean(),
      passMark: Joi.number(),
      trialThresold: Joi.number(),
      nextTrial: Joi.number(),
      duration: Joi.number(),
    }),
  }),
};

const getQuizById = {
  params: Joi.object().keys({
    id: Joi.number().required(),
  }),
};

const updateQuizById = {
  params: Joi.object().keys({
    id: Joi.number().required(),
  }),
  body: Joi.object().keys({
    title: Joi.string(),
    description: Joi.string(),
    url: Joi.string(),
    isAMustPass: Joi.boolean(),
    passMark: Joi.number(),
    trialThresold: Joi.number(),
    nextTrial: Joi.number(),
    duration: Joi.number(),
    logo: Joi.string(),
    testIntroUrl: Joi.string(),
    viewResult: Joi.boolean(),
    testStarts: Joi.date(),
    durationType: Joi.string().valid('day', 'hour', 'minutes'),
    testCategories: Joi.array().items(Joi.number()),
    grading: Joi.object().keys({
      categoryGrading: Joi.array().items(
        Joi.object().keys({
          categoryId: Joi.number(),
          isAMustPass: Joi.boolean(),
          passPercentage: Joi.number(),
        })
      ),
      objectiveGrading: Joi.array().items(
        Joi.object().keys({
          objectiveId: Joi.number(),
          isAMustPass: Joi.boolean(),
          passPercentage: Joi.number(),
        })
      ),
    }),
  }),
};

const deleteQuizById = {
  params: Joi.object().keys({
    id: Joi.number().required(),
  }),
};

// const createQuizSection = {
//   body: Joi.object().keys({
//     quizId: Joi.number().required(),
//     sectionsBody: Joi.array().items(
//       Joi.object().keys({
//         title: Joi.string().required(),
//         description: Joi.string(),
//         url: Joi.string(),
//       })
//     ),
//   }),
// };

// const getQuizSectionById = {
//   params: Joi.object().keys({
//     id: Joi.number().required(),
//   }),
// };

// const updateQuizSectionById = {
//   params: Joi.object().keys({
//     id: Joi.number().required(),
//   }),
//   body: Joi.object().keys({
//     title: Joi.string().required(),
//     description: Joi.string(),
//     url: Joi.string(),
//   }),
// };

const updateQuestionById = {
  params: Joi.object().keys({
    id: Joi.number().required(),
  }),
  body: Joi.object().keys({
    body: Joi.string().required(),
    url: Joi.string(),
  }),
};

// const deleteQuizSectionById = {
//   params: Joi.object().keys({
//     id: Joi.number().required(),
//   }),
// };

const createQuestionBank = {
  body: Joi.array()
    .items(
      Joi.object().keys({
        body: Joi.string().required(),
        instructions: Joi.string().optional().allow(''),
        url: Joi.string(),
        questionType: Joi.string()
          .valid('multiple-choice-single', 'multiple-choice-multiple', 'coding', 'german', 'theory', 'drag-and-drop')
          .required(),
        questionCategory: Joi.number().required(),
        objectiveId: Joi.number(),
        levelOfDifficulty: Joi.valid('very difficult', 'difficult', 'normal', 'simple').required(),
        options: Joi.array()
          .items(
            Joi.object().keys({
              body: Joi.string().required(),
              isCorrect: Joi.boolean(),
              assignedScore: Joi.number().default(1),
              type: Joi.string().valid('text', 'image').default('text'),
              optionType: Joi.string().valid('option').default('option'),
              correctOption: Joi.string(),
              explanation: Joi.string(),
            })
          )
          .optional(),
        questions: Joi.array()
          .items(
            Joi.object().keys({
              body: Joi.string().required(),
              type: Joi.string().valid('text', 'image').default('text'),
              optionType: Joi.string().valid('question').default('question'),
            })
          )
          .optional(),
        displayType: Joi.string().valid('partial', 'empty').optional(),
      })
    )
    .min(1),
};

const setUpTheQuiz = {
  body: Joi.object().keys({
    quizId: Joi.number().required(),
    question_setUp: Joi.array().items(
      Joi.object().keys({
        questionId: Joi.number().required(),
      })
    ),
  }),
};

const updateTheQuizSetUp = {
  body: Joi.object().keys({
    quizId: Joi.number().required(),
    questionId: Joi.number().required(),
    relatedMaterialId: Joi.number(),
    objectiveId: Joi.number(),
  }),
};

const TakeTheQuiz = {
  body: Joi.object().keys({
    quizId: Joi.number().required(),
    question_response: Joi.array().items(
      Joi.object().keys({
        questionId: Joi.number().required(),
        optionIds: Joi.array().items(Joi.number()),
      })
    ),
  }),
};

const updateAnOption = {
  params: Joi.object().keys({
    id: Joi.number().required(),
  }),
  body: Joi.object().keys({
    body: Joi.string(),
    assignedScore: Joi.number(),
    isCorrect: Joi.boolean(),
  }),
};

const queryQuestions = {
  query: Joi.object().keys({
    body: Joi.string(),
    questionType: Joi.string().valid('multiple-choice-single', 'multiple-choice-multiple', 'coding', 'german', 'theory'),
    questionCategoryId: Joi.number(),
    levelOfDifficulty: Joi.string().valid('very difficult', 'difficult', 'normal', 'simple'),
    page: Joi.number().default(1),
    paginate: Joi.number().default(10),
  }),
};

const addOrRemoveQuestion = {
  body: Joi.object().keys({
    questionId: Joi.number().required(),
    quizId: Joi.number().required(),
  }),
};
const progressTracker = {
  body: Joi.object().keys({
    curriculumId: Joi.number().required(),
    userId: Joi.number().required(),
    itemId: Joi.number().required(),
  }),
};

const getProgressTracker = {
  query: Joi.object().keys({
    curriculumId: Joi.number().required(),
    userId: Joi.number(),
  }),
};
const getAllUserProgress = {
  query: Joi.object().keys({
    userId: Joi.number(),  // Optional: for admins to check other users
  }),
};
const submitCurriculum = {
  params: Joi.object().keys({
    id: Joi.number().required(),
  }),
  body: Joi.object().keys({
  }),
};
module.exports = {
  createCurriculum,
  getCurriculum,
  updateCurriculum,
  fetchCurriculumSectionItem,
  updateSectionItems,
  curriculumSection,
  fetchCurriculumSection,
  updateCurriculumSectionById,
  createQuiz,
  getQuizById,
  updateQuizById,
  deleteQuizById,
  updateQuestionById,
  setUpTheQuiz,
  TakeTheQuiz,
  createQuestionBank,
  updateAnOption,
  queryQuestions,
  addOrRemoveQuestion,
  createObjective,
  deleteObjective,
  updateObjective,
  updateTheQuizSetUp,
  mapQuestionsToQuiz,
  curriculumSectionItem,
  progressTracker,
  getProgressTracker,
  getAllUserProgress,
  submitCurriculum,
};

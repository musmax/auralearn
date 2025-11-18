const { User } = require('./user.model');
const { Role } = require('./role.model');
const { Permission } = require('./permission.model');
const { MessageTemplate } = require('./message_template.model');
const { Variable } = require('./variable.model');
const { Token } = require('./token.model');
const { Media } = require('./media.model');
const { SectionItems } = require('./sectionItem.model');
const { Curriculum } = require('./curriculum.model');
const { Objective } = require('./objective.model');
const { CurriculumSection } = require('./curriculumSection.model');
const { AdditionalMaterial } = require('./additionalMaterial.model');
const { Question } = require('./question.model');
const { QuestionOptions } = require('./questionOptions.model');
const { Quiz } = require('./quiz.model');
const { QuizSetUp } = require('./quizSetUp.model');
const { ProgressTracker } = require('./progressTracker.model');
exports.association = () => {
  // User - Token
  User.hasOne(Token, { foreignKey: 'userId', as: 'userToken' });
  Token.belongsTo(User, { foreignKey: 'userId', as: 'userToken' });

  // Role - Permission
  Role.belongsToMany(Permission, { through: 'role_permission' });
  Permission.belongsToMany(Role, { through: 'role_permission' });

  // User - Role
  User.belongsToMany(Role, { through: 'user_role' });
  Role.belongsToMany(User, { through: 'user_role' });

  // Message Template - Variable
  MessageTemplate.belongsToMany(Variable, { through: 'message_variable' });
  Variable.belongsToMany(MessageTemplate, { through: 'message_variable' });

  // User - Message Template
  User.belongsToMany(MessageTemplate, { through: 'user_message_template' });
  MessageTemplate.belongsToMany(User, { through: 'user_message_template' });

  // User - Media
  User.hasMany(Media, { foreignKey: 'userId', as: 'media' });
  Media.belongsTo(User, { foreignKey: 'userId', as: 'media' });

  // SectionItems - Objective (many to many)
  SectionItems.belongsToMany(Objective, { through: 'section_item_objective', foreignKey: 'sectionItemId', as: 'SectionItemsObjectives' });
  Objective.belongsToMany(SectionItems, { through: 'section_item_objective', foreignKey: 'objectiveId', as: 'SectionItemsObjectives' });

  // CurriculumSection - Objective (many to many)
  CurriculumSection.belongsToMany(Objective, { through: 'curriculum_section_objective', foreignKey: 'curriculumSectionId', as: 'CurriculumSectionObjectives' });
  Objective.belongsToMany(CurriculumSection, { through: 'curriculum_section_objective', foreignKey: 'objectiveId', as: 'CurriculumSectionObjectives' });

  // Curriculum - User
  User.hasMany(Curriculum, { foreignKey: 'createdBy', as: 'userCurriculum' });
  Curriculum.belongsTo(User, { foreignKey: 'createdBy', as: 'userCurriculum' });

  // Curriculum - curriculumSection
  Curriculum.hasMany(CurriculumSection, { foreignKey: 'curriculum_id', as: 'CurriculumSection' });
  CurriculumSection.belongsTo(Curriculum, { foreignKey: 'curriculum_id', as: 'CurriculumSection' });

  // curriculumSection - CurriculumSectionItem
  CurriculumSection.hasMany(SectionItems, { foreignKey: 'curriculum_section_id', as: 'CurriculumSectionItem' });
  SectionItems.belongsTo(CurriculumSection, { foreignKey: 'curriculum_section_id', as: 'CurriculumSectionItem' });

  // CurriculumSectionItem - AdditionalMaterial
  SectionItems.hasMany(AdditionalMaterial, { foreignKey: 'sectionItemId', as: 'SectionItemAdditionalMaterial' });
  AdditionalMaterial.belongsTo(SectionItems, { foreignKey: 'sectionItemId', as: 'SectionItemAdditionalMaterial' });

  //CurriculumSection - AdditionalMaterial
  CurriculumSection.hasMany(AdditionalMaterial, { foreignKey: 'curriculumSectionId', as: 'CurriculumSectionAdditionalMaterial' });
  AdditionalMaterial.belongsTo(CurriculumSection, { foreignKey: 'curriculumSectionId', as: 'CurriculumSectionAdditionalMaterial' });

  // SectionItems - Question
  SectionItems.hasMany(Question, { foreignKey: 'sectionItemId', as: 'SectionItemQuestions' });
  Question.belongsTo(SectionItems, { foreignKey: 'sectionItemId', as: 'SectionItemQuestions' });

  // Question - QuestionOptions
  Question.hasMany(QuestionOptions, { foreignKey: 'questionId', as: 'QuestionOptions' });
  QuestionOptions.belongsTo(Question, { foreignKey: 'questionId', as: 'QuestionOptions' });

  // Quiz - SectionItems
  Quiz.hasOne(SectionItems, { foreignKey: 'quizId', as: 'SectionItemQuiz' });
  SectionItems.belongsTo(Quiz, { foreignKey: 'quizId', as: 'SectionItemQuiz' });

  // Quiz - Question (many to many)
  Quiz.belongsToMany(Question, { through: 'quiz_question', foreignKey: 'quizId', as: 'QuizQuestions' });
  Question.belongsToMany(Quiz, { through: 'quiz_question', foreignKey: 'questionId', as: 'QuizQuestions' });

  // Curriculum - Objective
  Curriculum.hasMany(Objective, { foreignKey: 'curriculumId', as: 'CurriculumObjective' });
  Objective.belongsTo(Curriculum, { foreignKey: 'curriculumId', as: 'CurriculumObjective' });

  // Quiz - QuizSetUp
  Question.hasMany(QuizSetUp, { foreignKey: 'questionId', as: 'question' });
  QuizSetUp.belongsTo(Question, { foreignKey: 'questionId', as: 'question' });

  Quiz.hasMany(QuizSetUp, { foreignKey: 'quizId', as: 'quizQuestions' });
  QuizSetUp.belongsTo(Quiz, { foreignKey: 'quizId', as: 'quizQuestions' });

  // User - Question
  User.hasMany(Question, { foreignKey: 'createdBy', as: 'userQuestions' });
  Question.belongsTo(User, { foreignKey: 'createdBy', as: 'userQuestions' });
};
// ProgressTracker associations
ProgressTracker.belongsTo(User, { foreignKey: 'userId', as: 'user' });
ProgressTracker.belongsTo(Curriculum, { foreignKey: 'curriculumId', as: 'curriculum' });
ProgressTracker.belongsTo(SectionItems, { foreignKey: 'itemId', as: 'item' });
User.hasMany(ProgressTracker, { foreignKey: 'userId', as: 'progress' });
Curriculum.hasMany(ProgressTracker, { foreignKey: 'curriculumId', as: 'progress' });
SectionItems.hasMany(ProgressTracker, { foreignKey: 'itemId', as: 'progress' });
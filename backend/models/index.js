const Sequelize = require("sequelize");
const sequelize = require("../config/database");

const User = require("./user.model")(sequelize, Sequelize);
const Teacher = require("./teacher.model")(sequelize, Sequelize);
const Category = require("./category.model")(sequelize, Sequelize);
const Course = require("./course.model")(sequelize, Sequelize);
const Enrollment = require("./enrollment.model")(sequelize, Sequelize);
const Lesson = require("./lesson.model")(sequelize, Sequelize);
const Review = require("./review.model")(sequelize, Sequelize);

Object.values(sequelize.models).forEach((model) => {
  if (model.associate) model.associate(sequelize.models);
});

module.exports = {
  sequelize,
  User,
  Teacher,
  Category,
  Course,
  Enrollment,
  Lesson,
  Review,
};

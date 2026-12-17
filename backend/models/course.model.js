module.exports = (sequelize, DataTypes) => {
  const Course = sequelize.define("Course", {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    title: {
      type: DataTypes.STRING(180),
      allowNull: false,
    },
    description: {
      type: DataTypes.TEXT,
      allowNull: false,
    },
    image: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "",
    },
    price: {
      type: DataTypes.INTEGER,
      allowNull: false,
      defaultValue: 0,
    },
    duration: {
      type: DataTypes.STRING(60),
      allowNull: false,
    },
    level: {
      type: DataTypes.STRING(60),
      allowNull: false,
    },
    categoryId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    teacherId: {
      type: DataTypes.INTEGER,
      allowNull: false,
    },
    isPublished: {
      type: DataTypes.BOOLEAN,
      allowNull: false,
      defaultValue: true,
    },
  });

  Course.associate = (models) => {
    Course.belongsTo(models.Category, {
      foreignKey: "categoryId",
      as: "category",
      onDelete: "RESTRICT",
    });
    Course.belongsTo(models.Teacher, {
      foreignKey: "teacherId",
      as: "teacher",
      onDelete: "RESTRICT",
    });
    Course.hasMany(models.Lesson, {
      foreignKey: "courseId",
      as: "lessons",
      onDelete: "CASCADE",
    });
    Course.hasMany(models.Enrollment, {
      foreignKey: "courseId",
      as: "enrollments",
      onDelete: "CASCADE",
    });
    Course.hasMany(models.Review, {
      foreignKey: "courseId",
      as: "reviews",
      onDelete: "CASCADE",
    });
  };

  return Course;
};

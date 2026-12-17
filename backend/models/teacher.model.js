module.exports = (sequelize, DataTypes) => {
  const Teacher = sequelize.define("Teacher", {
    id: {
      type: DataTypes.INTEGER,
      autoIncrement: true,
      primaryKey: true,
    },
    userId: {
      type: DataTypes.INTEGER,
      allowNull: false,
      unique: true,
    },
    bio: {
      type: DataTypes.TEXT,
      allowNull: false,
      defaultValue: "",
    },
    specialization: {
      type: DataTypes.STRING(120),
      allowNull: false,
    },
    experience: {
      type: DataTypes.STRING(60),
      allowNull: false,
      defaultValue: "",
    },
    photo: {
      type: DataTypes.STRING,
      allowNull: false,
      defaultValue: "",
    },
  });

  Teacher.associate = (models) => {
    Teacher.belongsTo(models.User, {
      foreignKey: "userId",
      as: "user",
      onDelete: "RESTRICT",
    });
    Teacher.hasMany(models.Course, {
      foreignKey: "teacherId",
      as: "courses",
      onDelete: "RESTRICT",
    });
  };

  return Teacher;
};

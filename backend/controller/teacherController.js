const { randomBytes } = require("crypto");
const { sequelize, Teacher, User, Course, Enrollment, Review } = require("../models");
const { validateTeacher } = require("../validations/commonValidation");
const courseController = require("./courseController");

async function serializeTeacher(teacher) {
  const item = teacher.toJSON();
  const fullName = item.user ? item.user.fullName : "";
  const courses = await Course.findAll({ where: { teacherId: item.id } });
  const courseIds = courses.map((course) => course.id);
  let studentsCount = 0;
  if (courseIds.length > 0) {
    studentsCount = await Enrollment.count({
      where: { courseId: courseIds, status: "Tasdiqlangan" },
    });
  }
  const reviews = courseIds.length
    ? await Review.findAll({ where: { courseId: courseIds }, attributes: ["rating"] })
    : [];
  const rating = reviews.length
    ? Number((reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length).toFixed(1))
    : 0;
  return {
    id: item.id,
    userId: item.userId,
    fullName,
    specialty: item.specialization,
    specialization: item.specialization,
    experience: item.experience,
    bio: item.bio,
    photo: item.photo,
    studentsCount,
    rating,
    skills: [],
  };
}

exports.getAll = async (req, res, next) => {
  try {
    const teachers = await Teacher.findAll({
      include: [{ model: User, as: "user", attributes: ["id", "fullName"] }],
    });
    const data = [];
    for (const teacher of teachers) data.push(await serializeTeacher(teacher));
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const teacher = await Teacher.findByPk(req.params.id, {
      include: [{ model: User, as: "user", attributes: ["id", "fullName"] }],
    });
    if (!teacher) return res.status(404).json({ message: "O‘qituvchi topilmadi" });
    res.status(200).json(await serializeTeacher(teacher));
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  const { error, value } = validateTeacher(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  try {
    const teacherId = await sequelize.transaction(async (transaction) => {
      let user;
      if (value.userId) {
        user = await User.findByPk(value.userId, { transaction });
        if (!user) {
          const error = new Error("Foydalanuvchi topilmadi");
          error.status = 404;
          throw error;
        }
        if (user.role !== "teacher") {
          const error = new Error("Foydalanuvchi roli teacher bo‘lishi kerak");
          error.status = 400;
          throw error;
        }
      } else {
        const username = `teacher_${randomBytes(6).toString("hex")}`;
        user = await User.create({
          fullName: value.fullName,
          username,
          email: `${username}@bilimhub.local`,
          phone: "",
          password: randomBytes(24).toString("hex"),
          role: "teacher",
          isActive: true,
        }, { transaction });
      }

      const teacher = await Teacher.create({
        userId: user.id,
        bio: value.bio || "",
        specialization: value.specialization || value.specialty,
        experience: value.experience || "",
        photo: value.photo || "",
      }, { transaction });
      return teacher.id;
    });
    const teacher = await Teacher.findByPk(teacherId, {
      include: [{ model: User, as: "user", attributes: ["id", "fullName"] }],
    });
    res.status(201).json(await serializeTeacher(teacher));
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  const { error, value } = validateTeacher(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  try {
    const teacher = await Teacher.findByPk(req.params.id, {
      include: [{ model: User, as: "user", attributes: ["id", "fullName"] }],
    });
    if (!teacher) return res.status(404).json({ message: "O‘qituvchi topilmadi" });

    await teacher.update({
      bio: value.bio ?? teacher.bio,
      specialization: value.specialization || value.specialty || teacher.specialization,
      experience: value.experience ?? teacher.experience,
      photo: value.photo ?? teacher.photo,
    });
    if (value.fullName && teacher.user) {
      await teacher.user.update({ fullName: value.fullName });
    }
    res.status(200).json(await serializeTeacher(teacher));
  } catch (error) {
    next(error);
  }
};

exports.getCourses = async (req, res, next) => {
  try {
    const teacher = await Teacher.findByPk(req.params.id);
    if (!teacher) return res.status(404).json({ message: "O‘qituvchi topilmadi" });
    const courses = await Course.findAll({
      where: { teacherId: teacher.id },
      include: courseController.courseIncludes,
      order: [["id", "DESC"]],
    });
    const data = [];
    for (const course of courses) data.push(await courseController.serializeCourse(course));
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const teacher = await Teacher.findByPk(req.params.id);
    if (!teacher) return res.status(404).json({ message: "O‘qituvchi topilmadi" });
    await teacher.destroy();
    res.status(200).json({ deleted: true });
  } catch (error) {
    next(error);
  }
};

const { Op } = require("sequelize");
const { sequelize, Course, Category, Teacher, User, Lesson, Review, Enrollment } = require("../models");
const {
  validateCourse,
  validateCourseUpdate,
} = require("../validations/courseValidation");

const courseIncludes = [
  { model: Category, as: "category" },
  {
    model: Teacher,
    as: "teacher",
    include: [{ model: User, as: "user", attributes: ["id", "fullName"] }],
  },
  { model: Lesson, as: "lessons" },
  { model: Review, as: "reviews", attributes: ["id", "rating", "comment", "createdAt"] },
  { model: Enrollment, as: "enrollments", attributes: ["id", "status"] },
];

async function serializeCourse(course) {
  const item = course.toJSON();
  const lessonCount = item.lessons.length;
  const enrollments = item.enrollments;
  const reviews = item.reviews;
  const rating = reviews.length
    ? Number((reviews.reduce((sum, review) => sum + Number(review.rating), 0) / reviews.length).toFixed(1))
    : 0;
  const { category, teacher, lessons, reviews: courseReviews, enrollments: courseEnrollments, ...courseData } = item;

  return {
    ...courseData,
    category: category ? category.name : null,
    teacherName: teacher && teacher.user ? teacher.user.fullName : null,
    lessonsCount: lessonCount,
    schedule: item.duration,
    modules: lessons.map((lesson) => lesson.title),
    rating,
    studentsCount: enrollments.filter((enrollment) => enrollment.status === "Tasdiqlangan").length,
    featured: item.isPublished,
  };
}

async function findCourse(id) {
  return Course.findByPk(id, {
    include: courseIncludes,
  });
}

exports.getAll = async (req, res, next) => {
  try {
    const where = {};
    const categoryInclude = { model: Category, as: "category" };
    if (req.query.category) {
      if (/^[1-9]\d*$/.test(req.query.category)) {
        where.categoryId = Number(req.query.category);
      } else {
        categoryInclude.where = { name: req.query.category };
        categoryInclude.required = true;
      }
    }
    if (req.query.level) where.level = req.query.level;
    if (req.query.search) {
      where[Op.or] = [
        { title: { [Op.iLike]: `%${req.query.search}%` } },
        { description: { [Op.iLike]: `%${req.query.search}%` } },
      ];
    }

    const page = Number(req.query.page || 1);
    const limit = Number(req.query.limit || 100);
    if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 100) {
      return res.status(400).json({ message: "page va limit musbat butun son bo‘lishi kerak (limit 100 dan oshmasin)" });
    }
    const offset = (page - 1) * limit;
    const { count, rows } = await Course.findAndCountAll({
      where,
      include: [categoryInclude, ...courseIncludes.slice(1)],
      distinct: true,
      limit,
      offset,
      order: [["id", "DESC"]],
    });

    const data = [];
    for (const course of rows) data.push(await serializeCourse(course));
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};

exports.getByTeacher = async (req, res, next) => {
  try {
    const teacher = await Teacher.findByPk(req.params.id);
    if (!teacher) return res.status(404).json({ message: "O‘qituvchi topilmadi" });
    const courses = await Course.findAll({
      where: { teacherId: teacher.id },
      include: courseIncludes,
      order: [["id", "DESC"]],
    });
    const data = [];
    for (const course of courses) data.push(await serializeCourse(course));
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};

exports.getById = async (req, res, next) => {
  try {
    const course = await findCourse(req.params.id);
    if (!course) return res.status(404).json({ message: "Kurs topilmadi" });
    res.status(200).json(await serializeCourse(course));
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  const { error, value } = validateCourse(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  try {
    const courseId = await sequelize.transaction(async (transaction) => {
      let categoryId = value.categoryId || null;
      if (!categoryId && value.category) {
        const [category] = await Category.findOrCreate({
          where: { name: value.category },
          defaults: { name: value.category, description: "", image: "" },
          transaction,
        });
        categoryId = category.id;
      }

      let teacherId = value.teacherId || null;
      if (!teacherId && value.teacherName) {
        const teacherUser = await User.findOne({
          where: { fullName: value.teacherName, role: "teacher" },
          attributes: ["id"],
          transaction,
        });
        if (teacherUser) {
          const teacher = await Teacher.findOne({
            where: { userId: teacherUser.id },
            transaction,
          });
          teacherId = teacher ? teacher.id : null;
        }
      }
      if (!teacherId) {
        const error = new Error("Tanlangan o‘qituvchi topilmadi");
        error.status = 400;
        throw error;
      }

      const course = await Course.create({
        title: value.title,
        description: value.description,
        image: value.image || "",
        price: value.price,
        duration: value.duration || value.schedule,
        level: value.level,
        categoryId,
        teacherId,
        isPublished: value.isPublished ?? true,
      }, { transaction });

      if (Array.isArray(value.modules)) {
        await Lesson.bulkCreate(value.modules.map((title, index) => ({
          courseId: course.id,
          title,
          description: "",
          videoUrl: "",
          order: index + 1,
        })), { transaction });
      }

      return course.id;
    });

    res.status(201).json(await serializeCourse(await findCourse(courseId)));
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  const { error, value } = validateCourseUpdate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  try {
    await sequelize.transaction(async (transaction) => {
      const course = await Course.findByPk(req.params.id, { transaction });
      if (!course) {
        const error = new Error("Kurs topilmadi");
        error.status = 404;
        throw error;
      }

      let categoryId = value.categoryId;
      if (!categoryId && value.category) {
        const [category] = await Category.findOrCreate({
          where: { name: value.category },
          defaults: { name: value.category, description: "", image: "" },
          transaction,
        });
        categoryId = category.id;
      }
      let teacherId = value.teacherId;
      if (!teacherId && value.teacherName) {
        const teacherUser = await User.findOne({
          where: { fullName: value.teacherName, role: "teacher" },
          attributes: ["id"],
          transaction,
        });
        const teacher = teacherUser
          ? await Teacher.findOne({ where: { userId: teacherUser.id }, transaction })
          : null;
        if (!teacher) {
          const error = new Error("Tanlangan o‘qituvchi topilmadi");
          error.status = 400;
          throw error;
        }
        teacherId = teacher.id;
      }

      await course.update({
        title: value.title ?? course.title,
        description: value.description ?? course.description,
        image: value.image ?? course.image,
        price: value.price ?? course.price,
        duration: value.duration ?? value.schedule ?? course.duration,
        level: value.level ?? course.level,
        categoryId: categoryId ?? course.categoryId,
        teacherId: teacherId ?? course.teacherId,
        isPublished: value.isPublished ?? course.isPublished,
      }, { transaction });

      if (Array.isArray(value.modules)) {
        await Lesson.destroy({ where: { courseId: course.id }, transaction });
        await Lesson.bulkCreate(value.modules.map((title, index) => ({
          courseId: course.id,
          title,
          description: "",
          videoUrl: "",
          order: index + 1,
        })), { transaction });
      }
    });
    res.status(200).json(await serializeCourse(await findCourse(req.params.id)));
  } catch (error) {
    next(error);
  }
};

exports.serializeCourse = serializeCourse;
exports.courseIncludes = courseIncludes;

exports.remove = async (req, res, next) => {
  try {
    const course = await Course.findByPk(req.params.id);
    if (!course) return res.status(404).json({ message: "Kurs topilmadi" });
    await course.destroy();
    res.status(200).json({ deleted: true });
  } catch (error) {
    next(error);
  }
};

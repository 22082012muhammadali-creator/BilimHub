const { Lesson, Course, Teacher } = require("../models");
const {
  validateLesson,
  validateLessonUpdate,
} = require("../validations/commonValidation");

async function teacherOwnsCourse(courseId, userId) {
  const teacher = await Teacher.findOne({ where: { userId } });
  if (!teacher) return false;
  const course = await Course.findOne({ where: { id: courseId, teacherId: teacher.id } });
  return Boolean(course);
}

exports.getByCourse = async (req, res, next) => {
  try {
    const lessons = await Lesson.findAll({
      where: { courseId: req.params.courseId },
      order: [["order", "ASC"]],
    });
    res.status(200).json(lessons);
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  const { error } = validateLesson(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  try {
    if (
      req.user.role === "teacher" &&
      !(await teacherOwnsCourse(req.body.courseId, req.user.id))
    ) {
      return res.status(403).json({ message: "Siz bu kursni boshqara olmaysiz" });
    }
    const lesson = await Lesson.create(req.body);
    res.status(201).json(lesson);
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  const { error, value } = validateLessonUpdate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  try {
    const lesson = await Lesson.findByPk(req.params.id);
    if (!lesson) return res.status(404).json({ message: "Dars topilmadi" });
    const targetCourseId = value.courseId || lesson.courseId;
    if (
      req.user.role === "teacher" &&
      !(await teacherOwnsCourse(targetCourseId, req.user.id))
    ) {
      return res.status(403).json({ message: "Siz bu kursni boshqara olmaysiz" });
    }
    await lesson.update(value);
    res.status(200).json(lesson);
  } catch (error) {
    next(error);
  }
};

exports.remove = async (req, res, next) => {
  try {
    const lesson = await Lesson.findByPk(req.params.id);
    if (!lesson) return res.status(404).json({ message: "Dars topilmadi" });
    await lesson.destroy();
    res.status(200).json({ deleted: true });
  } catch (error) {
    next(error);
  }
};

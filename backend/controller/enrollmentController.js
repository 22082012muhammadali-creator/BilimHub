const { Enrollment, Course, User } = require("../models");
const {
  validateEnrollment,
  validateEnrollmentUpdate,
} = require("../validations/commonValidation");

const studentAttributes = ["id", "username", "fullName", "phone", "email", "role"];

async function serializeEnrollment(enrollment) {
  const item = enrollment.toJSON();
  return {
    ...item,
    studentId: item.studentId,
    userId: item.studentId,
    studentName: item.student ? item.student.fullName : null,
    studentPhone: item.student ? item.student.phone : null,
    courseTitle: item.course ? item.course.title : null,
    enrollmentDate: item.enrollmentDate,
  };
}

exports.getAll = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.findAll({
      include: [
        { model: User, as: "student", attributes: studentAttributes },
        { model: Course, as: "course" },
      ],
      order: [["id", "DESC"]],
    });
    const data = [];
    for (const enrollment of enrollments) data.push(await serializeEnrollment(enrollment));
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};

exports.getMy = async (req, res, next) => {
  try {
    const enrollments = await Enrollment.findAll({
      where: { studentId: req.user.id },
      include: [
        { model: User, as: "student", attributes: studentAttributes },
        { model: Course, as: "course" },
      ],
      order: [["id", "DESC"]],
    });
    const data = [];
    for (const enrollment of enrollments) data.push(await serializeEnrollment(enrollment));
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  const { error, value } = validateEnrollment(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  try {
    if (
      (value.userId && value.userId !== req.user.id) ||
      (value.studentId && value.studentId !== req.user.id)
    ) {
      return res.status(403).json({ message: "Faqat o‘z nomingizdan ariza yuborishingiz mumkin" });
    }

    const enrollment = await Enrollment.create({
      studentId: req.user.id,
      courseId: value.courseId,
      status: "Kutilmoqda",
      progress: 0,
    });
    await enrollment.reload({
      include: [
        { model: User, as: "student", attributes: studentAttributes },
        { model: Course, as: "course" },
      ],
    });
    res.status(201).json(await serializeEnrollment(enrollment));
  } catch (error) {
    next(error);
  }
};

exports.update = async (req, res, next) => {
  const { error, value } = validateEnrollmentUpdate(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  try {
    const enrollment = await Enrollment.findByPk(req.params.id, {
      include: [
        { model: User, as: "student", attributes: studentAttributes },
        { model: Course, as: "course" },
      ],
    });
    if (!enrollment) return res.status(404).json({ message: "Ariza topilmadi" });

    await enrollment.update({
      status: value.status ?? enrollment.status,
      progress: value.progress ?? enrollment.progress,
    });
    res.status(200).json(await serializeEnrollment(enrollment));
  } catch (error) {
    next(error);
  }
};

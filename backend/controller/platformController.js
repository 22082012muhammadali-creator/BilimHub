const { fn, col } = require("sequelize");
const { User, Course, Teacher, Enrollment, Review } = require("../models");
const { validateConsultation } = require("../validations/commonValidation");

const consultations = [];

exports.getStats = async (req, res, next) => {
  try {
    const [activeCourses, teachers, students, graduates, reviewStats] = await Promise.all([
      Course.count({ where: { isPublished: true } }),
      Teacher.count(),
      User.count({ where: { role: "student" } }),
      Enrollment.count({ where: { progress: 100 } }),
      Review.findOne({
        attributes: [[fn("AVG", col("rating")), "rating"]],
        raw: true,
      }),
    ]);
    const rating = Number(Number(reviewStats.rating || 0).toFixed(1));
    res.status(200).json({
      graduates,
      activeCourses,
      teachers,
      students,
      employmentRate: null,
      rating,
    });
  } catch (error) {
    next(error);
  }
};

exports.createConsultation = async (req, res) => {
  const { error, value } = validateConsultation(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });
  const item = {
    id: consultations.length + 1,
    fullName: value.fullName,
    phone: value.phone,
    topic: value.topic || "",
    status: "Yangi",
    createdAt: new Date().toISOString().slice(0, 10),
  };
  consultations.unshift(item);
  res.status(201).json(item);
};

exports.getConsultations = async (req, res) => {
  res.status(200).json(consultations);
};

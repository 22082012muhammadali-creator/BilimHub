const { Review, User } = require("../models");
const { validateReview } = require("../validations/commonValidation");

exports.getByCourse = async (req, res, next) => {
  try {
    const reviews = await Review.findAll({
      where: { courseId: req.params.courseId },
      include: [{
        model: User,
        as: "student",
        attributes: ["id", "username", "fullName"],
      }],
      order: [["id", "DESC"]],
    });
    const data = reviews.map((review) => {
      const item = review.toJSON();
      return {
        ...item,
        authorName: item.student ? item.student.fullName : item.authorName || "Mehmon",
      };
    });
    res.status(200).json(data);
  } catch (error) {
    next(error);
  }
};

exports.create = async (req, res, next) => {
  const { error } = validateReview(req.body);
  if (error) return res.status(400).json({ message: error.details[0].message });

  try {
    const review = await Review.create({
      studentId: req.user.id,
      courseId: req.params.courseId,
      rating: req.body.rating,
      comment: req.body.comment,
    });
    await review.reload({
      include: [{
        model: User,
        as: "student",
        attributes: ["id", "username", "fullName"],
      }],
    });
    res.status(201).json({
      ...review.toJSON(),
      authorName: review.student ? review.student.fullName : req.body.authorName || "Mehmon",
    });
  } catch (error) {
    next(error);
  }
};

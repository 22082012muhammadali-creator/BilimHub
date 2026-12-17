const Joi = require("joi");

exports.validateTeacher = (body) => {
  const schema = Joi.object({
    fullName: Joi.string().trim().optional(),
    specialty: Joi.string().trim().optional(),
    specialization: Joi.string().trim().optional(),
    experience: Joi.string().allow("").optional(),
    bio: Joi.string().allow("").optional(),
    photo: Joi.string().allow("").optional(),
    userId: Joi.number().integer().positive().optional(),
    skills: Joi.array().items(Joi.string()).optional(),
  })
    .or("userId", "fullName")
    .or("specialty", "specialization");
  return schema.validate(body);
};

exports.validateCategory = (body) => {
  const schema = Joi.object({
    name: Joi.string().trim().required(),
    description: Joi.string().allow("").optional(),
    image: Joi.string().allow("").optional(),
  });
  return schema.validate(body);
};

exports.validateEnrollment = (body) => {
  const schema = Joi.object({
    studentId: Joi.number().integer().positive().optional(),
    userId: Joi.number().integer().positive().optional(),
    studentName: Joi.string().trim().optional(),
    studentPhone: Joi.string().trim().optional(),
    courseId: Joi.number().integer().positive().required(),
    courseTitle: Joi.string().optional(),
    enrollmentDate: Joi.date().iso().optional(),
    notes: Joi.string().allow("").optional(),
    status: Joi.string().valid("Kutilmoqda", "Tasdiqlangan", "Bekor qilindi").optional(),
    progress: Joi.number().integer().min(0).max(100).optional(),
  });
  return schema.validate(body);
};

exports.validateEnrollmentUpdate = (body) => {
  const schema = Joi.object({
    status: Joi.string().valid("Kutilmoqda", "Tasdiqlangan", "Bekor qilindi"),
    progress: Joi.number().integer().min(0).max(100),
  }).min(1);
  return schema.validate(body);
};

exports.validateLesson = (body) => {
  const schema = Joi.object({
    courseId: Joi.number().integer().positive().required(),
    title: Joi.string().trim().required(),
    description: Joi.string().allow("").optional(),
    videoUrl: Joi.string().allow("").optional(),
    order: Joi.number().integer().min(1).optional(),
  });
  return schema.validate(body);
};

exports.validateLessonUpdate = (body) => {
  const schema = Joi.object({
    courseId: Joi.number().integer().positive(),
    title: Joi.string().trim().min(1),
    description: Joi.string().allow(""),
    videoUrl: Joi.string().allow(""),
    order: Joi.number().integer().min(1),
  }).min(1);
  return schema.validate(body);
};

exports.validateReview = (body) => {
  const schema = Joi.object({
    authorName: Joi.string().trim().optional(),
    studentId: Joi.number().integer().positive().optional(),
    rating: Joi.number().integer().min(1).max(5).required(),
    comment: Joi.string().trim().required(),
  });
  return schema.validate(body);
};

exports.validateConsultation = (body) => {
  const schema = Joi.object({
    fullName: Joi.string().trim().min(2).required(),
    phone: Joi.string().trim().required(),
    topic: Joi.string().trim().allow("").optional(),
  });
  return schema.validate(body);
};

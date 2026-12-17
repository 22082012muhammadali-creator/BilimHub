const Joi = require("joi");

exports.validateCourse = (body) => {
  const schema = Joi.object({
    title: Joi.string().trim().required(),
    description: Joi.string().allow("").required(),
    image: Joi.string().allow("").optional(),
    price: Joi.number().integer().min(0).required(),
    duration: Joi.string().trim().optional(),
    level: Joi.string().trim().required(),
    categoryId: Joi.number().integer().positive().optional(),
    teacherId: Joi.number().integer().positive().optional(),
    isPublished: Joi.boolean().optional(),
    category: Joi.string().trim().min(1).optional(),
    teacherName: Joi.string().trim().min(1).optional(),
    lessonsCount: Joi.number().integer().min(0).optional(),
    schedule: Joi.string().trim().optional(),
    modules: Joi.array().items(Joi.string().trim()).optional(),
  })
    .or("duration", "schedule")
    .or("categoryId", "category")
    .or("teacherId", "teacherName");
  return schema.validate(body);
};

exports.validateCourseUpdate = (body) => {
  const schema = Joi.object({
    title: Joi.string().trim().min(1),
    description: Joi.string().allow(""),
    image: Joi.string().allow(""),
    price: Joi.number().integer().min(0),
    duration: Joi.string().trim(),
    level: Joi.string().trim().min(1),
    categoryId: Joi.number().integer().positive(),
    teacherId: Joi.number().integer().positive(),
    isPublished: Joi.boolean(),
    category: Joi.string().trim().min(1),
    teacherName: Joi.string().trim().min(1),
    lessonsCount: Joi.number().integer().min(0),
    schedule: Joi.string().trim(),
    modules: Joi.array().items(Joi.string().trim()),
  }).min(1);
  return schema.validate(body);
};

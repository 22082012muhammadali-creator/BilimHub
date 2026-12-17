const Joi = require("joi");

exports.validateRegister = (body) => {
  const schema = Joi.object({
    fullName: Joi.string().trim().min(2).required(),
    username: Joi.string().trim().lowercase().min(3).required(),
    email: Joi.string().trim().lowercase().email().required(),
    phone: Joi.string().trim().required(),
    password: Joi.string().min(6).required(),
    confirmPassword: Joi.string().valid(Joi.ref("password")).required(),
    courseId: Joi.number().integer().positive().optional().empty(""),
  });
  return schema.validate(body);
};

exports.validateLogin = (body) => {
  const schema = Joi.object({
    identifier: Joi.string().trim().required(),
    password: Joi.string().required(),
  });
  return schema.validate(body);
};

exports.validateProfile = (body) => {
  const schema = Joi.object({
    fullName: Joi.string().trim().min(2).required(),
    phone: Joi.string().trim().required(),
    email: Joi.string().trim().lowercase().email().optional(),
  });
  return schema.validate(body);
};

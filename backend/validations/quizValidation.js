const Joi = require("joi");

exports.validateQuizSubmission = (body) => {
  const schema = Joi.object({
    answers: Joi.object()
      .pattern(Joi.string(), Joi.number().integer().min(0))
      .required(),
    studentName: Joi.string().trim().optional(),
    timeSpentSeconds: Joi.number().integer().min(0).optional(),
  });
  return schema.validate(body);
};

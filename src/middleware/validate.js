const Joi = require('joi');

const validate = (schemas) => {
  const requestSchema = Joi.object({
    body: schemas.body || Joi.object().unknown(true),
    params: schemas.params || Joi.object().unknown(true)
  }).unknown(false);

  return (req, res, next) => {
    const { error, value } = requestSchema.validate({
      body: req.body === undefined ? {} : req.body,
      params: req.params
    }, {
      abortEarly: false,
      convert: true
    });

    if (error) {
      return res.status(400).json({
        message: 'Request validation failed',
        errors: error.details.map(({ path, message }) => ({
          field: path.slice(1).join('.'),
          message
        }))
      });
    }

    req.body = value.body;
    req.params = value.params;
    return next();
  };
};

module.exports = { validate };

const { error } = require('../utils/apiResponse');

const validateRequest = (schema, source = 'body') => {
  return (req, res, next) => {
    const { error: validationError, value } = schema.validate(req[source], {
      abortEarly: false,
      stripUnknown: true,
    });

    if (validationError) {
      const details = validationError.details.map((d) => ({
        field: d.path.join('.'),
        message: d.message,
      }));
      return error(res, 'Validasi gagal.', 400, 'VALIDATION_ERROR', details);
    }

    req[source] = value;
    next();
  };
};

module.exports = validateRequest;

const validate = (schema) => (req, res, next) => {
  try {
    const data = { ...req.body, ...req.query, ...req.params };
    const parsed = schema.parse(data);
    req.validated = parsed;
    next();
  } catch (error) {
    next(error);
  }
};

const validateBody = (schema) => (req, res, next) => {
  try {
    req.validated = schema.parse(req.body);
    next();
  } catch (error) {
    next(error);
  }
};

module.exports = { validate, validateBody };

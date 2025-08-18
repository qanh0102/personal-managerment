const validate = (schema, where = 'body') => (req, res, next) => {
  try {
    const parsed = schema.parse(req[where]);
    req[where] = parsed;
    next();
  } catch (err) {
    return res.status(400).json({ message: 'Validation error', errors: err.errors });
  }
};
module.exports = validate;

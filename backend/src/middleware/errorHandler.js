function errorHandler(error, req, res, next) {
  const isValidation = error.name === "ZodError";
  const status = isValidation ? 400 : 500;

  res.status(status).json({
    message: isValidation ? "Validation failed" : "Internal server error",
    details: isValidation ? error.flatten() : undefined
  });
}

module.exports = {
  errorHandler
};


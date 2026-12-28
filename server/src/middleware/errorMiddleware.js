function errorMiddleware(err, req, res, next) {
  console.error("SERVER ERROR:", err);

  const statusCode =
    err.statusCode ||
    err.status ||
    (err.name === "MulterError"
      ? err.code === "LIMIT_FILE_SIZE"
        ? 413
        : 400
      : 500);
  const message =
    statusCode >= 500
      ? "The server could not complete the request."
      : err.message || "The request is invalid.";

  res.status(statusCode).json({
    success: false,
    error: message,
  });
}

module.exports = errorMiddleware;
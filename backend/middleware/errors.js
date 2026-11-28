export function notFound(req, res) {
  res.status(404).json({ success: false, message: `Route not found: ${req.method} ${req.path}` });
}

export function errorHandler(error, req, res, next) {
  console.error(error);
  if (error.name === 'ZodError') {
    return res.status(400).json({ success: false, message: 'Please check the submitted fields.', errors: error.flatten() });
  }
  if (error.code === 11000) {
    return res.status(409).json({ success: false, message: 'That value is already in use.' });
  }
  if (error.type === 'entity.too.large' || error.status === 413) {
    return res.status(413).json({ success: false, message: 'The uploaded image or file is too large. Please use a smaller file.' });
  }
  const statusCode = error.status || error.statusCode || 500;
  res.status(statusCode).json({ success: false, message: error.message || 'Something went wrong. Please try again.' });
}

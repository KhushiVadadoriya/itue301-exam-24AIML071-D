export default function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.code === 11000) {
    return res.status(409).json({ success: false, message: 'A record with that value already exists' });
  }
  if (error.name === 'ValidationError' || error.name === 'CastError' || error instanceof SyntaxError) {
    return res.status(400).json({ success: false, message: error.message || 'Invalid request' });
  }
  console.error(error.message);
  return res.status(500).json({ success: false, message: 'Internal server error' });
}

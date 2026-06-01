function errorHandler(err, req, res, next) {
  console.error('[Error Handler] Caught exception:', {
    message: err.message,
    stack: err.stack,
    status: err.status,
    code: err.code,
  })

  let status = err.status || 500
  let code = err.code || 'INTERNAL_ERROR'
  let message = err.message || 'An unexpected error occurred'
  let details = err.details || null

  if (err.type === 'entity.parse.failed' || err instanceof SyntaxError) {
    status = 400
    code = 'INVALID_JSON'
    message = 'Invalid request body'
  }

  if (err.name === 'SequelizeValidationError' || err.name === 'SequelizeUniqueConstraintError') {
    status = 400
    code = 'VALIDATION_ERROR'
    details = err.errors.map((validationError) => ({
      field: validationError.path,
      message: validationError.message,
    }))
    message = 'Validation failed'
  }

  if (process.env.NODE_ENV === 'production' && status === 500) {
    message = 'An unexpected error occurred on our server.'
  }

  return res.status(status).json({
    success: false,
    error: {
      message,
      code,
      details,
    },
  })
}

module.exports = errorHandler

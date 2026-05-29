


const errorMiddleware = (err, req, res, next) => {
  const statusCode = err.statusCode || 500;
  const message = err.message || "Internal Server Error";

  res.status(statusCode).json({
    success: false,
    errorName: err.name || "ServerError",
    message: message, 


    
    errorDetails: err.message,
    
    fileLocation: process.env.NODE_ENV === "development" ? err.stack : undefined,
  });
};

export default errorMiddleware;

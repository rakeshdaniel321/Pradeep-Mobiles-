

class CustomError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
  }
}


export class BadRequestError extends CustomError {
  constructor(message) {
    super(message, 400);
    this.name = "BadRequestError";
  }
}

export class UnauthorizedError extends CustomError {
  constructor(message) {
    super(message, 401);
    this.name = "UnauthorizedError";
  }
}

export class NotFoundError extends CustomError {
  constructor(message) {
    super(message, 404);
    this.name = "NotFoundError";
  }
}


export class InternalServerError extends CustomError{
  constructor(message){
    super(message,500);
    this.name="InternalServerError"
  }
}

export class ForbiddenError extends CustomError{
  constructor(message){
    super(message,403);
    this.name="ForbiddenError"
  }
}
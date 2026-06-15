export enum HttpCode {
  OK = 200,
  CREATED = 201,
  NOT_MODIFIED = 304,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  TOO_MANY_REQUESTS = 429,
  INTERNAL_SERVER_ERROR = 500,
}

export enum Message {
  SOMETHING_WENT_WRONG = "Something went wrong!",
  NO_DATA_FOUND = "No data is found!",
  CREATE_FAILED = "Create is failed!",
  UPDATE_FAILED = "Update is failed!",
  USED_NICK_PHONE = "You are inserting already used nick or phone!",
  NO_MEMBER_NICK = "No member with that nickname!",
  BLOCKED_USER = "You have been blocked, contact the admin!",
  WRONG_PASSWORD = "Wrong password inserted, please try again!",
  NOT_AUTHENTICATED = "You are not authenticated, Please login first!",
  TOKEN_CREATION_FAILED = "Token creation error!",
  PRODUCT_NOT_AVAILABLE = "Some products are not available or out of stock!",
  ORDER_STATUS_NOT_ALLOWED = "This order status change is not allowed!",
  INVALID_ID = "Invalid id provided!",
  INVALID_EMAIL = "Please provide a valid email address!",
  ALREADY_SUBSCRIBED = "This email is already subscribed!",
  INVALID_RATING = "Rating must be a whole number between 1 and 5!",
  TOO_MANY_REQUESTS = "Too many requests, please try again later!",
}

class Errors extends Error {
  public code: HttpCode;
  public message: Message;

  static standard = {
    code: HttpCode.INTERNAL_SERVER_ERROR,
    message: Message.SOMETHING_WENT_WRONG, // To'g'rilandi: message
  };

  constructor(statusCode: HttpCode, statusMessage: Message) {
    super();
    this.code = statusCode;
    this.message = statusMessage;
  }
}

export default Errors;

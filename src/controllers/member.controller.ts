import { NextFunction, Request, Response } from "express";
import { T } from "../libs/types/common";
import MemberService from "../models/Member.service";
import {
  ExtendedRequest,
  LoginInput,
  Member,
  MemberInput,
  MemberUpdateInput,
} from "../libs/types/member";
import Errors, { HttpCode, Message } from "../libs/Errors";
import AuthService from "../models/Auth.service";
import SubscriberService from "../models/Subscriber.service";
import ProductService from "../models/Product.service";
import OrderService from "../models/Order.service";
import { AUTH_TIMER, COOKIE_SAMESITE, COOKIE_SECURE } from "../libs/config";

const memberService = new MemberService();
const authService = new AuthService();
const subscriberService = new SubscriberService();
const productService = new ProductService();
const orderService = new OrderService();

// Token JS orqali o'qilmaydi (XSS himoyasi); auth holati /member/detail orqali tekshiriladi
// sameSite/secure .env orqali — prod'da cross-domain uchun "none"+secure kerak
const ACCESS_TOKEN_COOKIE_OPTIONS = {
  maxAge: AUTH_TIMER * 3600 * 1000,
  httpOnly: true,
  sameSite: COOKIE_SAMESITE,
  secure: COOKIE_SECURE,
};

// clearCookie sozlamalari set bilan bir xil bo'lishi shart, aks holda cookie o'chmaydi
const CLEAR_TOKEN_COOKIE_OPTIONS = {
  httpOnly: true,
  sameSite: COOKIE_SAMESITE,
  secure: COOKIE_SECURE,
};

//REACT

const memberController: T = {};

memberController.getShop = async (req: Request, res: Response) => {
  try {
    console.log("getShop");

    const result = await memberService.getShop();
    res.status(HttpCode.OK).json({ result });
  } catch (err) {
    console.log("Error, getShop:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

memberController.signup = async (req: Request, res: Response) => {
  try {
    console.log("signup");
    const input: MemberInput = req.body,
      result: Member = await memberService.signup(input);
    const token = await authService.createToken(result);

    res.cookie("accessToken", token, ACCESS_TOKEN_COOKIE_OPTIONS);

    res.status(HttpCode.CREATED).json({ member: result, accessToken: token });
  } catch (err) {
    console.log("Error, signup:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

memberController.login = async (req: Request, res: Response) => {
  try {
    console.log("login");
    const input: LoginInput = req.body,
      result = await memberService.login(input),
      token = await authService.createToken(result);

    res.cookie("accessToken", token, ACCESS_TOKEN_COOKIE_OPTIONS);

    res.status(HttpCode.OK).json({ member: result, accessToken: token });
  } catch (err) {
    console.log("Error, login:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

memberController.logout = (req: ExtendedRequest, res: Response) => {
  try {
    console.log("logout");
    res.clearCookie("accessToken", CLEAR_TOKEN_COOKIE_OPTIONS);
    res.status(HttpCode.OK).json({ logout: true });
  } catch (err) {
    console.log("Error, logout:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

memberController.getMemberDetail = async (
  req: ExtendedRequest,
  res: Response,
) => {
  try {
    console.log("getMemberDetail");
    const result = await memberService.getMemberDetail(req.member);
    res.status(HttpCode.OK).json({ result });
  } catch (err) {
    console.log("Error, getMemberDetail:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

memberController.updateMember = async (req: ExtendedRequest, res: Response) => {
  try {
    console.log("updateMember");

    const input: MemberUpdateInput = req.body;
    if (req.file) input.memberImage = req.file.path.replace(/\\/g, "/");
    const result = await memberService.updateMember(req.member, input);
    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log("Error, updateMember:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

memberController.getTopUsers = async (req: Request, res: Response) => {
  try {
    console.log("getTopUsers");
    const result = await memberService.getTopUsers();
    res.status(HttpCode.OK).json(result);
  } catch (err) {
    console.log("Error, getTopUsers:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

// Landing page statistikasi — hardcoded raqamlar o'rniga real DB hisoblari
memberController.getStats = async (req: Request, res: Response) => {
  try {
    console.log("getStats");
    const [athletes, products, orders] = await Promise.all([
      memberService.countAthletes(),
      productService.countProducts(),
      orderService.countDeliveredOrders(),
    ]);
    res.status(HttpCode.OK).json({ athletes, products, orders });
  } catch (err) {
    console.log("Error, getStats:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

memberController.subscribe = async (req: Request, res: Response) => {
  try {
    console.log("subscribe");
    const result = await subscriberService.subscribe(req.body);
    res.status(HttpCode.CREATED).json({ subscribed: true, result });
  } catch (err) {
    console.log("Error, subscribe:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else res.status(Errors.standard.code).json(Errors.standard);
  }
};

memberController.verifyAuth = async (
  req: ExtendedRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const token = req.cookies["accessToken"];
    if (token) req.member = await authService.checkAuth(token);

    if (!req.member)
      throw new Errors(HttpCode.UNAUTHORIZED, Message.NOT_AUTHENTICATED);
    next();
  } catch (err) {
    console.log("Error, verifyAuth:", err);
    if (err instanceof Errors) res.status(err.code).json(err);
    else
      // jwt.verify xatolari (TokenExpiredError va h.k.) ham 401 qaytaradi
      res
        .status(HttpCode.UNAUTHORIZED)
        .json(new Errors(HttpCode.UNAUTHORIZED, Message.NOT_AUTHENTICATED));
  }
};

memberController.retrieveAuth = async (
  req: ExtendedRequest,
  res: Response,
  next: NextFunction,
) => {
  try {
    const token = req.cookies["accessToken"];
    if (token) req.member = await authService.checkAuth(token);

    next();
  } catch (err) {
    console.log("Error, retrieveAuth:", err);
    next();
  }
};

export default memberController;

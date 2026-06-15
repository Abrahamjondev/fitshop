import MemberModel from "../schema/Member.model";
import {
  LoginInput,
  Member,
  MemberInput,
  MemberUpdateInput,
} from "../libs/types/member";
import Errors, { HttpCode, Message } from "../libs/Errors";
import { MemberStatus, MemberType } from "../libs/enums/member.enum";
import bcrypt from "bcryptjs";
import { shapeIntoMongooseObjectId } from "../libs/config";

class MemberService {
  private readonly memberModel;
  constructor() {
    this.memberModel = MemberModel; // bu classs shartli ravishda kichik yozildi
  }

  /** SPA */
  public async getShop(): Promise<Member> {
    const result = await this.memberModel
      .findOne({ memberType: MemberType.SHOP })
      .lean()
      .exec();

    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
    return result;
  }

  public async signup(input: MemberInput): Promise<Member> {
    const salt = await bcrypt.genSalt();
    input.memberPassword = await bcrypt.hash(input.memberPassword, salt);

    try {
      const result = await this.memberModel.create(input);
      result.memberPassword = "";
      return result.toJSON();
    } catch (err: any) {
      console.error("Error, Model:signup", err);
      // 11000 — MongoDB duplicate key (nick yoki phone band)
      if (err?.code === 11000)
        throw new Errors(HttpCode.BAD_REQUEST, Message.USED_NICK_PHONE);
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    }
  }

  public async login(input: LoginInput): Promise<Member> {
    // TODO: Consider member status later
    const member = await this.memberModel
      .findOne(
        {
          memberNick: input.memberNick,
          memberStatus: { $ne: MemberStatus.DELETE },
        },
        { memberNick: 1, memberPassword: 1, memberStatus: 1 },
      )
      .exec();

    if (!member) throw new Errors(HttpCode.NOT_FOUND, Message.NO_MEMBER_NICK);
    else if (member.memberStatus === MemberStatus.BLOCK) {
      throw new Errors(HttpCode.FORBIDDEN, Message.BLOCKED_USER);
    }
    const isMatch = await bcrypt.compare(
      input.memberPassword,
      member.memberPassword,
    );
    // const isMatch = input.memberPassword === member.memberPassword;

    if (!isMatch) {
      throw new Errors(HttpCode.UNAUTHORIZED, Message.WRONG_PASSWORD);
    }

    return await this.memberModel.findById(member._id).lean().exec();
  }

  public async getMemberDetail(member: Member): Promise<Member> {
    const memberId = shapeIntoMongooseObjectId(member._id);
    const result = await this.memberModel.findById(memberId).exec();
    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);

    // Sessiya davomida bloklangan/o'chirilgan bo'lsa — 401 qaytaramiz, shunda
    // frontend unauthorized oqimini ishga tushirib avtomatik logout qiladi
    if (result.memberStatus !== MemberStatus.ACTIVE)
      throw new Errors(HttpCode.UNAUTHORIZED, Message.BLOCKED_USER);

    return result;
  }
  public async updateMember(
    member: Member,
    input: MemberUpdateInput,
  ): Promise<Member> {
    const memberId = shapeIntoMongooseObjectId(member._id);

    // Bo'sh string kelgan maydonlar mavjud qiymatni o'chirib yubormasligi kerak
    const updateData: Partial<MemberUpdateInput> = {};
    (Object.keys(input) as (keyof MemberUpdateInput)[]).forEach((key) => {
      const value = input[key];
      if (value !== undefined && value !== null && value !== "")
        (updateData as any)[key] = value;
    });

    // Parol o'zgartirilsa — xeshlanadi (xom holda saqlanmaydi)
    if (updateData.memberPassword) {
      const salt = await bcrypt.genSalt();
      updateData.memberPassword = await bcrypt.hash(
        updateData.memberPassword,
        salt,
      );
    }

    const result = await this.memberModel
      .findOneAndUpdate({ _id: memberId }, updateData, { new: true })
      .exec();
    if (!result) throw new Errors(HttpCode.NOT_MODIFIED, Message.UPDATE_FAILED);

    result.memberPassword = "";
    return result;
  }

  public async getTopUsers(): Promise<Member[]> {
    const result = await this.memberModel
      .find({
        memberType: MemberType.USER, // Leaderboard faqat oddiy userlar (admin/SHOP emas)
        memberStatus: MemberStatus.ACTIVE,
        memberPoints: { $gte: 1 },
      })
      .sort({ memberPoints: -1 })
      .limit(4)
      .exec();

    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
    return result;
  }

  /** Landing page statistikasi uchun: faol foydalanuvchilar soni */
  public async countAthletes(): Promise<number> {
    return await this.memberModel
      .countDocuments({
        memberType: MemberType.USER,
        memberStatus: MemberStatus.ACTIVE,
      })
      .exec();
  }

  public async addUserPoint(member: Member, point: number): Promise<Member> {
    const memberId = shapeIntoMongooseObjectId(member._id);

    return await this.memberModel
      .findOneAndUpdate(
        {
          _id: memberId,
          memberType: MemberType.USER,
          memberStatus: MemberStatus.ACTIVE,
        },
        { $inc: { memberPoints: point } },
        { new: true },
      )
      .exec();
  }

  /** SSR */
  /** SSR */
  /** SSR */
  /** SSR */
  /** SSR */

  public async proccessSignup(input: MemberInput): Promise<Member> {
    const exist = await this.memberModel
      .findOne({
        memberNick: input.memberNick,
      })
      .exec();
    if (exist) throw new Errors(HttpCode.BAD_REQUEST, Message.USED_NICK_PHONE);

    const salt = await bcrypt.genSalt();
    input.memberPassword = await bcrypt.hash(input.memberPassword, salt);

    try {
      const result = await this.memberModel.create(input);
      result.memberPassword = "";
      return result;
    } catch (err: any) {
      console.error("Error, Model:proccessSignup", err);
      // findOne tekshiruvi va create orasida parallel so'rov o'tib ketishi mumkin —
      // yakuniy kafolat unique index (11000), generic xato emas.
      if (err?.code === 11000)
        throw new Errors(HttpCode.BAD_REQUEST, Message.USED_NICK_PHONE);
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    }
  }

  public async processLogin(input: LoginInput): Promise<Member> {
    const member = await this.memberModel
      .findOne(
        { memberNick: input.memberNick, memberType: MemberType.SHOP },
        { memberNick: 1, memberPassword: 1, memberStatus: 1 },
      )
      .exec();

    if (!member) throw new Errors(HttpCode.NOT_FOUND, Message.NO_MEMBER_NICK);
    if (member.memberStatus !== MemberStatus.ACTIVE)
      throw new Errors(HttpCode.FORBIDDEN, Message.BLOCKED_USER);

    const isMatch = await bcrypt.compare(
      input.memberPassword,
      member.memberPassword,
    );
    if (!isMatch) {
      throw new Errors(HttpCode.UNAUTHORIZED, Message.WRONG_PASSWORD);
    }

    return await this.memberModel.findById(member._id).exec();
  }
  public async getUsers(): Promise<Member[]> {
    const result = await this.memberModel
      .find({ memberType: MemberType.USER })
      .exec();
    if (!result) throw new Errors(HttpCode.NOT_FOUND, Message.NO_DATA_FOUND);
    return result;
  }
  public async updateChosenUser(input: MemberUpdateInput): Promise<Member> {
    const memberId = shapeIntoMongooseObjectId(input._id);

    // Faqat ruxsat etilgan maydonlar — req.body to'g'ridan-to'g'ri uzatilsa
    // memberType yoki memberPassword'ni ham o'zgartirib yuborish mumkin edi
    const ALLOWED_FIELDS: (keyof MemberUpdateInput)[] = [
      "memberStatus",
      "memberNick",
      "memberPhone",
      "memberAddress",
      "memberDesc",
      "memberImage",
      "memberPassword",
    ];
    const updateData: Partial<MemberUpdateInput> = {};
    for (const key of ALLOWED_FIELDS) {
      const value = input[key];
      if (value !== undefined && value !== null && value !== "")
        (updateData as any)[key] = value;
    }

    // Parol o'zgartirilsa — xeshlanadi (xom holda saqlanmaydi)
    if (updateData.memberPassword) {
      const salt = await bcrypt.genSalt();
      updateData.memberPassword = await bcrypt.hash(
        updateData.memberPassword,
        salt,
      );
    }

    const result = await this.memberModel
      .findByIdAndUpdate(memberId, updateData, { new: true })
      .exec();
    if (!result) throw new Errors(HttpCode.NOT_MODIFIED, Message.UPDATE_FAILED);

    return result;
  }
}

export default MemberService;

// bizni methodimiz async method bolmasa Promise ishlatmaymiz, promise faqat async functionda ishlaydi || biz async bilan ishlaymiz chunki data baseda murojatat boladi

// ozgaruvchi ochildimi type haqida qaygurish kerak TS shuni orgatdi va bu nazarimda software engineer qiladi

/*
    const tempResult = new this.memberModel(input);
    const result = await tempResult.save();

*/

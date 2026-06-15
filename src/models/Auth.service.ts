import Errors, { HttpCode } from "../libs/Errors";
import { AUTH_TIMER } from "../libs/config";
import { Member } from "../libs/types/member";
import jwt from "jsonwebtoken";
import { Message } from "../libs/Errors";

class AuthService {
  private readonly secretToken;
  constructor() {
    this.secretToken = process.env.SECRET_TOKEN as string;
  }

  public async createToken(member: Member): Promise<string> {
    return new Promise((resolve, reject) => {
      const duration = `${AUTH_TIMER}h`;
      // Token ichiga faqat zarur maydonlar yoziladi — points/status kabi
      // o'zgaruvchan ma'lumotlar tokenga muzlatilmaydi
      const payload = {
        _id: String(member._id),
        memberNick: member.memberNick,
        memberType: member.memberType,
      };

      jwt.sign(
        payload,
        process.env.SECRET_TOKEN as string,
        { expiresIn: duration },
        (err: Error | null, token: string | undefined) => {
          if (err) {
            reject(err);
          } else if (!token) {
            reject(new Error("Token yaratilmadi"));
          } else {
            resolve(token);
          }
        },
      );
    });
  }

  public async checkAuth(token: string): Promise<Member> {
    const result: Member = (await jwt.verify(
      token,
      this.secretToken,
    )) as Member;
    console.log(`-----[AUTH] membernick: ${result.memberNick} -----`);
    return result;
  }
}
export default AuthService;

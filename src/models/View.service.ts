import { log } from "console";
import { View, ViewInput } from "../libs/types/view";
import ViewModel from "../schema/View.model";
import Errors, { HttpCode } from "../libs/Errors";
import { Message } from "../libs/Errors";

class ViewService {
  private readonly viewModel;

  constructor() {
    this.viewModel = ViewModel;
  }

  public async checkViewExistance(input: ViewInput): Promise<View> {
    return await this.viewModel
      .findOne({
        memberId: input.memberId,
        viewRefId: input.viewRefId,
        viewGroup: input.viewGroup,
      })
      .exec();
  }
  /**
   * Yangi view yozadi. Parallel so'rov allaqachon yozib ulgurgan bo'lsa
   * (11000 duplicate key) — null qaytaradi, chaqiruvchi viewsni oshirmaydi.
   */
  public async insertMemberView(input: ViewInput): Promise<View | null> {
    try {
      return await this.viewModel.create(input);
    } catch (err: any) {
      // 11000 — dublikat: bu memberning ushbu obyekt uchun view'i allaqachon bor
      if (err?.code === 11000) return null;
      console.log("ERROR, model:insertMemberView:", err);
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    }
  }
}

export default ViewService;

import SubscriberModel from "../schema/Subscriber.model";
import { Subscriber, SubscriberInput } from "../libs/types/subscriber";
import Errors, { HttpCode, Message } from "../libs/Errors";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

class SubscriberService {
  private readonly subscriberModel;
  constructor() {
    this.subscriberModel = SubscriberModel;
  }

  public async subscribe(input: SubscriberInput): Promise<Subscriber> {
    const email = String(input.subscriberEmail ?? "")
      .trim()
      .toLowerCase();

    if (!EMAIL_REGEX.test(email))
      throw new Errors(HttpCode.BAD_REQUEST, Message.INVALID_EMAIL);

    try {
      return await this.subscriberModel.create({ subscriberEmail: email });
    } catch (err: any) {
      // 11000 — duplicate key: email allaqachon obuna bo'lgan
      if (err?.code === 11000)
        throw new Errors(HttpCode.BAD_REQUEST, Message.ALREADY_SUBSCRIBED);
      console.error("Error, model:subscribe", err);
      throw new Errors(HttpCode.BAD_REQUEST, Message.CREATE_FAILED);
    }
  }
}

export default SubscriberService;

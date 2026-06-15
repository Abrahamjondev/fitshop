import { ObjectId } from "mongoose";

export interface Subscriber {
  _id: ObjectId;
  subscriberEmail: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SubscriberInput {
  subscriberEmail: string;
}

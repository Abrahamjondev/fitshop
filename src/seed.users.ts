/**
 * FitShop foydalanuvchi seed skripti — 30 ta USER (avatar + ball bilan).
 * Idempotent: memberNick bo'yicha upsert, qayta ishga tushirsa dublikat yaratmaydi.
 * Top Athletes (leaderboard) shu ma'lumotdan jonli ishlaydi.
 *
 * Ishga tushirish:  npx ts-node src/seed.users.ts
 * Barcha seed userlar paroli: fitshop123
 */
import dotenv from "dotenv";
dotenv.config();
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import MemberModel from "./schema/Member.model";
import { MemberStatus, MemberType } from "./libs/enums/member.enum";

interface SeedUser {
  nick: string;
  points: number;
  address: string;
  desc: string;
}

// 1-15 erkak, 16-30 ayol (avatar fayllariga mos: seed-user-<n>.jpg)
const USERS: SeedUser[] = [
  { nick: "JasurStrong", points: 42, address: "Chilanzar, Tashkent", desc: "Powerlifting 5 yil, 200kg deadlift." },
  { nick: "AzizRunner", points: 38, address: "Yunusabad, Tashkent", desc: "Marafonchi — 42km PB 3:12." },
  { nick: "BoburIron", points: 35, address: "Mirzo Ulugbek, Tashkent", desc: "Bodybuilding va to'g'ri ovqatlanish." },
  { nick: "SardorFit", points: 29, address: "Sergeli, Tashkent", desc: "CrossFit murabbiyi." },
  { nick: "TimurBoxer", points: 27, address: "Olmazor, Tashkent", desc: "Havaskor bokschi, 24 jang." },
  { nick: "DostonLift", points: 22, address: "Bektemir, Tashkent", desc: "Gym har kuni 6:00 da." },
  { nick: "UlugbekTrail", points: 19, address: "Qibray, Tashkent vil.", desc: "Tog' yugurishlari ishqibozi." },
  { nick: "FarrukhMMA", points: 16, address: "Uchtepa, Tashkent", desc: "MMA va grappling." },
  { nick: "OtabekSwim", points: 13, address: "Shayxontohur, Tashkent", desc: "Suzish va triatlon." },
  { nick: "JavohirYoga", points: 11, address: "Yakkasaroy, Tashkent", desc: "Mobillik va tiklanish." },
  { nick: "SherzodHike", points: 9, address: "Chimgan, Tashkent vil.", desc: "Har dam olish kuni tog'da." },
  { nick: "KamronBall", points: 7, address: "Mirobod, Tashkent", desc: "Streetball o'yinchisi." },
  { nick: "BekzodCycle", points: 5, address: "Yashnobod, Tashkent", desc: "Velosport — haftasiga 300km." },
  { nick: "AkmalKick", points: 3, address: "Chorsu, Tashkent", desc: "Kikboksing yangi boshlovchi." },
  { nick: "RustamWalk", points: 1, address: "Samarqand", desc: "Kuniga 15 ming qadam." },
  { nick: "DilnozaRun", points: 40, address: "Yunusabad, Tashkent", desc: "Yengil atletika ustasi." },
  { nick: "MadinaFit", points: 33, address: "Chilanzar, Tashkent", desc: "Fitness blogger va murabbiy." },
  { nick: "ZarinaYoga", points: 30, address: "Mirzo Ulugbek, Tashkent", desc: "Yoga instruktori, 7 yil." },
  { nick: "NilufarGym", points: 25, address: "Sergeli, Tashkent", desc: "Funksional trening fanati." },
  { nick: "KamolaDance", points: 21, address: "Yakkasaroy, Tashkent", desc: "Zumba va raqs fitnesi." },
  { nick: "ShahnozaSwim", points: 18, address: "Olmazor, Tashkent", desc: "Suzish bo'yicha KMS." },
  { nick: "GulnoraTrek", points: 15, address: "Bo'stonliq, Tashkent vil.", desc: "Trekking va alpinizm." },
  { nick: "LolaSprint", points: 12, address: "Uchtepa, Tashkent", desc: "100m — 12.4s." },
  { nick: "MaftunaBox", points: 10, address: "Shayxontohur, Tashkent", desc: "Ayollar boksi." },
  { nick: "SevaraPilates", points: 8, address: "Mirobod, Tashkent", desc: "Pilates va core trening." },
  { nick: "NargizaRide", points: 6, address: "Yashnobod, Tashkent", desc: "Velosipedda ishga qatnayman." },
  { nick: "DianaJump", points: 4, address: "Bektemir, Tashkent", desc: "Arqonda sakrash chempioni." },
  { nick: "KomilaWalk", points: 2, address: "Buxoro", desc: "Skandinav yurishi ishqibozi." },
  { nick: "OzodaFlex", points: 0, address: "Namangan", desc: "Endigina boshladim!" },
  { nick: "RaylyTrain", points: 0, address: "Andijon", desc: "Uy mashg'ulotlari." },
];

async function run() {
  await mongoose.connect(process.env.MONGO_URL as string, {});
  console.log("Mongodb connection succeed (user seed)");

  const salt = await bcrypt.genSalt();
  const passwordHash = await bcrypt.hash("fitshop123", salt);

  let created = 0,
    updated = 0;

  for (let i = 0; i < USERS.length; i++) {
    const u = USERS[i];
    const doc = {
      memberType: MemberType.USER,
      memberStatus: MemberStatus.ACTIVE,
      memberNick: u.nick,
      // Unik telefonlar: +99890 1 000 0NN seriyasi
      memberPhone: `9981000${String(i + 1).padStart(4, "0")}`,
      memberAddress: u.address,
      memberDesc: u.desc,
      memberImage: `uploads/members/seed-user-${i + 1}.jpg`,
      memberPoints: u.points,
    };

    const result = await MemberModel.updateOne(
      { memberNick: u.nick },
      // Parol faqat yangi yaratilganda o'rnatiladi (mavjudnikini buzmaymiz)
      { $set: doc, $setOnInsert: { memberPassword: passwordHash } },
      { upsert: true },
    ).exec();

    if (result.upsertedCount) created += 1;
    else updated += 1;
  }

  const totalUsers = await MemberModel.countDocuments({
    memberType: MemberType.USER,
  }).exec();
  console.log(
    `User seed tugadi: ${created} ta yangi, ${updated} ta yangilandi. Bazada jami USER: ${totalUsers} ta.`,
  );
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("User seed error:", err);
  process.exit(1);
});

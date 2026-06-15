/**
 * FitShop mahsulot seed skripti — 104 ta mahsulot (8 kategoriya × 13).
 * Idempotent: productName bo'yicha upsert qiladi, qayta ishga tushirsa dublikat yaratmaydi.
 *
 * Ishga tushirish:  npx ts-node src/seed.products.ts
 */
import dotenv from "dotenv";
dotenv.config();
import mongoose from "mongoose";
import ProductModel from "./schema/Product.model";
import {
  ProductCategory,
  ProductSize,
  ProductStatus,
  ProductWeight,
} from "./libs/enums/product.enum";


const APPAREL_SIZES = [
  ProductSize.S,
  ProductSize.M,
  ProductSize.L,
  ProductSize.XL,
];
const SHOE_SIZES = [
  ProductSize.EU_40,
  ProductSize.EU_41,
  ProductSize.EU_42,
  ProductSize.EU_43,
  ProductSize.EU_44,
];

interface SeedDef {
  name: string;
  price: number; // UZS
  desc: string;
  /** uploads/products/prod-<img>-1.jpg va -2.jpg rasm turi */
  img: string;
  weight?: ProductWeight; // NUTRITION/EQUIPMENT uchun
  size?: ProductSize; // qolganlar uchun
}

const CATALOG: Record<ProductCategory, SeedDef[]> = {
  [ProductCategory.NUTRITION]: [
    { name: "Gold Standard Whey Protein", img: "whey", price: 850000, weight: ProductWeight.KG_2, desc: "24g protein per serving, fast absorption for post-workout recovery." },
    { name: "Iso Zero Whey Isolate", img: "isolate", price: 980000, weight: ProductWeight.KG_1, desc: "Zero sugar isolate for lean muscle building." },
    { name: "Mass Gainer Pro 5000", img: "gainer", price: 720000, weight: ProductWeight.KG_5, desc: "High-calorie gainer for hard gainers, 50g protein per serving." },
    { name: "Creatine Monohydrate Pure", img: "creatine", price: 320000, weight: ProductWeight.GRAM_500, desc: "Micronized creatine for strength and power output." },
    { name: "BCAA 2:1:1 Recovery Mix", img: "bcaa", price: 280000, weight: ProductWeight.GRAM_500, desc: "Essential aminos to reduce muscle soreness." },
    { name: "Pre-Workout Ignite", img: "preworkout", price: 350000, weight: ProductWeight.GRAM_250, desc: "Explosive energy and focus before training." },
    { name: "Casein Night Protein", img: "casein", price: 890000, weight: ProductWeight.KG_1, desc: "Slow-release protein for overnight recovery." },
    { name: "Vegan Plant Protein Blend", img: "vegan-protein", price: 760000, weight: ProductWeight.KG_1, desc: "Pea and rice protein blend, 100% plant based." },
    { name: "L-Carnitine Burn 3000", img: "carnitine", price: 240000, weight: ProductWeight.GRAM_250, desc: "Supports fat metabolism during cardio." },
    { name: "Omega-3 Fish Oil Caps", img: "fishoil", price: 180000, weight: ProductWeight.GRAM_250, desc: "Heart and joint support, 1000mg per capsule." },
    { name: "Daily Multivitamin Sport", img: "multivitamin", price: 210000, weight: ProductWeight.GRAM_250, desc: "Complete micronutrient coverage for athletes." },
    { name: "Glutamine Recovery Powder", img: "glutamine", price: 300000, weight: ProductWeight.GRAM_500, desc: "Supports immune system and gut health." },
    { name: "Electrolyte Hydration Mix", img: "electrolyte", price: 150000, weight: ProductWeight.GRAM_250, desc: "Rapid rehydration salts for intense sessions." },
  ],
  [ProductCategory.APPAREL]: [
    { name: "FlexFit Training Tee", img: "tshirt", price: 180000, desc: "Breathable quick-dry tee for daily workouts." },
    { name: "PowerLift Compression Shirt", img: "compression", price: 240000, desc: "Muscle-support compression for heavy lifts." },
    { name: "AeroRun Shorts 7inch", img: "shorts", price: 160000, desc: "Featherlight shorts with zip pockets." },
    { name: "StormShield Windbreaker", img: "windbreaker", price: 420000, desc: "Wind and water resistant outdoor layer." },
    { name: "CorePro Joggers", img: "joggers", price: 280000, desc: "Tapered joggers with four-way stretch." },
    { name: "IronGrip Tank Top", img: "tank", price: 140000, desc: "Classic bodybuilding cut tank." },
    { name: "ThermaWarm Hoodie", img: "hoodie", price: 380000, desc: "Fleece-lined hoodie for cold-day training." },
    { name: "VelocityRun Leggings", img: "leggings", price: 260000, desc: "High-waist leggings with phone pocket." },
    { name: "SweatWick Polo", img: "polo", price: 220000, desc: "Smart-casual polo with moisture control." },
    { name: "EnduroLong Sleeve", img: "longsleeve", price: 200000, desc: "UV-protective long sleeve for outdoor runs." },
    { name: "GymFlow Sports Bra", img: "sportsbra", price: 190000, desc: "Medium support bra for HIIT and cardio." },
    { name: "TitanFit Track Jacket", img: "trackjacket", price: 450000, desc: "Full-zip jacket with reflective trims." },
    { name: "BaseLayer Thermal Set", img: "thermal", price: 340000, desc: "Two-piece thermal base layer for winter." },
  ],
  [ProductCategory.SHOES]: [
    { name: "VelocityX Running Shoes", img: "running-shoes", price: 950000, desc: "Carbon-infused plate for race-day speed." },
    { name: "IronBase Lifting Shoes", img: "lifting-shoes", price: 1150000, desc: "Raised heel and rigid sole for squats." },
    { name: "CloudStep Cushion Runners", img: "running-shoes", price: 880000, desc: "Max cushioning for long-distance comfort." },
    { name: "GripMax Trail Shoes", img: "trail-shoes", price: 990000, desc: "Aggressive lugs for muddy mountain trails." },
    { name: "CourtKing Tennis Shoes", img: "tennis-shoes", price: 820000, desc: "Lateral stability for court sports." },
    { name: "FlexTrainer Cross Shoes", img: "cross-trainers", price: 760000, desc: "Versatile trainer for gym and street." },
    { name: "SprintLite Track Spikes", img: "track-spikes", price: 690000, desc: "Featherweight spikes for sprinters." },
    { name: "UrbanWalk Daily Sneakers", img: "sneakers", price: 580000, desc: "All-day comfort lifestyle sneaker." },
    { name: "AquaGrip Water Shoes", img: "water-shoes", price: 320000, desc: "Drainage sole for water sports." },
    { name: "PowerStep Basketball High", img: "basketball-shoes", price: 1080000, desc: "Ankle support and responsive bounce." },
    { name: "MarathonPro Elite", img: "running-shoes", price: 1250000, desc: "Premium racer trusted by elites." },
    { name: "RecoverySlide Sandals", img: "slides", price: 250000, desc: "Soft slides for post-training recovery." },
    { name: "WinterTrek Insulated Boots", img: "winter-boots", price: 1350000, desc: "Warm waterproof boots for winter hikes." },
  ],
  [ProductCategory.EQUIPMENT]: [
    { name: "Hex Dumbbell Pair", img: "dumbbell", price: 650000, weight: ProductWeight.KG_10, desc: "Rubber-coated hex dumbbells, sold as pair." },
    { name: "Olympic Barbell 20kg", img: "barbell", price: 2200000, weight: ProductWeight.KG_20, desc: "Competition-grade 20kg barbell, 190k PSI." },
    { name: "Cast Iron Kettlebell", img: "kettlebell", price: 480000, weight: ProductWeight.KG_10, desc: "Single-cast kettlebell with wide grip." },
    { name: "Bumper Plate Set", img: "plates", price: 1800000, weight: ProductWeight.KG_20, desc: "Color-coded bumper plates, IWF standard." },
    { name: "Adjustable Dumbbell 20kg", img: "adjustable-dumbbell", price: 1500000, weight: ProductWeight.KG_20, desc: "Quick-select adjustable dumbbell 2-20kg." },
    { name: "Weighted Vest 10kg", img: "weight-vest", price: 720000, weight: ProductWeight.KG_10, desc: "Adjustable weighted vest for calisthenics." },
    { name: "Competition Kettlebell 20kg", img: "kettlebell", price: 950000, weight: ProductWeight.KG_20, desc: "Steel competition bell, fixed dimensions." },
    { name: "EZ Curl Bar", img: "ezbar", price: 580000, weight: ProductWeight.KG_10, desc: "Knurled EZ bar for arms and accessories." },
    { name: "Sandbag Trainer 20kg", img: "sandbag", price: 540000, weight: ProductWeight.KG_20, desc: "Heavy-duty sandbag with 8 grip handles." },
    { name: "Medicine Ball 5kg", img: "medicine-ball", price: 380000, weight: ProductWeight.KG_5, desc: "Dual-texture med ball for slams and throws." },
    { name: "Ankle Weights Pair 5kg", img: "ankle-weights", price: 260000, weight: ProductWeight.KG_5, desc: "Comfort-strap ankle weights for legs day." },
    { name: "Slam Ball 10kg", img: "slam-ball", price: 420000, weight: ProductWeight.KG_10, desc: "No-bounce slam ball with grippy shell." },
    { name: "Farmers Walk Handles", img: "barbell", price: 880000, weight: ProductWeight.KG_20, desc: "Loadable handles for grip and carries." },
  ],
  [ProductCategory.RECOVERY]: [
    { name: "DeepTissue Massage Gun", img: "massage-gun", price: 1450000, size: ProductSize.ONE_SIZE, desc: "5-speed percussion therapy device." },
    { name: "HighDensity Foam Roller", img: "foam-roller", price: 220000, size: ProductSize.ONE_SIZE, desc: "Firm EVA roller for myofascial release." },
    { name: "Vibrating Roller Pro", img: "foam-roller", price: 850000, size: ProductSize.ONE_SIZE, desc: "4-level vibration foam roller." },
    { name: "Compression Recovery Boots", img: "compression-boots", price: 3500000, size: ProductSize.ONE_SIZE, desc: "Sequential air compression for legs." },
    { name: "Acupressure Mat Set", img: "acupressure", price: 280000, size: ProductSize.ONE_SIZE, desc: "Mat and pillow with 8000 pressure points." },
    { name: "Cold Therapy Ice Bath", img: "ice-bath", price: 2200000, size: ProductSize.ONE_SIZE, desc: "Portable ice bath tub, 80L capacity." },
    { name: "Massage Lacrosse Balls", img: "lacrosse-ball", price: 90000, size: ProductSize.ONE_SIZE, desc: "Twin ball set for trigger points." },
    { name: "Stretching Strap Pro", img: "stretch-strap", price: 110000, size: ProductSize.ONE_SIZE, desc: "10-loop strap for assisted stretching." },
    { name: "Heated Back Wrap", img: "back-wrap", price: 460000, size: ProductSize.ONE_SIZE, desc: "Far-infrared heat wrap for lower back." },
    { name: "Muscle Relief Balm", img: "balm", price: 130000, size: ProductSize.NOT_APPLICABLE, desc: "Menthol-arnica balm for sore muscles." },
    { name: "Kinesiology Tape Roll", img: "kinesiology", price: 80000, size: ProductSize.NOT_APPLICABLE, desc: "Elastic support tape, 5m uncut roll." },
    { name: "Foot Massage Roller", img: "foam-roller", price: 95000, size: ProductSize.ONE_SIZE, desc: "Ridged roller for plantar relief." },
    { name: "Percussion Mini Gun", img: "massage-gun", price: 780000, size: ProductSize.ONE_SIZE, desc: "Pocket-size massage gun, USB-C." },
  ],
  [ProductCategory.TECH]: [
    { name: "PulseTrack Smartwatch X2", img: "smartwatch", price: 2800000, size: ProductSize.ONE_SIZE, desc: "GPS sport watch with 14-day battery." },
    { name: "HeartSync Chest Strap", img: "chest-strap", price: 520000, size: ProductSize.ONE_SIZE, desc: "ECG-accurate heart-rate monitor." },
    { name: "AeroBuds Sport Earbuds", img: "earbuds", price: 980000, size: ProductSize.ONE_SIZE, desc: "Sweat-proof earbuds with ear hooks." },
    { name: "SmartScale Body Composition", img: "smart-scale", price: 640000, size: ProductSize.ONE_SIZE, desc: "13-metric smart scale with app sync." },
    { name: "FitBand Activity Tracker", img: "fitness-tracker", price: 750000, size: ProductSize.ONE_SIZE, desc: "Slim band with SpO2 and sleep tracking." },
    { name: "PowerMeter Cycling Pedals", img: "power-pedals", price: 4200000, size: ProductSize.ONE_SIZE, desc: "Dual-side power meter pedals." },
    { name: "JumpRope Smart Counter", img: "jump-rope", price: 290000, size: ProductSize.ONE_SIZE, desc: "Digital rope with calorie tracking." },
    { name: "GymTimer Interval Clock", img: "gym-timer", price: 850000, size: ProductSize.ONE_SIZE, desc: "Wall-mount programmable interval timer." },
    { name: "RunPod Foot Sensor", img: "fitness-tracker", price: 480000, size: ProductSize.ONE_SIZE, desc: "Clip-on pod for cadence and stride data." },
    { name: "HydraTrack Smart Bottle", img: "smart-bottle", price: 380000, size: ProductSize.ONE_SIZE, desc: "Glowing reminder smart water bottle." },
    { name: "SleepRing Recovery Tracker", img: "sleep-ring", price: 3300000, size: ProductSize.ONE_SIZE, desc: "Titanium ring tracking HRV and sleep." },
    { name: "ActionCam Sport 4K", img: "action-cam", price: 3800000, size: ProductSize.ONE_SIZE, desc: "Waterproof 4K60 action camera." },
    { name: "MuscleStim EMS Unit", img: "ems", price: 1150000, size: ProductSize.ONE_SIZE, desc: "4-channel EMS for recovery and tone." },
  ],
  [ProductCategory.COMBAT]: [
    { name: "ProStrike Boxing Gloves", img: "boxing-gloves", price: 580000, desc: "Layered foam gloves for sparring, 14oz." },
    { name: "Legacy Leather Heavy Bag", img: "heavy-bag", price: 1650000, size: ProductSize.ONE_SIZE, desc: "120cm genuine leather heavy bag." },
    { name: "SpeedDemon Speed Bag", img: "speed-bag", price: 340000, size: ProductSize.ONE_SIZE, desc: "Balanced rebound speed bag." },
    { name: "GuardMax Headgear", img: "headgear", price: 420000, desc: "Full-coverage sparring headgear." },
    { name: "WrapPro Hand Wraps", img: "hand-wraps", price: 70000, size: ProductSize.ONE_SIZE, desc: "4.5m semi-elastic wraps, pair." },
    { name: "MMA Grappling Gloves", img: "mma-gloves", price: 380000, desc: "Open-palm gloves for MMA training." },
    { name: "Muay Thai Shin Guards", img: "shin-guards", price: 460000, desc: "Shock-absorbing shin and instep guards." },
    { name: "FocusMitts Coach Pair", img: "focus-mitts", price: 390000, size: ProductSize.ONE_SIZE, desc: "Curved mitts for pad work." },
    { name: "Competition Mouthguard", img: "mouthguard", price: 90000, size: ProductSize.ONE_SIZE, desc: "Boil-and-bite pro mouthguard with case." },
    { name: "BJJ Gi Premium", img: "gi", price: 880000, desc: "Pearl-weave gi, competition approved." },
    { name: "Kickboxing Belly Pad", img: "focus-mitts", price: 350000, size: ProductSize.ONE_SIZE, desc: "Coach belly protector for kicks." },
    { name: "DoubleEnd Reflex Ball", img: "speed-bag", price: 180000, size: ProductSize.ONE_SIZE, desc: "Adjustable double-end striking ball." },
    { name: "Boxing Ring Shoes", img: "boxing-shoes", price: 720000, desc: "High-top boots with pivot sole." },
  ],
  [ProductCategory.OUTDOOR]: [
    { name: "TrailBlazer 45L Backpack", img: "backpack", price: 980000, size: ProductSize.ONE_SIZE, desc: "Ventilated back panel, rain cover included." },
    { name: "SummitPro Trekking Poles", img: "trekking-poles", price: 420000, size: ProductSize.ONE_SIZE, desc: "Carbon poles with quick-lock, pair." },
    { name: "AllSeason Sleeping Bag", img: "sleeping-bag", price: 850000, desc: "-10C comfort rated mummy bag." },
    { name: "StormProof 2P Tent", img: "tent", price: 1850000, size: ProductSize.ONE_SIZE, desc: "Two-person tent, 3000mm waterproof." },
    { name: "HydroFlow 2L Water Bladder", img: "water-bladder", price: 260000, size: ProductSize.ONE_SIZE, desc: "BPA-free bladder with bite valve." },
    { name: "CampChef Portable Stove", img: "camp-stove", price: 540000, size: ProductSize.ONE_SIZE, desc: "Foldable gas stove with piezo ignition." },
    { name: "NightOwl Headlamp 800lm", img: "headlamp", price: 320000, size: ProductSize.ONE_SIZE, desc: "Rechargeable headlamp, red mode." },
    { name: "ClimbSafe Harness", img: "harness", price: 680000, desc: "Adjustable climbing harness, CE rated." },
    { name: "DryBag Set 3pcs", img: "dry-bag", price: 240000, size: ProductSize.ONE_SIZE, desc: "Waterproof roll-top bags 5/10/20L." },
    { name: "CompactCamp Chair", img: "camp-chair", price: 380000, size: ProductSize.ONE_SIZE, desc: "1kg packable chair, 120kg capacity." },
    { name: "FieldNav GPS Compass", img: "compass", price: 290000, size: ProductSize.ONE_SIZE, desc: "Sighting compass with declination scale." },
    { name: "ThermoPad Sleeping Mat", img: "sleeping-pad", price: 460000, size: ProductSize.ONE_SIZE, desc: "Inflatable R4.5 insulated mat." },
    { name: "PeakDown Puffer Jacket", img: "down-jacket", price: 1250000, desc: "800-fill down jacket, packs to pouch." },
  ],
};

/** Deterministik pseudo-random (har run bir xil natija) */
function pseudoRandom(seed: number): number {
  const x = Math.sin(seed * 9973) * 10000;
  return x - Math.floor(x);
}

function buildDocs() {
  const docs: any[] = [];
  const categories = Object.keys(CATALOG) as ProductCategory[];

  categories.forEach((category, catIndex) => {
    CATALOG[category].forEach((def, i) => {
      const seed = catIndex * 100 + i;
      const r = pseudoRandom(seed);

      // ~8% OUT_OF_STOCK, ~4% COMING_SOON, qolgani ACTIVE
      let productStatus = ProductStatus.ACTIVE;
      let productLeftCount = 5 + Math.floor(r * 56); // 5..60
      if (i === 7) {
        productStatus = ProductStatus.OUT_OF_STOCK;
        productLeftCount = 0;
      } else if (i === 12) {
        productStatus = ProductStatus.COMING_SOON;
      }

      // O'lcham/vazn: NUTRITION/EQUIPMENT — weight, qolganlar — size
      const weightBased =
        category === ProductCategory.NUTRITION ||
        category === ProductCategory.EQUIPMENT;

      let productSize = ProductSize.NOT_APPLICABLE;
      let productWeight = ProductWeight.NOT_APPLICABLE;
      if (weightBased) {
        productWeight = def.weight ?? ProductWeight.KG_1;
      } else if (def.size) {
        productSize = def.size;
      } else if (category === ProductCategory.SHOES) {
        productSize = SHOE_SIZES[i % SHOE_SIZES.length];
      } else {
        productSize = APPAREL_SIZES[i % APPAREL_SIZES.length];
      }

      // Mahsulot turiga aniq mos rasm juftligi
      const img1 = `uploads/products/prod-${def.img}-1.jpg`;
      const img2 = `uploads/products/prod-${def.img}-2.jpg`;

      docs.push({
        productName: def.name,
        productCollection: category,
        productStatus,
        productPrice: def.price,
        productLeftCount,
        productSize,
        productWeight,
        productDesc: def.desc,
        productImages: [img1, img2],
        productViews: Math.floor(r * 120),
      });
    });
  });

  return docs;
}

async function run() {
  await mongoose.connect(process.env.MONGO_URL as string, {});
  console.log("Mongodb connection succeed (seed)");

  // Eski test-axlat mahsulotlarni tozalash (real narxlar 50 000 UZS dan past emas)
  const junk = await ProductModel.deleteMany({
    productPrice: { $lt: 50000 },
  }).exec();
  console.log(`Tozalandi: ${junk.deletedCount} ta axlat mahsulot.`);

  const docs = buildDocs();
  let created = 0,
    updated = 0;

  for (const doc of docs) {
    const result = await ProductModel.updateOne(
      { productName: doc.productName },
      { $set: doc },
      { upsert: true },
    ).exec();
    if (result.upsertedCount) created += 1;
    else updated += 1;
  }

  // O'chirilgan mahsulotlarga ishora qiluvchi yetim hujjatlarni tozalash
  const liveIds = await ProductModel.distinct("_id").exec();
  const db = mongoose.connection.db;
  for (const coll of ["wishlists", "reviews", "views"]) {
    const res = await db
      .collection(coll)
      .deleteMany({
        // views'da maydon viewRefId, qolganlarda productId
        ...(coll === "views"
          ? { viewRefId: { $nin: liveIds } }
          : { productId: { $nin: liveIds } }),
      });
    if (res.deletedCount)
      console.log(`Yetim tozalandi: ${coll} -> ${res.deletedCount} ta.`);
  }

  const total = await ProductModel.countDocuments().exec();
  console.log(
    `Seed tugadi: ${created} ta yangi, ${updated} ta yangilandi. Bazada jami: ${total} ta mahsulot.`,
  );
  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});

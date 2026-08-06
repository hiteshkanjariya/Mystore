import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config({ path: ".env.local" });
dotenv.config({ path: ".env" });

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error("❌ MONGODB_URI is not defined");
  process.exit(1);
}

async function seedDemoData() {
  try {
    console.log("🔗 Connecting to MongoDB...");
    await mongoose.connect(MONGODB_URI!);
    console.log("✅ Connected");

    const db = mongoose.connection;

    // Define Schemas inline for script
    const Category = db.model("Category", new mongoose.Schema({
      name: String, slug: String, description: String, image: String, isActive: Boolean,
    }, { timestamps: true }));

    const Product = db.model("Product", new mongoose.Schema({
      name: String, slug: String, description: String, price: Number, discountPrice: Number,
      sku: String, stock: Number, category: { type: mongoose.Schema.Types.ObjectId, ref: "Category" },
      images: [String], attributes: Array, variants: Array, isFeatured: Boolean, isActive: Boolean,
      ratingsAverage: Number, ratingsCount: Number,
    }, { timestamps: true }));

    const Banner = db.model("Banner", new mongoose.Schema({
      image: String, title: String, subtitle: String, link: String, isActive: Boolean, displayOrder: Number,
    }, { timestamps: true }));

    const Coupon = db.model("Coupon", new mongoose.Schema({
      code: String, discountType: String, discountValue: Number, minOrderValue: Number,
      expiryDate: Date, usageLimit: Number, usedCount: Number, isActive: Boolean,
    }, { timestamps: true }));

    const Settings = db.model("Settings", new mongoose.Schema({
      siteName: String, logo: String, contactEmail: String, contactPhone: String,
      shippingFeeFlat: Number, freeShippingThreshold: Number, aboutText: String, currency: String,
    }, { timestamps: true }));

    console.log("🧹 Clearing old demo collections...");
    await Category.deleteMany({});
    await Product.deleteMany({});
    await Banner.deleteMany({});
    await Coupon.deleteMany({});
    await Settings.deleteMany({});

    console.log("🌱 Seeding Categories...");
    const catElectronics = await Category.create({
      name: "Electronics & Tech",
      slug: "electronics-tech",
      description: "Latest gadgets, headphones, smartwatches, and accessories",
      image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=60",
      isActive: true,
    });

    const catFashion = await Category.create({
      name: "Fashion & Wearables",
      slug: "fashion-wearables",
      description: "Trendy clothing, footwear, and stylish accessories",
      image: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=500&auto=format&fit=crop&q=60",
      isActive: true,
    });

    const catHome = await Category.create({
      name: "Home & Living",
      slug: "home-living",
      description: "Modern home decor, lighting, and kitchen appliances",
      image: "https://images.unsplash.com/photo-1513694203232-719a280e022f?w=500&auto=format&fit=crop&q=60",
      isActive: true,
    });

    const catFitness = await Category.create({
      name: "Sports & Fitness",
      slug: "sports-fitness",
      description: "Gym gear, yoga mats, dumbbells, and activewear",
      image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=500&auto=format&fit=crop&q=60",
      isActive: true,
    });

    console.log("🌱 Seeding Banners...");
    await Banner.create([
      {
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1200&auto=format&fit=crop&q=80",
        title: "Immersive Sound Experience",
        subtitle: "Up to 40% OFF Premium Noise-Cancelling Headphones. Free COD delivery.",
        link: "/products?category=" + catElectronics._id,
        isActive: true,
        displayOrder: 1,
      },
      {
        image: "https://images.unsplash.com/photo-1445205170230-053b83016050?w=1200&auto=format&fit=crop&q=80",
        title: "Summer Fashion Collection",
        subtitle: "Discover the newest arrivals in apparel and footwear.",
        link: "/products?category=" + catFashion._id,
        isActive: true,
        displayOrder: 2,
      },
    ]);

    console.log("🌱 Seeding Products...");
    const productsData = [
      {
        name: "Pro Sound Wireless Headphones",
        slug: "pro-sound-wireless-headphones",
        description: "Experience crystal-clear audio with active noise cancellation, 40-hour battery life, and ultra-comfortable ear cushions.",
        price: 4999,
        discountPrice: 3499,
        sku: "TECH-HEAD-001",
        stock: 25,
        category: catElectronics._id,
        images: [
          "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80",
          "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=600&auto=format&fit=crop&q=80",
        ],
        attributes: [
          { name: "Color", values: ["Matte Black", "Silver Gray"] },
        ],
        isFeatured: true,
        isActive: true,
        ratingsAverage: 4.8,
        ratingsCount: 42,
      },
      {
        name: "Smart Fitness Watch Series X",
        slug: "smart-fitness-watch-series-x",
        description: "Track your heart rate, SpO2, sleep patterns, and 50+ workout modes. Water-resistant up to 50 meters.",
        price: 3999,
        discountPrice: 2799,
        sku: "TECH-WATCH-002",
        stock: 18,
        category: catElectronics._id,
        images: [
          "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=80",
        ],
        attributes: [
          { name: "Color", values: ["Midnight Blue", "Rose Gold"] },
        ],
        isFeatured: true,
        isActive: true,
        ratingsAverage: 4.6,
        ratingsCount: 29,
      },
      {
        name: "Minimalist Ergonomic Desk Lamp",
        slug: "minimalist-ergonomic-desk-lamp",
        description: "Touch-controlled LED desk lamp with 5 brightness levels and 3 color temperature modes.",
        price: 1999,
        discountPrice: 1499,
        sku: "HOME-LAMP-003",
        stock: 12,
        category: catHome._id,
        images: [
          "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&auto=format&fit=crop&q=80",
        ],
        attributes: [
          { name: "Color", values: ["White", "Black"] },
        ],
        isFeatured: false,
        isActive: true,
        ratingsAverage: 4.5,
        ratingsCount: 14,
      },
      {
        name: "Classic Denim Jacket",
        slug: "classic-denim-jacket",
        description: "Timeless denim jacket crafted from 100% premium cotton with durable stitching.",
        price: 2999,
        discountPrice: 2199,
        sku: "FASH-JACKET-004",
        stock: 30,
        category: catFashion._id,
        images: [
          "https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=600&auto=format&fit=crop&q=80",
        ],
        attributes: [
          { name: "Size", values: ["S", "M", "L", "XL"] },
        ],
        isFeatured: true,
        isActive: true,
        ratingsAverage: 4.7,
        ratingsCount: 38,
      },
      {
        name: "Non-Slip Yoga Mat (6mm Thick)",
        slug: "non-slip-yoga-mat-6mm",
        description: "Eco-friendly TPE material with extra cushioning for joints and non-slip texture on both sides.",
        price: 1499,
        discountPrice: 999,
        sku: "FIT-MAT-005",
        stock: 40,
        category: catFitness._id,
        images: [
          "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=600&auto=format&fit=crop&q=80",
        ],
        attributes: [
          { name: "Color", values: ["Purple", "Teal", "Pink"] },
        ],
        isFeatured: false,
        isActive: true,
        ratingsAverage: 4.9,
        ratingsCount: 56,
      },
      {
        name: "Portable Bluetooth Speaker",
        slug: "portable-bluetooth-speaker",
        description: "Powerful 360-degree sound with deep bass and IPX7 waterproof rating for beach or poolside.",
        price: 2499,
        discountPrice: 1899,
        sku: "TECH-SPK-006",
        stock: 15,
        category: catElectronics._id,
        images: [
          "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=600&auto=format&fit=crop&q=80",
        ],
        isFeatured: true,
        isActive: true,
        ratingsAverage: 4.4,
        ratingsCount: 22,
      },
    ];

    await Product.insertMany(productsData);

    console.log("🌱 Seeding Coupons...");
    await Coupon.create([
      {
        code: "WELCOME10",
        discountType: "percentage",
        discountValue: 10,
        minOrderValue: 500,
        expiryDate: new Date("2027-12-31"),
        usageLimit: 100,
        usedCount: 0,
        isActive: true,
      },
      {
        code: "FLAT100",
        discountType: "flat",
        discountValue: 100,
        minOrderValue: 1000,
        expiryDate: new Date("2027-12-31"),
        usageLimit: 50,
        usedCount: 0,
        isActive: true,
      },
    ]);

    console.log("🌱 Seeding Settings...");
    await Settings.create({
      siteName: "MyStore",
      logo: "",
      contactEmail: "support@mystore.com",
      contactPhone: "+91 98765 43210",
      shippingFeeFlat: 50,
      freeShippingThreshold: 500,
      aboutText: "Welcome to MyStore! Your trusted online shopping destination with nationwide Cash on Delivery.",
      currency: "INR",
    });

    console.log("✅ Demo data seeded successfully!");
  } catch (error) {
    console.error("❌ Error seeding demo data:", error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from MongoDB");
  }
}

seedDemoData();

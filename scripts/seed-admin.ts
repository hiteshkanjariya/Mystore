import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";

// Load env vars
dotenv.config({ path: ".env.local" });
dotenv.config({ path: ".env" });

async function seedAdmin() {
  const MONGODB_URI = process.env.MONGODB_URI;
  const ADMIN_EMAIL = process.env.ADMIN_EMAIL;
  const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD;

  if (!MONGODB_URI) {
    console.error("❌ MONGODB_URI is not defined in .env");
    process.exit(1);
  }

  if (!ADMIN_EMAIL || !ADMIN_PASSWORD) {
    console.error("❌ ADMIN_EMAIL and ADMIN_PASSWORD must be defined in .env");
    process.exit(1);
  }

  try {
    console.log("🔗 Connecting to MongoDB...");
    await mongoose.connect(MONGODB_URI);
    console.log("✅ Connected to MongoDB");

    const Admin = mongoose.models.Admin || mongoose.model("Admin", new mongoose.Schema({
      name: { type: String, required: true },
      email: { type: String, required: true, unique: true },
      passwordHash: { type: String, required: true },
      role: { type: String, default: "admin" },
    }, { timestamps: true }));

    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);

    const result = await Admin.findOneAndUpdate(
      { email: ADMIN_EMAIL.toLowerCase() },
      {
        $set: {
          name: "Admin",
          email: ADMIN_EMAIL.toLowerCase(),
          passwordHash,
          role: "admin",
        },
      },
      { upsert: true, new: true }
    );

    console.log(`✅ Admin user seeded successfully!`);
    console.log(`   Email: ${result.email}`);
    console.log(`   ID: ${result._id}`);
    console.log(`\n🔑 You can now login at /admin/login with your credentials.`);
  } catch (error) {
    console.error("❌ Error seeding admin:", error);
    process.exit(1);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected from MongoDB");
  }
}

seedAdmin();

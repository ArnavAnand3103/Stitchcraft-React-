import bcrypt from "bcrypt";
import User from "../models/User.js";
import Customer from "../models/Customer.js";
import Fabric from "../models/Fabric.js";

let hasSeeded = false;

export async function runInitialSeed() {
  if (hasSeeded) return;
  try {
    // 1. Ensure Default Admin Account exists with admin@gmail.com / Admin@123
    const targetAdmin = await User.findOne({ email: "admin@gmail.com" });
    const legacyAdmin = await User.findOne({ email: "admin@stitchcraft.com", role: "admin" });

    if (legacyAdmin && !targetAdmin) {
      legacyAdmin.email = "admin@gmail.com";
      legacyAdmin.password = await bcrypt.hash("Admin@123", 12);
      legacyAdmin.approvalStatus = "approved";
      await legacyAdmin.save();
      console.log("[Seed] Migrated default admin account to: admin@gmail.com / Admin@123");
    } else if (!targetAdmin) {
      const adminExists = await User.findOne({ role: "admin" });
      if (!adminExists) {
        const hashedPassword = await bcrypt.hash("Admin@123", 12);
        await User.create({
          name: "Atelier Administrator",
          email: "admin@gmail.com",
          phone: "+1 (555) 019-2834",
          password: hashedPassword,
          role: "admin",
          approvalStatus: "approved",
        });
        console.log("[Seed] Created default admin account: admin@gmail.com / Admin@123");
      }
    }

    // 1b. Ensure at least one Default Approved Tailor Account exists
    const tailorExists = await User.findOne({ role: "tailor" });
    if (!tailorExists) {
      const hashedTailorPassword = await bcrypt.hash("Tailor@123", 12);
      await User.create({
        name: "Master Tailor",
        email: "tailor@stitchcraft.com",
        phone: "+1 (555) 019-4821",
        password: hashedTailorPassword,
        role: "tailor",
        approvalStatus: "approved",
      });
      console.log("[Seed] Created default tailor account: tailor@stitchcraft.com / Tailor@123");
    }

    // 2. Sync registered customer users into Customer directory
    const customerUsers = await User.find({ role: "customer" });
    for (const u of customerUsers) {
      await Customer.findOneAndUpdate(
        { email: u.email },
        {
          $setOnInsert: {
            name: u.name,
            email: u.email,
            phone: u.phone,
            status: u.approvalStatus === "approved" ? "active" : "inactive",
            createdAt: u.createdAt,
          },
        },
        { upsert: true, new: true }
      );
    }

    // 3. Seed starter fabrics if catalog is empty
    const fabricCount = await Fabric.countDocuments();
    if (fabricCount === 0) {
      const initialFabrics = [
        {
          name: "Egyptian Giza Cotton",
          category: "Cotton",
          color: "Pure White",
          description: "Ultra-breathable 100% long-staple cotton perfect for formal bespoke shirts and crisp collars.",
          pricePerMeter: 24.5,
          availableQuantity: 120,
          imageUrl: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=800&auto=format&fit=crop&q=80",
        },
        {
          name: "Raw Mulberry Silk",
          category: "Silk",
          color: "Royal Blue",
          description: "Lustrous pure mulberry silk with subtle slub texture, ideal for evening jackets and ethnic kurtas.",
          pricePerMeter: 68.0,
          availableQuantity: 45,
          imageUrl: "https://images.unsplash.com/photo-1607083206869-4c7672e72a8a?w=800&auto=format&fit=crop&q=80",
        },
        {
          name: "Belgian Heritage Linen",
          category: "Linen",
          color: "Sage Green",
          description: "Crisp medium-weight pure flax linen for relaxed summer trousers, blazers, and safari shirts.",
          pricePerMeter: 38.0,
          availableQuantity: 85,
          imageUrl: "https://images.unsplash.com/photo-1598032895397-b9472444bf93?w=800&auto=format&fit=crop&q=80",
        },
        {
          name: "Japanese Kurabo Denim",
          category: "Denim",
          color: "Deep Indigo",
          description: "13.5oz raw ring-spun cotton denim with authentic selvedge edge for custom tailored jeans.",
          pricePerMeter: 32.0,
          availableQuantity: 60,
          imageUrl: "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?w=800&auto=format&fit=crop&q=80",
        },
        {
          name: "Tropical Poly-Wool Twill",
          category: "Polyester",
          color: "Charcoal Grey",
          description: "Wrinkle-resistant durable performance weave with high drape for bespoke business suits.",
          pricePerMeter: 29.0,
          availableQuantity: 110,
          imageUrl: "https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?w=800&auto=format&fit=crop&q=80",
        },
        {
          name: "Italian Cashmere Flannel",
          category: "Other",
          color: "Warm Camel",
          description: "Luxuriously soft brushed cashmere blend for bespoke winter overcoats and tailored waistcoats.",
          pricePerMeter: 89.0,
          availableQuantity: 30,
          imageUrl: "https://images.unsplash.com/photo-1520006403909-838d6b92c22e?w=800&auto=format&fit=crop&q=80",
        },
      ];
      await Fabric.insertMany(initialFabrics);
      console.log(`[Seed] Seeded ${initialFabrics.length} starter fabric records.`);
    }
    hasSeeded = true;
  } catch (err) {
    console.error("[Seed] Initial seed failed:", err.message);
  }
}

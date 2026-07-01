/**
 * Seed script — FnB Self Order
 * Jalankan dengan: npm run db:seed
 *
 * Data yang di-seed:
 * - 6 kategori menu
 * - 30+ produk FnB realistis dengan varian & addon
 * - 12 meja
 * - 3 user (admin, kitchen, cashier)
 * - Settings default (tax, service charge, dll)
 */

import { config } from "dotenv";
config({ path: ".env.local" });

import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";
import * as schema from "./schema";

const pool = mysql.createPool({ uri: process.env.DATABASE_URL! });
const db = drizzle(pool, { schema, mode: "default" });

// ─────────────────────────────────────────────
// HELPER
// ─────────────────────────────────────────────
function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

// ─────────────────────────────────────────────
// MAIN SEED
// ─────────────────────────────────────────────
async function main() {
  console.log("🌱 Memulai seeding database...\n");

  // ── 1. SETTINGS ──────────────────────────────
  console.log("⚙️  Seeding settings...");
  await db.insert(schema.settings).values([
    { key: "restaurant_name", value: "Warung Kita" },
    { key: "restaurant_tagline", value: "Masakan Rumahan Terbaik" },
    { key: "tax_percentage", value: "11" },       // PPN 11%
    { key: "service_charge_percentage", value: "5" },
    { key: "currency", value: "IDR" },
    { key: "queue_display_enabled", value: "true" },
    { key: "max_addon_per_item", value: "5" },
  ]);
  console.log("   ✓ Settings selesai\n");

  // ── 2. TABLES (MEJA) ─────────────────────────
  console.log("🪑 Seeding meja...");
  await db.insert(schema.tables).values([
    { code: "A1", name: "Meja A1", capacity: 2 },
    { code: "A2", name: "Meja A2", capacity: 2 },
    { code: "A3", name: "Meja A3", capacity: 4 },
    { code: "A4", name: "Meja A4", capacity: 4 },
    { code: "B1", name: "Meja B1", capacity: 4 },
    { code: "B2", name: "Meja B2", capacity: 4 },
    { code: "B3", name: "Meja B3", capacity: 6 },
    { code: "B4", name: "Meja B4", capacity: 6 },
    { code: "C1", name: "Meja C1 (VIP)", capacity: 8 },
    { code: "C2", name: "Meja C2 (VIP)", capacity: 8 },
    { code: "LB1", name: "Lesehan 1", capacity: 6 },
    { code: "LB2", name: "Lesehan 2", capacity: 8 },
  ]);
  console.log("   ✓ 12 meja selesai\n");

  // ── 3. USERS ──────────────────────────────────
  console.log("👤 Seeding users...");
  const hashedPassword = await bcrypt.hash("password123", 12);
  await db.insert(schema.users).values([
    {
      name: "Admin Utama",
      email: "admin@warungkita.id",
      password: hashedPassword,
      role: "admin",
    },
    {
      name: "Chef Budi",
      email: "dapur@warungkita.id",
      password: hashedPassword,
      role: "kitchen",
    },
    {
      name: "Kasir Sari",
      email: "kasir@warungkita.id",
      password: hashedPassword,
      role: "cashier",
    },
  ]);
  console.log("   ✓ 3 users selesai");
  console.log("   📧 admin@warungkita.id / password123");
  console.log("   📧 dapur@warungkita.id / password123");
  console.log("   📧 kasir@warungkita.id / password123\n");

  // ── 4. CATEGORIES ─────────────────────────────
  console.log("📂 Seeding kategori...");
  const categoryData = [
    { name: "Makanan Utama", slug: "makanan-utama", sortOrder: 1 },
    { name: "Mie & Pasta", slug: "mie-pasta", sortOrder: 2 },
    { name: "Nasi", slug: "nasi", sortOrder: 3 },
    { name: "Minuman", slug: "minuman", sortOrder: 4 },
    { name: "Camilan & Gorengan", slug: "camilan-gorengan", sortOrder: 5 },
    { name: "Dessert", slug: "dessert", sortOrder: 6 },
  ];
  await db.insert(schema.categories).values(categoryData);

  // Ambil ID kategori
  const cats = await db.select().from(schema.categories);
  const catMap = Object.fromEntries(cats.map((c) => [c.slug, c.id]));
  console.log("   ✓ 6 kategori selesai\n");

  // ── 5. PRODUCTS ───────────────────────────────
  console.log("🍽️  Seeding produk...");

  // ── MAKANAN UTAMA ──
  const makananUtama = [
    {
      categoryId: catMap["makanan-utama"],
      name: "Ayam Goreng Kremes",
      description: "Ayam goreng renyah dengan taburan kremes gurih. Disajikan dengan nasi putih & lalapan.",
      price: "28000",
      isAvailable: true,
      isRecommended: true,
      sortOrder: 1,
    },
    {
      categoryId: catMap["makanan-utama"],
      name: "Ikan Bakar Kecap",
      description: "Ikan nila segar dibakar dengan bumbu kecap manis spesial. Disajikan dengan sambal & lalapan.",
      price: "32000",
      isAvailable: true,
      isRecommended: true,
      sortOrder: 2,
    },
    {
      categoryId: catMap["makanan-utama"],
      name: "Ayam Penyet",
      description: "Ayam goreng dipenyet dengan sambal bawang pedas. Cocok untuk pecinta pedas.",
      price: "26000",
      isAvailable: true,
      isRecommended: false,
      sortOrder: 3,
    },
    {
      categoryId: catMap["makanan-utama"],
      name: "Lele Goreng",
      description: "Lele segar digoreng crispy. Pilih sambal: bawang, tomat, atau terasi.",
      price: "22000",
      isAvailable: true,
      isRecommended: false,
      sortOrder: 4,
    },
    {
      categoryId: catMap["makanan-utama"],
      name: "Sop Buntut",
      description: "Kuah bening kaya rasa dengan buntut sapi empuk dan sayuran segar.",
      price: "55000",
      isAvailable: true,
      isRecommended: true,
      sortOrder: 5,
    },
  ];

  // ── MIE & PASTA ──
  const miePasta = [
    {
      categoryId: catMap["mie-pasta"],
      name: "Mie Goreng Spesial",
      description: "Mie goreng dengan telur, bakso, sayuran, dan saus rahasia dapur kami.",
      price: "20000",
      isAvailable: true,
      isRecommended: true,
      sortOrder: 1,
    },
    {
      categoryId: catMap["mie-pasta"],
      name: "Mie Kuah Ayam",
      description: "Mie kenyal dalam kuah ayam bening gurih, disajikan dengan ceker dan suwiran ayam.",
      price: "18000",
      isAvailable: true,
      isRecommended: false,
      sortOrder: 2,
    },
    {
      categoryId: catMap["mie-pasta"],
      name: "Kwetiau Goreng",
      description: "Kwetiau lebar dengan tauge, telur, dan pilihan topping.",
      price: "22000",
      isAvailable: true,
      isRecommended: false,
      sortOrder: 3,
    },
    {
      categoryId: catMap["mie-pasta"],
      name: "Bihun Goreng",
      description: "Bihun goreng dengan sayuran segar dan kecap manis.",
      price: "17000",
      isAvailable: true,
      isRecommended: false,
      sortOrder: 4,
    },
    {
      categoryId: catMap["mie-pasta"],
      name: "Indomie Rebus Spesial",
      description: "Indomie rebus dengan telur, kornet, keju, dan topping lengkap.",
      price: "15000",
      isAvailable: true,
      isRecommended: false,
      sortOrder: 5,
    },
  ];

  // ── NASI ──
  const nasi = [
    {
      categoryId: catMap["nasi"],
      name: "Nasi Goreng Kampung",
      description: "Nasi goreng dengan bumbu tradisional, telur dadar, dan acar.",
      price: "18000",
      isAvailable: true,
      isRecommended: true,
      sortOrder: 1,
    },
    {
      categoryId: catMap["nasi"],
      name: "Nasi Goreng Seafood",
      description: "Nasi goreng dengan udang, cumi, dan telur. Rekomendasi unggulan.",
      price: "28000",
      isAvailable: true,
      isRecommended: true,
      sortOrder: 2,
    },
    {
      categoryId: catMap["nasi"],
      name: "Nasi Uduk",
      description: "Nasi gurih dimasak dengan santan, disajikan dengan lauk pilihan.",
      price: "20000",
      isAvailable: true,
      isRecommended: false,
      sortOrder: 3,
    },
    {
      categoryId: catMap["nasi"],
      name: "Nasi Bakar Ikan Teri",
      description: "Nasi dibakar dengan bumbu teri dan kemangi, dibungkus daun pisang.",
      price: "22000",
      isAvailable: true,
      isRecommended: false,
      sortOrder: 4,
    },
    {
      categoryId: catMap["nasi"],
      name: "Nasi Putih",
      description: "Nasi putih pulen, porsi standar.",
      price: "5000",
      isAvailable: true,
      isRecommended: false,
      sortOrder: 5,
    },
  ];

  // ── MINUMAN ──
  const minuman = [
    {
      categoryId: catMap["minuman"],
      name: "Es Teh Manis",
      description: "Teh manis segar dengan es batu.",
      price: "5000",
      isAvailable: true,
      isRecommended: false,
      sortOrder: 1,
    },
    {
      categoryId: catMap["minuman"],
      name: "Es Jeruk",
      description: "Jeruk peras segar dengan gula dan es batu.",
      price: "8000",
      isAvailable: true,
      isRecommended: false,
      sortOrder: 2,
    },
    {
      categoryId: catMap["minuman"],
      name: "Jus Alpukat",
      description: "Jus alpukat creamy dengan susu kental manis.",
      price: "15000",
      isAvailable: true,
      isRecommended: true,
      sortOrder: 3,
    },
    {
      categoryId: catMap["minuman"],
      name: "Es Kopi Susu",
      description: "Kopi robusta dengan susu segar dan gula aren.",
      price: "18000",
      isAvailable: true,
      isRecommended: true,
      sortOrder: 4,
    },
    {
      categoryId: catMap["minuman"],
      name: "Teh Tarik",
      description: "Teh susu hangat khas ala mamak.",
      price: "12000",
      isAvailable: true,
      isRecommended: false,
      sortOrder: 5,
    },
    {
      categoryId: catMap["minuman"],
      name: "Air Mineral",
      description: "Air mineral botol 600ml.",
      price: "5000",
      isAvailable: true,
      isRecommended: false,
      sortOrder: 6,
    },
    {
      categoryId: catMap["minuman"],
      name: "Jus Mangga",
      description: "Jus mangga harum manis, tanpa pengawet.",
      price: "14000",
      isAvailable: true,
      isRecommended: false,
      sortOrder: 7,
    },
  ];

  // ── CAMILAN & GORENGAN ──
  const camilan = [
    {
      categoryId: catMap["camilan-gorengan"],
      name: "Tahu Isi Goreng",
      description: "Tahu isi sayuran, digoreng crispy. Per porsi 5 pcs.",
      price: "10000",
      isAvailable: true,
      isRecommended: false,
      sortOrder: 1,
    },
    {
      categoryId: catMap["camilan-gorengan"],
      name: "Tempe Goreng Tepung",
      description: "Tempe dibungkus tepung bumbu, renyah di luar lembut di dalam. Per porsi 6 pcs.",
      price: "8000",
      isAvailable: true,
      isRecommended: false,
      sortOrder: 2,
    },
    {
      categoryId: catMap["camilan-gorengan"],
      name: "Pisang Goreng Crispy",
      description: "Pisang kepok goreng dengan balutan tepung crispy, taburan keju atau cokelat.",
      price: "12000",
      isAvailable: true,
      isRecommended: true,
      sortOrder: 3,
    },
    {
      categoryId: catMap["camilan-gorengan"],
      name: "Bakwan Sayur",
      description: "Bakwan sayur jagung dan wortel. Per porsi 4 pcs.",
      price: "8000",
      isAvailable: true,
      isRecommended: false,
      sortOrder: 4,
    },
    {
      categoryId: catMap["camilan-gorengan"],
      name: "French Fries",
      description: "Kentang goreng crispy, disajikan dengan saus sambal dan mayones.",
      price: "18000",
      isAvailable: true,
      isRecommended: false,
      sortOrder: 5,
    },
  ];

  // ── DESSERT ──
  const dessert = [
    {
      categoryId: catMap["dessert"],
      name: "Es Campur",
      description: "Campuran cincau, kolang-kaling, nata de coco, dan es serut dengan sirup merah.",
      price: "15000",
      isAvailable: true,
      isRecommended: true,
      sortOrder: 1,
    },
    {
      categoryId: catMap["dessert"],
      name: "Klepon",
      description: "Kue klepon isi gula aren dengan taburan kelapa parut. Per porsi 6 pcs.",
      price: "12000",
      isAvailable: true,
      isRecommended: false,
      sortOrder: 2,
    },
    {
      categoryId: catMap["dessert"],
      name: "Puding Susu",
      description: "Puding susu lembut dengan saus karamel.",
      price: "10000",
      isAvailable: true,
      isRecommended: false,
      sortOrder: 3,
    },
    {
      categoryId: catMap["dessert"],
      name: "Es Krim Lokal",
      description: "Es krim 2 scoop pilihan rasa: vanilla, cokelat, atau stroberi.",
      price: "12000",
      isAvailable: true,
      isRecommended: false,
      sortOrder: 4,
    },
  ];

  const allProducts = [
    ...makananUtama,
    ...miePasta,
    ...nasi,
    ...minuman,
    ...camilan,
    ...dessert,
  ];

  await db.insert(schema.products).values(allProducts);
  const insertedProducts = await db.select().from(schema.products);

  // Buat map nama → id untuk referensi varian & addon
  const prodMap = Object.fromEntries(insertedProducts.map((p) => [p.name, p.id]));
  console.log(`   ✓ ${allProducts.length} produk selesai\n`);

  // ── 6. PRODUCT VARIANTS ───────────────────────
  console.log("🔀 Seeding varian produk...");
  const variants = [
    // Mie Goreng — level pedas
    { productId: prodMap["Mie Goreng Spesial"], groupName: "Level Pedas", name: "Tidak Pedas", priceAdjustment: "0", isDefault: true },
    { productId: prodMap["Mie Goreng Spesial"], groupName: "Level Pedas", name: "Pedas", priceAdjustment: "0", isDefault: false },
    { productId: prodMap["Mie Goreng Spesial"], groupName: "Level Pedas", name: "Pedas Banget", priceAdjustment: "0", isDefault: false },

    // Mie Kuah — level pedas
    { productId: prodMap["Mie Kuah Ayam"], groupName: "Level Pedas", name: "Tidak Pedas", priceAdjustment: "0", isDefault: true },
    { productId: prodMap["Mie Kuah Ayam"], groupName: "Level Pedas", name: "Pedas", priceAdjustment: "0", isDefault: false },

    // Indomie — cara masak
    { productId: prodMap["Indomie Rebus Spesial"], groupName: "Cara Masak", name: "Rebus", priceAdjustment: "0", isDefault: true },
    { productId: prodMap["Indomie Rebus Spesial"], groupName: "Cara Masak", name: "Goreng", priceAdjustment: "0", isDefault: false },

    // Nasi Goreng Kampung — level pedas
    { productId: prodMap["Nasi Goreng Kampung"], groupName: "Level Pedas", name: "Tidak Pedas", priceAdjustment: "0", isDefault: true },
    { productId: prodMap["Nasi Goreng Kampung"], groupName: "Level Pedas", name: "Pedas", priceAdjustment: "0", isDefault: false },
    { productId: prodMap["Nasi Goreng Kampung"], groupName: "Level Pedas", name: "Extra Pedas", priceAdjustment: "0", isDefault: false },

    // Nasi Goreng Seafood — level pedas
    { productId: prodMap["Nasi Goreng Seafood"], groupName: "Level Pedas", name: "Tidak Pedas", priceAdjustment: "0", isDefault: true },
    { productId: prodMap["Nasi Goreng Seafood"], groupName: "Level Pedas", name: "Pedas", priceAdjustment: "0", isDefault: false },

    // Jus Alpukat — ukuran
    { productId: prodMap["Jus Alpukat"], groupName: "Ukuran", name: "Regular", priceAdjustment: "0", isDefault: true },
    { productId: prodMap["Jus Alpukat"], groupName: "Ukuran", name: "Large", priceAdjustment: "5000", isDefault: false },

    // Es Kopi Susu — suhu
    { productId: prodMap["Es Kopi Susu"], groupName: "Suhu", name: "Dingin (Es)", priceAdjustment: "0", isDefault: true },
    { productId: prodMap["Es Kopi Susu"], groupName: "Suhu", name: "Hangat", priceAdjustment: "0", isDefault: false },

    // Jus Mangga — ukuran
    { productId: prodMap["Jus Mangga"], groupName: "Ukuran", name: "Regular", priceAdjustment: "0", isDefault: true },
    { productId: prodMap["Jus Mangga"], groupName: "Ukuran", name: "Large", priceAdjustment: "5000", isDefault: false },

    // Pisang Goreng — topping
    { productId: prodMap["Pisang Goreng Crispy"], groupName: "Topping", name: "Original", priceAdjustment: "0", isDefault: true },
    { productId: prodMap["Pisang Goreng Crispy"], groupName: "Topping", name: "Keju", priceAdjustment: "3000", isDefault: false },
    { productId: prodMap["Pisang Goreng Crispy"], groupName: "Topping", name: "Cokelat", priceAdjustment: "3000", isDefault: false },
    { productId: prodMap["Pisang Goreng Crispy"], groupName: "Topping", name: "Keju + Cokelat", priceAdjustment: "5000", isDefault: false },

    // Es Krim — rasa
    { productId: prodMap["Es Krim Lokal"], groupName: "Rasa", name: "Vanilla", priceAdjustment: "0", isDefault: true },
    { productId: prodMap["Es Krim Lokal"], groupName: "Rasa", name: "Cokelat", priceAdjustment: "0", isDefault: false },
    { productId: prodMap["Es Krim Lokal"], groupName: "Rasa", name: "Stroberi", priceAdjustment: "0", isDefault: false },
    { productId: prodMap["Es Krim Lokal"], groupName: "Rasa", name: "Mix (2 rasa)", priceAdjustment: "0", isDefault: false },

    // Ayam Goreng — bagian ayam
    { productId: prodMap["Ayam Goreng Kremes"], groupName: "Bagian Ayam", name: "Paha", priceAdjustment: "0", isDefault: true },
    { productId: prodMap["Ayam Goreng Kremes"], groupName: "Bagian Ayam", name: "Dada", priceAdjustment: "0", isDefault: false },
    { productId: prodMap["Ayam Goreng Kremes"], groupName: "Bagian Ayam", name: "Sayap", priceAdjustment: "-3000", isDefault: false },

    // Lele Goreng — sambal pilihan
    { productId: prodMap["Lele Goreng"], groupName: "Sambal", name: "Sambal Bawang", priceAdjustment: "0", isDefault: true },
    { productId: prodMap["Lele Goreng"], groupName: "Sambal", name: "Sambal Tomat", priceAdjustment: "0", isDefault: false },
    { productId: prodMap["Lele Goreng"], groupName: "Sambal", name: "Sambal Terasi", priceAdjustment: "0", isDefault: false },
  ];

  await db.insert(schema.productVariants).values(variants);
  console.log(`   ✓ ${variants.length} varian selesai\n`);

  // ── 7. PRODUCT ADDONS ─────────────────────────
  console.log("➕ Seeding addon produk...");
  const addons = [
    // Addon umum untuk mie/nasi goreng
    { productId: prodMap["Mie Goreng Spesial"], name: "Tambah Telur", price: "3000", maxQty: 2 },
    { productId: prodMap["Mie Goreng Spesial"], name: "Tambah Bakso", price: "5000", maxQty: 3 },
    { productId: prodMap["Mie Goreng Spesial"], name: "Tambah Sosis", price: "5000", maxQty: 2 },

    { productId: prodMap["Kwetiau Goreng"], name: "Tambah Telur", price: "3000", maxQty: 2 },
    { productId: prodMap["Kwetiau Goreng"], name: "Tambah Udang", price: "8000", maxQty: 1 },

    { productId: prodMap["Indomie Rebus Spesial"], name: "Tambah Telur", price: "3000", maxQty: 2 },
    { productId: prodMap["Indomie Rebus Spesial"], name: "Tambah Keju", price: "5000", maxQty: 1 },
    { productId: prodMap["Indomie Rebus Spesial"], name: "Tambah Kornet", price: "7000", maxQty: 1 },

    { productId: prodMap["Nasi Goreng Kampung"], name: "Tambah Telur", price: "3000", maxQty: 2 },
    { productId: prodMap["Nasi Goreng Kampung"], name: "Tambah Ayam Suwir", price: "8000", maxQty: 1 },

    { productId: prodMap["Nasi Goreng Seafood"], name: "Tambah Udang", price: "8000", maxQty: 2 },
    { productId: prodMap["Nasi Goreng Seafood"], name: "Tambah Cumi", price: "8000", maxQty: 1 },
    { productId: prodMap["Nasi Goreng Seafood"], name: "Tambah Telur", price: "3000", maxQty: 2 },

    { productId: prodMap["Ayam Goreng Kremes"], name: "Tambah Nasi", price: "5000", maxQty: 1 },
    { productId: prodMap["Ayam Goreng Kremes"], name: "Extra Kremes", price: "3000", maxQty: 2 },
    { productId: prodMap["Ayam Goreng Kremes"], name: "Extra Sambal", price: "2000", maxQty: 3 },

    { productId: prodMap["Ikan Bakar Kecap"], name: "Tambah Nasi", price: "5000", maxQty: 1 },
    { productId: prodMap["Ikan Bakar Kecap"], name: "Extra Sambal", price: "2000", maxQty: 3 },

    { productId: prodMap["French Fries"], name: "Extra Saus Sambal", price: "2000", maxQty: 2 },
    { productId: prodMap["French Fries"], name: "Extra Mayones", price: "2000", maxQty: 2 },
    { productId: prodMap["French Fries"], name: "Tambah Keju Parut", price: "5000", maxQty: 1 },

    { productId: prodMap["Es Campur"], name: "Extra Es Serut", price: "2000", maxQty: 1 },
    { productId: prodMap["Es Campur"], name: "Extra Nata de Coco", price: "3000", maxQty: 1 },

    { productId: prodMap["Es Kopi Susu"], name: "Extra Shot Espresso", price: "5000", maxQty: 2 },
    { productId: prodMap["Es Kopi Susu"], name: "Less Sugar", price: "0", maxQty: 1 },
    { productId: prodMap["Es Kopi Susu"], name: "No Sugar", price: "0", maxQty: 1 },

    { productId: prodMap["Jus Alpukat"], name: "Tambah Susu Kental", price: "2000", maxQty: 1 },
    { productId: prodMap["Jus Alpukat"], name: "Less Sugar", price: "0", maxQty: 1 },
  ];

  await db.insert(schema.productAddons).values(addons);
  console.log(`   ✓ ${addons.length} addon selesai\n`);

  // ── SELESAI ───────────────────────────────────
  console.log("═══════════════════════════════════════");
  console.log("✅ Seeding selesai!");
  console.log("═══════════════════════════════════════");
  console.log(`   📂 Kategori : 6`);
  console.log(`   🍽️  Produk   : ${allProducts.length}`);
  console.log(`   🔀 Varian   : ${variants.length}`);
  console.log(`   ➕ Addon    : ${addons.length}`);
  console.log(`   🪑 Meja     : 12`);
  console.log(`   👤 User     : 3`);
  console.log(`   ⚙️  Settings : 7`);
  console.log("═══════════════════════════════════════\n");

  await pool.end();
}

main().catch((err) => {
  console.error("❌ Seed error:", err);
  process.exit(1);
});
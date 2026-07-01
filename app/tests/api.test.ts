/**
 * FnB Self-Order System — API Test Suite v2
 * ==========================================
 * Menguji seluruh REST API endpoint.
 *
 * CARA PAKAI:
 *   1. npm run dev
 *   2. npm run db:seed  (jika belum)
 *   3. tsx app/tests/api.test.ts
 */

const BASE_URL = process.env.TEST_BASE_URL ?? "http://localhost:3000";

// ─────────────────────────────────────────────────────────────
// WARNA TERMINAL
// ─────────────────────────────────────────────────────────────

const c = {
  reset:   "\x1b[0m",
  bold:    "\x1b[1m",
  green:   "\x1b[32m",
  red:     "\x1b[31m",
  yellow:  "\x1b[33m",
  cyan:    "\x1b[36m",
  gray:    "\x1b[90m",
  white:   "\x1b[97m",
  bgGreen: "\x1b[42m",
  bgRed:   "\x1b[41m",
};

// ─────────────────────────────────────────────────────────────
// SESSION COOKIE (diisi setelah login)
// ─────────────────────────────────────────────────────────────

let sessionCookie = "";   // "fnb_session=<token>"

// ─────────────────────────────────────────────────────────────
// STATE (ID yang dibuat selama test)
// ─────────────────────────────────────────────────────────────

const state = {
  // dibuat saat test berjalan
  createdTableCode:   "ZZ9",
  createdCategoryId:  0,
  createdProductId:   0,

  // order untuk test state machine (dibuat fresh, dipakai sekali)
  stateMachineOrderId: 0,

  // order untuk test KDS (fresh, langsung paid)
  kdsOrderId:    0,
  kdsItemId:     0,

  // dari seed — selalu ada setelah db:seed
  seededTableId:   1,     // meja A1
  seededProductId: 1,     // Ayam Goreng Kremes
  seededVariantId: 27,    // Paha (default)
  seededAddonId:   14,    // Tambah Nasi
};

// ─────────────────────────────────────────────────────────────
// HASIL TEST
// ─────────────────────────────────────────────────────────────

type TestResult = {
  name:     string;
  group:    string;
  passed:   boolean;
  status:   number;
  expected: number;
  duration: number;
  error?:   string;
};

const results: TestResult[] = [];

// ─────────────────────────────────────────────────────────────
// HTTP HELPER
// ─────────────────────────────────────────────────────────────

async function request(
  method:    string,
  path:      string,
  body?:     unknown,
  withAuth = false,
): Promise<{ status: number; data: unknown; duration: number; rawHeaders: Headers }> {
  const start = Date.now();

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  // Attach session cookie jika diminta dan sudah ada
  if (withAuth && sessionCookie) {
    headers["Cookie"] = sessionCookie;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data: unknown = null;
  try { data = await res.json(); } catch { data = null; }

  return {
    status:     res.status,
    data,
    duration:   Date.now() - start,
    rawHeaders: res.headers,
  };
}

function assert(condition: boolean, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

// ─────────────────────────────────────────────────────────────
// TEST RUNNER
// ─────────────────────────────────────────────────────────────

async function test(
  group:          string,
  name:           string,
  expectedStatus: number,
  fn:             () => Promise<{ status: number; data: unknown; duration: number; rawHeaders: Headers }>,
  validate?:      (data: unknown) => void,
): Promise<void> {
  try {
    const { status, data, duration } = await fn();

    if (status !== expectedStatus) {
      throw new Error(
        `Expected HTTP ${expectedStatus}, got ${status}\n    Response: ${JSON.stringify(data, null, 2).slice(0, 300)}`
      );
    }

    if (validate) validate(data);

    results.push({ group, name, passed: true, status, expected: expectedStatus, duration });
    console.log(`  ${c.green}✓${c.reset} ${c.white}${name}${c.reset} ${c.gray}[${status}] ${duration}ms${c.reset}`);
  } catch (err) {
    const error = err instanceof Error ? err.message : String(err);
    results.push({ group, name, passed: false, status: 0, expected: expectedStatus, duration: 0, error });
    console.log(`  ${c.red}✗${c.reset} ${c.white}${name}${c.reset}`);
    console.log(`    ${c.red}${error}${c.reset}`);
  }
}

function section(title: string) {
  console.log(`\n${c.bold}${c.cyan}━━━ ${title} ━━━${c.reset}`);
}

// ─────────────────────────────────────────────────────────────
// 0. AUTH SETUP — Login dulu, simpan cookie
// ─────────────────────────────────────────────────────────────

async function setupAuth() {
  section("Auth Setup — Login sebagai Admin");

  // Panggil server action login lewat form POST biasa
  // Server action Next.js bisa dipanggil via POST ke path halaman
  // dengan header yang benar. Tapi cara lebih simple: kita buat
  // endpoint login khusus di /api/auth/login
  //
  // Jika belum ada /api/auth/login, kita skip auth test dan
  // tandai semua test yang butuh auth sebagai "skipped".

  try {
    const res = await fetch(`${BASE_URL}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: "admin@warungkita.id",
        password: "password123",
      }),
    });

    if (res.ok) {
      // Ambil Set-Cookie dari response
      const setCookie = res.headers.get("set-cookie");
      if (setCookie) {
        // Ekstrak "fnb_session=<token>" dari header Set-Cookie
        const match = setCookie.match(/fnb_session=[^;]+/);
        if (match) {
          sessionCookie = match[0];
          console.log(`  ${c.green}✓ Login berhasil — session cookie tersimpan${c.reset}`);
          results.push({ group: "auth", name: "Login admin berhasil", passed: true, status: 200, expected: 200, duration: 0 });
          return;
        }
      }
    }

    // Login gagal atau endpoint belum ada
    console.log(`  ${c.yellow}⚠ /api/auth/login belum ada atau gagal (${res.status})${c.reset}`);
    console.log(`  ${c.yellow}  Test yang butuh auth akan dijalankan TANPA cookie.${c.reset}`);
    console.log(`  ${c.yellow}  Tambahkan endpoint ini agar test auth lulus.${c.reset}`);
    results.push({ group: "auth", name: "Login admin berhasil", passed: false, status: res.status, expected: 200, duration: 0, error: "Endpoint /api/auth/login belum ada atau gagal" });
  } catch {
    console.log(`  ${c.yellow}⚠ /api/auth/login tidak ditemukan — skip auth setup${c.reset}`);
    results.push({ group: "auth", name: "Login admin berhasil", passed: false, status: 0, expected: 200, duration: 0, error: "Endpoint /api/auth/login tidak ditemukan" });
  }
}

// ─────────────────────────────────────────────────────────────
// 1. MENU
// ─────────────────────────────────────────────────────────────

async function testMenu() {
  section("GET /api/menu");

  await test("menu", "GET semua menu — return array kategori berisi produk", 200,
    () => request("GET", "/api/menu"),
    (data: any) => {
      assert(data.success === true, "success harus true");
      assert(Array.isArray(data.data), "data harus array");
      assert(data.data.length > 0, "harus ada minimal 1 kategori");
      const cat = data.data[0];
      assert(Array.isArray(cat.products), "kategori harus punya products");
      assert(cat.products.length > 0, "harus ada minimal 1 produk");
      const prod = cat.products[0];
      assert(typeof prod.price === "string", "price harus string decimal");
      assert(Array.isArray(prod.variants), "produk harus punya variants");
      assert(Array.isArray(prod.addons), "produk harus punya addons");
    }
  );

  await test("menu", "GET menu filter ?category=minuman", 200,
    () => request("GET", "/api/menu?category=minuman"),
    (data: any) => {
      assert(data.success === true, "success harus true");
      assert(Array.isArray(data.data), "data harus array");
      if (data.data.length > 0) {
        assert(data.data[0].slug === "minuman", "slug harus 'minuman'");
        assert(data.data[0].products.length > 0, "minuman harus punya produk");
      }
    }
  );

  await test("menu", "GET menu ?category=tidak-ada — return array kosong bukan 404", 200,
    () => request("GET", "/api/menu?category=tidak-ada"),
    (data: any) => {
      assert(data.success === true, "success harus true");
      assert(Array.isArray(data.data) && data.data.length === 0, "harus return []");
    }
  );
}

// ─────────────────────────────────────────────────────────────
// 2. TABLES
// ─────────────────────────────────────────────────────────────

async function testTables() {
  section("GET /api/tables");

  await test("tables", "GET semua meja — return 12 meja dari seed", 200,
    () => request("GET", "/api/tables"),
    (data: any) => {
      assert(data.success === true, "success harus true");
      assert(Array.isArray(data.data), "data harus array");
      assert(data.data.length >= 12, `harus >= 12 meja, dapat ${data.data.length}`);
      const t = data.data[0];
      assert(typeof t.code === "string", "harus punya code");
      assert(["available", "occupied", "reserved"].includes(t.status), "status harus valid enum");
      assert(typeof t.capacity === "number", "capacity harus number");
    }
  );

  section("GET /api/tables/[code]");

  await test("tables", "GET meja A1 — valid", 200,
    () => request("GET", "/api/tables/A1"),
    (data: any) => {
      assert(data.success === true, "success harus true");
      assert(data.data.table.code === "A1", "code harus A1");
      assert("activeOrder" in data.data, "harus ada field activeOrder");
    }
  );

  await test("tables", "GET meja — case insensitive (a1 → A1)", 200,
    () => request("GET", "/api/tables/a1"),
    (data: any) => {
      assert(data.data.table.code === "A1", "harus return meja A1");
    }
  );

  await test("tables", "GET meja kode tidak ada — 404", 404,
    () => request("GET", "/api/tables/TIDAKADA")
  );

  section("POST /api/tables — butuh auth");

  // FIX: semua POST/PATCH/DELETE tables pakai withAuth = true
  await test("tables", "POST buat meja baru — 201", 201,
    () => request("POST", "/api/tables", {
      code: state.createdTableCode,
      name: "Meja Test ZZ9",
      capacity: 4,
    }, true),   // ← withAuth
    (data: any) => {
      assert(data.success === true, "success harus true");
      assert(data.data.code === state.createdTableCode, "code harus ZZ9");
      assert(data.data.status === "available", "default status harus available");
    }
  );

  await test("tables", "POST buat meja — kode duplikat — 409", 409,
    () => request("POST", "/api/tables", {
      code: state.createdTableCode,
      name: "Duplikat",
      capacity: 2,
    }, true)
  );

  await test("tables", "POST buat meja — code kosong — 422", 422,
    () => request("POST", "/api/tables", { code: "", name: "Test" }, true)
  );

  await test("tables", "POST buat meja — code huruf kecil — 422", 422,
    () => request("POST", "/api/tables", { code: "ab1", name: "Test", capacity: 2 }, true)
  );

  await test("tables", "POST buat meja — tanpa auth — 401", 401,
    () => request("POST", "/api/tables", { code: "XX1", name: "Unauthorized", capacity: 2 }, false)
  );

  section("PATCH /api/tables/[code]");

  await test("tables", "PATCH update status meja — 200", 200,
    () => request("PATCH", `/api/tables/${state.createdTableCode}`, {
      status: "reserved",
    }, true),
    (data: any) => {
      assert(data.data.status === "reserved", "status harus reserved");
    }
  );

  await test("tables", "PATCH meja tidak ada — 404", 404,
    () => request("PATCH", "/api/tables/TIDAKADA", { status: "available" }, true)
  );

  section("DELETE /api/tables/[code]");

  await test("tables", "DELETE meja yang dibuat tadi — 200", 200,
    () => request("DELETE", `/api/tables/${state.createdTableCode}`, undefined, true),
    (data: any) => {
      assert(data.success === true, "success harus true");
    }
  );

  await test("tables", "DELETE meja tidak ada — 404", 404,
    () => request("DELETE", `/api/tables/${state.createdTableCode}`, undefined, true)
  );
}

// ─────────────────────────────────────────────────────────────
// 3. CATEGORIES
// ─────────────────────────────────────────────────────────────

async function testCategories() {
  section("GET /api/categories");

  await test("categories", "GET semua kategori — 6 dari seed", 200,
    () => request("GET", "/api/categories"),
    (data: any) => {
      assert(data.success === true, "success harus true");
      assert(Array.isArray(data.data), "data harus array");
      assert(data.data.length >= 6, `harus >= 6 kategori, dapat ${data.data.length}`);
      const cat = data.data[0];
      assert(typeof cat.id === "number", "harus punya id");
      assert(typeof cat.slug === "string", "harus punya slug");
      assert(typeof cat.sortOrder === "number", "harus punya sortOrder");
    }
  );

  section("GET /api/categories/[id]");

  await test("categories", "GET kategori by ID valid", 200,
    () => request("GET", "/api/categories/1"),
    (data: any) => {
      assert(data.success === true, "success harus true");
      assert(data.data.id === 1, "ID harus 1");
    }
  );

  await test("categories", "GET kategori ID tidak ada — 404", 404,
    () => request("GET", "/api/categories/99999")
  );

  await test("categories", "GET kategori ID bukan angka — 400", 400,
    () => request("GET", "/api/categories/abc")
  );

  section("POST /api/categories");

  await test("categories", "POST buat kategori baru — 201", 201,
    () => request("POST", "/api/categories", {
      name: "Kategori Test",
      slug: "kategori-test",
      sortOrder: 99,
    }),
    (data: any) => {
      assert(data.success === true, "success harus true");
      assert(data.data.slug === "kategori-test", "slug harus match");
      state.createdCategoryId = data.data.id;
    }
  );

  await test("categories", "POST buat kategori — slug duplikat — 409", 409,
    () => request("POST", "/api/categories", {
      name: "Lain",
      slug: "kategori-test",
    })
  );

  await test("categories", "POST buat kategori — slug huruf kapital — 422", 422,
    () => request("POST", "/api/categories", { name: "X", slug: "KAPITAL" })
  );

  await test("categories", "POST buat kategori — name kosong — 422", 422,
    () => request("POST", "/api/categories", { name: "", slug: "valid" })
  );

  section("PATCH /api/categories/[id]");

  await test("categories", "PATCH update kategori — 200", 200,
    () => request("PATCH", `/api/categories/${state.createdCategoryId}`, {
      name: "Kategori Test Updated",
    }),
    (data: any) => {
      assert(data.data.name === "Kategori Test Updated", "name harus updated");
    }
  );

  await test("categories", "PATCH kategori tidak ada — 404", 404,
    () => request("PATCH", "/api/categories/99999", { name: "X" })
  );
}

// ─────────────────────────────────────────────────────────────
// 4. PRODUCTS
// ─────────────────────────────────────────────────────────────

async function testProducts() {
  section("GET /api/products");

  await test("products", "GET semua produk — 26 dari seed", 200,
    () => request("GET", "/api/products"),
    (data: any) => {
      assert(data.success === true, "success harus true");
      assert(Array.isArray(data.data), "data harus array");
      assert(data.data.length >= 26, `harus >= 26 produk, dapat ${data.data.length}`);
      assert(typeof data.data[0].categoryName === "string", "harus include categoryName dari LEFT JOIN");
    }
  );

  await test("products", "GET produk filter ?categoryId=1", 200,
    () => request("GET", "/api/products?categoryId=1"),
    (data: any) => {
      assert(data.data.length > 0, "harus ada produk di kategori 1");
      assert(data.data.every((p: any) => p.categoryId === 1), "semua produk harus categoryId 1");
    }
  );

  await test("products", "GET produk filter ?search=Ayam", 200,
    () => request("GET", "/api/products?search=Ayam"),
    (data: any) => {
      assert(data.data.length > 0, "harus ada produk dengan nama 'Ayam'");
      assert(
        data.data.every((p: any) => p.name.toLowerCase().includes("ayam")),
        "semua hasil harus mengandung 'ayam'"
      );
    }
  );

  section("GET /api/products/[id]");

  await test("products", "GET produk by ID — dengan variants & addons", 200,
    () => request("GET", `/api/products/${state.seededProductId}`),
    (data: any) => {
      assert(data.data.id === state.seededProductId, "ID harus match");
      assert(Array.isArray(data.data.variants), "harus punya variants");
      assert(Array.isArray(data.data.addons), "harus punya addons");
      assert(data.data.variants.length > 0, "Ayam Goreng harus punya varian");
      assert(data.data.addons.length > 0, "Ayam Goreng harus punya addon");
    }
  );

  await test("products", "GET produk ID tidak ada — 404", 404,
    () => request("GET", "/api/products/99999")
  );

  await test("products", "GET produk ID bukan angka — 400", 400,
    () => request("GET", "/api/products/bukan-angka")
  );

  section("POST /api/products");

  await test("products", "POST buat produk baru — 201", 201,
    () => request("POST", "/api/products", {
      categoryId: 1,
      name: "Produk Test API",
      description: "Deskripsi test",
      price: "15000",
      isAvailable: true,
      isRecommended: false,
      sortOrder: 99,
    }),
    (data: any) => {
      assert(data.success === true, "success harus true");
      assert(data.data.name === "Produk Test API", "name harus match");
      state.createdProductId = data.data.id;
    }
  );

  await test("products", "POST buat produk — categoryId tidak ada — 404", 404,
    () => request("POST", "/api/products", {
      categoryId: 99999,
      name: "Test",
      price: "10000",
    })
  );

  await test("products", "POST buat produk — harga format salah — 422", 422,
    () => request("POST", "/api/products", {
      categoryId: 1,
      name: "Test",
      price: "GRATIS",
    })
  );

  await test("products", "POST buat produk — name kosong — 422", 422,
    () => request("POST", "/api/products", {
      categoryId: 1,
      name: "",
      price: "10000",
    })
  );

  section("PATCH /api/products/[id]");

  await test("products", "PATCH update produk — 200", 200,
    () => request("PATCH", `/api/products/${state.createdProductId}`, {
      name: "Produk Test Updated",
      price: "20000",
      isAvailable: false,
    }),
    (data: any) => {
      assert(data.data.name === "Produk Test Updated", "name harus updated");
      assert(data.data.isAvailable === false, "isAvailable harus false");
    }
  );

  await test("products", "PATCH produk tidak ada — 404", 404,
    () => request("PATCH", "/api/products/99999", { name: "X" })
  );
}

// ─────────────────────────────────────────────────────────────
// 5. ORDERS
// ─────────────────────────────────────────────────────────────

async function testOrders() {
  section("POST /api/orders");

  // Order 1: minimal (1 item tanpa addon)
  let order1Id = 0;
  await test("orders", "POST order minimal — 1 item, tanpa addon — 201", 201,
    () => request("POST", "/api/orders", {
      tableId: state.seededTableId,
      customerName: "Budi Test",
      items: [{ productId: state.seededProductId, qty: 2, addons: [] }],
    }),
    (data: any) => {
      assert(data.success === true, "success harus true");
      assert(data.data.order.orderNumber.startsWith("ORD-"), "orderNumber harus diawali ORD-");
      assert(data.data.order.status === "pending_payment", "status awal harus pending_payment");
      assert(typeof data.data.totals.subtotal === "number", "harus ada totals.subtotal");
      assert(typeof data.data.totals.tax === "number", "harus ada totals.tax");
      assert(typeof data.data.totals.serviceCharge === "number", "harus ada totals.serviceCharge");
      assert(data.data.totals.total > 0, "total harus > 0");
      order1Id = data.data.order.id;
    }
  );

  // Order 2: dengan variant & addon
  await test("orders", "POST order dengan variant & addon — 201", 201,
    () => request("POST", "/api/orders", {
      tableId: 2,
      customerName: "Sari Test",
      notes: "Tidak pakai MSG",
      items: [{
        productId: state.seededProductId,
        variantId: state.seededVariantId,
        qty: 1,
        notes: "Matang sempurna",
        addons: [{ addonId: state.seededAddonId, qty: 1 }],
      }],
    }),
    (data: any) => {
      assert(data.data.order.status === "pending_payment", "status harus pending_payment");
      // Total harus lebih dari base price karena ada addon
      assert(data.data.totals.subtotal > 28000, "subtotal harus lebih besar dari base price karena addon");
    }
  );

  // Order 3: server price lock — harga dari client diabaikan
  await test("orders", "POST order — server price lock (abaikan harga dari client) — 201", 201,
    () => request("POST", "/api/orders", {
      tableId: 3,
      items: [{
        productId: state.seededProductId,
        qty: 1,
        unitPrice: "1",   // ← manipulasi dari client
        addons: [],
      }],
    }),
    (data: any) => {
      // Server harus pakai harga dari DB (28000), bukan 1
      assert(
        data.data.totals.subtotal >= 28000,
        `subtotal harus >= 28000 (harga DB), dapat ${data.data.totals.subtotal}`
      );
    }
  );

  // Validasi gagal
  await test("orders", "POST order — items kosong — 422", 422,
    () => request("POST", "/api/orders", { tableId: 1, items: [] })
  );

  await test("orders", "POST order — tableId tidak ada — 404", 404,
    () => request("POST", "/api/orders", {
      tableId: 99999,
      items: [{ productId: 1, qty: 1, addons: [] }],
    })
  );

  await test("orders", "POST order — productId tidak ada — 422", 422,
    () => request("POST", "/api/orders", {
      tableId: 4,
      items: [{ productId: 99999, qty: 1, addons: [] }],
    })
  );

  await test("orders", "POST order — qty 0 — 422", 422,
    () => request("POST", "/api/orders", {
      tableId: 4,
      items: [{ productId: state.seededProductId, qty: 0, addons: [] }],
    })
  );

  await test("orders", "POST order — body kosong — 422", 422,
    () => request("POST", "/api/orders", {})
  );

  section("GET /api/orders");

  await test("orders", "GET semua orders", 200,
    () => request("GET", "/api/orders"),
    (data: any) => {
      assert(data.success === true, "success harus true");
      assert(Array.isArray(data.data), "data harus array");
      assert(data.data.length > 0, "harus ada minimal 1 order");
      const o = data.data[0];
      assert(typeof o.orderNumber === "string", "harus punya orderNumber");
      assert(typeof o.tableCode === "string", "harus include tableCode dari join");
    }
  );

  await test("orders", "GET orders ?status=pending_payment", 200,
    () => request("GET", "/api/orders?status=pending_payment"),
    (data: any) => {
      assert(
        data.data.every((o: any) => o.status === "pending_payment"),
        "semua harus pending_payment"
      );
    }
  );

  await test("orders", "GET orders ?status=paid,cooking (multi-status)", 200,
    () => request("GET", "/api/orders?status=paid,cooking"),
    (data: any) => {
      assert(
        data.data.every((o: any) => ["paid", "cooking"].includes(o.status)),
        "semua harus paid atau cooking"
      );
    }
  );

  await test("orders", "GET orders ?limit=2", 200,
    () => request("GET", "/api/orders?limit=2"),
    (data: any) => {
      assert(data.data.length <= 2, "tidak boleh lebih dari 2 hasil");
    }
  );

  section("GET /api/orders/[id]");

  await test("orders", "GET order detail — dengan items & addons", 200,
    () => request("GET", `/api/orders/${order1Id}`),
    (data: any) => {
      assert(data.data.id === order1Id, "ID harus match");
      assert(Array.isArray(data.data.items), "harus punya items");
      assert(data.data.items.length > 0, "harus ada minimal 1 item");
      const item = data.data.items[0];
      assert(typeof item.productName === "string", "item harus punya productName (snapshot)");
      assert(typeof item.unitPrice === "string", "item harus punya unitPrice (snapshot)");
      assert(item.kitchenStatus === "queued", "kitchenStatus awal harus queued");
      assert(Array.isArray(item.addons), "item harus punya addons array");
    }
  );

  await test("orders", "GET order ID tidak ada — 404", 404,
    () => request("GET", "/api/orders/99999")
  );

  await test("orders", "GET order ID bukan angka — 400", 400,
    () => request("GET", "/api/orders/bukan-angka")
  );
}

// ─────────────────────────────────────────────────────────────
// 6. ORDER STATUS — State Machine
// FIX: Buat order FRESH untuk setiap skenario agar tidak
//      tergantung state dari test sebelumnya.
// ─────────────────────────────────────────────────────────────

async function testOrderStatus() {
  section("PATCH /api/orders/[id]/status — State Machine");

  // ── Buat order fresh untuk test full flow ────────────────
  let flowOrderId = 0;

  await test("order-status", "[setup] Buat order fresh untuk state machine test — 201", 201,
    () => request("POST", "/api/orders", {
      tableId: 5,
      customerName: "State Machine Tester",
      items: [{ productId: state.seededProductId, qty: 1, addons: [] }],
    }),
    (data: any) => {
      assert(data.data.order.status === "pending_payment", "status awal harus pending_payment");
      flowOrderId = data.data.order.id;
    }
  );

  // ── Full happy path: pending → paid → cooking → ready → completed ──

  await test("order-status", "PATCH pending_payment → paid — 200", 200,
    () => request("POST", `/api/orders/${flowOrderId}/pay`, { method: "cash" }),
    (data: any) => {
      assert(data.data.status === "paid", "status harus paid");
    }
  );

  await test("order-status", "PATCH paid → cooking — 200", 200,
    () => request("PATCH", `/api/orders/${flowOrderId}/status`, { status: "cooking" }),
    (data: any) => {
      assert(data.data.status === "cooking", "status harus cooking");
    }
  );

  await test("order-status", "PATCH cooking → ready — 200", 200,
    () => request("PATCH", `/api/orders/${flowOrderId}/status`, { status: "ready" }),
    (data: any) => {
      assert(data.data.status === "ready", "status harus ready");
    }
  );

  await test("order-status", "PATCH ready → completed — 200", 200,
    () => request("PATCH", `/api/orders/${flowOrderId}/status`, { status: "completed" }),
    (data: any) => {
      assert(data.data.status === "completed", "status harus completed");
    }
  );

  // ── Invalid dari terminal state (completed) ──────────────

  await test("order-status", "PATCH completed → cancelled — 422 (terminal state)", 422,
    () => request("PATCH", `/api/orders/${flowOrderId}/status`, { status: "cancelled" })
  );

  await test("order-status", "PATCH completed → paid — 422 (terminal state)", 422,
    () => request("POST", `/api/orders/${flowOrderId}/pay`, { method: "cash" })
  );

  // ── Invalid transitions ───────────────────────────────────

  // Buat order fresh untuk test transisi invalid
  let invalidOrder = 0;

  await test("order-status", "[setup] Buat order untuk test transisi invalid — 201", 201,
    () => request("POST", "/api/orders", {
      tableId: 6,
      items: [{ productId: state.seededProductId, qty: 1, addons: [] }],
    }),
    (data: any) => { invalidOrder = data.data.order.id; }
  );

  await test("order-status", "PATCH pending_payment → cooking (skip paid) — 422", 422,
    () => request("PATCH", `/api/orders/${invalidOrder}/status`, { status: "cooking" })
  );

  await test("order-status", "PATCH pending_payment → ready (skip 2 step) — 422", 422,
    () => request("PATCH", `/api/orders/${invalidOrder}/status`, { status: "ready" })
  );

  await test("order-status", "PATCH pending_payment → completed (skip semua) — 422", 422,
    () => request("PATCH", `/api/orders/${invalidOrder}/status`, { status: "completed" })
  );

  // ── Cancel flow ───────────────────────────────────────────

  // Cancel dari pending_payment
  let cancelOrder1 = 0;
  await test("order-status", "[setup] Buat order untuk cancel test — 201", 201,
    () => request("POST", "/api/orders", {
      tableId: 7,
      items: [{ productId: state.seededProductId, qty: 1, addons: [] }],
    }),
    (data: any) => { cancelOrder1 = data.data.order.id; }
  );

  await test("order-status", "PATCH pending_payment → cancelled — 200", 200,
    () => request("PATCH", `/api/orders/${cancelOrder1}/status`, { status: "cancelled" }),
    (data: any) => { assert(data.data.status === "cancelled", "status harus cancelled"); }
  );

  await test("order-status", "PATCH cancelled → paid — 422 (terminal)", 422,
    () => request("PATCH", `/api/orders/${cancelOrder1}/status`, { status: "paid" })
  );

  // Cancel dari paid
  let cancelOrder2 = 0;
  await test("order-status", "[setup] Buat order untuk cancel-after-paid test — 201", 201,
    () => request("POST", "/api/orders", {
      tableId: 8,
      items: [{ productId: state.seededProductId, qty: 1, addons: [] }],
    }),
    (data: any) => { cancelOrder2 = data.data.order.id; }
  );

  await test("order-status", "PATCH paid → cancelled — 200", 200,
    () => {
      // Bayar dulu
      return request("POST", `/api/orders/${cancelOrder2}/pay`, { method: "cash" });
    },
    (data: any) => { assert(data.data.status === "paid", "harus paid dulu"); }
  );

  await test("order-status", "PATCH paid → cancelled — 200 (cancel setelah bayar)", 200,
    () => request("PATCH", `/api/orders/${cancelOrder2}/status`, { status: "cancelled" }),
    (data: any) => { assert(data.data.status === "cancelled", "status harus cancelled"); }
  );

  // ── Edge cases ────────────────────────────────────────────

  await test("order-status", "PATCH order tidak ada — 404", 404,
    () => request("PATCH", "/api/orders/99999/status", { status: "paid" })
  );

  await test("order-status", "PATCH status enum tidak valid — 422", 422,
    () => request("PATCH", `/api/orders/${invalidOrder}/status`, { status: "masak-masak" })
  );

  await test("order-status", "PATCH body kosong — 422", 422,
    () => request("PATCH", `/api/orders/${invalidOrder}/status`, {})
  );

  // Simpan invalidOrder untuk dipakai test berikutnya (masih pending_payment)
  state.stateMachineOrderId = invalidOrder;
}

// ─────────────────────────────────────────────────────────────
// 7. KITCHEN ITEM STATUS (KDS)
// FIX: Buat order FRESH yang langsung di-paid agar item
//      punya kitchenStatus = "queued" dan bisa diupdate KDS.
// ─────────────────────────────────────────────────────────────

async function testKitchenStatus() {
  section("PATCH /api/orders/[id]/items/[itemId] — KDS");

  // ── Setup: Buat order baru dan langsung bayar ─────────────

  await test("kds", "[setup] Buat order fresh untuk KDS test — 201", 201,
    () => request("POST", "/api/orders", {
      tableId: 9,
      customerName: "KDS Tester",
      items: [{ productId: state.seededProductId, qty: 1, addons: [] }],
    }),
    (data: any) => {
      state.kdsOrderId = data.data.order.id;
    }
  );

  // Bayar order agar item masuk dapur dengan status "queued"
  await test("kds", "[setup] Bayar order KDS (pending_payment → paid) — 200", 200,
    () => request("POST", `/api/orders/${state.kdsOrderId}/pay`, { method: "cash" }),
    (data: any) => {
      assert(data.data.status === "paid", "order harus paid");
    }
  );

  // Ambil item ID dari order yang sudah paid
  await test("kds", "[setup] GET order — ambil item ID & verifikasi queued — 200", 200,
    () => request("GET", `/api/orders/${state.kdsOrderId}`),
    (data: any) => {
      assert(data.data.items.length > 0, "harus ada items");
      assert(data.data.items[0].kitchenStatus === "queued", "item harus queued setelah order paid");
      state.kdsItemId = data.data.items[0].id;
      assert(state.kdsItemId > 0, "item ID harus valid (> 0)");
    }
  );

  // ── Happy path: queued → cooking → ready ─────────────────

  await test("kds", "PATCH queued → cooking — 200", 200,
    () => request("PATCH", `/api/orders/${state.kdsOrderId}/items/${state.kdsItemId}`, {
      kitchenStatus: "cooking",
    }),
    (data: any) => {
      assert(data.success === true, "success harus true");
      assert(data.data.kitchenStatus === "cooking", "kitchenStatus harus cooking");
    }
  );

  // Verifikasi order status otomatis jadi "cooking"
  await test("kds", "GET order — status otomatis cooking saat item mulai dimasak — 200", 200,
    () => request("GET", `/api/orders/${state.kdsOrderId}`),
    (data: any) => {
      assert(
        data.data.status === "cooking",
        `order status harus cooking, dapat: ${data.data.status}`
      );
    }
  );

  // ── Invalid transitions ───────────────────────────────────

  await test("kds", "PATCH cooking → queued (mundur) — 422", 422,
    () => request("PATCH", `/api/orders/${state.kdsOrderId}/items/${state.kdsItemId}`, {
      kitchenStatus: "queued",
    })
  );

  await test("kds", "PATCH cooking → completed (skip ready) — 422", 422,
    () => request("PATCH", `/api/orders/${state.kdsOrderId}/items/${state.kdsItemId}`, {
      kitchenStatus: "completed",
    })
  );

  // ── cooking → ready ───────────────────────────────────────

  await test("kds", "PATCH cooking → ready — 200", 200,
    () => request("PATCH", `/api/orders/${state.kdsOrderId}/items/${state.kdsItemId}`, {
      kitchenStatus: "ready",
    }),
    (data: any) => {
      assert(data.data.kitchenStatus === "ready", "kitchenStatus harus ready");
    }
  );

  // Verifikasi order auto-propagate ke "ready" karena semua item ready
  await test("kds", "GET order — semua item ready → order otomatis ready — 200", 200,
    () => request("GET", `/api/orders/${state.kdsOrderId}`),
    (data: any) => {
      assert(
        data.data.status === "ready",
        `order harus otomatis ready, dapat: ${data.data.status}`
      );
    }
  );

  // ── Edge cases ────────────────────────────────────────────

  await test("kds", "PATCH item tidak ada — 404", 404,
    () => request("PATCH", `/api/orders/${state.kdsOrderId}/items/99999`, {
      kitchenStatus: "cooking",
    })
  );

  await test("kds", "PATCH item milik order lain — 404", 404,
    () => request("PATCH", `/api/orders/99999/items/${state.kdsItemId}`, {
      kitchenStatus: "cooking",
    })
  );

  await test("kds", "PATCH kitchenStatus enum tidak valid — 422", 422,
    () => request("PATCH", `/api/orders/${state.kdsOrderId}/items/${state.kdsItemId}`, {
      kitchenStatus: "gosong",
    })
  );

  await test("kds", "PATCH body kosong — 422", 422,
    () => request("PATCH", `/api/orders/${state.kdsOrderId}/items/${state.kdsItemId}`, {})
  );
}

// ─────────────────────────────────────────────────────────────
// 8. CLEANUP
// ─────────────────────────────────────────────────────────────

async function testCleanup() {
  section("Cleanup — hapus data test");

  await test("cleanup", "DELETE produk test — 200", 200,
    () => request("DELETE", `/api/products/${state.createdProductId}`)
  );

  await test("cleanup", "DELETE kategori test — 200", 200,
    () => request("DELETE", `/api/categories/${state.createdCategoryId}`)
  );
}

// ─────────────────────────────────────────────────────────────
// SUMMARY
// ─────────────────────────────────────────────────────────────

function printSummary() {
  const total   = results.length;
  const passed  = results.filter((r) => r.passed).length;
  const failed  = results.filter((r) => !r.passed).length;
  const avgMs   = passed > 0
    ? Math.round(results.filter((r) => r.passed && r.duration > 0).reduce((s, r) => s + r.duration, 0) / passed)
    : 0;

  console.log("\n" + "═".repeat(62));
  console.log(`${c.bold}  HASIL TEST SUITE${c.reset}`);
  console.log("═".repeat(62));
  console.log(`  Total    : ${c.white}${total}${c.reset} test`);
  console.log(`  ${c.green}Passed${c.reset}   : ${c.green}${c.bold}${passed}${c.reset}`);
  console.log(`  ${failed > 0 ? c.red : c.gray}Failed${c.reset}   : ${failed > 0 ? `${c.red}${c.bold}${failed}${c.reset}` : `${c.gray}0${c.reset}`}`);
  console.log(`  Avg time : ${c.gray}${avgMs}ms${c.reset}`);
  console.log("═".repeat(62));

  if (failed > 0) {
    console.log(`\n${c.bold}${c.red}  FAILED TESTS:${c.reset}`);
    results
      .filter((r) => !r.passed)
      .forEach((r) => {
        console.log(`\n  ${c.red}✗${c.reset} ${c.white}[${r.group}]${c.reset} ${r.name}`);
        if (r.error) console.log(`    ${c.red}${r.error}${c.reset}`);
      });
  }

  console.log(`\n${c.bold}  BREAKDOWN PER GRUP:${c.reset}`);
  const groups = [...new Set(results.map((r) => r.group))];
  for (const group of groups) {
    const gr    = results.filter((r) => r.group === group);
    const gPass = gr.filter((r) => r.passed).length;
    const gTotal = gr.length;
    const ok    = gPass === gTotal;
    const icon  = ok ? `${c.green}✓${c.reset}` : `${c.red}✗${c.reset}`;
    const ratio = ok
      ? `${c.green}${gPass}/${gTotal}${c.reset}`
      : `${c.red}${gPass}/${gTotal}${c.reset}`;
    console.log(`  ${icon} ${c.white}${group.padEnd(16)}${c.reset} ${ratio}`);
  }

  console.log("\n" + "═".repeat(62));
  if (failed === 0) {
    console.log(`${c.bgGreen}${c.bold}  ✅  SEMUA TEST LULUS — API SIAP UNTUK TAHAP 3  ${c.reset}`);
  } else {
    console.log(`${c.bgRed}${c.bold}  ❌  ${failed} TEST GAGAL — PERBAIKI SEBELUM LANJUT  ${c.reset}`);
  }
  console.log("═".repeat(62) + "\n");
}

// ─────────────────────────────────────────────────────────────
// MAIN
// ─────────────────────────────────────────────────────────────

async function main() {
  console.log("\n" + "═".repeat(62));
  console.log(`${c.bold}  FnB Self-Order — API Test Suite v2${c.reset}`);
  console.log(`  ${c.gray}Base URL: ${BASE_URL}${c.reset}`);
  console.log("═".repeat(62));

  // Cek server aktif
  console.log(`\n${c.yellow}  Mengecek koneksi ke server...${c.reset}`);
  try {
    await fetch(`${BASE_URL}/api/menu`);
    console.log(`  ${c.green}✓ Server aktif${c.reset}\n`);
  } catch {
    console.log(`  ${c.red}✗ Server tidak bisa diakses di ${BASE_URL}${c.reset}`);
    console.log(`  ${c.yellow}  Pastikan "npm run dev" sudah berjalan.${c.reset}\n`);
    process.exit(1);
  }

  await setupAuth();
  await testMenu();
  await testTables();
  await testCategories();
  await testProducts();
  await testOrders();
  await testOrderStatus();
  await testKitchenStatus();
  await testCleanup();

  printSummary();
  process.exit(results.some((r) => !r.passed) ? 1 : 0);
}

main();
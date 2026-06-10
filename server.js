// ============================================================
//  server.js — Backend API Sistem Penjualan Teh Seruni
//  Stack  : Node.js + Express.js
//  DB     : In-Memory JavaScript Arrays (Mock Database)
//  Fitur  : Auth, Outlet, Produk, Transaksi, Inventaris + AI
// ============================================================

require("dotenv").config();
const express = require("express");
const cors    = require("cors");

const app  = express();
const PORT = process.env.PORT || 3000;

// ── Middleware Global ────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Middleware: Logger sederhana untuk setiap request masuk
app.use((req, _res, next) => {
  const waktu = new Date().toLocaleString("id-ID", { timeZone: "Asia/Jakarta" });
  console.log(`[${waktu}] ${req.method} ${req.originalUrl}`);
  next();
});

// ============================================================
//  MOCK DATABASE — In-Memory JavaScript Arrays
//  Menggantikan koneksi database nyata (Firestore / MySQL)
//  selama fase pengembangan dan demonstrasi lokal.
// ============================================================

// ── Tabel: Users ────────────────────────────────────────────
let users = [
  {
    id: "USR-001",
    nama: "Budi Santoso",
    email: "owner@tehseruni.id",
    password: "owner123",
    role: "owner",
    outlet_id: null,
    created_at: "2024-01-10T08:00:00Z",
  },
  {
    id: "USR-002",
    nama: "Siti Rahayu",
    email: "kasir.pusat@tehseruni.id",
    password: "kasir123",
    role: "kasir",
    outlet_id: "OUT-001",
    created_at: "2024-02-01T09:00:00Z",
  },
  {
    id: "USR-003",
    nama: "Andi Prasetyo",
    email: "kasir.selatan@tehseruni.id",
    password: "kasir456",
    role: "kasir",
    outlet_id: "OUT-002",
    created_at: "2024-03-15T10:30:00Z",
  },
];

// ── Tabel: Outlets ───────────────────────────────────────────
let outlets = [
  {
    id: "OUT-001",
    nama_outlet: "Teh Seruni — Pusat",
    lokasi: "Jl. Pahlawan No. 12, Bangil",
    kota: "Pasuruan",
    status: "aktif",
    created_at: "2024-01-01T07:00:00Z",
  },
  {
    id: "OUT-002",
    nama_outlet: "Teh Seruni — Cabang Selatan",
    lokasi: "Jl. Diponegoro No. 45, Pandaan",
    kota: "Pasuruan",
    status: "aktif",
    created_at: "2024-02-20T08:00:00Z",
  },
  {
    id: "OUT-003",
    nama_outlet: "Teh Seruni — Cabang Timur",
    lokasi: "Jl. Ahmad Yani No. 8, Gempol",
    kota: "Pasuruan",
    status: "aktif",
    created_at: "2024-04-05T09:00:00Z",
  },
];

// ── Tabel: Products (Menu) ───────────────────────────────────
let products = [
  {
    id: "PRD-001",
    nama_produk: "Teh Seruni Original",
    kategori: "Teh Panas",
    harga: 8000,
    tersedia: true,
    bahan_baku: { daun_teh_gram: 5, gula_gram: 10 },
    created_at: "2024-01-01T07:00:00Z",
  },
  {
    id: "PRD-002",
    nama_produk: "Teh Seruni Es",
    kategori: "Teh Dingin",
    harga: 10000,
    tersedia: true,
    bahan_baku: { daun_teh_gram: 5, gula_gram: 15 },
    created_at: "2024-01-01T07:00:00Z",
  },
  {
    id: "PRD-003",
    nama_produk: "Teh Susu Seruni",
    kategori: "Teh Susu",
    harga: 13000,
    tersedia: true,
    bahan_baku: { daun_teh_gram: 5, gula_gram: 10, susu_ml: 50 },
    created_at: "2024-01-01T07:00:00Z",
  },
  {
    id: "PRD-004",
    nama_produk: "Teh Seruni Lemon",
    kategori: "Teh Dingin",
    harga: 12000,
    tersedia: true,
    bahan_baku: { daun_teh_gram: 5, gula_gram: 12 },
    created_at: "2024-02-01T08:00:00Z",
  },
  {
    id: "PRD-005",
    nama_produk: "Teh Jahe Seruni",
    kategori: "Teh Panas",
    harga: 11000,
    tersedia: false,
    bahan_baku: { daun_teh_gram: 5, gula_gram: 8 },
    created_at: "2024-02-15T09:30:00Z",
  },
];

// ── Tabel: Transactions ──────────────────────────────────────
let transactions = [
  {
    id: "TRX-001",
    outlet_id: "OUT-001",
    kasir_id: "USR-002",
    kasir_nama: "Siti Rahayu",
    items: [
      { produk_id: "PRD-001", nama_produk: "Teh Seruni Original", qty: 3, harga_satuan: 8000, subtotal: 24000 },
      { produk_id: "PRD-002", nama_produk: "Teh Seruni Es", qty: 2, harga_satuan: 10000, subtotal: 20000 },
    ],
    total: 44000,
    metode_bayar: "tunai",
    status: "selesai",
    created_at: "2024-06-07T10:15:00Z",
  },
  {
    id: "TRX-002",
    outlet_id: "OUT-001",
    kasir_id: "USR-002",
    kasir_nama: "Siti Rahayu",
    items: [
      { produk_id: "PRD-003", nama_produk: "Teh Susu Seruni", qty: 5, harga_satuan: 13000, subtotal: 65000 },
    ],
    total: 65000,
    metode_bayar: "qris",
    status: "selesai",
    created_at: "2024-06-07T13:30:00Z",
  },
  {
    id: "TRX-003",
    outlet_id: "OUT-002",
    kasir_id: "USR-003",
    kasir_nama: "Andi Prasetyo",
    items: [
      { produk_id: "PRD-002", nama_produk: "Teh Seruni Es", qty: 4, harga_satuan: 10000, subtotal: 40000 },
      { produk_id: "PRD-004", nama_produk: "Teh Seruni Lemon", qty: 2, harga_satuan: 12000, subtotal: 24000 },
    ],
    total: 64000,
    metode_bayar: "tunai",
    status: "selesai",
    created_at: "2024-06-08T09:45:00Z",
  },
];

// ── Tabel: Inventory (Stok Bahan Baku) ──────────────────────
let inventory = [
  {
    id: "INV-001",
    outlet_id: "OUT-001",
    nama_bahan: "Daun Teh",
    satuan: "gram",
    stok_saat_ini: 2500,
    batas_minimum: 500,
    harga_per_satuan: 150,
    updated_at: "2024-06-08T07:00:00Z",
  },
  {
    id: "INV-002",
    outlet_id: "OUT-001",
    nama_bahan: "Gula Pasir",
    satuan: "gram",
    stok_saat_ini: 8000,
    batas_minimum: 1000,
    harga_per_satuan: 15,
    updated_at: "2024-06-08T07:00:00Z",
  },
  {
    id: "INV-003",
    outlet_id: "OUT-001",
    nama_bahan: "Susu Cair",
    satuan: "ml",
    stok_saat_ini: 3000,
    batas_minimum: 500,
    harga_per_satuan: 20,
    updated_at: "2024-06-08T07:00:00Z",
  },
  {
    id: "INV-004",
    outlet_id: "OUT-001",
    nama_bahan: "Cup Plastik",
    satuan: "pcs",
    stok_saat_ini: 420,
    batas_minimum: 100,
    harga_per_satuan: 350,
    updated_at: "2024-06-08T07:00:00Z",
  },
  {
    id: "INV-005",
    outlet_id: "OUT-001",
    nama_bahan: "Sedotan",
    satuan: "pcs",
    stok_saat_ini: 380,
    batas_minimum: 100,
    harga_per_satuan: 50,
    updated_at: "2024-06-08T07:00:00Z",
  },
  {
    id: "INV-006",
    outlet_id: "OUT-002",
    nama_bahan: "Daun Teh",
    satuan: "gram",
    stok_saat_ini: 480,
    batas_minimum: 500,
    harga_per_satuan: 150,
    updated_at: "2024-06-08T07:00:00Z",
  },
  {
    id: "INV-007",
    outlet_id: "OUT-002",
    nama_bahan: "Gula Pasir",
    satuan: "gram",
    stok_saat_ini: 5500,
    batas_minimum: 1000,
    harga_per_satuan: 15,
    updated_at: "2024-06-08T07:00:00Z",
  },
];

// ── Data Historis Penjualan (untuk Modul AI Prediksi) ────────
// Merepresentasikan jumlah total cup terjual per hari
// selama 7 hari terakhir di seluruh outlet
const historisPenjualan = [
  { hari: "Senin",   tanggal: "2024-06-03", total_terjual: 85  },
  { hari: "Selasa",  tanggal: "2024-06-04", total_terjual: 90  },
  { hari: "Rabu",    tanggal: "2024-06-05", total_terjual: 78  },
  { hari: "Kamis",   tanggal: "2024-06-06", total_terjual: 95  },
  { hari: "Jumat",   tanggal: "2024-06-07", total_terjual: 142 },
  { hari: "Sabtu",   tanggal: "2024-06-08", total_terjual: 130 },
  { hari: "Minggu",  tanggal: "2024-06-09", total_terjual: 158 },
];

// ── Sesi Login Aktif (mock session store) ────────────────────
// Menyimpan token sederhana setelah login berhasil
let activeSessions = {};

// ============================================================
//  FUNGSI UTILITAS
// ============================================================

// Pembuat ID unik sederhana berbasis prefix + timestamp
function buatId(prefix) {
  return `${prefix}-${Date.now()}`;
}

// Pembuat token sesi sederhana (mock JWT)
function buatToken(userId) {
  const acak = Math.random().toString(36).substring(2, 10).toUpperCase();
  return `SERUNI-TOKEN-${userId}-${acak}`;
}

// Middleware: Validasi token sesi aktif
function authMiddleware(req, res, next) {
  const authHeader = req.headers["authorization"];

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      status: "gagal",
      pesan: "Akses ditolak. Harap login terlebih dahulu dan sertakan token Bearer.",
    });
  }

  const token = authHeader.split(" ")[1];

  if (!activeSessions[token]) {
    return res.status(401).json({
      status: "gagal",
      pesan: "Token tidak valid atau sesi telah berakhir. Silakan login ulang.",
    });
  }

  // Menyisipkan data user ke dalam object request agar dapat diakses di route handler
  req.user = activeSessions[token];
  next();
}

// Middleware: Membatasi akses hanya untuk role 'owner'
function ownerOnly(req, res, next) {
  if (req.user.role !== "owner") {
    return res.status(403).json({
      status: "gagal",
      pesan: "Akses ditolak. Fitur ini hanya tersedia untuk Owner/Manajemen.",
    });
  }
  next();
}

// Fungsi: Algoritma Single Exponential Smoothing (SES)
// Rumus: S(t) = α * D(t) + (1 - α) * S(t-1)
// α     : Konstanta pemulusan (smoothing constant), 0 < α ≤ 1
// D(t)  : Nilai aktual pada periode t
// S(t-1): Nilai smoothed pada periode sebelumnya
function hitungExponentialSmoothing(dataSeries, alpha) {
  if (!dataSeries || dataSeries.length === 0) return 0;

  // Nilai awal S(0) = nilai aktual pertama dalam data historis
  let nilaiSmoothed = dataSeries[0];

  for (let i = 1; i < dataSeries.length; i++) {
    nilaiSmoothed = alpha * dataSeries[i] + (1 - alpha) * nilaiSmoothed;
  }

  return Math.round(nilaiSmoothed);
}

// ============================================================
//  ROUTE UTAMA — Health Check
// ============================================================
app.get("/", (_req, res) => {
  res.json({
    status: "aktif",
    aplikasi: "Backend API Sistem Penjualan Teh Seruni",
    versi: "1.0.0",
    deskripsi: "REST API untuk sistem multi-outlet dengan AI Predictive Inventory",
    total_endpoint: 15,
    dokumentasi: "Gunakan Postman dengan base URL http://localhost:3000",
    timestamp: new Date().toISOString(),
  });
});

// ============================================================
//  MODUL 1 — AUTH & USERS
//  Endpoint: POST /api/auth/login
//            GET  /api/users/profile
//            PUT  /api/users/update
// ============================================================

// ── [1] POST /api/auth/login ─────────────────────────────────
// Fungsi  : Autentikasi pengguna (owner atau kasir) dan
//           mengembalikan token sesi jika kredensial valid.
// Body    : { "email": "...", "password": "..." }
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({
      status: "gagal",
      pesan: "Email dan password wajib diisi.",
    });
  }

  const user = users.find(
    (u) => u.email === email && u.password === password
  );

  if (!user) {
    return res.status(401).json({
      status: "gagal",
      pesan: "Email atau password salah. Periksa kembali kredensial Anda.",
    });
  }

  // Buat token dan simpan ke sesi aktif
  const token = buatToken(user.id);
  activeSessions[token] = {
    id: user.id,
    nama: user.nama,
    email: user.email,
    role: user.role,
    outlet_id: user.outlet_id,
  };

  return res.status(200).json({
    status: "berhasil",
    pesan: `Selamat datang, ${user.nama}! Login berhasil.`,
    data: {
      token,
      user: {
        id: user.id,
        nama: user.nama,
        email: user.email,
        role: user.role,
        outlet_id: user.outlet_id,
      },
    },
  });
});

// ── [2] GET /api/users/profile ───────────────────────────────
// Fungsi  : Mengembalikan data profil pengguna yang sedang
//           aktif berdasarkan token sesi yang dikirimkan.
// Header  : Authorization: Bearer <token>
app.get("/api/users/profile", authMiddleware, (req, res) => {
  const userDetail = users.find((u) => u.id === req.user.id);

  if (!userDetail) {
    return res.status(404).json({
      status: "gagal",
      pesan: "Data pengguna tidak ditemukan.",
    });
  }

  // Hapus password sebelum dikirim ke client
  const { password: _pw, ...profilAman } = userDetail;

  return res.status(200).json({
    status: "berhasil",
    pesan: "Data profil pengguna berhasil diambil.",
    data: profilAman,
  });
});

// ── [3] PUT /api/users/update ────────────────────────────────
// Fungsi  : Memperbarui data profil atau password pengguna
//           yang sedang aktif.
// Header  : Authorization: Bearer <token>
// Body    : { "nama": "...", "password_baru": "..." } (opsional)
app.put("/api/users/update", authMiddleware, (req, res) => {
  const { nama, password_lama, password_baru } = req.body;
  const indeks = users.findIndex((u) => u.id === req.user.id);

  if (indeks === -1) {
    return res.status(404).json({
      status: "gagal",
      pesan: "Data pengguna tidak ditemukan.",
    });
  }

  // Perbarui nama jika disertakan
  if (nama && nama.trim() !== "") {
    users[indeks].nama = nama.trim();
  }

  // Perbarui password jika kedua field disertakan
  if (password_lama && password_baru) {
    if (users[indeks].password !== password_lama) {
      return res.status(400).json({
        status: "gagal",
        pesan: "Password lama yang Anda masukkan salah.",
      });
    }
    if (password_baru.length < 6) {
      return res.status(400).json({
        status: "gagal",
        pesan: "Password baru minimal harus 6 karakter.",
      });
    }
    users[indeks].password = password_baru;
  }

  const { password: _pw, ...profilAman } = users[indeks];

  return res.status(200).json({
    status: "berhasil",
    pesan: "Data profil berhasil diperbarui.",
    data: profilAman,
  });
});

// ============================================================
//  MODUL 2 — OUTLETS (Manajemen Cabang)
//  Endpoint: GET    /api/outlets
//            POST   /api/outlets
//            DELETE /api/outlets/:id
// ============================================================

// ── [4] GET /api/outlets ─────────────────────────────────────
// Fungsi  : Mengambil daftar seluruh cabang outlet Teh Seruni.
//           Dapat difilter berdasarkan status (aktif/nonaktif).
// Header  : Authorization: Bearer <token>
// Query   : ?status=aktif (opsional)
app.get("/api/outlets", authMiddleware, (req, res) => {
  const { status } = req.query;
  let hasil = [...outlets];

  if (status) {
    hasil = hasil.filter((o) => o.status === status);
  }

  return res.status(200).json({
    status: "berhasil",
    pesan: "Daftar outlet berhasil diambil.",
    total: hasil.length,
    data: hasil,
  });
});

// ── [5] POST /api/outlets ────────────────────────────────────
// Fungsi  : Menambahkan cabang outlet baru ke dalam sistem.
//           Hanya dapat diakses oleh Owner.
// Header  : Authorization: Bearer <token>
// Body    : { "nama_outlet": "...", "lokasi": "...", "kota": "..." }
app.post("/api/outlets", authMiddleware, ownerOnly, (req, res) => {
  const { nama_outlet, lokasi, kota } = req.body;

  if (!nama_outlet || !lokasi || !kota) {
    return res.status(400).json({
      status: "gagal",
      pesan: "Field nama_outlet, lokasi, dan kota wajib diisi.",
    });
  }

  const outletBaru = {
    id: buatId("OUT"),
    nama_outlet: nama_outlet.trim(),
    lokasi: lokasi.trim(),
    kota: kota.trim(),
    status: "aktif",
    created_at: new Date().toISOString(),
  };

  outlets.push(outletBaru);

  return res.status(201).json({
    status: "berhasil",
    pesan: `Outlet baru "${outletBaru.nama_outlet}" berhasil ditambahkan.`,
    data: outletBaru,
  });
});

// ── [6] DELETE /api/outlets/:id ──────────────────────────────
// Fungsi  : Menghapus data cabang outlet berdasarkan ID.
//           Hanya dapat diakses oleh Owner.
// Header  : Authorization: Bearer <token>
// Params  : id (ID outlet yang akan dihapus)
app.delete("/api/outlets/:id", authMiddleware, ownerOnly, (req, res) => {
  const { id } = req.params;
  const indeks = outlets.findIndex((o) => o.id === id);

  if (indeks === -1) {
    return res.status(404).json({
      status: "gagal",
      pesan: `Outlet dengan ID "${id}" tidak ditemukan.`,
    });
  }

  const outletDihapus = outlets.splice(indeks, 1)[0];

  return res.status(200).json({
    status: "berhasil",
    pesan: `Outlet "${outletDihapus.nama_outlet}" berhasil dihapus dari sistem.`,
    data: outletDihapus,
  });
});

// ============================================================
//  MODUL 3 — PRODUCTS (Menu Teh)
//  Endpoint: GET /api/products
//            POST /api/products
//            PUT  /api/products/:id
// ============================================================

// ── [7] GET /api/products ────────────────────────────────────
// Fungsi  : Mengambil seluruh daftar menu teh beserta harga
//           dan status ketersediaannya.
// Header  : Authorization: Bearer <token>
// Query   : ?kategori=Teh Panas (opsional)
//           ?tersedia=true (opsional)
app.get("/api/products", authMiddleware, (req, res) => {
  const { kategori, tersedia } = req.query;
  let hasil = [...products];

  if (kategori) {
    hasil = hasil.filter(
      (p) => p.kategori.toLowerCase() === kategori.toLowerCase()
    );
  }

  if (tersedia !== undefined) {
    const filterTersedia = tersedia === "true";
    hasil = hasil.filter((p) => p.tersedia === filterTersedia);
  }

  return res.status(200).json({
    status: "berhasil",
    pesan: "Daftar produk berhasil diambil.",
    total: hasil.length,
    data: hasil,
  });
});

// ── [8] POST /api/products ───────────────────────────────────
// Fungsi  : Menambahkan varian menu baru ke dalam sistem.
//           Hanya dapat diakses oleh Owner.
// Header  : Authorization: Bearer <token>
// Body    : { "nama_produk": "...", "kategori": "...",
//             "harga": 12000, "bahan_baku": { ... } }
app.post("/api/products", authMiddleware, ownerOnly, (req, res) => {
  const { nama_produk, kategori, harga, bahan_baku } = req.body;

  if (!nama_produk || !kategori || !harga) {
    return res.status(400).json({
      status: "gagal",
      pesan: "Field nama_produk, kategori, dan harga wajib diisi.",
    });
  }

  if (typeof harga !== "number" || harga <= 0) {
    return res.status(400).json({
      status: "gagal",
      pesan: "Harga harus berupa angka positif.",
    });
  }

  const produkBaru = {
    id: buatId("PRD"),
    nama_produk: nama_produk.trim(),
    kategori: kategori.trim(),
    harga,
    tersedia: true,
    bahan_baku: bahan_baku || {},
    created_at: new Date().toISOString(),
  };

  products.push(produkBaru);

  return res.status(201).json({
    status: "berhasil",
    pesan: `Produk baru "${produkBaru.nama_produk}" berhasil ditambahkan.`,
    data: produkBaru,
  });
});

// ── [9] PUT /api/products/:id ────────────────────────────────
// Fungsi  : Mengubah harga atau status ketersediaan produk.
//           Hanya dapat diakses oleh Owner.
// Header  : Authorization: Bearer <token>
// Params  : id (ID produk yang diperbarui)
// Body    : { "harga": 15000, "tersedia": false } (opsional)
app.put("/api/products/:id", authMiddleware, ownerOnly, (req, res) => {
  const { id } = req.params;
  const { nama_produk, kategori, harga, tersedia } = req.body;
  const indeks = products.findIndex((p) => p.id === id);

  if (indeks === -1) {
    return res.status(404).json({
      status: "gagal",
      pesan: `Produk dengan ID "${id}" tidak ditemukan.`,
    });
  }

  if (nama_produk !== undefined) products[indeks].nama_produk = nama_produk.trim();
  if (kategori    !== undefined) products[indeks].kategori    = kategori.trim();
  if (harga       !== undefined) {
    if (typeof harga !== "number" || harga <= 0) {
      return res.status(400).json({
        status: "gagal",
        pesan: "Harga harus berupa angka positif.",
      });
    }
    products[indeks].harga = harga;
  }
  if (tersedia !== undefined) products[indeks].tersedia = Boolean(tersedia);

  return res.status(200).json({
    status: "berhasil",
    pesan: `Produk "${products[indeks].nama_produk}" berhasil diperbarui.`,
    data: products[indeks],
  });
});

// ============================================================
//  MODUL 4 — TRANSACTIONS (POS Kasir)
//  Endpoint: POST /api/transactions
//            GET  /api/transactions
//            GET  /api/transactions/:id
// ============================================================

// ── [10] POST /api/transactions ──────────────────────────────
// Fungsi  : Mencatat transaksi penjualan baru dari kasir.
//           Secara otomatis mengurangi stok bahan baku
//           berdasarkan bahan_baku yang tertera pada setiap produk.
// Header  : Authorization: Bearer <token>
// Body    : {
//             "outlet_id": "OUT-001",
//             "metode_bayar": "tunai",
//             "items": [
//               { "produk_id": "PRD-001", "qty": 2 },
//               { "produk_id": "PRD-003", "qty": 1 }
//             ]
//           }
app.post("/api/transactions", authMiddleware, (req, res) => {
  const { outlet_id, metode_bayar, items } = req.body;

  // Validasi input dasar
  if (!outlet_id || !metode_bayar || !items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      status: "gagal",
      pesan: "Field outlet_id, metode_bayar, dan items (array tidak kosong) wajib diisi.",
    });
  }

  // Validasi outlet terdaftar
  const outlet = outlets.find((o) => o.id === outlet_id);
  if (!outlet) {
    return res.status(404).json({
      status: "gagal",
      pesan: `Outlet dengan ID "${outlet_id}" tidak ditemukan.`,
    });
  }

  // Proses setiap item pesanan
  let itemsDetail = [];
  let totalTransaksi = 0;

  for (const item of items) {
    const produk = products.find((p) => p.id === item.produk_id);

    if (!produk) {
      return res.status(404).json({
        status: "gagal",
        pesan: `Produk dengan ID "${item.produk_id}" tidak ditemukan.`,
      });
    }

    if (!produk.tersedia) {
      return res.status(400).json({
        status: "gagal",
        pesan: `Produk "${produk.nama_produk}" sedang tidak tersedia.`,
      });
    }

    if (!item.qty || item.qty < 1) {
      return res.status(400).json({
        status: "gagal",
        pesan: `Kuantitas untuk produk "${produk.nama_produk}" harus minimal 1.`,
      });
    }

    const subtotal = produk.harga * item.qty;
    totalTransaksi += subtotal;

    itemsDetail.push({
      produk_id: produk.id,
      nama_produk: produk.nama_produk,
      qty: item.qty,
      harga_satuan: produk.harga,
      subtotal,
    });

    // ── Simulasi Pengurangan Stok Bahan Baku (Batch Write) ───
    // Setiap item terjual akan mengurangi stok bahan baku
    // yang bersesuaian di outlet tersebut secara otomatis.
    if (produk.bahan_baku) {
      for (const [namaBahan, jumlahPerUnit] of Object.entries(produk.bahan_baku)) {
        const kunci = namaBahan.replace(/_gram|_ml|_pcs/, "").replace(/_/g, " ");

        const stokItem = inventory.find(
          (inv) =>
            inv.outlet_id === outlet_id &&
            inv.nama_bahan.toLowerCase().includes(kunci.split(" ")[0].toLowerCase())
        );

        if (stokItem) {
          const jumlahDikurangi = jumlahPerUnit * item.qty;
          stokItem.stok_saat_ini = Math.max(0, stokItem.stok_saat_ini - jumlahDikurangi);
          stokItem.updated_at = new Date().toISOString();
        }
      }
    }
  }

  const transaksiMetodeBayar = ["tunai", "qris", "transfer", "debit"];
  if (!transaksiMetodeBayar.includes(metode_bayar)) {
    return res.status(400).json({
      status: "gagal",
      pesan: `Metode bayar tidak valid. Pilihan: ${transaksiMetodeBayar.join(", ")}.`,
    });
  }

  const transaksisBaru = {
    id: buatId("TRX"),
    outlet_id,
    outlet_nama: outlet.nama_outlet,
    kasir_id: req.user.id,
    kasir_nama: req.user.nama,
    items: itemsDetail,
    total: totalTransaksi,
    metode_bayar,
    status: "selesai",
    created_at: new Date().toISOString(),
  };

  transactions.push(transaksisBaru);

  return res.status(201).json({
    status: "berhasil",
    pesan: "Transaksi berhasil dicatat. Stok bahan baku telah diperbarui secara otomatis.",
    data: transaksisBaru,
  });
});

// ── [11] GET /api/transactions ───────────────────────────────
// Fungsi  : Mengambil semua riwayat transaksi penjualan.
//           Owner melihat semua outlet; Kasir hanya melihat
//           transaksi di outletnya sendiri.
// Header  : Authorization: Bearer <token>
// Query   : ?outlet_id=OUT-001 (opsional, khusus owner)
//           ?metode_bayar=qris (opsional)
app.get("/api/transactions", authMiddleware, (req, res) => {
  const { outlet_id, metode_bayar } = req.query;
  let hasil = [...transactions];

  // Kasir hanya dapat melihat transaksi di outletnya sendiri
  if (req.user.role === "kasir") {
    hasil = hasil.filter((t) => t.outlet_id === req.user.outlet_id);
  } else if (outlet_id) {
    hasil = hasil.filter((t) => t.outlet_id === outlet_id);
  }

  if (metode_bayar) {
    hasil = hasil.filter((t) => t.metode_bayar === metode_bayar);
  }

  // Hitung total omset dari hasil yang difilter
  const totalOmset = hasil.reduce((acc, t) => acc + t.total, 0);

  return res.status(200).json({
    status: "berhasil",
    pesan: "Riwayat transaksi berhasil diambil.",
    total_transaksi: hasil.length,
    total_omset: totalOmset,
    data: hasil,
  });
});

// ── [12] GET /api/transactions/:id ───────────────────────────
// Fungsi  : Mengambil detail nota/struk dari satu transaksi
//           berdasarkan ID transaksi.
// Header  : Authorization: Bearer <token>
// Params  : id (ID transaksi)
app.get("/api/transactions/:id", authMiddleware, (req, res) => {
  const { id } = req.params;
  const transaksi = transactions.find((t) => t.id === id);

  if (!transaksi) {
    return res.status(404).json({
      status: "gagal",
      pesan: `Transaksi dengan ID "${id}" tidak ditemukan.`,
    });
  }

  // Kasir tidak boleh melihat transaksi di luar outletnya
  if (req.user.role === "kasir" && transaksi.outlet_id !== req.user.outlet_id) {
    return res.status(403).json({
      status: "gagal",
      pesan: "Anda tidak memiliki akses untuk melihat transaksi di outlet lain.",
    });
  }

  // Format struk/nota yang lebih informatif
  const struk = {
    ...transaksi,
    struk: {
      header: "====== STRUK PEMBELIAN TEH SERUNI ======",
      outlet: transaksi.outlet_nama || transaksi.outlet_id,
      kasir: transaksi.kasir_nama,
      tanggal: new Date(transaksi.created_at).toLocaleString("id-ID"),
      items: transaksi.items,
      total: `Rp ${transaksi.total.toLocaleString("id-ID")}`,
      metode_bayar: transaksi.metode_bayar.toUpperCase(),
      footer: "Terima kasih telah mampir ke Teh Seruni!",
    },
  };

  return res.status(200).json({
    status: "berhasil",
    pesan: "Detail transaksi berhasil diambil.",
    data: struk,
  });
});

// ============================================================
//  MODUL 5 — INVENTORY & AI PREDICTIVE
//  Endpoint: GET /api/inventory
//            PUT /api/inventory/restock
//            GET /api/inventory/predict
// ============================================================

// ── [13] GET /api/inventory ──────────────────────────────────
// Fungsi  : Memantau sisa stok bahan baku di setiap outlet.
//           Menandai bahan yang sudah di bawah batas minimum.
// Header  : Authorization: Bearer <token>
// Query   : ?outlet_id=OUT-001 (opsional)
//           ?status=kritis (untuk menampilkan stok di bawah minimum)
app.get("/api/inventory", authMiddleware, (req, res) => {
  const { outlet_id, status } = req.query;
  let hasil = [...inventory];

  // Kasir hanya melihat stok di outletnya sendiri
  if (req.user.role === "kasir") {
    hasil = hasil.filter((inv) => inv.outlet_id === req.user.outlet_id);
  } else if (outlet_id) {
    hasil = hasil.filter((inv) => inv.outlet_id === outlet_id);
  }

  // Tambahkan field status_stok dan persentase stok ke setiap item
  hasil = hasil.map((inv) => ({
    ...inv,
    status_stok: inv.stok_saat_ini <= inv.batas_minimum ? "KRITIS ⚠️" : "AMAN ✅",
    persentase_stok: Math.round((inv.stok_saat_ini / (inv.batas_minimum * 5)) * 100),
  }));

  // Filter hanya stok kritis jika diminta
  if (status === "kritis") {
    hasil = hasil.filter((inv) => inv.stok_saat_ini <= inv.batas_minimum);
  }

  const stokKritis = hasil.filter((inv) => inv.stok_saat_ini <= inv.batas_minimum);

  return res.status(200).json({
    status: "berhasil",
    pesan: "Data inventaris berhasil diambil.",
    ringkasan: {
      total_item: hasil.length,
      item_aman: hasil.length - stokKritis.length,
      item_kritis: stokKritis.length,
    },
    data: hasil,
  });
});

// ── [14] PUT /api/inventory/restock ──────────────────────────
// Fungsi  : Memperbarui jumlah stok bahan baku setelah
//           pengelola melakukan pembelian bahan baru.
//           Hanya dapat diakses oleh Owner.
// Header  : Authorization: Bearer <token>
// Body    : {
//             "id": "INV-006",
//             "jumlah_tambah": 3000,
//             "catatan": "Pembelian dari supplier Pak Hasan"
//           }
app.put("/api/inventory/restock", authMiddleware, ownerOnly, (req, res) => {
  const { id, jumlah_tambah, catatan } = req.body;

  if (!id || !jumlah_tambah) {
    return res.status(400).json({
      status: "gagal",
      pesan: "Field id dan jumlah_tambah wajib diisi.",
    });
  }

  if (typeof jumlah_tambah !== "number" || jumlah_tambah <= 0) {
    return res.status(400).json({
      status: "gagal",
      pesan: "jumlah_tambah harus berupa angka positif.",
    });
  }

  const indeks = inventory.findIndex((inv) => inv.id === id);

  if (indeks === -1) {
    return res.status(404).json({
      status: "gagal",
      pesan: `Item inventaris dengan ID "${id}" tidak ditemukan.`,
    });
  }

  const stokSebelum = inventory[indeks].stok_saat_ini;
  inventory[indeks].stok_saat_ini += jumlah_tambah;
  inventory[indeks].updated_at = new Date().toISOString();

  return res.status(200).json({
    status: "berhasil",
    pesan: `Restock berhasil. Stok "${inventory[indeks].nama_bahan}" telah diperbarui.`,
    data: {
      ...inventory[indeks],
      stok_sebelum: stokSebelum,
      jumlah_ditambahkan: jumlah_tambah,
      stok_sesudah: inventory[indeks].stok_saat_ini,
      status_stok: inventory[indeks].stok_saat_ini > inventory[indeks].batas_minimum
        ? "AMAN ✅"
        : "MASIH KRITIS ⚠️",
      catatan: catatan || "Tidak ada catatan.",
    },
  });
});

// ── [15] GET /api/inventory/predict ──────────────────────────
// Fungsi  : Menghitung prediksi kebutuhan stok untuk esok hari
//           menggunakan algoritma Single Exponential Smoothing (SES).
//           Hasil prediksi dibandingkan dengan stok aktual untuk
//           menghasilkan rekomendasi pengadaan bahan baku.
// Rumus   : S(t) = α × D(t) + (1 - α) × S(t-1)
// Header  : Authorization: Bearer <token>
// Query   : ?outlet_id=OUT-001 (opsional)
//           ?alpha=0.4 (opsional, default 0.3)
app.get("/api/inventory/predict", authMiddleware, (req, res) => {
  const { outlet_id, alpha: alphaQuery } = req.query;

  // Alpha default 0.3, namun dapat dikonfigurasi via query param
  // Pada hari Jumat dan Minggu, alpha dinaikkan menjadi 0.5
  // untuk memberikan bobot lebih tinggi pada lonjakan permintaan
  const hariIni = new Date().toLocaleDateString("id-ID", { weekday: "long" });
  const hariRamai = ["Jumat", "Minggu", "Sabtu"];
  const alphaDefault = hariRamai.includes(hariIni) ? 0.5 : 0.3;
  const alpha = alphaQuery ? parseFloat(alphaQuery) : alphaDefault;

  if (isNaN(alpha) || alpha <= 0 || alpha > 1) {
    return res.status(400).json({
      status: "gagal",
      pesan: "Nilai alpha harus berada di antara 0 dan 1 (contoh: 0.3).",
    });
  }

  // Ambil data historis penjualan (jumlah cup per hari)
  const dataSeries = historisPenjualan.map((h) => h.total_terjual);

  // Jalankan algoritma Exponential Smoothing
  const prediksiCupEsok = hitungExponentialSmoothing(dataSeries, alpha);

  // Konstanta rata-rata konsumsi bahan baku per cup (asumsi campuran produk)
  const KONSUMSI_PER_CUP = {
    daun_teh_gram: 5,
    gula_gram: 11,
    susu_ml: 15,
    cup_pcs: 1,
    sedotan_pcs: 1,
  };

  // Hitung kebutuhan bahan baku berdasarkan prediksi cup esok hari
  // Tambahkan buffer keamanan 20% dari total prediksi
  const bufferKeamanan = 1.2;
  const kebutuhanBahanBaku = {
    daun_teh_gram:  Math.ceil(prediksiCupEsok * KONSUMSI_PER_CUP.daun_teh_gram  * bufferKeamanan),
    gula_gram:      Math.ceil(prediksiCupEsok * KONSUMSI_PER_CUP.gula_gram       * bufferKeamanan),
    susu_ml:        Math.ceil(prediksiCupEsok * KONSUMSI_PER_CUP.susu_ml         * bufferKeamanan),
    cup_pcs:        Math.ceil(prediksiCupEsok * KONSUMSI_PER_CUP.cup_pcs         * bufferKeamanan),
    sedotan_pcs:    Math.ceil(prediksiCupEsok * KONSUMSI_PER_CUP.sedotan_pcs     * bufferKeamanan),
  };

  // Filter inventaris berdasarkan outlet
  const targetOutlet = outlet_id || (req.user.outlet_id ?? "OUT-001");
  const inventarisOutlet = inventory.filter((inv) => inv.outlet_id === targetOutlet);

  // Bandingkan kebutuhan prediksi dengan stok aktual untuk buat rekomendasi
  const rekomendasi = [];
  const pemetaanBahan = [
    { key: "daun_teh_gram",  kata_kunci: "daun" },
    { key: "gula_gram",      kata_kunci: "gula" },
    { key: "susu_ml",        kata_kunci: "susu" },
    { key: "cup_pcs",        kata_kunci: "cup"  },
    { key: "sedotan_pcs",    kata_kunci: "sedotan" },
  ];

  for (const peta of pemetaanBahan) {
    const stokItem = inventarisOutlet.find((inv) =>
      inv.nama_bahan.toLowerCase().includes(peta.kata_kunci)
    );

    const kebutuhan = kebutuhanBahanBaku[peta.key];
    const stokAktual = stokItem ? stokItem.stok_saat_ini : 0;
    const selisih = kebutuhan - stokAktual;

    rekomendasi.push({
      nama_bahan:     stokItem ? stokItem.nama_bahan : peta.key,
      satuan:         stokItem ? stokItem.satuan : "-",
      stok_aktual:    stokAktual,
      kebutuhan_esok: kebutuhan,
      selisih,
      aksi:           selisih > 0
                        ? `⚠️  PERLU RESTOCK sebanyak ${selisih} ${stokItem?.satuan ?? ""}`
                        : `✅  Stok cukup (surplus ${Math.abs(selisih)} ${stokItem?.satuan ?? ""})`,
    });
  }

  // Hitung rata-rata penjualan historis sebagai perbandingan
  const rataRataHistoris = Math.round(
    dataSeries.reduce((a, b) => a + b, 0) / dataSeries.length
  );

  return res.status(200).json({
    status: "berhasil",
    pesan: "Prediksi kebutuhan stok berhasil dihitung menggunakan Single Exponential Smoothing.",
    parameter_ai: {
      metode: "Single Exponential Smoothing (SES)",
      rumus: "S(t) = α × D(t) + (1 - α) × S(t-1)",
      alpha_digunakan: alpha,
      keterangan_alpha:
        alpha >= 0.5
          ? "Bobot tinggi (mode hari ramai: Jumat/Sabtu/Minggu)"
          : "Bobot standar (hari kerja normal)",
      jumlah_data_historis: dataSeries.length,
      hari_analisis: hariIni,
    },
    hasil_prediksi: {
      rata_rata_penjualan_historis: rataRataHistoris,
      prediksi_cup_terjual_esok: prediksiCupEsok,
      outlet_dianalisis: targetOutlet,
      buffer_keamanan: "20%",
    },
    data_historis: historisPenjualan,
    rekomendasi_stok: rekomendasi,
  });
});

// ============================================================
//  HANDLER — 404 Route Tidak Ditemukan
// ============================================================
app.use((req, res) => {
  res.status(404).json({
    status: "gagal",
    pesan: `Endpoint "${req.method} ${req.originalUrl}" tidak ditemukan.`,
    saran: "Periksa kembali URL dan method HTTP yang digunakan.",
  });
});

// ============================================================
//  HANDLER — Error Global
// ============================================================
app.use((err, _req, res, _next) => {
  console.error("🔴 ERROR SERVER:", err.stack);
  res.status(500).json({
    status: "error",
    pesan: "Terjadi kesalahan internal pada server. Silakan coba beberapa saat lagi.",
    detail: process.env.NODE_ENV === "development" ? err.message : undefined,
  });
});

// ============================================================
//  JALANKAN SERVER
// ============================================================
app.listen(PORT, () => {
  console.log("╔══════════════════════════════════════════════════╗");
  console.log("║     Backend API Teh Seruni — Server Aktif        ║");
  console.log("╠══════════════════════════════════════════════════╣");
  console.log(`║  URL   : http://localhost:${PORT}                    ║`);
  console.log(`║  Mode  : ${process.env.NODE_ENV || "development"}                         ║`);
  console.log("║  Total : 15 Endpoint Siap Digunakan              ║");
  console.log("╠══════════════════════════════════════════════════╣");
  console.log("║  ENDPOINT TERSEDIA:                              ║");
  console.log("║  [Auth]      POST   /api/auth/login              ║");
  console.log("║  [User]      GET    /api/users/profile           ║");
  console.log("║  [User]      PUT    /api/users/update            ║");
  console.log("║  [Outlet]    GET    /api/outlets                 ║");
  console.log("║  [Outlet]    POST   /api/outlets                 ║");
  console.log("║  [Outlet]    DELETE /api/outlets/:id             ║");
  console.log("║  [Produk]    GET    /api/products                ║");
  console.log("║  [Produk]    POST   /api/products                ║");
  console.log("║  [Produk]    PUT    /api/products/:id            ║");
  console.log("║  [Transaksi] POST   /api/transactions            ║");
  console.log("║  [Transaksi] GET    /api/transactions            ║");
  console.log("║  [Transaksi] GET    /api/transactions/:id        ║");
  console.log("║  [Inventory] GET    /api/inventory               ║");
  console.log("║  [Inventory] PUT    /api/inventory/restock       ║");
  console.log("║  [AI Predict] GET   /api/inventory/predict       ║");
  console.log("╚══════════════════════════════════════════════════╝");
});

export const resources = [
  {
    name: "dashboard",
    list: "/dashboard",
    meta: {
      label: "Dashboard",
      icon: "mdi:view-dashboard",
    },
  },
  {
    // POS cashiers asking for admin-only actions (DLM-14), opened from the
    // header bell. Global like Dashboard (no parent), so opening it never
    // switches the active app.
    name: "approvals",
    list: "/approvals",
    meta: {
      label: "Persetujuan POS",
      icon: "mdi:shield-check-outline",
    },
  },
  {
    // Health and usage of the three databases and Supabase Storage. Global
    // (no parent) and only listed for admin roles, like approvals.
    name: "monitoring",
    list: "/monitoring",
    meta: {
      label: "Monitoring",
      icon: "mdi:monitor-dashboard",
    },
  },

  // ── Parent: Website (no list route — group only) ──────────────────────────
  {
    name: "landing-page-content",
    meta: {
      label: "Website",
      icon: "mdi:web",
    },
  },
  {
    name: "perfumes",
    list: "/perfumes",
    create: "/perfumes/create",
    edit: "/perfumes/edit/:id",
    show: "/perfumes/show/:id",
    meta: {
      canDelete: true,
      label: "Parfum",
      parent: "landing-page-content",
      icon: "tabler:perfume",
    },
  },
  {
    name: "perfume-categories",
    list: "/perfume-categories",
    create: "/perfume-categories/create",
    edit: "/perfume-categories/edit/:id",
    show: "/perfume-categories/show/:id",
    meta: {
      canDelete: true,
      label: "Kategori Parfum",
      parent: "landing-page-content",
      icon: "carbon:category-new-each",
    },
  },
  {
    name: "pricing-categories",
    list: "/pricing-categories",
    create: "/pricing-categories/create",
    edit: "/pricing-categories/edit/:id",
    show: "/pricing-categories/show/:id",
    meta: {
      canDelete: true,
      label: "Kategori Harga",
      parent: "landing-page-content",
      icon: "mdi:tag-multiple",
    },
  },
  {
    name: "pricings",
    list: "/pricings",
    create: "/pricings/create",
    edit: "/pricings/edit/:id",
    show: "/pricings/show/:id",
    meta: {
      canDelete: true,
      label: "Daftar Harga",
      parent: "landing-page-content",
      icon: "mdi:currency-usd",
    },
  },
  {
    name: "faqs",
    list: "/faqs",
    create: "/faqs/create",
    edit: "/faqs/edit/:id",
    show: "/faqs/show/:id",
    meta: {
      canDelete: true,
      label: "Tanya Jawab (FAQ)",
      parent: "landing-page-content",
      icon: "mdi:help-circle",
    },
  },
  {
    // Seasonal theme of the public website, on or off.
    name: "site-theme",
    list: "/site-theme",
    meta: {
      label: "Tema Musiman",
      parent: "landing-page-content",
      icon: "mdi:palette-outline",
    },
  },
  {
    // AI assistant of the public website. Only listed for admin roles.
    name: "ai-settings",
    list: "/ai-settings",
    meta: {
      label: "Asisten AI",
      parent: "landing-page-content",
      icon: "mdi:robot-happy-outline",
    },
  },
  // ── Parent: Content Studio (social media workspace + blog) ─────────────────
  {
    name: "content-studio",
    meta: {
      label: "Konten & Promosi",
      icon: "mdi:palette-swatch-variant",
    },
  },
  {
    name: "social-posts",
    list: "/social-posts",
    create: "/social-posts/create",
    edit: "/social-posts/edit/:id",
    show: "/social-posts/show/:id",
    meta: {
      canDelete: true,
      label: "Postingan Sosmed",
      parent: "content-studio",
      icon: "mdi:instagram",
    },
  },
  {
    name: "content-calendar",
    list: "/content-calendar",
    meta: {
      label: "Kalender Konten",
      parent: "content-studio",
      icon: "mdi:calendar-month-outline",
    },
  },
  {
    // Blog articles shown on the website. Lives in Content Studio so the
    // content team has social media and blog in one place.
    name: "articles",
    list: "/articles",
    create: "/articles/create",
    edit: "/articles/edit/:id",
    show: "/articles/show/:id",
    meta: {
      canDelete: true,
      label: "Blog",
      parent: "content-studio",
      icon: "mdi:newspaper-variant-outline",
    },
  },

  // ── Parent: Portal Management ──────────────────────────────────────────────
  {
    name: "portal-management",
    meta: {
      label: "Pengguna Portal",
      icon: "mdi:shield-account",
    },
  },
  {
    name: "users",
    list: "/users",
    create: "/users/create",
    edit: "/users/edit/:id",
    show: "/users/show/:id",
    meta: {
      canDelete: true,
      label: "Pengguna",
      parent: "portal-management",
      icon: "mdi:account-multiple",
    },
  },

  // ── Parent: POS Management ──────────────────────────────────────────────

  {
    name: "pos-management",
    meta: {
      label: "Kasir (POS)",
      icon: "mdi:cash-register",
    },
  },
  {
    name: "pos-statistics",
    list: "/pos/statistics",
    meta: {
      label: "Statistik",
      parent: "pos-management",
      icon: "mdi:chart-areaspline",
    },
  },

  // ── POS › Transaksi (group only) ──
  {
    name: "pos-transactions-group",
    meta: {
      label: "Transaksi",
      parent: "pos-management",
      icon: "mdi:receipt",
    },
  },
  {
    name: "pos-transactions",
    list: "/pos/transactions",
    show: "/pos/transactions/show/:id",
    meta: {
      label: "Semua Transaksi",
      parent: "pos-transactions-group",
      icon: "mdi:receipt-text-outline",
    },
  },
  {
    name: "pos-unpaid-transactions",
    list: "/pos/unpaid-transactions",
    show: "/pos/transactions/show/:id",
    meta: {
      label: "Belum Dibayar",
      parent: "pos-transactions-group",
      icon: "mdi:cash-clock",
    },
  },
  {
    // Cash per day and per cashier + every cash drawer open (migration 0018).
    name: "pos-cash-drawer",
    list: "/pos/cash-drawer",
    meta: {
      label: "Laci & Tunai",
      parent: "pos-transactions-group",
      icon: "mdi:cash-register",
    },
  },
  {
    name: "pos-cancelled-transactions",
    list: "/pos/cancelled-transactions",
    show: "/pos/transactions/show/:id",
    meta: {
      label: "Transaksi Dibatalkan",
      parent: "pos-transactions-group",
      icon: "mdi:receipt-text-remove-outline",
    },
  },
  {
    name: "pos-reminders",
    list: "/pos/reminders",
    show: "/pos/transactions/show/:id",
    meta: {
      label: "Pengingat WA",
      parent: "pos-transactions-group",
      icon: "mdi:whatsapp",
    },
  },

  {
    name: "pos-customers",
    list: "/pos/customers",
    show: "/pos/customers/show/:id",
    meta: {
      label: "Pelanggan",
      parent: "pos-management",
      icon: "mdi:account-multiple",
    },
  },

  // ── POS › Katalog (group only) — products & their categories ──
  {
    name: "pos-catalog-group",
    meta: {
      label: "Katalog & Harga",
      parent: "pos-management",
      icon: "mdi:package-variant-closed",
    },
  },
  {
    name: "pos-perfumes",
    list: "/pos/perfumes",
    create: "/pos/perfumes/create",
    edit: "/pos/perfumes/edit/:id",
    show: "/pos/perfumes/show/:id",
    meta: {
      canDelete: true,
      label: "Parfum",
      parent: "pos-catalog-group",
      icon: "tabler:perfume",
    },
  },
  {
    name: "pos-perfume-categories",
    list: "/pos/perfume-categories",
    create: "/pos/perfume-categories/create",
    edit: "/pos/perfume-categories/edit/:id",
    show: "/pos/perfume-categories/show/:id",
    meta: {
      canDelete: true,
      label: "Kategori Parfum",
      parent: "pos-catalog-group",
      icon: "carbon:category-new-each",
    },
  },
  {
    name: "pos-services",
    list: "/pos/services",
    create: "/pos/services/create",
    edit: "/pos/services/edit/:id",
    show: "/pos/services/show/:id",
    meta: {
      canDelete: true,
      label: "Layanan",
      parent: "pos-catalog-group",
      icon: "mdi:washing-machine",
    },
  },
  {
    name: "pos-service-categories",
    list: "/pos/service-categories",
    create: "/pos/service-categories/create",
    edit: "/pos/service-categories/edit/:id",
    show: "/pos/service-categories/show/:id",
    meta: {
      canDelete: true,
      label: "Kategori Layanan",
      parent: "pos-catalog-group",
      icon: "mdi:shape",
    },
  },
  {
    name: "pos-courier-fees",
    list: "/pos/courier-fees",
    edit: "/pos/courier-fees/edit/:id",
    meta: {
      canDelete: false,
      label: "Biaya Antar Jemput",
      parent: "pos-catalog-group",
      icon: "mdi:moped-outline",
    },
  },

  // ── POS › Pengaturan Kasir (group only) — tablet settings, customer display, APK updates ──
  {
    name: "pos-app-group",
    meta: {
      label: "Pengaturan Kasir",
      parent: "pos-management",
      icon: "mdi:tablet-cellphone",
    },
  },
  {
    // Which payment methods the tablets offer, transfer accounts, QRIS image.
    name: "pos-payment-settings",
    list: "/pos/payment-settings",
    meta: {
      label: "Metode Pembayaran",
      parent: "pos-app-group",
      icon: "mdi:credit-card-settings-outline",
    },
  },
  {
    name: "pos-display-preview",
    list: "/pos/display-preview",
    meta: {
      label: "Tampilan Layar Pelanggan",
      parent: "pos-app-group",
      icon: "mdi:cellphone-screenshot",
    },
  },
  {
    name: "pos-app-releases",
    list: "/pos/app-releases",
    create: "/pos/app-releases/create",
    show: "/pos/app-releases/show/:id",
    meta: {
      label: "Update Aplikasi Kasir",
      parent: "pos-app-group",
      icon: "mdi:cellphone-arrow-down",
    },
  },

  // ── Hidden / standalone ────────────────────────────────────────────────────
  {
    name: "settings",
    list: "/settings",
    meta: {
      hide: true,
      label: "Pengaturan",
      icon: "mdi:cog",
    },
  },
];

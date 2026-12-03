/**
 * ============================================================================
 * DATA PORTOFOLIO DKV — [CUSTOMIZE]
 * ============================================================================
 * Seluruh teks profil, proyek bergaya blog/studi kasus, blok cerita (teks,
 * foto, subjudul, kutipan), eksperimen bento, dan kontak tersimpan di sini.
 *
 * CARA EDIT MUDAH ALA BLOGSPOT:
 * Buka website Anda dengan tambahan `?studio=1` (contoh: website.vercel.app/?studio=1)
 * atau tekan `Ctrl + Shift + E`, atau klik 3x pada logo inisial di pojok kiri atas.
 * Pengunjung biasa TIDAK akan melihat tombol editor apa pun!
 * ============================================================================
 */

export const STUDIO_CONFIG = {
  // Default false agar pengunjung publik tidak melihat tombol editor.
  showStudioButton: false,
};

export const PORTFOLIO_PROFILE = {
  brandMark: 'RA',
  name: 'Raka Adriansyah',
  role: 'Desainer Komunikasi Visual',
  location: 'Bandung, Indonesia',
  availability: 'Tersedia untuk proyek & kolaborasi',
  heroHeadlinePrefix: 'Meracik visual yang',
  heroHeadlineHighlight: 'playful',
  heroHeadlineSuffix: ', berkarakter, & berkesan.',
  heroDescription:
    'Halo! Saya desainer DKV yang mengeksplorasi batas antara identitas merek, tipografi ekspresif, desain kemasan, dan pengalaman digital interaktif agar setiap cerita brand terasa hidup.',
  aboutBio:
    'Saya Raka Adriansyah, seorang Desainer Komunikasi Visual yang percaya bahwa desain yang baik bukan hanya rapi secara grid, tetapi juga mampu memancing senyum, rasa ingin tahu, dan koneksi emosional dengan audiens.',
  email: 'halo@raka-dkv.id',
  whatsappNumber: '6281234567890',
  portrait: {
    src: './assets/profile/designer-portrait.svg', // [CUSTOMIZE] Rasio 3:4 (900x1200 px)
    alt: 'Foto profil Raka Adriansyah — Rasio 3:4',
  },
  stats: [
    { number: '4+', label: 'Tahun Berkarya' },
    { number: '32+', label: 'Proyek Selesai' },
    { number: '14', label: 'Brand & Kolaborasi' },
  ],
  socials: [
    { label: 'Instagram', url: 'https://instagram.com/' },
    { label: 'Behance', url: 'https://behance.net/' },
    { label: 'Dribbble', url: 'https://dribbble.com/' },
    { label: 'LinkedIn', url: 'https://linkedin.com/' },
  ],
};

/**
 * [CUSTOMIZE] Daftar Karya Keseluruhan & Cerita Blog
 * - `featured: true` -> tampil di Carousel Highlight halaman depan (`index.html`)
 * - Semua karya (true & false) -> tampil lengkap di halaman Semua Karya (`works.html`)
 */
export const FEATURED_PROJECTS = [
  {
    id: 'kopi-riso',
    featured: true,
    title: 'Kopi Riso Nusantara',
    category: 'Branding & Packaging',
    year: '2026',
    client: 'Riso Roastery Bandung',
    role: 'Lead Visual Designer & Packaging Illustrator',
    tools: ['Illustrator', 'Photoshop', 'Risograph Print'],
    cover: './assets/projects/project-01-cover.svg',
    summary:
      'Identitas visual dan kemasan kopi specialty yang terinspirasi dari tekstur cetak risograph dua warna dan karakter pop-folk lokal.',
    blocks: [
      {
        type: 'heading',
        content: 'Latar Belakang & Tantangan Visual',
      },
      {
        type: 'text',
        content:
          'Kopi Riso ingin keluar dari estetika kedai kopi monokrom yang terasa terlalu serius dan seragam. Mereka membutuhkan identitas kemasan yang langsung mencuri perhatian di rak specialty coffee sekaligus terasa hangat dan dekat dengan budaya cetak independen di Bandung.',
      },
      {
        type: 'image',
        src: './assets/projects/gallery-detail-01.svg',
        caption: 'Eksplorasi grid tipografi, palet tinta risograph, dan kode warna per profil sangrai.',
      },
      {
        type: 'quote',
        content:
          'Alih-alih menyembunyikan ketidaksempurnaan cetak, kami merayakan efek overprint dan grain risograph sebagai ciri khas utama kemasan.',
      },
      {
        type: 'heading',
        content: 'Sistem Kemasan & Implementasi',
      },
      {
        type: 'text',
        content:
          'Setiap varian biji kopi diberi kode warna dan ilustrasi karakter geometris yang berbeda. Sistem ini memudahkan barista dan pembeli membedakan profil rasa fruity, nutty, maupun floral hanya dalam sekali lihat.',
      },
      {
        type: 'image',
        src: './assets/projects/gallery-detail-02.svg',
        caption: 'Mockup pouch 250g dan kartu profil rasa yang dicetak terpisah.',
      },
    ],
  },
  {
    id: 'festival-aksara',
    featured: true,
    title: 'Festival Aksara 2026',
    category: 'Editorial & Visual Identity',
    year: '2026',
    client: 'Kolektif Tipografi Nusantara',
    role: 'Art Director & Editorial Designer',
    tools: ['InDesign', 'Glyphs', 'Figma'],
    cover: './assets/projects/project-02-cover.svg',
    summary:
      'Sistem identitas pameran tipografi tahunan mencakup poster jalanan, katalog kuratorial, dan wayfinding area pameran.',
    blocks: [
      {
        type: 'heading',
        content: 'Konsep "Huruf yang Bergerak"',
      },
      {
        type: 'text',
        content:
          'Festival Aksara mempertemukan desainer huruf, seniman mural, dan penerbit zine. Sistem visualnya dirancang menggunakan modul grid elastis sehingga bentuk huruf bisa merenggang dan beradaptasi ke poster vertikal, tiket masuk, hingga animasi layar panggung.',
      },
      {
        type: 'image',
        src: './assets/projects/gallery-detail-02.svg',
        caption: 'Layout spread katalog kuratorial dan sistem penunjuk arah (wayfinding) pameran.',
      },
      {
        type: 'text',
        content:
          'Untuk area luar ruang, kombinasi warna electric cobalt dan acid lime dipilih agar poster tetap terbaca kontras dari jarak 15 meter di tengah keramaian jalan kota.',
      },
    ],
  },
  {
    id: 'kinetic-labs',
    featured: true,
    title: 'Kinetic Labs Rebrand',
    category: 'Motion & 3D System',
    year: '2025',
    client: 'Kinetic Creative Studio',
    role: 'Brand & Motion Designer',
    tools: ['After Effects', 'Blender', 'Figma'],
    cover: './assets/projects/project-03-cover.svg',
    summary:
      'Penyegaran merek studio kreatif berbasis gerak dengan ikonografi 3D modular, palet neon kontras, dan template motion kit.',
    blocks: [
      {
        type: 'heading',
        content: 'Identitas yang Tidak Pernah Diam',
      },
      {
        type: 'text',
        content:
          'Studio gerak tidak cocok memakai logo yang kaku. Kami membangun pustaka objek 3D modular—bola, kapsul, dan prisma—yang dapat disusun ulang oleh tim internal menjadi bumper video, aset media sosial, dan ilustrasi presentasi.',
      },
      {
        type: 'image',
        src: './assets/projects/gallery-detail-01.svg',
        caption: 'Komponen ikon 3D modular dan prinsip timing animasi elastis.',
      },
      {
        type: 'quote',
        content:
          'Panduan merek dibuat interaktif agar desainer baru bisa langsung merasakan ritme pantulan gerak yang menjadi DNA Kinetic Labs.',
      },
    ],
  },
  {
    id: 'nusa-botanika',
    featured: true,
    title: 'Nusa Botanika Skincare',
    category: 'Packaging & Illustration',
    year: '2025',
    client: 'Nusa Botanika Lab',
    role: 'Packaging & Illustration Lead',
    tools: ['Procreate', 'Illustrator', 'Dimension'],
    cover: './assets/projects/project-04-cover.svg',
    summary:
      'Desain kemasan ramah lingkungan untuk lini perawatan kulit berbahan rempah tropis dengan ilustrasi botani kontemporer.',
    blocks: [
      {
        type: 'heading',
        content: 'Botani Tropis Tanpa Klise',
      },
      {
        type: 'text',
        content:
          'Nusa Botanika ingin menampilkan kekayaan rempah lokal dalam tampilan modern yang bersih. Kami menggambar ulang siluet daun dan akar rempah dengan bentuk tegas di atas kertas daur ulang bertekstur hangat.',
      },
      {
        type: 'image',
        src: './assets/projects/gallery-detail-02.svg',
        caption: 'Detail ilustrasi botani kontemporer dan stempel identitas produk.',
      },
    ],
  },
  {
    id: 'suara-kota',
    featured: true,
    title: 'Suara Kota Campaign',
    category: 'UI/UX & Campaign',
    year: '2025',
    client: 'Platform Budaya Urban',
    role: 'UI Designer & Campaign Visual Lead',
    tools: ['Figma', 'Illustrator', 'Webflow'],
    cover: './assets/projects/project-05-cover.svg',
    summary:
      'Antarmuka web interaktif dan kampanye visual untuk peta arsip suara serta cerita ruang publik di lima kota besar.',
    blocks: [
      {
        type: 'heading',
        content: 'Zine Digital untuk Ruang Publik',
      },
      {
        type: 'text',
        content:
          'Suara Kota merekam bunyi pasar tradisional, stasiun, hingga sudut taman kota. Pengalaman webnya kami rancang menyerupai zine digital penuh stiker penanda lokasi dan kartu cerita berwarna cerah.',
      },
      {
        type: 'image',
        src: './assets/projects/gallery-detail-01.svg',
        caption: 'Sistem pin peta interaktif dan komponen kartu arsip audio.',
      },
    ],
  },
  {
    id: 'zine-kota-bandung',
    featured: false,
    title: 'Zine Kota Bandung #04',
    category: 'Editorial & Visual Identity',
    year: '2025',
    client: 'Terbitan Independen',
    role: 'Editor, Layout & Risograph Printer',
    tools: ['InDesign', 'Photoshop', 'Risograph MZ'],
    cover: './assets/projects/project-06-cover.svg',
    summary:
      'Edisi keempat zine fotografi dan tipografi jalanan Bandung yang dicetak terbatas 150 eksemplar dengan tinta fluorescent.',
    blocks: [
      {
        type: 'heading',
        content: 'Dokumentasi Tipografi Warung & Plang Jalan',
      },
      {
        type: 'text',
        content:
          'Zine ini mengumpulkan lebih dari 40 contoh huruf buatan tangan di spanduk pecel lele, bengkel, dan toko buku tua sekitar Jalan Cihapit hingga Braga.',
      },
      {
        type: 'image',
        src: './assets/projects/gallery-detail-02.svg',
        caption: 'Contoh halaman dalam zine dengan separasi warna fluorescent pink dan ungu.',
      },
    ],
  },
  {
    id: 'pasar-seni-arsip',
    featured: false,
    title: 'Arsip Wayfinding Pasar Seni',
    category: 'UI/UX & Campaign',
    year: '2024',
    client: 'Komunitas Seni Ruang Terbuka',
    role: 'Environmental Graphic Designer',
    tools: ['Illustrator', 'Figma', 'CAD Sign'],
    cover: './assets/projects/project-07-cover.svg',
    summary:
      'Perancangan sistem penunjuk arah, totem panggung, dan peta lipat saku untuk festival seni akhir pekan.',
    blocks: [
      {
        type: 'heading',
        content: 'Navigasi Pengunjung di Area Padat',
      },
      {
        type: 'text',
        content:
          'Dengan lebih dari 80 stan kreator, pengunjung membutuhkan kode zona berbasis warna dan ikon sederhana agar tidak tersesat saat mencari panggung musik maupun area lokakarya.',
      },
      {
        type: 'image',
        src: './assets/projects/gallery-detail-01.svg',
        caption: 'Panduan ikonografi zona dan sistem totem modular berbahan kayu lapis.',
      },
    ],
  },
];

export const BENTO_SWATCHES = [
  { name: 'Vermilion Pop', color: '#ff5a36' },
  { name: 'Electric Cobalt', color: '#2a4dff' },
  { name: 'Bubblegum Ink', color: '#ff6b9d' },
  { name: 'Botanical Mint', color: '#0f9d58' },
];

export const CORE_SKILLS = [
  'Brand Identity',
  'Art Direction',
  'Editorial Layout',
  'Packaging Design',
  'Kinetic Typography',
  'UI/UX Visuals',
  'Custom Illustration',
  'Motion 2D/3D',
];

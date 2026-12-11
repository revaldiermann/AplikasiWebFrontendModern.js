// ============================================================================
// 1. IMPORT LIBRARY & ASET
// ============================================================================
import { useEffect, useMemo, useRef, useState } from "react";
import Lanyard from "./Lanyard.jsx";
import "./App.css";

// ============================================================================
// 2. DATA STATIS (Di luar komponen agar tidak dibuat ulang setiap render)
// ============================================================================
const ROLES = [
  "Fullstack Developer",
  "Frontend Developer",
  "Backend Developer",
];

const NAV_ITEMS = [
  ["Home", "#home"],
  ["About", "#about"],
  ["Experience", "#experience"],
  ["Portfolio", "#portfolio"],
  ["Contact", "#contact"],
];

const SKILLS = [
  ["🟨", "JavaScript"],
  ["⚛️", "React"],
  ["🟢", "Node.js"],
  ["🐘", "PHP / Laravel"],
  ["🗄️", "MySQL"],
  ["🎨", "HTML & CSS"],
];

// ============================================================================
// 3. CUSTOM HOOK: ANIMASI MUNCUL SAAT DI-SCROLL (Intersection Observer)
// ============================================================================
function useScrollReveal() {
  useEffect(() => {
    // Memantau elemen dengan class ".scroll-reveal" saat masuk ke layar
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }
    );

    const elements = document.querySelectorAll(".scroll-reveal");
    elements.forEach((el) => observer.observe(el));

    // Bersihkan observer saat komponen ditutup agar tidak memakan memori
    return () => observer.disconnect();
  }, []);
}

// ============================================================================
// 4. KOMPONEN UTAMA APLIKASI
// ============================================================================
function App() {
  // --------------------------------------------------------------------------
  // A. STATE & REF (Wajib diletakkan paling atas sebelum useEffect)
  // --------------------------------------------------------------------------
  // State untuk layar loading awal
  const [loading, setLoading] = useState(true);
  const [progress, setProgress] = useState(0);

  // State & Ref untuk Navbar (buka/tutup menu HP & sembunyi saat scroll)
  const [menuOpen, setMenuOpen] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const lastScrollY = useRef(0); // Menyimpan posisi scroll terakhir tanpa memicu re-render

  // State untuk fitur interaktif halaman
  const [activeTab, setActiveTab] = useState("projects"); // Tab aktif di Portfolio
  const [typedRole, setTypedRole] = useState(""); // Teks efek mengetik di Hero
  const [toast, setToast] = useState(false); // Notifikasi pesan terkirim
  const [copyLabel, setCopyLabel] = useState("Salin"); // Label tombol salin email

  // State untuk efek cahaya kursor (Spotlight) pada kartu
  const [hoveredCard, setHoveredCard] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  // Aktifkan animasi scroll reveal
  useScrollReveal();

  // --------------------------------------------------------------------------
  // B. EFEK SAMPING (useEffect)
  // --------------------------------------------------------------------------

  // 1. Efek Auto-Hide Navbar saat halaman di-scroll
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      const delta = currentScrollY - lastScrollY.current;

      // Abaikan geseran kecil (< 8px) agar navbar tidak berkedip
      if (Math.abs(delta) < 8) return;

      // delta > 0 artinya pengguna menggulir halaman ke bawah (konten naik ke atas).
      // Navbar bersembunyi jika sudah melewati 80px dan menu HP sedang tertutup.
      // (Catatan: Jika ingin sembunyi saat scroll ke atas, ubah `delta > 0` menjadi `delta < 0`)
      if (delta > 0 && currentScrollY > 80 && !menuOpen) {
        setNavHidden(true);
      } else {
        setNavHidden(false);
      }

      // Simpan posisi scroll terbaru untuk perbandingan berikutnya
      lastScrollY.current = currentScrollY;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, [menuOpen]);

  // 2. Efek Progress Bar Loading Screen (0% -> 100%)
  useEffect(() => {
    let value = 0;
    const timer = window.setInterval(() => {
      value = Math.min(value + 4, 100);
      setProgress(value);

      if (value >= 100) {
        window.clearInterval(timer);
        window.setTimeout(() => setLoading(false), 350);
      }
    }, 35);

    return () => window.clearInterval(timer);
  }, []);

  // 3. Efek Mesin Tik (Typewriter) bergantian antar role
  useEffect(() => {
    let roleIndex = 0;
    let charIndex = 0;
    let deleting = false;
    let timer;

    const tick = () => {
      const currentRole = ROLES[roleIndex];

      if (!deleting) {
        // Fase mengetik huruf satu per satu
        charIndex += 1;
        setTypedRole(currentRole.slice(0, charIndex));

        if (charIndex >= currentRole.length) {
          deleting = true;
          timer = window.setTimeout(tick, 1300); // Jeda sejenak sebelum menghapus
          return;
        }
      } else {
        // Fase menghapus huruf satu per satu
        charIndex -= 1;
        setTypedRole(currentRole.slice(0, charIndex));

        if (charIndex <= 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % ROLES.length; // Lanjut ke role berikutnya
        }
      }

      timer = window.setTimeout(tick, deleting ? 45 : 85);
    };

    timer = window.setTimeout(tick, 500);
    return () => window.clearTimeout(timer);
  }, []);

  // 4. Tutup menu mobile otomatis saat tombol ESC ditekan
  useEffect(() => {
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, []);

  // --------------------------------------------------------------------------
  // C. DATA LATAR BELAKANG (useMemo agar posisi bintang acak tetap stabil)
  // --------------------------------------------------------------------------
  const stars = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        id: i,
        left: `${(i * 37 + 11) % 100}%`,
        size: `${2 + ((i * 13) % 3)}px`,
        duration: `${12 + ((i * 7) % 16)}s`,
        delay: `${-((i * 5) % 24)}s`,
      })),
    []
  );

  const meteors = useMemo(
    () =>
      Array.from({ length: 5 }, (_, i) => ({
        id: i,
        top: `${8 + i * 17}%`,
        left: `${8 + ((i * 19) % 65)}%`,
        duration: `${5 + i * 1.7}s`,
        delay: `${-i * 2.3}s`,
      })),
    []
  );

  // --------------------------------------------------------------------------
  // D. FUNGSI EVENT HANDLER (Interaksi Pengguna)
  // --------------------------------------------------------------------------
  const closeMenu = () => setMenuOpen(false);

  // Menghitung koordinat kursor di dalam kartu untuk efek cahaya spotlight
  const handleCardMouseMove = (e, id) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setMousePos({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    setHoveredCard(id);
  };

  const handleCardMouseLeave = () => setHoveredCard(null);

  // Helper kecil untuk menyuntikkan variabel CSS posisi mouse ke kartu
  const getSpotlightStyle = (id) =>
    hoveredCard === id
      ? { "--mouse-x": `${mousePos.x}px`, "--mouse-y": `${mousePos.y}px` }
      : {};

  // Menangani pengiriman form kontak
  const handleSubmit = (event) => {
    event.preventDefault();
    setToast(true);
    event.currentTarget.reset();
    window.setTimeout(() => setToast(false), 3500);
  };

  // Menyalin alamat email ke clipboard
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText("revaldiermansyah20@gmail.com");
      setCopyLabel("Tersalin!");
    } catch {
      setCopyLabel("Gagal menyalin");
    }
    window.setTimeout(() => setCopyLabel("Salin"), 1800);
  };

  // --------------------------------------------------------------------------
  // E. TAMPILAN ANTARMUKA (JSX)
  // --------------------------------------------------------------------------
  return (
    <>
      {/* 1. LAYAR LOADING AWAL */}
      {loading && (
        <div
          className={`welcome-screen-root${
            progress >= 100 ? " is-leaving" : ""
          }`}
        >
          <div className="welcome-loader">
            <div className="welcome-loader-number">
              <b>{progress}</b>
              <span>%</span>
            </div>
            <div className="welcome-progress-track">
              <span style={{ width: `${progress}%` }} />
            </div>
            <div className="welcome-loader-count">Memuat portofolio…</div>
          </div>
        </div>
      )}

      {/* 2. EFEK LATAR BELAKANG (Aurora Orb, Meteor, dan Bintang) */}
      <div className="gsap-ambient" aria-hidden="true">
        <i className="gsap-ambient-orb gsap-ambient-orb-one" />
        <i className="gsap-ambient-orb gsap-ambient-orb-two" />
        <i className="gsap-ambient-orb gsap-ambient-orb-three" />
      </div>

      <div className="meteor-background" id="meteors" aria-hidden="true">
        {meteors.map((item) => (
          <i
            className="meteor"
            key={item.id}
            style={{
              "--meteor-top": item.top,
              "--meteor-left": item.left,
              "--meteor-duration": item.duration,
              "--meteor-delay": item.delay,
            }}
          />
        ))}
      </div>

      <div className="stars-background" id="stars" aria-hidden="true">
        {stars.map((item) => (
          <i
            className="star"
            key={item.id}
            style={{
              left: item.left,
              width: item.size,
              height: item.size,
              animationDuration: item.duration,
              animationDelay: item.delay,
            }}
          />
        ))}
      </div>

      {/* 3. PEMBUNGKUS HALAMAN UTAMA */}
      <div className="home-page-container">
        <div className="home-ui-scale">
          {/* ================= NAVBAR MELAYANG (GLASS PILL) ================= */}
          <header
            className={`navbar-root${navHidden ? " is-hidden" : ""}`}
            id="navbar"
          >
            <div className="navbar-container glass-surface--fallback">
              {/* Brand khusus tampilan mobile */}
              <a
                href="#home"
                className="navbar-mobile-brand"
                onClick={closeMenu}
              >
                PORTOFO
              </a>

              {/* Daftar link navigasi desktop */}
              <nav className="navbar-links" aria-label="Navigasi utama">
                {NAV_ITEMS.map(([label, href], index) => (
                  <a
                    className={`navbar-link-item${
                      index === 0 ? " is-active" : ""
                    }`}
                    href={href}
                    key={href}
                  >
                    {label}
                  </a>
                ))}
              </nav>

              {/* Tombol aksi kanan & tombol hamburger mobile */}
              <div className="navbar-actions">
                <span className="navbar-divider" aria-hidden="true" />

                <button
                  className="navbar-icon-btn"
                  type="button"
                  aria-label="Toggle Sound"
                >
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
                  </svg>
                </button>

                <button
                  className="navbar-mobile-toggle"
                  id="menuBtn"
                  type="button"
                  aria-label="Menu"
                  aria-expanded={menuOpen}
                  onClick={() => setMenuOpen((open) => !open)}
                >
                  {menuOpen ? "✕" : "☰"}
                </button>
              </div>
            </div>

            {/* Dropdown menu untuk layar mobile */}
            <div
              className={`navbar-mobile-menu glass-surface--fallback${
                menuOpen ? " is-open" : ""
              }`}
              id="mobileMenu"
            >
              <div className="navbar-mobile-inner">
                {NAV_ITEMS.map(([label, href], i) => (
                  <a
                    className="navbar-mobile-link"
                    href={href}
                    key={href}
                    style={{ animationDelay: `${i * 0.05}s` }}
                    onClick={closeMenu}
                  >
                    {label}
                  </a>
                ))}
              </div>
            </div>
          </header>

          {/* ================= KONTEN UTAMA ================= */}
          <main>
            {/* ---------------- BAGIAN HERO ---------------- */}
            <section className="hero-root-section scroll-reveal" id="home">
              <div className="hero-container-inner">
                {/* KOLOM TEKS UTAMA */}
                <div className="hero-text-col">
                  <div className="hero-heading-group">
                    <h1 className="hero-h1-gradient">Welcome to</h1>
                    <h1 className="hero-h1-white">My Portfolio</h1>
                  </div>

                  {/* Subjudul dengan efek ketik */}
                  <div className="hero-typewriter-row">
                    <span className="hero-typewriter-text">{typedRole}</span>
                    <i className="hero-typewriter-cursor" />
                  </div>

                  <p className="hero-description-copy">
                    Berawal dari rasa penasaran, sekarang jadi passion. Aku suka
                    bereksperimen dengan kode, mengeksplorasi teknologi baru,
                    dan mengubah ide menjadi sesuatu yang nyata — tidak hanya
                    keren dilihat, tetapi juga nyaman digunakan.
                  </p>

                  {/* Tombol CTA dengan ikon SVG tajam */}
                  <div className="hero-action-row">
                    <a href="#portfolio" className="hero-btn-primary">
                      <span>Lihat Projek</span>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <line x1="5" y1="12" x2="19" y2="12" />
                        <polyline points="12 5 19 12 12 19" />
                      </svg>
                    </a>

                    <a href="#contact" className="hero-btn-secondary">
                      <span>Hubungi Saya</span>
                      <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                      >
                        <line x1="22" y1="2" x2="11" y2="13" />
                        <polygon points="22 2 15 22 11 13 2 9 22 2" />
                      </svg>
                    </a>
                  </div>

                  {/* Baris FIND ME & Ikon Sosial Media */}
                  <div className="hero-find-me-wrap">
                    <span className="hero-find-me-label">FIND ME</span>
                    <div className="hero-social-buttons">
                      <a
                        className="hero-social-icon-btn"
                        href="https://github.com"
                        target="_blank"
                        rel="noreferrer"
                        aria-label="GitHub"
                      >
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
                        </svg>
                      </a>

                      <a
                        className="hero-social-icon-btn"
                        href="https://instagram.com"
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Instagram"
                      >
                        <svg
                          width="18"
                          height="18"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <rect
                            x="2"
                            y="2"
                            width="20"
                            height="20"
                            rx="5"
                            ry="5"
                          />
                          <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                          <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                        </svg>
                      </a>

                      <a
                        className="hero-social-icon-btn"
                        href="https://tiktok.com"
                        target="_blank"
                        rel="noreferrer"
                        aria-label="TikTok"
                      >
                        <svg
                          width="17"
                          height="17"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.9"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="M9 12a4 4 0 1 0 4 4V4a5 5 0 0 0 5 5" />
                        </svg>
                      </a>
                    </div>
                  </div>
                </div>

                {/* Kolom Kanan: Kartu Lanyard 3D & Snippet Kode */}
                <div className="hero-visual scroll-reveal">
                  <section
                    className="lanyard-card-container"
                    aria-label="Interactive 3D Lanyard"
                  >
                    <Lanyard
                      frontImage="/assets/front-card.webp"
                      backImage="/assets/back-card.webp"
                      strapImage="/assets/strap.webp"
                      autoFlip={true}
                    />
                  </section>
                </div>
              </div>
            </section>

            {/* ---------------- BAGIAN ABOUT ME ---------------- */}
            <section className="about-root-section scroll-reveal" id="about">
              <h2 className="section-display-title">About Me</h2>
              <div className="about-container-inner">
                <div className="about-intro">
                  <h2 className="about-title">
                    <span className="about-title-greeting">Halo!</span>
                    <span>Saya Revaldi</span>
                  </h2>
                  <a
                    href="#contact"
                    className="about-action about-action-primary"
                  >
                    Ayo Berkolaborasi
                  </a>
                  <br />
                  <a href="#" className="about-action about-action-secondary">
                    Unduh CV
                  </a>
                </div>

                <div className="about-portrait-stage">
                  <div className="about-portrait-glow" />
                  <i className="about-portrait-orbit" />
                  <i className="about-portrait-orbit about-portrait-orbit-two" />
                  <div className="about-avatar">RE</div>
                  <i className="about-portrait-spark" />
                </div>

                <div className="about-bio">
                  <p>
                    Saya <strong>Fullstack Developer</strong> yang suka
                    membangun produk web dari nol sampai rilis.
                  </p>
                  <p>
                    Nyaman di <strong>frontend</strong>,{" "}
                    <strong>backend</strong>, dan <strong>database</strong> —
                    dengan fokus pada kode yang bersih dan mudah dirawat.
                  </p>
                </div>
              </div>
            </section>

            {/* ---------------- BAGIAN EXPERIENCE ---------------- */}
            <section
              className="experience-section scroll-reveal"
              id="experience"
            >
              <div className="experience-container">
                <h2 className="section-display-title">Experience</h2>

                <div className="experience-columns">
                  {/* Kolom Pekerjaan */}
                  <div className="experience-group">
                    <h2>Pekerjaan</h2>
                    {["Fullstack Developer", "Frontend Developer"].map(
                      (role, i) => (
                        <div
                          key={i}
                          className="experience-card spotlight-card"
                          onMouseMove={(e) =>
                            handleCardMouseMove(e, `exp-w-${i}`)
                          }
                          onMouseLeave={handleCardMouseLeave}
                          style={getSpotlightStyle(`exp-w-${i}`)}
                        >
                          <div className="experience-logo">
                            {i === 0 ? "💼" : "🧑‍💻"}
                          </div>
                          <div className="experience-card-copy">
                            <h3>{role}</h3>
                            <p>{i === 0 ? "Nama Perusahaan" : "Freelance"}</p>
                            <span className="experience-date">
                              {i === 0 ? "2023 — Sekarang" : "2021 — 2023"}
                            </span>
                          </div>
                        </div>
                      )
                    )}
                  </div>

                  {/* Kolom Pendidikan */}
                  <div className="experience-group">
                    <h2>Pendidikan</h2>
                    {["S1 Teknik Informatika", "Sertifikasi Web Developer"].map(
                      (edu, i) => (
                        <div
                          key={i}
                          className="experience-card spotlight-card"
                          onMouseMove={(e) =>
                            handleCardMouseMove(e, `exp-e-${i}`)
                          }
                          onMouseLeave={handleCardMouseLeave}
                          style={getSpotlightStyle(`exp-e-${i}`)}
                        >
                          <div className="experience-logo">
                            {i === 0 ? "🎓" : "📜"}
                          </div>
                          <div className="experience-card-copy">
                            <h3>{edu}</h3>
                            <p>
                              {i === 0 ? "Nama Universitas" : "Nama Lembaga"}
                            </p>
                            <span className="experience-date">
                              {i === 0 ? "2019 — 2023" : "2022"}
                            </span>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </div>

                {/* Statistik Singkat */}
                <div className="experience-stats">
                  {[
                    {
                      icon: "📁",
                      val: "30+",
                      title: "Proyek",
                      desc: "Selesai dikerjakan",
                    },
                    {
                      icon: "⏳",
                      val: "3+",
                      title: "Tahun",
                      desc: "Pengalaman coding",
                    },
                    {
                      icon: "🤝",
                      val: "12+",
                      title: "Klien",
                      desc: "Puas dengan hasilnya",
                    },
                  ].map((stat, i) => (
                    <div
                      key={i}
                      className="experience-stat-card spotlight-card"
                      onMouseMove={(e) => handleCardMouseMove(e, `stat-${i}`)}
                      onMouseLeave={handleCardMouseLeave}
                      style={getSpotlightStyle(`stat-${i}`)}
                    >
                      <div className="experience-stat-top">
                        <span className="experience-stat-icon">
                          {stat.icon}
                        </span>
                        <strong>{stat.val}</strong>
                      </div>
                      <h3>{stat.title}</h3>
                      <p>{stat.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* ---------------- BAGIAN PORTFOLIO ---------------- */}
            <section
              className="portfolio-root-section scroll-reveal"
              id="portfolio"
            >
              <div className="portfolio-container-inner">
                <h2 className="section-display-title">Portfolio</h2>

                {/* Tombol Tab Switcher (Proyek / Skill) */}
                <div
                  className="portfolio-tab-bar"
                  role="tablist"
                  aria-label="Portfolio"
                >
                  <button
                    className={`portfolio-tab-btn${
                      activeTab === "projects" ? " is-active" : ""
                    }`}
                    type="button"
                    onClick={() => setActiveTab("projects")}
                  >
                    Proyek
                  </button>
                  <button
                    className={`portfolio-tab-btn${
                      activeTab === "skills" ? " is-active" : ""
                    }`}
                    type="button"
                    onClick={() => setActiveTab("skills")}
                  >
                    Skill
                  </button>
                </div>

                {/* Tab 1: Daftar Proyek */}
                <div
                  id="tab-projects"
                  className="tab-panel"
                  hidden={activeTab !== "projects"}
                >
                  <div className="portfolio-cards-grid">
                    {[
                      {
                        t: "t1",
                        title: "Platform E-Commerce",
                        desc: "Toko online dengan keranjang, pembayaran, dan dashboard admin.",
                      },
                      {
                        t: "t2",
                        title: "Sistem Manajemen HR",
                        desc: "Absensi, cuti, dan penggajian karyawan dalam satu aplikasi.",
                      },
                      {
                        t: "t3",
                        title: "Aplikasi Chat Real-Time",
                        desc: "Chat dengan room dan pesan langsung memakai WebSocket.",
                      },
                    ].map((proj, i) => (
                      <article
                        key={i}
                        className="portfolio-project-card spotlight-card"
                        onMouseMove={(e) => handleCardMouseMove(e, `proj-${i}`)}
                        onMouseLeave={handleCardMouseLeave}
                        style={getSpotlightStyle(`proj-${i}`)}
                      >
                        <div className={`portfolio-card-thumbnail ${proj.t}`}>
                          🚀
                        </div>
                        <div className="portfolio-card-body">
                          <h3 className="portfolio-card-title">{proj.title}</h3>
                          <p className="portfolio-card-desc">{proj.desc}</p>
                          <a href="#" className="portfolio-details-btn">
                            Lihat Detail
                          </a>
                        </div>
                      </article>
                    ))}
                  </div>
                </div>

                {/* Tab 2: Daftar Skill */}
                <div
                  id="tab-skills"
                  className="tab-panel"
                  hidden={activeTab !== "skills"}
                >
                  <div className="portfolio-skills-grid">
                    {SKILLS.map(([icon, name], i) => (
                      <div
                        key={i}
                        className="portfolio-skill-card spotlight-card"
                        onMouseMove={(e) =>
                          handleCardMouseMove(e, `skill-${i}`)
                        }
                        onMouseLeave={handleCardMouseLeave}
                        style={getSpotlightStyle(`skill-${i}`)}
                      >
                        <div className="portfolio-skill-card-content">
                          <span className="portfolio-skill-mark">{icon}</span>
                          <p className="portfolio-skill-name">{name}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>

            {/* ---------------- BAGIAN CONTACT ---------------- */}
            <section
              className="contact-root-section scroll-reveal"
              id="contact"
            >
              <div className="contact-container-inner">
                <h2 className="section-display-title">Contact</h2>

                <div className="contact-layout">
                  {/* Form Kirim Pesan */}
                  <div className="contact-panel">
                    <h2 className="contact-section-title">Hubungi Saya</h2>
                    <p className="contact-panel-intro">
                      Punya proyek atau ingin berdiskusi? Kirim pesan di sini.
                    </p>
                    <form
                      className="contact-actual-form"
                      id="contactForm"
                      onSubmit={handleSubmit}
                    >
                      <div className="contact-form-field">
                        <label htmlFor="n">Nama</label>
                        <input
                          id="n"
                          name="name"
                          required
                          placeholder="Nama kamu"
                        />
                      </div>
                      <div className="contact-form-field">
                        <label htmlFor="e">Email</label>
                        <input
                          id="e"
                          name="email"
                          type="email"
                          required
                          placeholder="email@kamu.com"
                        />
                      </div>
                      <div className="contact-form-field">
                        <label htmlFor="m">Pesan</label>
                        <textarea
                          id="m"
                          name="message"
                          required
                          placeholder="Tulis pesanmu…"
                        />
                      </div>
                      <button className="contact-submit-btn" type="submit">
                        Kirim Pesan
                      </button>
                      <div className="contact-success-toast" hidden={!toast}>
                        Pesan terkirim. Terima kasih!
                      </div>
                    </form>
                  </div>

                  {/* Kartu Sosial Media & Salin Email */}
                  <div className="contact-panel contact-find-wrap">
                    <h3 className="contact-find-title">Find me on</h3>
                    <div className="contact-social-grid">
                      {[
                        { icon: "🐙", label: "GitHub", sub: "@username" },
                        { icon: "📸", label: "Instagram", sub: "@username" },
                        { icon: "💼", label: "LinkedIn", sub: "/in/username" },
                      ].map((soc, i) => (
                        <a
                          key={i}
                          className="contact-social-card spotlight-card"
                          href="#"
                          onMouseMove={(e) =>
                            handleCardMouseMove(e, `soc-${i}`)
                          }
                          onMouseLeave={handleCardMouseLeave}
                          style={getSpotlightStyle(`soc-${i}`)}
                        >
                          <span className="contact-social-icon-box">
                            {soc.icon}
                          </span>
                          <span className="contact-social-text">
                            <span className="contact-social-label">
                              {soc.label}
                            </span>
                            <span className="contact-social-sub">
                              {soc.sub}
                            </span>
                          </span>
                        </a>
                      ))}
                    </div>

                    <div className="contact-email-card">
                      <span className="contact-email-address">
                        revaldi@email.com
                      </span>
                      <button
                        className="contact-copy-btn"
                        type="button"
                        onClick={copyEmail}
                      >
                        {copyLabel}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </main>

          {/* ================= FOOTER ================= */}
          <footer className="footer-root">
            <div className="footer-container">
              <div className="footer-bottom-row">
                <p className="footer-copyright">
                  © 2026 Revaldi Ermansyah. Semua hak dilindungi.
                </p>
                <button
                  className="footer-back-to-top"
                  type="button"
                  onClick={() =>
                    window.scrollTo({ top: 0, behavior: "smooth" })
                  }
                >
                  Kembali ke atas ↑
                </button>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </>
  );
}

export default App;

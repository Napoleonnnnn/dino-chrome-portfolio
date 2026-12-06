import type { Lang, SpotId } from './store';

/**
 * All copy for the city portfolio, in both languages.
 * Source: Akbar's LinkedIn profile export + old portfolio. Edit freely — this is the single place to update text.
 */

export type T = Record<Lang, string>;

export const UI = {
  role: { id: 'Mahasiswa Teknik Komputer · AI/ML & IoT', en: 'Computer Engineering Student · AI/ML & IoT' },
  place: { id: 'Banda Aceh, Indonesia', en: 'Banda Aceh, Indonesia' },
  hint: { id: 'Klik bangunan untuk menjelajah · seret untuk memutar', en: 'Click a building to explore · drag to rotate' },
  close: { id: 'Tutup', en: 'Close' },
  night: { id: 'Mode malam', en: 'Night mode' },
  day: { id: 'Mode siang', en: 'Day mode' },
  rotate: { id: 'Putar otomatis', en: 'Auto-rotate' },
  fromGithub: { id: 'Dari GitHub', en: 'From GitHub' },
  highlights: { id: 'Sorotan', en: 'Highlights' },
  allRepos: { id: 'Semua repo di GitHub', en: 'All repos on GitHub' },
  reposError: { id: 'Repo GitHub belum bisa dimuat sekarang.', en: "Couldn't load GitHub repos right now." },
  publications: { id: 'Publikasi', en: 'Publications' },
  experience: { id: 'Pengalaman', en: 'Experience' },
  teaching: { id: 'Mengajar & asisten', en: 'Teaching & assisting' },
  education: { id: 'Pendidikan', en: 'Education' },
  awards: { id: 'Penghargaan', en: 'Awards' },
  certs: { id: 'Sertifikasi', en: 'Certifications' },
  moreStories: { id: 'Catatan perjalanan', en: 'Journey notes' },
} satisfies Record<string, T>;

/**
 * Images live in /public/city/. Any file that is missing simply falls back to a styled placeholder,
 * so you can add pictures one by one. Recommended: covers 1600×900, work images 1200×675, logos square PNG.
 */
export const IMG = (name: string) => `/city/${name}`;

/** One accent for the whole site: Acehnese roof-tile terracotta. */
export const ACCENT = '#b5482a';

export const PLACES: Record<SpotId, { name: T; section: T; accent: string; cover: string; tagline: T }> = {
  about: { name: { id: 'Warkop Akbar', en: "Akbar's Coffee Shop" }, section: { id: 'Tentang aku', en: 'About me' }, accent: ACCENT, cover: IMG('cover-about.jpg'), tagline: { id: 'Kopi, kode, dan cerita', en: 'Coffee, code and a story' } },
  skills: { name: { id: 'Bengkel', en: 'Workshop' }, section: { id: 'Keahlian', en: 'Skills' }, accent: ACCENT, cover: IMG('cover-skills.jpg'), tagline: { id: 'Alat yang aku pakai sehari-hari', en: 'The tools I reach for every day' } },
  ai: { name: { id: 'AI Lab', en: 'AI Lab' }, section: { id: 'AI · ML · Deep Learning', en: 'AI · ML · Deep Learning' }, accent: ACCENT, cover: IMG('cover-ai.jpg'), tagline: { id: 'Riset & rekayasa AI', en: 'AI research & engineering' } },
  iot: { name: { id: 'Museum Rumoh Aceh', en: 'Rumoh Aceh Museum' }, section: { id: 'IoT & Embedded', en: 'IoT & Embedded' }, accent: ACCENT, cover: IMG('cover-iot.jpg'), tagline: { id: 'Menghubungkan AI ke dunia nyata', en: 'Bringing AI into the physical world' } },
  journey: { name: { id: 'Kampus USK', en: 'USK Campus' }, section: { id: 'Perjalanan', en: 'Journey' }, accent: ACCENT, cover: IMG('cover-journey.jpg'), tagline: { id: 'Dari Pidie ke Darussalam', en: 'From Pidie to Darussalam' } },
  contact: { name: { id: 'Menara Sinyal', en: 'Signal Tower' }, section: { id: 'Kontak', en: 'Contact' }, accent: ACCENT, cover: IMG('cover-contact.jpg'), tagline: { id: 'Sinyal selalu kuat di sini', en: "The signal's always strong here" } },
};

/* ───────────── About (warkop) ───────────── */

export const ABOUT = {
  intro: {
    id: 'Duduk dulu, kopi sanger-nya sudah siap. Aku Akbar Permana, mahasiswa Teknik Komputer Universitas Syiah Kuala (angkatan 2023, semester 7) dari Banda Aceh.',
    en: "Grab a seat, the sanger coffee's ready. I'm Akbar Permana, a Computer Engineering student at Universitas Syiah Kuala (class of 2023, 7th semester) in Banda Aceh.",
  },
  body: {
    id: 'Aku sedang mendalami AI/ML, terutama computer vision dan deep learning, yang juga jadi topik tugas akhirku, sambil tetap serius di software engineering. Cita-citaku jadi peneliti: menjembatani riset akademik yang inovatif dengan solusi rekayasa yang praktis dan scalable. Di sisi lain, aku juga senang membawa AI ke dunia fisik lewat IoT dan sistem embedded.',
    en: "I'm deepening my expertise in AI/ML, especially computer vision and deep learning, which is also my thesis topic, while staying serious about software engineering. I want to become a researcher: bridging innovative academic research with practical, scalable engineering. On the side, I love bringing AI into the physical world through IoT and embedded systems.",
  },
  stats: [
    { value: '2', label: { id: 'publikasi riset', en: 'research papers' } },
    { value: '5', label: { id: 'peran industri & riset', en: 'industry & research roles' } },
    { value: '4', label: { id: 'peran asisten & tutor', en: 'teaching roles' } },
  ],
  photo: IMG('me.jpg'),
  facts: [
    { id: 'Semester 7 · USK', en: '7th semester · USK' },
    { id: 'Tugas akhir: computer vision', en: 'Thesis: computer vision' },
    { id: 'Terbuka untuk riset & magang', en: 'Open to research & internships' },
  ],
  /** Optional extra photos for a small gallery (e.g. events, lab, community). */
  gallery: [IMG('about-1.jpg'), IMG('about-2.jpg'), IMG('about-3.jpg')],
  langs: { id: 'Bahasa Indonesia (native) · English (professional working)', en: 'Indonesian (native) · English (professional working)' },
};

/* ───────────── Skills (bengkel) ───────────── */

export const SKILLS: { group: T; icon: 'ai' | 'iot' | 'web' | 'net'; items: string[] }[] = [
  { group: { id: 'AI · ML · Deep Learning', en: 'AI · ML · Deep Learning' }, icon: 'ai', items: ['Python', 'Computer Vision', 'Deep Learning', 'Multi-task learning', 'NLP · Sentiment analysis', 'MLOps'] },
  { group: { id: 'IoT & Embedded', en: 'IoT & Embedded' }, icon: 'iot', items: ['ESP32', 'Arduino', 'C++', 'Precision sensors', 'Embedded systems'] },
  { group: { id: 'Software & Web', en: 'Software & Web' }, icon: 'web', items: ['React', 'TypeScript', 'Three.js', 'Node.js', 'PostgreSQL', 'Git & GitHub'] },
  { group: { id: 'Jaringan & Data', en: 'Networking & Data' }, icon: 'net', items: ['Network administration', 'R for data science', 'AWS ML foundations'] },
];

/* ───────────── AI Lab ───────────── */

export interface Work {
  title: T;
  org?: string;
  when?: string;
  body: T;
  tags: string[];
  /** Optional paper / project link. */
  link?: string;
  /** Optional picture (figure, demo photo, poster…). */
  image?: string;
}

export const AI_WORKS: Work[] = [
  {
    title: { id: 'Klasifikasi flat vs hierarkis status & tahap kebuntingan domba', en: 'Flat vs hierarchical classification of sheep pregnancy status & stage' },
    org: 'Publication · First author',
    body: {
      id: 'Studi komparatif pada data yang tidak seimbang, termasuk menangani shortcut dari sesi pengambilan data.',
      en: 'A comparative study under class imbalance, addressing session shortcuts in the data.',
    },
    image: IMG('ai-sheep.jpg'),
    tags: ['Machine Learning', 'Class imbalance', 'Research'],
  },
  {
    title: { id: 'Multi-task learning ikan: spesies & kesegaran dari citra mata', en: 'Leakage-aware multi-task learning for fish species & freshness' },
    org: 'Publication',
    body: {
      id: 'Klasifikasi bersama spesies ikan dan tingkat kesegaran dari citra mata, dengan perhatian khusus pada kebocoran data (leakage) antar split.',
      en: 'Joint classification of fish species and freshness from eye images, with a leakage-aware evaluation design.',
    },
    image: IMG('ai-fish.jpg'),
    tags: ['Deep Learning', 'Computer Vision', 'Multi-task'],
  },
  {
    title: { id: 'Sistem analisis sentimen berita', en: 'News sentiment analysis system' },
    org: 'Diskominsa Aceh',
    when: '2026',
    body: {
      id: 'Magang sebagai AI Software Developer di Pemerintah Provinsi Aceh: memantau opini negatif dari artikel berita memakai pre-trained model.',
      en: 'AI Software Developer intern at the Aceh Provincial Government: monitoring negative opinion in news articles with a pre-trained model.',
    },
    image: IMG('ai-sentiment.jpg'),
    tags: ['NLP', 'Pre-trained models'],
  },
  {
    title: { id: 'Pipeline MLOps produksi di NVIDIA Triton', en: 'Production model-serving pipeline on NVIDIA Triton' },
    org: 'Croptic AI · MLOps Engineer',
    when: 'Feb – Jul 2026',
    body: {
      id: 'Membangun pipeline MLOps end-to-end untuk deploy & serving model computer vision dengan NVIDIA Triton (Docker Compose, gRPC, model repository berversi). Validasi & benchmark otomatis dengan pytest: 12,91 req/detik untuk 1.000 request tanpa error. Monitoring Prometheus, Grafana & Alertmanager dengan alert email otomatis.',
      en: 'Built an end-to-end MLOps pipeline to deploy and serve computer-vision models on NVIDIA Triton (Docker Compose, gRPC, versioned model repository). Automated validation and benchmarking with pytest: 12.91 req/s over 1,000 requests with zero serving errors. Observability with Prometheus, Grafana and Alertmanager, including automated email alerts.',
    },
    image: IMG('ai-mlops.jpg'),
    tags: ['MLOps', 'NVIDIA Triton', 'Docker', 'gRPC', 'Prometheus', 'Grafana'],
  },
];

/* ───────────── IoT museum ───────────── */

export const IOT_WORKS: Work[] = [
  {
    title: { id: 'Smart Kecapi Auto-Tuner', en: 'Smart Kecapi Auto-Tuner' },
    org: 'Telkom University × Museum Aceh',
    when: '2025–2026',
    body: {
      id: 'Memimpin riset & pengembangan penyetel otomatis untuk alat musik tradisional kecapi, berbasis Arduino/ESP32 dan sensor presisi, untuk pelestarian warisan budaya. Didanai Telkom Indonesia lewat hibah kompetisi InnoVillage 2025 dan Letter of Undertaking.',
      en: 'Led R&D of an automatic tuner for the traditional kecapi, built on Arduino/ESP32 and precision sensors, for cultural-heritage preservation. Funded by Telkom Indonesia through the InnoVillage 2025 grant and a Letter of Undertaking.',
    },
    image: IMG('iot-kecapi.jpg'),
    tags: ['ESP32', 'Arduino', 'Sensors', 'Embedded'],
  },
  {
    title: { id: 'Divisi IoT, Seulanga Community', en: 'IoT Division, Seulanga Community' },
    org: 'Seulanga Community',
    when: '2024–2026',
    body: {
      id: 'Komunitas belajar sistem embedded & IoT: eksplorasi hardware dan software lewat proyek kolaboratif, diskusi, dan berbagi ilmu.',
      en: 'A community for learning embedded systems & IoT: exploring hardware and software through collaborative projects, discussions and knowledge sharing.',
    },
    image: IMG('iot-seulanga.jpg'),
    tags: ['IoT', 'Community'],
  },
];

/* ───────────── Journey (campus) ───────────── */

export const EDUCATION: { school: string; degree: T; when: string; note?: T; logo?: string }[] = [
  {
    school: 'Universitas Syiah Kuala',
    degree: { id: 'S1 Teknik Komputer', en: 'B.Eng. Computer Engineering' },
    when: '2023 – 2027',
    note: { id: 'Fokus computer vision · semester 7', en: 'Focused on computer vision · 7th semester' },
    logo: IMG('logo-usk.png'),
  },
  { school: 'MAN 4 Pidie', degree: { id: 'MIPA', en: 'Natural Sciences' }, when: '2020 – 2023', logo: IMG('logo-man4pidie.png') },
];

export const EXPERIENCE: { role: T; org: string; when: string; logo?: string }[] = [
  { role: { id: 'MLOps Engineer', en: 'MLOps Engineer' }, org: 'Croptic AI · Banda Aceh', when: 'Feb – Jul 2026', logo: IMG('logo-croptic.png') },
  { role: { id: 'AI Software Developer (magang)', en: 'AI Software Developer (intern)' }, org: 'Pemerintah Provinsi Aceh · Diskominsa', when: 'Jan – Feb 2026', logo: IMG('logo-diskominsa.png') },
  { role: { id: 'Research & Development Associate', en: 'Research & Development Associate' }, org: 'Telkom University', when: 'Nov 2025 – Apr 2026', logo: IMG('logo-telkom.png') },
  { role: { id: 'Web Maintainer', en: 'Web Maintainer' }, org: 'HIMATEKKOM USK', when: '2026 – sekarang', logo: IMG('logo-himatekkom.png') },
  { role: { id: 'Anggota Divisi IoT', en: 'IoT Division Member' }, org: 'Seulanga Community', when: '2024 – 2026', logo: IMG('logo-seulanga.png') },
];

export const TEACHING: { role: T; org: string; when: string; logo?: string }[] = [
  { role: { id: 'Asisten Pengajar Pemrograman Python', en: 'Python Programming Teaching Assistant' }, org: 'USK', when: '2025 – 2026' },
  { role: { id: 'Asisten Lab Logika Digital', en: 'Digital Logic Lab Assistant' }, org: 'USK', when: '2025' },
  { role: { id: 'Asisten Pengajar MKPK (UP3AI)', en: 'MKPK Teaching Assistant (UP3AI)' }, org: 'USK', when: '2024 – 2026' },
  { role: { id: 'Tutor Kalkulus 1', en: 'Calculus 1 Tutor' }, org: 'HIMATEKKOM USK', when: '2024' },
];

export const AWARDS: T[] = [
  { id: 'TOP 180 InnoVillage 2025', en: 'TOP 180 InnoVillage 2025' },
  { id: 'Peserta GEMASTIK 18', en: 'GEMASTIK 18 participant' },
  { id: 'Peserta ONMIPA 2025 (tingkat universitas)', en: 'ONMIPA 2025 participant (university level)' },
  { id: 'Juara 1 Olimpiade Informatika SMA', en: '1st place, High School Informatics Olympiad' },
  { id: 'Juara 1 Lomba Hifdzil 1 Juz', en: '1st place, 1-Juz Quran Memorization Competition' },
];

export const CERTS = [
  'AWS Academy Graduate — Machine Learning Foundations',
  'Junior Network Administrator (BNSP)',
  'R Fundamental for Data Science',
  'Git Basics with GitHub',
  'Programming (Micro Skill)',
  'Asah — Dicoding × Accenture',
];

/* ───────────── Contact ───────────── */

export const CONTACT = {
  intro: {
    id: 'Sinyalnya kuat di sini. Mau kolaborasi riset, proyek AI/IoT, tawaran kerja, atau sekadar ngobrol? Kirim pesan, aku pasti balas.',
    en: "Signal's strong here. Research collab, an AI/IoT project, a job offer, or just a chat? Send a message — I'll reply.",
  },
  email: 'akpp020405@gmail.com',
  github: 'https://github.com/Napoleonnnnn',
  linkedin: 'https://www.linkedin.com/in/akbarpermana',
  site: 'https://napoleonn.my.id',
  cv: '/Akbar-Permana-CV.pdf',
};

/** Keyword buckets used to sort GitHub repos into the AI Lab or the IoT museum. */
export const REPO_KEYWORDS = {
  ai: ['ai', 'ml', 'machine-learning', 'deep-learning', 'model', 'neural', 'yolo', 'cnn', 'llm', 'nlp', 'vision', 'classification', 'classifier', 'tensorflow', 'pytorch', 'keras', 'predict', 'detection', 'sentiment', 'dataset'],
  iot: ['iot', 'esp32', 'esp8266', 'arduino', 'sensor', 'mqtt', 'embedded', 'raspberry', 'firmware', 'microcontroller', 'monitoring', 'blynk', 'node-red', 'kecapi', 'tuner'],
};

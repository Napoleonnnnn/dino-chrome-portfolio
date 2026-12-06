import type { Lang, SpotId } from './store';

/**
 * All copy for the city portfolio, in both languages.
 * Source: Akbar's LinkedIn profile export + old portfolio. Edit freely — this is the single place to update text.
 */

export type T = Record<Lang, string>;

export const UI = {
  role: { id: 'Mahasiswa Teknik Komputer · AI/ML & IoT', en: 'Computer Engineering Student · AI/ML & IoT' },
  place: { id: 'Banda Aceh, Indonesia', en: 'Banda Aceh, Indonesia' },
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
  about: { name: { id: 'Poncut Warkop', en: 'Poncut Warkop' }, section: { id: 'Tentang aku', en: 'About me' }, accent: ACCENT, cover: IMG('cover-about.jpg'), tagline: { id: 'Kopi, kode, dan cerita', en: 'Coffee, code and a story' } },
  skills: { name: { id: 'Bengkel Cipta Utama', en: 'Cipta Utama Workshop' }, section: { id: 'Keahlian', en: 'Skills' }, accent: ACCENT, cover: IMG('cover-skills.jpg'), tagline: { id: 'Alat yang aku pakai sehari-hari', en: 'The tools I reach for every day' } },
  ai: { name: { id: 'AI Lab', en: 'AI Lab' }, section: { id: 'AI · ML · Deep Learning', en: 'AI · ML · Deep Learning' }, accent: ACCENT, cover: IMG('cover-ai.jpg'), tagline: { id: 'Riset & rekayasa AI', en: 'AI research & engineering' } },
  iot: { name: { id: 'Museum Aceh', en: 'Museum Aceh' }, section: { id: 'IoT & Embedded', en: 'IoT & Embedded' }, accent: ACCENT, cover: IMG('cover-iot.jpg'), tagline: { id: 'Menghubungkan AI ke dunia nyata', en: 'Bringing AI into the physical world' } },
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
    { id: 'IPK 3,81/4', en: 'GPA 3.81/4' },
    { id: 'Tugas akhir: computer vision', en: 'Thesis: computer vision' },
    { id: 'Terbuka untuk riset & magang', en: 'Open to research & internships' },
  ],
  /** Optional extra photos for a small gallery (e.g. events, lab, community). */
  gallery: [IMG('about-1.jpg'), IMG('about-2.jpg'), IMG('about-3.jpg')],
  langs: { id: 'Bahasa Indonesia (native) · English (B2, EF SET)', en: 'Indonesian (native) · English (B2, EF SET)' },
};

/* ───────────── Skills (bengkel) ───────────── */

export const SKILLS: { group: T; icon: 'ai' | 'iot' | 'web' | 'net'; items: string[] }[] = [
  { group: { id: 'AI · ML · Deep Learning', en: 'AI · ML · Deep Learning' }, icon: 'ai', items: ['Python', 'Computer Vision', 'Deep Learning', 'Multi-task learning', 'NLP · IndoBERT', 'LLM · RAG', 'MLOps'] },
  { group: { id: 'IoT & Embedded', en: 'IoT & Embedded' }, icon: 'iot', items: ['ESP32', 'Arduino', 'C++', 'Precision sensors', 'Embedded systems', 'Digital logic · Proteus'] },
  { group: { id: 'Software & Web', en: 'Software & Web' }, icon: 'web', items: ['React', 'Next.js', 'TypeScript', 'Three.js', 'Node.js', 'Flask', 'PHP', 'PostgreSQL', 'Git & GitHub'] },
  { group: { id: 'Networking & Data', en: 'Networking & Data' }, icon: 'net', items: ['Network administration', 'Data engineering (AWS)', 'Data science', 'R'] },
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
    title: { id: 'A Comparative Study of Flat and Hierarchical Classification of Sheep Pregnancy Status and Stage under Class Imbalance and Session Shortcuts', en: 'A Comparative Study of Flat and Hierarchical Classification of Sheep Pregnancy Status and Stage under Class Imbalance and Session Shortcuts' },
    org: '4th ICoABCD 2026 (IEEE) · First author',
    when: 'Dec 2026',
    body: {
      id: 'Studi komparatif pada data yang tidak seimbang, termasuk menangani shortcut dari sesi pengambilan data.',
      en: 'A comparative study under class imbalance, addressing session shortcuts in the data.',
    },
    image: IMG('ai-sheep.jpg'),
    tags: ['Machine Learning', 'Class imbalance', 'Research'],
  },
  {
    title: { id: 'Leakage-Aware Multi-Task Learning for Joint Fish Species and Freshness Classification from Eye Images', en: 'Leakage-Aware Multi-Task Learning for Joint Fish Species and Freshness Classification from Eye Images' },
    org: '4th ICoABCD 2026 (IEEE) · Co-author',
    when: 'Dec 2026',
    body: {
      id: 'Klasifikasi bersama spesies ikan dan tingkat kesegaran dari citra mata, dengan perhatian khusus pada kebocoran data (leakage) antar split.',
      en: 'Joint classification of fish species and freshness from eye images, with a leakage-aware evaluation design.',
    },
    image: IMG('ai-fish.jpg'),
    tags: ['Deep Learning', 'Computer Vision', 'Multi-task'],
  },
  {
    title: { id: 'Aceh Government Sentiment Analysis System', en: 'Aceh Government Sentiment Analysis System' },
    org: 'Diskominsa Aceh',
    when: '2026',
    body: {
      id: 'Pipeline NLP lokal untuk memantau opini negatif di berita Aceh: stopword yang dibangun dari data, analisis batch dengan Llama-3 lewat Groq API, backend PostgreSQL untuk manajemen artikel, dan dashboard Next.js untuk tren sentimen per media.',
      en: 'A localized NLP pipeline that monitors negative opinion in Aceh news: data-driven stopwords, batch analysis with Llama-3 via the Groq API, a PostgreSQL backend for article management and a Next.js dashboard showing sentiment trends per outlet.',
    },
    image: IMG('ai-sentiment.jpg'),
    tags: ['NLP', 'Llama-3', 'Groq', 'PostgreSQL', 'Next.js'],
  },
  {
    title: { id: 'Production Model-Serving Pipeline on NVIDIA Triton', en: 'Production Model-Serving Pipeline on NVIDIA Triton' },
    org: 'Croptic AI · AI/ML Engineer',
    when: 'Feb – Jun 2026',
    body: {
      id: 'Membangun pipeline MLOps end-to-end untuk deploy & serving model computer vision dengan NVIDIA Triton (Docker Compose, gRPC, model repository berversi). Validasi & benchmark otomatis dengan pytest: 12,91 req/detik untuk 1.000 request tanpa error. Monitoring Prometheus, Grafana & Alertmanager dengan alert email otomatis.',
      en: 'Built an end-to-end MLOps pipeline to deploy and serve computer-vision models on NVIDIA Triton (Docker Compose, gRPC, versioned model repository). Automated validation and benchmarking with pytest: 12.91 req/s over 1,000 requests with zero serving errors. Observability with Prometheus, Grafana and Alertmanager, including automated email alerts.',
    },
    image: IMG('ai-mlops.jpg'),
    tags: ['MLOps', 'NVIDIA Triton', 'Docker', 'gRPC', 'Prometheus', 'Grafana'],
  },
  {
    title: { id: 'PATANI AI: RAG Assistant for Agriculture', en: 'PATANI AI: RAG Assistant for Agriculture' },
    org: 'GEMASTIK 18 · Software Engineering',
    when: 'Aug – Nov 2025',
    body: {
      id: 'LLM dengan retrieval-augmented generation dari dokumen agronomi, panduan budidaya, dan data lapangan, untuk diagnosis tanaman, rekomendasi perawatan, dan pendukung keputusan petani. API Python, web Flask, dan PostgreSQL sebagai basis pengetahuan.',
      en: 'An LLM with retrieval-augmented generation over agronomy documents, cultivation guides and field data, for plant diagnosis, care recommendations and decision support for farmers. Python API, Flask web UI and PostgreSQL as the knowledge base.',
    },
    tags: ['RAG', 'LLM', 'Python', 'Flask', 'PostgreSQL'],
  },
  {
    title: { id: 'Napoleon TRANSCRIPT: Real-time Tab Audio Transcription with IndoBERT', en: 'Napoleon TRANSCRIPT: Real-time Tab Audio Transcription with IndoBERT' },
    org: 'Chrome extension',
    when: 'Sep – Dec 2025',
    body: {
      id: 'Ekstensi Chrome yang menangkap audio tab dan menampilkan transkrip live yang bisa digeser. Pengenalan suara bahasa Indonesia lewat Web Speech API, lalu diperbaiki pipeline berbasis IndoBERT.',
      en: 'A Chrome extension that captures tab audio and shows a live, draggable transcript. Indonesian speech recognition via the Web Speech API, cleaned up by an IndoBERT-powered repair pipeline.',
    },
    tags: ['IndoBERT', 'Speech', 'Chrome extension'],
  },
];

/* ───────────── IoT museum ───────────── */

export const IOT_WORKS: Work[] = [
  {
    title: { id: 'Smart Kecapi Auto-Tuner', en: 'Smart Kecapi Auto-Tuner' },
    org: 'Telkom University × Museum Aceh',
    when: 'Sep 2025 – Apr 2026',
    body: {
      id: 'Memimpin R&D penyetel otomatis kecapi berbasis Arduino/ESP32 di Museum Aceh, dirancang inklusif agar musisi dan pelajar tunanetra bisa bermain kecapi: umpan balik visual, audio, dan haptik, dengan akurasi penyetelan 90%. Didanai Telkom Indonesia lewat hibah InnoVillage 2025 dan Letter of Undertaking.',
      en: 'Led R&D of an Arduino/ESP32 kecapi auto-tuner at Museum Aceh, designed inclusively so blind and visually impaired musicians and students can play: visual, audio and haptic feedback, with 90% tuning accuracy. Funded by Telkom Indonesia through the InnoVillage 2025 grant and a Letter of Undertaking.',
    },
    image: IMG('iot-kecapi.jpg'),
    tags: ['ESP32', 'Arduino', 'Haptics', 'Inclusive design', 'Embedded'],
  },
  {
    title: { id: 'IoT Division, Seulanga Community', en: 'IoT Division, Seulanga Community' },
    org: 'Seulanga Community',
    when: '2024–2026',
    body: {
      id: 'Komunitas belajar sistem embedded & IoT: eksplorasi hardware dan software lewat proyek kolaboratif, diskusi, dan berbagi ilmu.',
      en: 'A community for learning embedded systems & IoT: exploring hardware and software through collaborative projects, discussions and knowledge sharing.',
    },
    image: IMG('iot-seulanga.jpg'),
    tags: ['IoT', 'Community'],
  },
  {
    title: { id: 'Plant Monitoring System with Sensor Data Visualization', en: 'Plant Monitoring System with Sensor Data Visualization' },
    org: 'USK',
    when: 'May – Jun 2024',
    body: {
      id: 'Aplikasi GUI yang mengambil data sensor real-time (suhu, kelembapan, nutrisi tanah) dari API, menyimpannya di SQLite, dan menampilkan grafik interaktif. Dibangun dengan Python, Tkinter, dan Matplotlib.',
      en: 'A GUI app that pulls real-time sensor data (temperature, humidity, soil nutrients) from an API, stores it in SQLite and plots it interactively. Built with Python, Tkinter and Matplotlib.',
    },
    tags: ['Sensors', 'Python', 'SQLite', 'Matplotlib'],
  },
];

/* ───────────── Journey (campus) ───────────── */

export const EDUCATION: { school: string; degree: T; when: string; note?: T; logo?: string }[] = [
  {
    school: 'Universitas Syiah Kuala',
    degree: { id: 'S1 Teknik Komputer', en: 'B.Eng. Computer Engineering' },
    when: '2023 – 2027',
    note: { id: 'Fokus computer vision · IPK 3,81/4', en: 'Focused on computer vision · GPA 3.81/4' },
    logo: IMG('logo-usk.png'),
  },
  { school: 'MAN 4 Pidie', degree: { id: 'MIPA', en: 'Natural Sciences' }, when: '2020 – 2023', logo: IMG('logo-man4pidie.png') },
];

export const EXPERIENCE: { role: T; org: string; when: string; logo?: string; desc?: T }[] = [
  {
    role: { id: 'AI/ML Engineer (Intern)', en: 'AI/ML Engineer (Intern)' },
    org: 'Croptic AI · Banda Aceh',
    when: 'Feb – Jun 2026',
    logo: IMG('logo-croptic.png'),
    desc: { id: 'Deploy & serving model computer vision di NVIDIA Triton, plus monitoring Prometheus/Grafana.', en: 'Deploying and serving computer-vision models on NVIDIA Triton, with Prometheus/Grafana monitoring.' },
  },
  {
    role: { id: 'AI Software Developer (Intern)', en: 'AI Software Developer (Intern)' },
    org: 'Pemerintah Provinsi Aceh · Diskominsa',
    when: 'Jan – Feb 2026',
    logo: IMG('logo-diskominsa.png'),
    desc: { id: 'Sistem analisis sentimen untuk memantau opini negatif di artikel berita, memakai pre-trained model.', en: 'Sentiment-analysis system that monitors negative opinion in news articles using a pre-trained model.' },
  },
  {
    role: { id: 'Research & Development Associate', en: 'Research & Development Associate' },
    org: 'Telkom University · remote',
    when: 'Nov 2025 – Apr 2026',
    logo: IMG('logo-telkom.png'),
    desc: { id: 'Memimpin R&D Smart Kecapi Auto-Tuner bersama Museum Aceh, didanai hibah InnoVillage 2025.', en: 'Led R&D of the Smart Kecapi Auto-Tuner with Museum Aceh, funded by an InnoVillage 2025 grant.' },
  },
  {
    role: { id: 'Web Maintainer', en: 'Web Maintainer' },
    org: 'HIMATEKKOM USK',
    when: 'Apr 2026 – sekarang',
    logo: IMG('logo-himatekkom.png'),
    desc: { id: 'Mengelola website resmi himpunan: konten dan perbaikan UI/UX.', en: "Maintaining the association's official website: content and UI/UX improvements." },
  },
  {
    role: { id: 'Internet of Things Division Member', en: 'Internet of Things Division Member' },
    org: 'Seulanga Community',
    when: 'Jun 2024 – Jan 2026',
    logo: IMG('logo-seulanga.png'),
    desc: { id: 'Belajar dan membangun proyek embedded & IoT (ESP32, C++) bersama komunitas.', en: 'Learning and building embedded & IoT projects (ESP32, C++) with the community.' },
  },
];

export const TEACHING: { role: T; org: string; when: string; logo?: string; desc?: T }[] = [
  {
    role: { id: 'Python Programming Teaching Assistant', en: 'Python Programming Teaching Assistant' },
    org: 'USK',
    when: 'Jan 2025 – Jan 2026',
    desc: { id: 'Menjelaskan materi, membantu tugas, dan memandu sesi tanya jawab mata kuliah pemrograman.', en: 'Explaining material, helping with assignments and running Q&A sessions for the programming course.' },
  },
  {
    role: { id: 'Digital Logic Laboratory Assistant', en: 'Digital Logic Laboratory Assistant' },
    org: 'USK',
    when: 'Feb – Jun 2025',
    desc: { id: 'Praktikum gerbang logika dan simulasi rangkaian dengan Proteus.', en: 'Lab sessions on logic gates and circuit simulation in Proteus.' },
  },
  {
    role: { id: 'UP3AI · MKPK Teaching Assistant', en: 'UP3AI · MKPK Teaching Assistant' },
    org: 'USK',
    when: 'Jun 2024 – Dec 2026',
    desc: { id: 'Membimbing 15 mahasiswa baru dalam baca Al-Quran, praktik ibadah, dan pembinaan akhlak.', en: 'Mentoring 15 first-year students in Quran reading, worship practice and character development.' },
  },
  {
    role: { id: 'Mathematics Tutor (Calculus 1)', en: 'Mathematics Tutor (Calculus 1)' },
    org: 'HIMATEKKOM USK',
    when: 'Jun – Dec 2024',
    desc: { id: 'Mengajar dan mengatur sesi belajar Kalkulus 1 untuk mahasiswa.', en: 'Teaching and organising Calculus 1 study sessions.' },
  },
];

export const AWARDS: { title: T; by: string; when: string }[] = [
  { title: { id: 'Finalis Online Asia Agrokomplex Student Competition (Essay)', en: 'Finalist, Online Asia Agrokomplex Student Competition (Essay)' }, by: 'Universitas Brawijaya', when: 'Nov 2026' },
  { title: { id: 'Lolos seleksi internal PKM Karsa Cipta', en: 'Passed internal selection, PKM Karsa Cipta' }, by: 'Universitas Syiah Kuala', when: 'Apr 2026' },
  { title: { id: 'TOP 180 InnoVillage 2025', en: 'TOP 180 InnoVillage 2025' }, by: 'Telkom University', when: 'Nov 2025' },
  { title: { id: 'Peserta GEMASTIK 18 (Competitive Programming & Software Engineering)', en: 'GEMASTIK 18 participant (Competitive Programming & Software Engineering)' }, by: 'GEMASTIK', when: 'Oct 2025' },
  { title: { id: 'Peserta ONMIPA 2025 bidang Matematika (tingkat universitas)', en: 'ONMIPA 2025 participant, Mathematics (university level)' }, by: 'ONMIPA USK', when: 'Jan 2025' },
  { title: { id: 'Juara 1 Hifdzil 1 Juz', en: '1st place, 1-Juz Quran Memorization' }, by: 'MTQM Fakultas Teknik USK', when: 'Sep 2024' },
  { title: { id: 'Juara 1 Olimpiade Informatika SMA', en: '1st place, High School Informatics Olympiad' }, by: 'Universitas Jabal Ghafur', when: 'Feb 2023' },
]

export const CERTS = [
  'AWS Academy Graduate — Machine Learning Foundations',
  'AWS Academy Graduate — Data Engineering',
  'Junior Network Administrator (BNSP)',
  'Junior Web Developer — Digital Talent Scholarship',
  'Introduction to Data Science — Digital Talent Scholarship',
  'English Proficiency B2 — EF SET',
  'AI Basics — Dicoding',
  'Programming Logic 101 — Dicoding',
  'Git Basics with GitHub — Dicoding',
  'R Fundamental for Data Science',
  'Asah — Dicoding × Accenture',
]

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

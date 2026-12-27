/**
 * Every word on the site, in English and Indonesian.
 * Edit text here; the page layout lives in src/components/Home.astro.
 * Paper titles, project names and job titles stay in English in both languages.
 */

export type Lang = 'en';

export const LINKS = {
  email: 'akpp020405@gmail.com',
  linkedin: 'https://www.linkedin.com/in/akbarpermana',
  github: 'https://github.com/Napoleonnnnn',
  cv: '/Akbar-Permana-CV.pdf',
  croptic: 'https://www.croptic.co/',
};

const VENUE = 'Presented, 4th ICoABCD 2026 (IEEE), Yogyakarta';

export const CONTENT = {
  en: {
    meta: {
      title: 'Akbar Permana: Computer Engineer, Computer Vision',
      description:
        'Computer engineering student at Universitas Syiah Kuala working on reliable computer vision: shortcut learning, data leakage and model deployment.',
    },
    nav: { research: 'Research', experience: 'Experience', impact: 'Projects', contact: 'Contact' },
    hero: {
      statement: [
        'I\'m a computer engineer who builds AI and hardware that ',
        'hold up outside the lab',
        ', from computer-vision research to devices tested in the field.',
      ],
      facts: [
        { k: 'Studying', v: 'B.Eng. Computer Engineering, Universitas Syiah Kuala', note: 'GPA 3.83 / 4' },
        { k: 'Research', v: '2 IEEE conference papers, 1 as first author', note: '2 journal papers in progress' },
        { k: 'Focus', v: 'Computer vision · ML evaluation · MLOps' },
      ],
      photoAlt: 'Portrait of Akbar Permana',
      select: {
        me: { label: 'Akbar Permana', note: 'Computer engineer', href: '#contact' },
        research: { label: 'Research', note: '2 IEEE conference papers', href: '#research' },
        experience: { label: 'Experience', note: '2 AI internships', href: '#experience' },
        projects: { label: 'Projects', note: 'Smart Kecapi · Elexea', href: '#impact' },
        cv: { label: 'CV', note: 'Download PDF', href: '/Akbar-Permana-CV.pdf' },
      },
    },
    journals: 'Also in progress: 2 journal papers.',
    authorCert: 'Certificate of authorship',
    sections: { research: 'Research', experience: 'Experience', impact: 'Projects & Impact', more: 'Teaching & Credentials' },
    papers: [
      {
        role: 'First author',
        venue: VENUE,
        status: 'Proceedings to appear',
        title:
          'A Comparative Study of Flat and Hierarchical Classification of Sheep Pregnancy Status and Stage under Class Imbalance and Session Shortcuts',
        authors: ['A. Permana', 'A. Afnan', 'K. Muchtar', 'M. Ghufran'],
        finding:
          'Showed that a baseline using only the capture date already reaches 70.1% accuracy, exposing shortcut learning in the data, and that under grouped cross-validation flat and hierarchical deep classifiers are statistically tied (78.2% vs 74.9%).',
        tags: ['Shortcut learning', 'Hierarchical classification', 'Grouped cross-validation', 'Class imbalance'],
        figure: 'sheep',
        cert: 'author-sheep',
        figAlt: 'Grad-CAM heatmaps of the flat and hierarchical classifiers for one image of each class',
        figCaption: 'Grad-CAM: where the flat (middle row) and hierarchical (bottom row) models look.',
      },
      {
        role: 'Co-author',
        venue: VENUE,
        status: 'Proceedings to appear',
        title: 'Leakage-Aware Multi-Task Learning for Joint Fish Species and Freshness Classification from Eye Images',
        authors: ['M. Ghufran', 'A. Afnan', 'K. Muchtar', 'A. Permana'],
        finding:
          'Showed that a standard image-level split leaks near-duplicates into 31.4% of the test set and inflates macro F1 on the harder task by about five points, and that conditioning one task head on the other closes 77% of the gap to a flat joint classifier.',
        tags: ['Data leakage', 'Multi-task learning', 'Group-level splitting', 'EfficientNetV2'],
        figure: 'fish',
        cert: 'author-fish',
        figAlt: 'Freshness confusion matrix and Grad-CAM maps for the species and freshness heads on one eye image',
        figCaption: 'Freshness confusion matrix, and Grad-CAM for the species and freshness heads.',
      },
    ],
    jobs: [
      {
        org: 'Croptic AI',
        href: LINKS.croptic,
        role: 'AI/ML Engineer (Intern)',
        when: 'Feb – Jun 2026 · Aceh',
        about: 'An Acehnese startup that monitors oil-palm plantations with drone imagery and AI.',
        stats: [],
        points: [
          'Built an end-to-end pipeline to deploy and serve computer-vision models on NVIDIA Triton: Docker Compose, gRPC and a versioned model repository.',
          'Automated validation and benchmarking with pytest.',
          'Set up observability with Prometheus, Grafana and Alertmanager, including email alerts.',
        ],
      },
      {
        org: 'Diskominsa, Aceh Government',
        href: '',
        role: 'AI Software Developer (Intern)',
        when: 'Jan – Feb 2026 · Banda Aceh',
        about: '',
        stats: [],
        points: [
          'Built a sentiment-analysis system that monitors negative opinion about the provincial government in Aceh news.',
          'Localized NLP pipeline with data-driven stopwords and batch analysis by Llama-3 via the Groq API.',
          'PostgreSQL backend for article management and a Next.js dashboard of sentiment trends per outlet.',
        ],
      },
    ],
    impact: {
      meta: 'Project lead · Funded by Telkom Indonesia · InnoVillage 2025, Disability category, Top 180',
      title: 'Smart Kecapi: helping blind musicians tune and play a traditional Acehnese instrument',
      body: 'I led the R&D of an auto-tuner with Museum Aceh so blind musicians can tune and play the kecapi on their own: instead of reading a display, players get audio and haptic feedback on the pitch, with 90% tuning accuracy.',
      href: 'https://www.instagram.com/p/DZHVX-IkyOf/?img_index=5',
      photoAlt: 'The Smart Kecapi team in InnoVillage vests, holding the tuner prototype and a kecapi',
      caption: 'The team on a field visit, with the tuner prototype and a kecapi.',
    },
    elexea: {
      meta: 'Founder & CEO · Capstone project, team of 4 · Field-tested in Ulee Lheue · Dec 2026',
      title: 'Elexea: watching over a seawater battery that powers remote marine sensors',
      body: 'Seawater cells are cheap and safe, but each one can collapse as its electrodes polarise. We built an 8-cell prototype around an ESP32-C3 that measures every cell, deep-sleeps between readings to save power, and sends the data to Firebase. We tested it on site at a floating fish-cage farm in Ulee Lheue, Banda Aceh. The web dashboard diagnoses each cell and recommends maintenance: in a live test on a 3.28 V pack it picked out the three weak cells. Automatic cell rotation is the next step.',
      photoAlt: 'The finished Elexea unit: a black enclosure with the elexea logo on top of a glass tank divided into seawater cells',
      insideAlt: 'Inside the Elexea enclosure: the ESP32-C3, sensor boards and wiring on perfboard',
      dashAlt: 'Elexea dashboard during a live test: 3.28 V pack, eight cells with three marked weak, water temperature 26.8 °C',
      chartAlt: 'Elexea dashboard chart of the voltage of each cell over time',
      caption: 'The finished unit, its electronics, and the dashboard during a live test.',
      href: 'https://elexea-app.vercel.app/',
    },
    teaching: {
      label: 'Teaching',
      items: [
        { text: 'Python Programming Teaching Assistant', year: '2025–2026' },
        { text: 'Digital Logic Laboratory Assistant', year: '2025' },
        { text: 'Calculus 1 Tutor', year: '2024' },
        { text: 'Mentor to 15 first-year students, UP3AI', year: '2024–2026' },
      ],
    },
    certs: {
      label: 'Certifications',
      items: [
        { text: 'Junior Network Administrator, BNSP', year: '2025', cert: 'bnsp-jna' },
        { text: 'English B2 (53/100), EF SET', year: '2026', cert: 'efset' },
      ],
    },
    awards: {
      label: 'Awards',
      items: [
        { text: 'Finalist, Asia Agrokomplex Student Competition', year: '2026', cert: 'agrokomplex' },
        { text: 'Top 180 nationwide, Telkom InnoVillage (funded)', year: '2025', cert: 'innovillage' },
        { text: '1st place, High School Informatics Olympiad', year: '2023', cert: 'olympiad' },
      ],
    },
    footer: { line: ['Supervising, hiring,', 'or just ', 'curious?'], cv: 'CV' },
  },

} as const;

// Raw content for the local adapter. Only `../local.ts` may import this.
export const works = [
  // 2026
  {
    description:
      'Event app for DevFest Semarang attendees and organisers. Attendees get their ticket, a QR code that changes every 30 seconds for check-in, the rundown, track selection and a networking feature that groups people with shared interests. Organisers run gate check-in, forms and timed networking rounds from an admin panel.',
    images: [
      '/images/works/gdg-semarang-app-1.webp',
      '/images/works/gdg-semarang-app-2.webp',
      '/images/works/gdg-semarang-app-3.webp',
      '/images/works/gdg-semarang-app-4.webp',
    ],
    techStack: ['React', 'Vite', 'Hono', 'Bun', 'PostgreSQL', 'DrizzleORM', 'Redis', 'Docker'],
    title: 'GDG Semarang App',
    client: 'GDG Semarang',
    year: '2026',
    category: 'Web, Mobile',
    participation: 'Full-Stack Developer',
    url: 'https://app.gdgsemarang.com',
  },
  // 2025
  {
    description:
      'Document management system for Faculty of Science and Mathematics at Diponegoro University with workflow automation and digital archives.',
    techStack: ['Next.js', 'Hono', 'Turborepo', 'TypeScript'],
    title: 'DMS - FSM Undip',
    client: 'Fakultas Sains dan Matematika Universitas Diponegoro',
    year: '2025',
    category: 'Web',
    participation: 'Full-Stack Developer',
  },
  {
    description: 'Web font platform built as a Turborepo monorepo with Next.js.',
    techStack: ['Next.js', 'Turborepo', 'TypeScript', 'TailwindCSS'],
    title: 'Zingfont',
    client: 'Zingfont',
    year: '2025',
    category: 'Web',
    participation: 'Lead Developer',
  },
  {
    description:
      'Landing page for a creative agency, built in WordPress with the Bricks page builder.',
    techStack: ['WordPress', 'Bricks Editor'],
    title: 'Creatype Studio Landing Page',
    client: 'Creatype Studio',
    year: '2025',
    category: 'Web',
    participation: 'Frontend Developer',
  },
  {
    description:
      'Marketing landing page for AI platform with responsive design and interactive elements.',
    images: [
      'https://bucket.bhsk.dev/dm20-ai-landing-1.png',
      'https://bucket.bhsk.dev/dm20-ai-landing-2.png',
      'https://bucket.bhsk.dev/dm20-ai-landing-3.png',
    ],
    techStack: ['HTML', 'TailwindCSS', 'JavaScript'],
    title: 'DM20.AI Landing Page',
    client: 'DirectMail 2.0',
    year: '2025',
    category: 'Web',
    participation: 'Frontend Developer',
  },
  {
    description:
      'Progressive web app for a cryptocurrency exchange, with live market data and wallet integration.',
    images: [
      'https://bucket.bhsk.dev/nommia-pwa-1.png',
      'https://bucket.bhsk.dev/nommia-pwa-2.png',
      'https://bucket.bhsk.dev/nommia-pwa-3.png',
    ],
    techStack: ['Vite', 'TailwindCSS', 'Shadcn UI', 'TypeScript'],
    title: 'Nommia PWA/Mobile Web App',
    client: 'Nommia',
    year: '2025',
    category: 'Mobile',
    participation: 'Full-Stack Developer',
  },
  {
    description:
      'Desktop web application for cryptocurrency exchange featuring advanced trading charts, order management, and portfolio tracking.',
    images: [
      'https://bucket.bhsk.dev/nommia-web-1.png',
      'https://bucket.bhsk.dev/nommia-web-2.png',
      'https://bucket.bhsk.dev/nommia-web-3.png',
    ],
    techStack: ['Vite', 'TailwindCSS', 'Shadcn UI', 'TypeScript'],
    title: 'Nommia Desktop Web App',
    client: 'Nommia',
    year: '2025',
    category: 'Web',
    participation: 'Full-Stack Developer',
  },
  {
    description:
      'Customizable LLM-powered executive decision support system integrating multiple expert modules for finance, HR, strategy, and legal guidance.',
    images: [
      'https://bucket.bhsk.dev/ai4ceo-1.png',
      'https://bucket.bhsk.dev/ai4ceo-2.png',
      'https://bucket.bhsk.dev/ai4ceo-3.png',
    ],
    techStack: ['Nextjs', 'React', 'Typescript', 'TailwindCSS', 'Vercel', 'Supabase', 'OpenAI'],
    title: 'AI4CEO',
    client: 'AI4CEO',
    year: '2025',
    category: 'Web',
    url: 'https://app.ai4.ceo/login',
    highlighted: true,
  },
  {
    description:
      'Omnichannel marketing platform for order management with multi-channel integration, real-time inventory tracking, and automated workflow processing.',
    images: [
      'https://bucket.bhsk.dev/delovery-order-1.png',
      'https://bucket.bhsk.dev/delovery-order-2.png',
    ],
    techStack: ['Next.js', 'React', 'TypeScript', 'TailwindCSS', 'Supabase', 'Stripe'],
    title: "Delovery's Omnichannel Marketing Order Platform",
    client: 'Delovery',
    year: '2025',
    category: 'Web',
  },
  {
    description:
      'Unified customer communication hub integrating multiple messaging channels with Chatwoot for centralized customer support and engagement.',
    images: [
      'https://bucket.bhsk.dev/delovery-chatpanel-1.png',
      'https://bucket.bhsk.dev/delovery-chatpanel-2.png',
    ],
    techStack: [
      'Next.js',
      'React',
      'TypeScript',
      'Chatwoot',
      'Custom Modifications',
      'TailwindCSS',
    ],
    title: "Delovery's Omnichannel Marketing Chatpanel",
    client: 'Delovery',
    year: '2025',
    category: 'Web',
  },
  {
    description:
      'AI-powered WhatsApp chatbot for automated customer interactions, lead qualification, and 24/7 business communication support.',
    images: ['https://bucket.bhsk.dev/delovery-chatbot-1.png'],
    techStack: [
      'Node.js',
      'Express',
      'TypeScript',
      'WhatsApp Business API',
      'OpenAI',
      'PostgreSQL',
    ],
    title: "Delovery's Omnichannel Marketing Chatbot",
    client: 'Delovery',
    year: '2025',
    category: 'AI, Automation',
    highlighted: true,
  },
  {
    description:
      'Security patrol system for campus guards, with live location tracking, incident reports and a companion mobile app.',
    images: [
      'https://bucket.bhsk.dev/patroli-satpam-1.png',
      'https://bucket.bhsk.dev/patroli-satpam-2.png',
      'https://bucket.bhsk.dev/patroli-satpam-3.png',
    ],
    techStack: [
      'Nextjs',
      'React',
      'Typescript',
      'TailwindCSS',
      'Vercel',
      'PrismaORM',
      'PostgreSQL',
      'Flutter',
    ],
    title: 'Patroli Satpam',
    client: 'Universitas Diponegoro',
    year: '2025',
    category: 'Web, Mobile',
  },
  {
    description:
      'Official website of Baleharjo Village, with village information, public services and announcements.',
    images: ['https://bucket.bhsk.dev/baleharjo-1.png', 'https://bucket.bhsk.dev/baleharjo-2.png'],
    techStack: [
      'Nextjs',
      'React',
      'Typescript',
      'TailwindCSS',
      'Vercel',
      'DrizzleORM',
      'PostgreSQL',
    ],
    title: 'Baleharjo Village Web Profile',
    client: 'Baleharjo Village',
    year: '2025',
    category: 'Web',
  },
  {
    description:
      'Web-based dashboard for restaurant point of sales with real-time order management, analytics, and administrative controls.',
    images: [
      'https://bucket.bhsk.dev/alaise-dashboard-1.png',
      'https://bucket.bhsk.dev/alaise-dashboard-2.png',
      'https://bucket.bhsk.dev/alaise-dashboard-3.png',
      'https://bucket.bhsk.dev/alaise-dashboard-4.png',
    ],
    techStack: ['Flutter', 'Dart', 'Firebase', 'Cloud Functions'],
    title: 'Alaise POS Dashboard',
    client: 'Alaise By The Lake',
    year: '2025',
    category: 'Web',
    participation: 'Mobile Developer',
  },
  {
    description:
      'Progressive web application for restaurant point of sales enabling mobile ordering, payment processing, and inventory management.',
    images: [
      'https://bucket.bhsk.dev/alaise-pwa-1.png',
      'https://bucket.bhsk.dev/alaise-pwa-2.png',
      'https://bucket.bhsk.dev/alaise-pwa-3.png',
      'https://bucket.bhsk.dev/alaise-pwa-4.png',
    ],
    techStack: ['Flutter', 'Dart', 'Firebase', 'Cloud Functions'],
    title: 'Alaise PWA',
    client: 'Alaise By The Lake',
    year: '2025',
    category: 'Mobile',
    participation: 'Mobile Developer',
  },
  // 2024
  {
    description:
      'Mobile app design for the campus security patrol system: incident reports, live location tracking and patrol tasks.',
    images: ['https://bucket.bhsk.dev/portfolio-4.png'],
    techStack: ['Figma'],
    title: 'Patroli Satpam - Mobile',
    client: 'Universitas Diponegoro',
    year: '2024',
    category: 'UI/UX',
  },
  {
    description:
      'E-commerce platform design for preloved learning materials marketplace connecting students with affordable textbooks and study resources.',
    images: ['https://bucket.bhsk.dev/portfolio-2.png'],
    techStack: ['Figma'],
    title: 'EduStuff - Preloved Learning Stuff Ecommerce',
    client: 'GDSC Hackfest',
    year: '2024',
    category: 'UI/UX',
  },
  {
    description:
      'Autonomous drone system for precision agriculture and surveillance using Python-based flight control with ArduPilot and PX4 autopilot frameworks.',
    images: [
      'https://bucket.bhsk.dev/drone-1.png',
      'https://bucket.bhsk.dev/drone-2.png',
      'https://bucket.bhsk.dev/drone-3.png',
    ],
    techStack: ['Python', 'Ardupilot & PX4', 'MissionPlanner', 'Pixhawk'],
    title: 'Autonomous Drone',
    client: 'Jentayu - URDC',
    year: '2024',
    category: 'Drone',
  },
  {
    description:
      'Company profile website for the HMIF student organisation, covering its projects, events and the achievements of its members.',
    images: ['https://bucket.bhsk.dev/ipro-1.png', 'https://bucket.bhsk.dev/ipro-2.png'],
    techStack: ['Nextjs', 'React', 'Typescript', 'TailwindCSS', 'Vercel', 'Motion'],
    title: 'Informatics Project - Company Profile',
    client: 'Ipro under HMIF Undip',
    year: '2024',
    category: 'Web',
  },
  // 2023
  {
    description:
      'Community safety and neighborhood assistance platform design connecting residents with local services, emergency contacts, and community events.',
    images: ['https://bucket.bhsk.dev/portfolio-6.png'],
    techStack: ['Figma'],
    title: 'Sekitarmu',
    client: 'Gemastik',
    year: '2023',
    category: 'UI/UX',
  },
  {
    description:
      'Event landing page design for Anforcom computer science competition featuring registration flow and event information.',
    images: ['https://bucket.bhsk.dev/portfolio-3.png'],
    techStack: ['Figma'],
    title: 'Anforcom - Landing Page',
    client: 'Anforcom HMIF Undip',
    year: '2023',
    category: 'UI/UX',
  },
  {
    description:
      'Finance management mobile application with expense tracking, budget planning, and financial analytics for personal finance management.',
    images: [
      'https://bucket.bhsk.dev/mulo-1.png',
      'https://bucket.bhsk.dev/mulo-2.png',
      'https://bucket.bhsk.dev/mulo-3.png',
    ],
    techStack: ['Expo', 'React Native', 'Typescript'],
    title: 'Mulo - Finance App',
    client: 'Mulo',
    year: '2023',
    category: 'Mobile',
  },
  {
    description:
      'Online store for a furniture retailer, with a product catalogue, shopping cart and checkout.',
    images: [
      'https://bucket.bhsk.dev/furniboost-1.png',
      'https://bucket.bhsk.dev/furniboost-2.png',
    ],
    techStack: ['Nextjs', 'React', 'Typescript', 'TailwindCSS', 'Vercel'],
    title: 'Meubel Commerce',
    client: 'Furniboost',
    year: '2023',
    category: 'Web',
  },
  {
    description:
      'Community forum platform inspired by Instagram for student discussions, topic-based posts, and social networking features.',
    images: ['https://bucket.bhsk.dev/eradika-1.png'],
    techStack: ['Nextjs', 'React', 'Typescript', 'TailwindCSS', 'Vercel', 'Firebase', 'RealtimeDB'],
    title: 'Eradika - Instagram-inspired Forum',
    client: 'PKM Unnes',
    year: '2023',
    category: 'Web',
  },
  {
    description:
      'Ticketing platform for campus events with seat selection, payment processing, and attendee management features.',
    images: ['https://bucket.bhsk.dev/igate-1.png', 'https://bucket.bhsk.dev/igate-2.png'],
    techStack: ['Nextjs', 'React', 'Typescript', 'TailwindCSS', 'Vercel', 'Airtable', 'Motion'],
    title: 'I-Gate Ticketing Platform',
    client: 'HMIF Undip',
    year: '2023',
    category: 'Web',
  },
  // 2022
  {
    description:
      'Competition website for Technocorner 2022 featuring event information, registration, and participant dashboard.',
    techStack: ['Nextjs', 'React', 'Typescript', 'TailwindCSS', 'Vercel'],
    title: 'Monoxide',
    client: 'Technocorner 2022',
    year: '2022',
    category: 'Web',
    participation: 'Frontend Developer',
  },
  {
    description:
      'First design draft of Informatics Ongoing Story, an interactive story site for HMIF.',
    images: ['https://bucket.bhsk.dev/portfolio-7.png'],
    techStack: ['Figma'],
    title: 'Informatics Ongoing Story - Draft',
    client: 'HMIF Undip',
    year: '2022',
    category: 'UI/UX',
  },
  {
    description:
      'Restaurant table booking and menu management UI design with intuitive ordering flow and reservation system.',
    images: ['https://bucket.bhsk.dev/portfolio-5.png'],
    techStack: ['Figma'],
    title: 'Go-Resto',
    client: 'Interaksi Manusia dan Komputer Task',
    year: '2022',
    category: 'UI/UX',
  },
  {
    description:
      'Interactive storytelling platform for HMIF featuring narrative content, multimedia integration, and community engagement features.',
    images: [
      'https://bucket.bhsk.dev/ios-1.png',
      'https://bucket.bhsk.dev/ios-2.png',
      'https://bucket.bhsk.dev/ios-3.png',
    ],
    techStack: ['Nextjs', 'React', 'Typescript', 'TailwindCSS', 'Vercel', 'Motion'],
    title: 'Informatics Ongoing Story',
    client: 'HMIF Undip',
    year: '2022',
    category: 'Web',
  },
  {
    description: 'Progressive web app for booking hotel rooms, with live availability.',
    images: [
      'https://bucket.bhsk.dev/haidafam-1.png',
      'https://bucket.bhsk.dev/haidafam-2.png',
      'https://bucket.bhsk.dev/haidafam-3.png',
    ],
    techStack: ['Nextjs', 'React', 'Typescript', 'TailwindCSS', 'Vercel'],
    title: 'HaiDafam Hospitality PWA',
    client: 'Dafam Hotel Management',
    year: '2022',
    category: 'Web',
    highlighted: true,
  },
  {
    description:
      'Dashboard for hotel staff to manage reservations, guest requests and daily reports.',
    images: [
      'https://bucket.bhsk.dev/dafam-1.png',
      'https://bucket.bhsk.dev/dafam-2.png',
      'https://bucket.bhsk.dev/dafam-3.png',
    ],
    techStack: ['Create-React-App', 'React', 'Typescript', 'AntDesign', 'Vercel'],
    title: 'HaiDafam Hospitality Dashboard',
    client: 'Dafam Hotel Management',
    year: '2022',
    category: 'Web',
  },
  // 2021
  {
    description:
      'Alumni tracer study platform design for tracking graduate career paths and gathering employment data for educational improvement.',
    images: ['https://bucket.bhsk.dev/portfolio-1.png'],
    techStack: ['Figma'],
    title: 'Oejar - Study Tracer Platform',
    client: 'Hology 4.0 UB',
    year: '2021',
    category: 'UI/UX',
  },
  {
    description: 'Second version of the Warung merchant PWA, with new features and faster pages.',
    images: [
      'https://bucket.bhsk.dev/warung-v2-1.png',
      'https://bucket.bhsk.dev/warung-v2-2.png',
      'https://bucket.bhsk.dev/warung-v2-3.png',
    ],
    techStack: ['Nextjs', 'React', 'Typescript', 'Material-UI'],
    title: 'Warung v2 - PWA',
    client: 'KodingWorks',
    year: '2021',
    category: 'Web',
  },
  {
    description:
      'Digital suggestion and aspiration platform for students to submit feedback and communicate with school administration.',
    images: ['https://bucket.bhsk.dev/apimas-1.png', 'https://bucket.bhsk.dev/apimas-2.png'],
    techStack: ['Nextjs', 'React', 'Typescript', 'TailwindCSS', 'Vercel'],
    title: 'Aspiration App',
    client: 'SMK N 7 Semarang',
    year: '2021',
    category: 'Web',
  },
  // 2020
  {
    description:
      'Hospital online queue management system reducing wait times and improving patient flow with digital ticket and appointment scheduling.',
    images: [
      'https://bucket.bhsk.dev/arus-1.png',
      'https://bucket.bhsk.dev/arus-2.png',
      'https://bucket.bhsk.dev/arus-3.png',
    ],
    techStack: ['Nextjs', 'React', 'Javascript', 'Material-UI'],
    title: 'Arus - Hospital Online Queue',
    client: 'Yakkum Semarang',
    year: '2020',
    category: 'Web',
  },
  {
    description:
      'Progressive web application for merchant management platform enabling digital payments and order processing for small businesses.',
    images: [
      'https://bucket.bhsk.dev/warung-1.png',
      'https://bucket.bhsk.dev/warung-2.png',
      'https://bucket.bhsk.dev/warung-3.png',
    ],
    techStack: ['Nextjs', 'React', 'Typescript', 'Material-UI'],
    title: 'Warung - PWA',
    client: 'KodingWorks',
    year: '2020',
    category: 'Web',
  },
  {
    description:
      'News aggregation application displaying trending news articles with personalized feed and category filtering.',
    images: ['https://bucket.bhsk.dev/news-feed-1.png', 'https://bucket.bhsk.dev/news-feed-2.png'],
    techStack: ['Nextjs', 'React', 'Typescript'],
    title: 'NewsFeed - News App',
    client: 'Wegodev Challange',
    year: '2020',
    category: 'Web',
  },
];

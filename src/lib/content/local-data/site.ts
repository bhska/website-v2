// Raw site-wide content for the local adapter. Only `../local.ts` may import this.

const firstName = 'Azra';
const lastName = 'Muhammad Bhaskarogra';
const name = `${firstName} ${lastName}`;
const role = 'Software Engineer';
const aboutDescription =
  'A curated assemblage of reflections, annotations, and musings chronicling my odyssey through an existence richly embroidered with technological fascination, robotic pursuits, athletic diversions, and interface artistry.';

export const person = {
  firstName,
  lastName,
  name,
  role,
  avatar: '/images/me-square.webp',
  bio: aboutDescription,
  location: 'Asia/Jakarta', // Expecting the IANA time zone identifier, e.g., 'Europe/Vienna'
  languages: ['English', 'Bahasa'], // Leave the array empty if you don't want to display languages
};

export const contactLinks = [
  {
    name: 'LinkedIn',
    icon: 'linkedin',
    url: 'https://www.linkedin.com/in/mhmdbhsk',
  },
  {
    name: 'Github',
    icon: 'github',
    url: 'https://www.github.com/bhska',
  },
  {
    name: 'Facebook',
    icon: 'facebook',
    url: 'https://www.facebook.com/mhmdbhsk',
  },
  {
    name: 'X',
    icon: 'x',
    url: 'https://www.x.com/bhskaaa',
  },
  {
    name: 'Instagram',
    icon: 'instagram',
    url: 'https://www.instagram.com/bhskaaa',
  },
  {
    name: 'Email',
    icon: 'personal-email',
    url: 'mailto:me@bhsk.dev',
  },
];

export const siteSeo = {
  title: `${name} · ${role}`,
  description: `Portfolio of ${name} (Bhaska), a software engineer at Lazuardy who builds web products, drones and robotics from Indonesia.`,
};

export const pageCopy = {
  home: {
    heroTitle: name,
    heroDescription:
      'An inquisitive software artisan and digital conjurer, passionately immersed in the intricate symphony of codecraft, perpetually driven by a relentless quest for computational elegance and interactive ingenuity.',
    seoTitle: siteSeo.title,
    seoDescription: siteSeo.description,
  },
  about: {
    heroTitle: 'About Me',
    heroDescription: aboutDescription,
    seoTitle: 'About',
    seoDescription:
      'Meet Azra Muhammad Bhaskarogra, a software engineer from Indonesia: his awards, achievements and journey through software, robotics and design.',
  },
  work: {
    heroTitle: 'Work',
    heroDescription:
      'A compendium of inventive experiments, coded odysseys, and meticulously sculpted digital constructs reflecting my explorative forays into technological innovation.',
    seoTitle: 'Work',
    seoDescription:
      'Selected projects by Azra Muhammad Bhaskarogra: web apps, experiments and digital products built for clients and for himself, from front-end to infrastructure.',
  },
  experience: {
    heroTitle: 'Experience',
    heroDescription:
      'An anthology of endeavors, technical articulations, and algorithmic craftsmanship manifesting my ventures into software orchestration, drone-centric robotics, and digital interface alchemy.',
    seoTitle: 'Experience',
    seoDescription:
      'Work experience of Azra Muhammad Bhaskarogra, from front-end engineering at KodingWorks and DirectMail to leading software engineering at Lazuardy.',
  },
  gallery: {
    heroTitle: 'Gallery',
    heroDescription:
      'A curated visual anthology capturing fragments and chronicles of my technological odyssey—showcasing endeavors in software craftsmanship, robotic ingenuity, collaborative ventures, and digital explorations.',
    seoTitle: 'Gallery',
    seoDescription:
      "Photos from Azra Muhammad Bhaskarogra's journey in software, robotics competitions, community events and teamwork, from KRTI to GDG DevFest.",
  },
  blog: {
    heroTitle: 'Blog',
    heroDescription:
      'The entirety of my musings and annotations throughout this existence abundant with melodrama.',
    seoTitle: 'My thoughts about Design and Tech',
    seoDescription: `Posts by ${name} on software, drones, robotics and building a company, written in English and Bahasa Indonesia.`,
  },
  contact: {
    heroTitle: 'Contact',
    heroDescription:
      'A digital conduit facilitating seamless discourse, collaboration overtures, and exchanges of inventive ideations—bridging connections beyond mere keystrokes.',
    seoTitle: 'Contact',
    seoDescription:
      'Get in touch with Azra Muhammad Bhaskarogra for collaborations, inquiries or a friendly chat. Find him on LinkedIn, GitHub, X, Instagram or by email.',
  },
  uses: {
    heroTitle: 'Uses',
    heroDescription:
      'The tools, software and gear I rely on to design, build and ship software, from editors and frameworks to the hardware on my desk.',
    seoTitle: 'Uses',
    seoDescription:
      'The tools, software and gear Azra Muhammad Bhaskarogra uses every day to design, build and ship software, from editors and frameworks to hardware.',
  },
};

// Raw site-wide content for the local adapter. Only `../local.ts` may import this.

const firstName = 'Azra';
const lastName = 'Muhammad Bhaskarogra';
const name = `${firstName} ${lastName}`;
const role = 'Software Engineer';
const aboutDescription =
  "A bit about me: the competitions I've placed in, the certificates I've earned, and what I do outside of work, from robotics to sports and interface design.";
const bio =
  'Software engineer from Indonesia. I build web and mobile apps, from the interface to the server, and work on drones and robotics on the side.';

export const person = {
  firstName,
  lastName,
  name,
  role,
  avatar: '/images/me-square.webp',
  bio,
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
  description: `Portfolio of ${name} (Bhaska), a software engineer from Indonesia who builds web and mobile apps, drones and robotics.`,
};

export const pageCopy = {
  home: {
    heroTitle: name,
    heroDescription: bio,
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
      "Projects I've built for clients, competitions and myself: web and mobile apps, interface designs and an autonomous drone.",
    seoTitle: 'Work',
    seoDescription:
      'Selected projects by Azra Muhammad Bhaskarogra: web apps, experiments and digital products built for clients and for himself, from front-end to infrastructure.',
  },
  experience: {
    heroTitle: 'Experience',
    heroDescription: "Where I've worked, from front-end roles to leading an engineering team.",
    seoTitle: 'Experience',
    seoDescription:
      'Work experience of Azra Muhammad Bhaskarogra, from front-end engineering at KodingWorks and DirectMail to leading software engineering at Lazuardy.',
  },
  gallery: {
    heroTitle: 'Gallery',
    heroDescription: "Photos from competitions, community events and the teams I've worked with.",
    seoTitle: 'Gallery',
    seoDescription:
      "Photos from Azra Muhammad Bhaskarogra's journey in software, robotics competitions, community events and teamwork, from KRTI to GDG DevFest.",
  },
  blog: {
    heroTitle: 'Blog',
    heroDescription: "Notes on software, drones and whatever else I'm working on.",
    seoTitle: 'My thoughts about Design and Tech',
    seoDescription: `Posts by ${name} on software, drones, robotics and building a company, written in English and Bahasa Indonesia.`,
  },
  contact: {
    heroTitle: 'Contact',
    heroDescription:
      'Want to work together, ask something or just say hi? Reach me on any of these.',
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

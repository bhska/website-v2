// Raw experiences for the local adapter. Only `../local.ts` may import this.
import type { Experience, RichTextDocument, RichTextParagraphNode } from '../types';

type RawExperience = Omit<Experience, 'slug' | 'logo'> & { logo: string };

const paragraph = (text: string): RichTextParagraphNode => ({
  type: 'paragraph',
  children: [{ type: 'text', text, format: 0 }],
});

const doc = (...children: RichTextParagraphNode[]): RichTextDocument => ({
  root: { type: 'root', children },
});

export const experiences: RawExperience[] = [
  {
    organization: 'Creatype Studio',
    role: 'Vibe Coding Specialist • WordPress Developer',
    period: 'Dec 2025 - Present',
    status: ['remote', 'freelance'],
    description: doc(
      paragraph(
        'At Creatype Studio, I serve as a Vibe Coding Specialist and WordPress Developer, bridging the gap between creative design and technical implementation. My role involves rapidly prototyping and developing web solutions using AI-assisted coding workflows, enabling faster iteration cycles and innovative approaches to client projects.',
      ),
      paragraph(
        "As a WordPress Developer, I build custom themes and plugins, implement complex page layouts using Bricks Builder, and optimize site performance for the agency's diverse client portfolio. I collaborate closely with designers to translate creative visions into pixel-perfect, responsive websites while maintaining clean, maintainable code standards.",
      ),
    ),
    logo: '/images/creatype.svg',
    url: 'https://creatype.studio/?ref=bhsk.dev',
    layout: 'reverse',
  },
  {
    organization: 'AI4CEO',
    role: 'Lead Software Engineer',
    period: '2025 - Jan 2026',
    status: ['hybrid'],
    description: doc(
      paragraph(
        'As the principal architect and lead engineer for AI4CEO, I built a customizable LLM-powered system integrating multiple "expert" modules—such as finance, HR, strategy, and legal—to support comprehensive decision-making for corporate executives.',
      ),
    ),
    logo: '/images/ai4ceo.svg',
    url: 'https://ai4.ceo/?ref=bhsk.dev',
    layout: 'normal',
  },
  {
    organization: 'Lazuardy',
    role: 'Head of Software Engineering • Software Engineer',
    period: '2024 - Jan 2026',
    status: ['hybrid'],
    description: doc(
      paragraph(
        "Currently, I am serving as the Head of Software Engineering at Lazuardy, a position I've held since October 2024. In this role, I lead and manage software engineering teams to deliver innovative and robust software solutions, ensuring high-quality standards and efficient development practices.",
      ),
    ),
    logo: '/images/lazuardy.webp',
    url: 'https://lazuardy.tech/?ref=bhsk.dev',
    layout: 'reverse',
  },
  {
    organization:
      'Unit Pengelola dan Pelayanan Teknologi Informasi (UP2TI) FSM Universitas Diponegoro',
    role: 'Full-Stack Engineer • Network Engineer • System Administrator',
    period: '2024 - 2025',
    status: ['onsite', 'internship'],
    description: doc(
      paragraph(
        'At Unit Pengelola dan Pelayanan Teknologi Informasi, since February 2024, I have been actively involved in multiple specialized roles, including Full Stack Developer, Network Engineer, and System Administrator. As a Full Stack Developer, I spearheaded the creation of an advanced security patrol information platform integrated with a mobile application, significantly enhancing operational efficiency. Additionally, I engineered a web-based academic correspondence request system to streamline faculty communications and administrative processes.',
      ),
      paragraph(
        "As a Network Engineer at the same institution, I optimized the faculty's local network topology, ensuring seamless connectivity and enhancing performance for all users. I expertly configured network devices from vendors such as Aruba, Cisco, and MikroTik, installed and maintained complex local network infrastructures, and revitalized existing network technologies to improve user experience significantly.",
      ),
      paragraph(
        'In my role as a System Administrator, I have performed installations, routine checks, and maintenance on physical servers, ensuring optimal performance and reliability. I managed and configured server infrastructure utilizing Proxmox VE virtualization technology across up to 10 nodes and oversaw effective power and network distribution to ensure stable and continuous operations.',
      ),
    ),
    logo: '/images/undip.webp',
    layout: 'normal',
  },
  {
    organization: 'DirectMail 2.0',
    role: 'Front-End Engineer',
    period: '2024 - present',
    status: ['remote', 'freelance'],
    description: doc(
      paragraph(
        "During my tenure at DirectMail 2.0, I contributed to the development of the company's latest web-based platform, actively participating in building and refining its core functionalities. My responsibilities included designing and developing reusable front-end components, ensuring consistency and scalability across the entire application. Collaborating closely with cross-functional teams, I translated complex requirements into intuitive, user-focused solutions that enhanced platform performance and user experience. This role allowed me to leverage and further develop my expertise in modern web development technologies, demonstrating my capability to deliver high-quality, impactful software solutions.",
      ),
    ),
    logo: '/images/dm20.webp',
    url: 'https://directmail2.com/?ref=bhsk.dev',
    layout: 'reverse',
  },
  {
    organization: 'KodingWorks',
    role: 'Front-End Engineer',
    period: '2019 - 2023',
    status: ['hybrid', 'full-time'],
    description: doc(
      paragraph(
        'At KodingWorks, I worked as a Front-End Engineer across multiple periods between December 2019 and October 2023. My responsibilities included developing innovative applications such as blockchain-based payment gateway dashboards, merchant management platforms like Warung.io, spa order management systems, educational learning management systems, carbon footprint calculators, hotel booking applications, coworking space management solutions, and e-commerce platforms. Utilizing advanced technologies like JavaScript, ReactJS, NextJS, and Typescript, I collaborated with cross-functional teams and consistently delivered impactful, user-oriented front-end solutions.',
      ),
    ),
    logo: '/images/kw.webp',
    url: 'https://kodingworks.io/?ref=bhsk.dev',
    layout: 'normal',
  },
];

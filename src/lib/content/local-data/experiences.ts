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
        "I build websites for Creatype's clients, mostly in WordPress with Bricks Builder: custom themes and plugins, page layouts from the designers' mockups, and performance fixes.",
      ),
      paragraph(
        'I also use AI-assisted coding to turn a brief into a working prototype quickly, so clients can react to a real page early.',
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
        'I designed and led the engineering of AI4CEO, an LLM-based assistant for company executives. It combines separate expert modules for finance, HR, strategy and legal, which each company can configure.',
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
        'I joined Lazuardy as a software engineer and became Head of Software Engineering in October 2024. I led the engineering team: how we planned, built and reviewed our work, and the quality of what we shipped.',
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
      paragraph("I covered three roles at the faculty's IT unit."),
      paragraph(
        'As a full-stack developer, I built a security patrol system with a mobile app for the campus guards, and a web app for requesting academic letters.',
      ),
      paragraph(
        "As a network engineer, I reworked the faculty's local network, configured Aruba, Cisco and MikroTik devices, and replaced outdated equipment.",
      ),
      paragraph(
        'As a system administrator, I installed and maintained the physical servers and ran a Proxmox VE cluster of up to 10 nodes, including its power and network distribution.',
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
        "I work on DirectMail 2.0's new web platform, building core features and the reusable front-end components the rest of the app is built from, together with the product team.",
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
        'I was a front-end engineer at KodingWorks on and off from December 2019 to October 2023, building client products with React, Next.js and TypeScript.',
      ),
      paragraph(
        'Projects included a blockchain payment gateway dashboard, the Warung.io merchant platform, a spa order system, a learning management system, a carbon footprint calculator, hotel booking and coworking space apps, and online stores.',
      ),
    ),
    logo: '/images/kw.webp',
    url: 'https://kodingworks.io/?ref=bhsk.dev',
    layout: 'normal',
  },
];

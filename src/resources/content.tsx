const person = {
  firstName: 'Azra',
  lastName: 'Muhammad Bhaskarogra',
  get name() {
    return `${this.firstName} ${this.lastName}`;
  },
  role: 'Software Engineer',
  avatar: '/images/me-square.webp',
  location: 'Asia/Jakarta', // Expecting the IANA time zone identifier, e.g., 'Europe/Vienna'
  languages: ['English', 'Bahasa'], // optional: Leave the array empty if you don't want to display languages
};

const contact = [
  {
    name: 'LinkedIn',
    icon: 'linkedin',
    link: 'https://www.linkedin.com/in/mhmdbhsk',
  },
  {
    name: 'Github',
    icon: 'github',
    link: 'https://www.github.com/bhska',
  },
  {
    name: 'Facebook',
    icon: 'facebook',
    link: 'https://www.facebook.com/mhmdbhsk',
  },
  {
    name: 'X',
    icon: 'x',
    link: 'https://www.x.com/bhskaaa',
  },
  {
    name: 'Instagram',
    icon: 'instagram',
    link: 'https://www.instagram.com/bhskaaa',
  },
  {
    name: 'Email',
    icon: 'personal-email',
    link: 'mailto:me@bhsk.dev',
  },
];

const home = {
  title: `${person.name} · ${person.role}`,
  description: `Portfolio of ${person.name} (Bhaska), a software engineer at Lazuardy who builds web products, drones and robotics from Indonesia.`,
};

const blog = {
  label: 'Blog',
  title: 'My thoughts about Design and Tech',
  description: `Posts by ${person.name} on software, drones, robotics and building a company, written in English and Bahasa Indonesia.`,
  // Create new blog posts by adding a new .mdx file to app/blog/posts
  // All posts will be listed on the /blog route
};

export { person, contact, home, blog };

/**
 * Site-wide settings. Edit this file to change the name, bio, email, and profile links.
 * The home page photo is src/assets/michael.jpg (a 3:4 portrait, about 600 pixels wide).
 */
export const site = {
  name: 'Michael Brady',
  url: 'https://michaelbrady4.github.io',
  role: 'AI Product Manager at C3 AI',
  email: 'mb.bradymike@gmail.com',
  bio: [
    'I’m a product manager at C3 AI, where I work on agentic AI products. Before product, I spent my time in data science and software engineering.',
    'I have a master’s in Computer Science from CU Boulder, and bachelor’s degrees in Computer Science and Business Administration from Hood College.',
    'If you’re in the DC area and interested in AI, tech, startups, health, or fitness, reach out. I’m always up for a chat.',
  ],
  links: {
    x: 'https://x.com/brady__michael',
    linkedin: 'https://www.linkedin.com/in/michael-brady-72a898126/',
  },
} as const;

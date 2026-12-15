/**
 * Site-wide settings. Edit this file to change the name, the home page text, and profile links.
 * The home page photo is src/assets/michael.jpg: a 3:4 portrait, about 600 pixels wide, toned
 * grayscale (see docs/DESIGN.md).
 */
export const site = {
  name: 'Michael Brady',
  url: 'https://michaelbrady4.github.io',
  role: 'AI Product Manager at C3 AI',
  /** Not shown on the site right now. Michael removed the email button in the Visible grid redesign. */
  email: 'mb.bradymike@gmail.com',
  /** The large first line of the home page. */
  lede: 'Product manager at C3 AI, working on agentic AI. Below is what I’m reading, watching and building.',
  /** The short caption under the name on the home page. */
  caption:
    'I live in the DC area. I started out in data science and software engineering before moving into product. If you’re into AI, startups, health or fitness, I’d love to talk.',
  /** Facts about Michael. The first paragraph is the default page description for search and link previews. */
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

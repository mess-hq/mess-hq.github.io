import { pages, featuredCase } from './shallow-thought.mjs';

const source = 'https://github.com/mess-hq/ShallowThought';

export const projects = [
  {
    visibility: 'public',
    slug: 'shallow-thought',
    name: 'Shallow Thought',
    cli: 'tho',
    category: 'Local research CLI',
    script: 'terminal.js',
    summary:
      'Give coding agents an engineering question, tests and a budget. Run experiments locally and inspect the evidence.',
    introduction:
      'Run experiments with AI coding agents on your machine. You set the question, tests, and budget. Shallow Thought checks the results and saves the evidence for you to review.',
    motto: 'The second greatest computer of all time.',
    art: {
      file: 'research-terminal.png',
      retina: 'research-terminal-2x.png',
      width: 1272,
      height: 1120,
      caption: 'Research terminal',
      alt: 'A vintage amber-screen computer in front of the Ministry’s towers and elevated railways at sunset',
    },
    links: {
      source,
      build: source + '#build-and-run-from-source',
      investigations: source + '/blob/main/docs/investigations.md',
      example: source + '/tree/main/examples/follow-up',
    },
    pages,
    feature: featuredCase,
  },
];

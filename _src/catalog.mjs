import { pages, featuredCase } from './shallow-thought.mjs';
import { pages as switchboardPages, featuredDispatch } from './xenovox.mjs';

const communications = 'Communications Division';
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
    portrait: 'shallow-thought-idle.png',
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
  {
    visibility: 'public',
    availability: 'coming-soon',
    slug: 'xenovox',
    name: 'Xenovox',
    italicSuffix: 'vox',
    cli: 'vox',
    category: communications,
    footer: {
      division: communications,
      slogan: 'Your call is important to the Ministry.',
    },
    accent: 'petrol',
    script: 'terminal.js',
    summary:
      'Follow your AI coding agents’ work and queue the next instruction from a self-hosted browser console.',
    introduction:
      'Pick up where you left off. Catch up on your agents’ work in a browser and queue a follow-up in the same conversation. You host Xenovox alongside your agents.',
    motto: 'A switchboard for your coding agents.',
    art: {
      file: 'agent-switchboard.png',
      retina: 'agent-switchboard-2x.png',
      width: 1272,
      height: 1120,
      caption: 'Agent switchboard',
      alt: 'A green operator’s switchboard with a telephone receiver, patch cords and amber signal lamps beneath a radio tower at sunset',
    },
    pages: switchboardPages,
    feature: featuredDispatch,
  },
];

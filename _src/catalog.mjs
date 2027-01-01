import { pages, featuredCase } from './shallow-thought.mjs';
import { pages as switchboardPages, featuredDispatch } from './xenovox.mjs';
import { pages as reviewPages, featuredReview } from './second-look.mjs';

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
    art: {
      file: 'shallow-thought-hero.webp',
      width: 1337,
      height: 1177,
      caption: 'Research terminal',
      alt: 'Shallow Thought, an orange computer with half-lidded amber eyes, rests his head on one glove against the Ministry skyline.',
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
  {
    visibility: 'public',
    availability: 'coming-soon',
    slug: 'second-look',
    name: 'Second Look',
    italicSuffix: 'Look',
    cli: 'why',
    category: 'Code review',
    accent: 'review',
    summary:
      'Understand what changes and why, from a single commit to a whole pull request. Follow each story back to the code and tests.',
    introduction:
      'Review a single change or a whole pull request, one story at a time. Try the same input before and after the change, ask why the results differ, and check the explanation against the code and tests.',
    motto: 'In doubt we trust.',
    art: {
      file: 'second-look-hero.webp',
      width: 1337,
      height: 1176,
      caption: 'Code inspection station',
      alt: 'A brass magnifier enlarges a changed line on one of two screens at a Ministry code inspection station.',
    },
    pages: reviewPages,
    feature: featuredReview,
  },
];

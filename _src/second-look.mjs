import { docket } from './layout.mjs';
import { renderStories } from './review-001.mjs';

const reviewPath = 'reviews/001/';
const manualPath = 'docs/';
const question = 'Who gets a seat?';

export const pages = [
  {
    path: reviewPath,
    label: 'Sample review',
    title: 'Review 001 · ' + question,
    description: 'Explore two stories in one shuttle booking PR. Switch inputs, compare Before and This PR, and inspect the code and tests behind each result.',
    action: 'Try a review',
    primary: true,
    outline: false,
    render: review,
    script: 'review.js',
  },
  {
    path: manualPath,
    label: 'Operator’s manual',
    title: 'Operator’s manual · How to review a change',
    description: 'Review a change across a pull request, explore its stories and check the evidence in Second Look.',
    action: 'How it works',
    outline: true,
    render: manual,
  },
];

export function featuredReview(p) {
  return docket(
    'Review &nbsp; 001',
    question,
    'One pull request fixes two bugs on the Ministry shuttle. Try booking the last seat, then find out how a request for zero seats could get a ticket.',
    p.url + reviewPath,
    'Explore the stories',
  );
}

function strap(p, label) {
  return `<div class="strap"><a class="control back" href="${p.url}">← Second Look</a><span class="label">${label}</span></div>`;
}

function review(p) {
  return `${strap(p, 'Review &nbsp; 001 / Demo')}
<h1>${question}</h1>
<p>The Ministry shuttle turns away the last passenger but accepts bookings for zero seats. Pick a story and try a different request.</p>
<div class="label review-scope">Sample PR &nbsp; / &nbsp; 3 commits &nbsp; / &nbsp; 3 files</div>
${renderStories()}
<p class="caption">This fictional review runs in your browser without a repository or AI service.</p>
<div class="actions"><a class="control" href="${p.url + manualPath}">How Second Look works →</a></div>`;
}

function manual(p) {
  return `${strap(p, 'Operator’s manual')}
<h1>How to review a change</h1>
<div class="columns">
<div>
<h2>01 &nbsp; Choose what to review</h2>
<p>Review one commit or all the changes in a pull request together. In a local checkout on macOS or Linux, choose the revisions that bracket the change. For a PR, use the point where the branch diverged and the branch tip.</p>
<h2>02 &nbsp; Follow a story</h2>
<p>A single fix can span several commits and files. For Go changes, open a story in <strong>Understand</strong>. Switch inputs and compare <strong>Before</strong> with <strong>This PR</strong>. Open <strong>Why?</strong> to see the relevant lines, trace callers in <strong>Explore</strong> and inspect the diff in <strong>Review</strong>.</p>
</div>
<div class="cardstock">
<div class="label">Review notebook</div>
<h2>03 &nbsp; Challenge the explanation</h2>
<p>Select a line and ask a specific question. “Would this test pass before the fix?” Follow the answer’s citations back to the code and decide whether the test proves the fix works.</p>
<a class="control main" href="${p.url + reviewPath}">Try a review →</a>
</div>
</div>
<p class="caption">You can read the diff locally with Git alone. AI guides and questions are optional and can send code excerpts to your configured provider.</p>`;
}

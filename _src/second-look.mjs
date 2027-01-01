import { docket } from './layout.mjs';

const reviewPath = 'reviews/001/';
const manualPath = 'docs/';
const question = 'Can you book the last seat?';

export const pages = [
  {
    path: reviewPath,
    label: 'Sample review',
    title: 'Review 001 · ' + question,
    description: 'Compare three bookings before and after a one-character change to a seat check.',
    action: 'Try a review',
    primary: true,
    outline: false,
    render: review,
  },
  {
    path: manualPath,
    label: 'Operator’s manual',
    title: 'Operator’s manual · How to review a change',
    description: 'Compare local commits, trace a change through Go code and check a cited answer in SecondLook.',
    action: 'How it works',
    outline: true,
    render: manual,
  },
];

export function featuredReview(p) {
  return docket(
    'Review &nbsp; 001',
    question,
    'The Ministry shuttle has one seat left. A developer changed one character in the booking code. Which passengers will notice?',
    p.url + reviewPath,
    'Inspect the change',
  );
}

function strap(p, label) {
  return `<div class="strap"><a class="control back" href="${p.url}">← SecondLook</a><span class="label">${label}</span></div>`;
}

function review(p) {
  return `${strap(p, 'Review &nbsp; 001 / Demo')}
<h1>${question}</h1>
<p>There’s one seat left on the Ministry shuttle. The booking desk should accept any request it can fill. Check the change against three requests.</p>
<div class="columns">
<div>
<h2>What changed?</h2>
<div class="label">shuttle.go &nbsp; / &nbsp; CanBook</div>
<pre><code>- return seats &gt; requested
+ return seats &gt;= requested</code></pre>
<p>Both versions pass the existing test. It asks for two seats when only one is free.</p>
<p class="caption">This fictional review runs entirely in your browser. It uses no repository or AI service.</p>
</div>
<section class="cardstock">
<div class="label">Review notebook</div>
<h2>What if I ask for…</h2>
<details open>
<summary>One seat</summary>
<p><strong>Before</strong> · Rejected. <strong>This PR</strong> · Accepted.</p>
<p>One equals one. The new comparison lets the shuttle fill its last seat. Add a test that expects this booking to succeed.</p>
</details>
<details>
<summary>Two seats</summary>
<p><strong>Before</strong> · Rejected. <strong>This PR</strong> · Rejected.</p>
<p>One seat can’t fit two passengers. The existing test passes either way, so it can’t catch the original bug.</p>
</details>
<details>
<summary>Zero seats</summary>
<p><strong>Before</strong> · Accepted. <strong>This PR</strong> · Accepted.</p>
<p>One is greater than zero in both versions. Check whether the caller rejects empty bookings before it calls <code>CanBook</code>.</p>
</details>
</section>
</div>
<div class="actions"><a class="control" href="${p.url + manualPath}">How SecondLook works →</a></div>`;
}

function manual(p) {
  return `${strap(p, 'Operator’s manual')}
<h1>How to review a change</h1>
<div class="columns">
<div>
<h2>01 &nbsp; Pick two commits</h2>
<p>Open a local Git repository in SecondLook on macOS or Linux. Choose a base and a head, then check the commit IDs. Uncommitted edits stay out of the comparison.</p>
<h2>02 &nbsp; Follow the change</h2>
<p>For Go code, follow a story in <strong>Understand</strong>. Compare the same input under <strong>Before</strong> and <strong>This PR</strong>. In <strong>Explore</strong>, trace the callers and tests. Open <strong>Review</strong> to inspect the diff.</p>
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

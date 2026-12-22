import { docket } from './layout.mjs';

const casePath = 'cases/001/';
const manualPath = 'docs/';

export const pages = [
  {
    path: casePath,
    label: 'Case files',
    title: 'Case 001 · What should we test next?',
    description:
      'Choose a follow-up test to find out whether a formatter changes tabs or all short escapes.',
    action: 'Try a case file',
    render: caseFile,
    script: 'case.js',
  },
  {
    path: manualPath,
    label: 'Operator’s manual',
    title: 'Your first experiment',
    description:
      'Set up a local Shallow Thought experiment and compare two ways to remove duplicates in Go. No AI account required.',
    action: 'Get started',
    primary: true,
    render: manual,
  },
];

export function featuredCase(p) {
  return docket(
    'Case file &nbsp; 001',
    'One failed test. Two possible explanations.',
    'A string formatter changed how it writes tabs. Which input would tell us whether the bug affects other characters too?',
    p.url + casePath,
    'Choose a test',
  );
}

function caseFile(p) {
  return `
<div class="strap"><a class="control back" href="${p.url}">← ${p.name}</a><span class="label">Case file &nbsp; 001</span></div>
<h1>What should we test next?</h1>
<p>A new string formatter wrote <code>&#92;u0009</code> for a tab. The original wrote <code>&#92;t</code>. Both represent a tab, but the output has to match byte for byte.</p>
<div class="columns">
<div>
<h2>Two explanations still fit</h2>
<dl><dt>Hypothesis A</dt><dd>Only tabs change</dd><dt>Hypothesis B</dt><dd>All short escapes change</dd></dl>
<p>There’s time for one more test. Which input would make the two explanations predict different results?</p>
<div class="choice" hidden role="group" aria-label="Choose a test"><button data-test="euro" aria-pressed="false">Euro sign &nbsp; €</button><button data-test="newline" aria-pressed="false">Newline &nbsp; &#92;n</button></div>
</div>
<div class="cardstock" role="status" aria-live="polite" aria-atomic="true">
<div class="outcome" data-result="pending" hidden>
<div class="label">Evaluator’s notes</div><h2>Awaiting your selection</h2>
<p>Choose an input to compare the predictions with the follow-up that ${p.name} selected in the recorded experiment.</p></div>
<div class="outcome" data-result="euro"><noscript><h2>Euro sign</h2></noscript><div class="stamp">Inconclusive</div>
<dl><dt>Tabs only</dt><dd>€</dd><dt>All short escapes</dt><dd>€</dd></dl>
<p>Both explanations predict the same bytes. The euro sign has no short escape. Try the newline to separate them.</p></div>
<div class="outcome" data-result="newline"><noscript><h2>Newline</h2></noscript><div class="stamp">Test selected</div>
<dl><dt>Tabs only</dt><dd>&#92;n</dd><dt>All short escapes</dt><dd>&#92;u000a</dd><dt>Observed</dt><dd>&#92;n</dd></dl>
<p>${p.name} chose the newline too. The result rules out a change to every short escape. The original tab mismatch still disqualifies the new formatter.</p></div>
</div>
</div>
<p class="caption">An interactive retelling of a local test with five supplied predictions. The first observation ruled out three of them.</p>
<div class="actions"><a href="${p.url + manualPath}" class="control main">Open the manual →</a><a class="control" href="${p.url}">Return to overview</a></div>
`;
}

function manual(p) {
  return `
<div class="strap"><a class="control back" href="${p.url}">← ${p.name}</a><span class="label">Operator’s manual</span></div>
<h1>Your first experiment</h1>
<p>Can we remove duplicates faster without changing their order? Compare two implementations on your machine. This example needs no AI account.</p>
<div class="columns">
<div><h2>01 &nbsp; Inspect the plan</h2><p>Start in a fresh directory on macOS or Linux with a <a href="${p.links.build}">release build</a> of <code>${p.cli}</code> on your PATH, Go 1.21 or later, <code>/bin/sh</code> and <code>mv</code>.</p>
<pre>${p.cli} init
${p.cli} validate
${p.cli} plan ordered
${p.cli} plan sorted</pre>
<p class="caption">Review the generated code first. Run only trusted code. It uses your permissions without a sandbox or memory limit. Use only absolute directories in PATH.</p>
</div>
<div class="cardstock"><div class="label">Procedure &nbsp; 01–B</div><h2>02 &nbsp; Compare results</h2><p>Let the first run finish before starting the second.</p>
<pre>${p.cli} run ordered --out ./a
${p.cli} run sorted --out ./b</pre>
<p>Compare <code>a/report.txt</code> and <code>b/report.txt</code>. Sorting changes the order, so only the version that preserves it qualifies for timing.</p>
<a class="control main" href="${p.url + casePath}">Explore case 001 →</a></div>
</div>
<div class="actions resources">
<a href="${p.links.source}">Project README</a>
<a href="${p.links.investigations}">Investigation guide</a>
<a href="${p.links.example}">Follow-up example</a>
</div>`;
}

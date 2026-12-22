import { docket } from './layout.mjs';

const dispatchPath = 'dispatches/001/';
const manualPath = 'docs/';
const supportPath = 'support/';

export const pages = [
  {
    path: dispatchPath,
    label: 'Switchboard',
    title: 'Dispatch 001 · Which tests passed?',
    description: 'Try a fictional switchboard. Read two conversations and queue a question on the line that allows replies.',
    action: 'Try the demo',
    primary: true,
    outline: false,
    render: dispatch,
    script: 'dispatch.js',
  },
  {
    path: manualPath,
    label: 'Operator’s manual',
    title: 'Operator’s manual · Who gets a line?',
    description: 'How workspace selection, browser pairing and separate permissions control reading and queueing in Xenovox.',
    action: 'How it works',
    outline: true,
    render: manual,
  },
  {
    path: supportPath,
    label: 'Check current support',
    title: 'Compatibility · Will it work with my setup?',
    description: 'Check the host, browser and agent requirements for Xenovox and see what remains to be verified.',
    note: 'Designed for multiple platforms.',
    render: support,
  },
];

export function featuredDispatch(p) {
  return docket(
    'Dispatch &nbsp; 001',
    '“The tests passed.” Which tests?',
    'You’ve stepped away from your desk. In this simulation, find the right conversation and ask whether the Linux tests ran too.',
    p.url + dispatchPath,
    'Connect a line',
  );
}

function strap(p, label) {
  return `<div class="strap"><a class="control back" href="${p.url}">← Xenovox</a><span class="label">${label}</span></div>`;
}

function dispatch(p) {
  const question = 'Did that include the Linux tests?';
  return `${strap(p, 'Dispatch &nbsp; 001 / Demo')}
<h1>Which tests passed?</h1>
<p>Two Codex conversations are open in the same workspace. You can read both, but only one has permission to accept a follow-up.</p>
<div class="demo">
<div>
<div class="lines" role="group" aria-labelledby="lines-title" hidden>
<h2 id="lines-title">Choose a conversation</h2>
<button class="pick" data-line="notes" aria-pressed="true"><span class="jack" aria-hidden="true"></span><span>01 &nbsp; Release notes<span class="line-meta">Read only</span></span></button>
<button class="pick" data-line="tests" aria-pressed="false"><span class="jack" aria-hidden="true"></span><span>02 &nbsp; Platform tests<span class="line-meta">Read and queue</span></span></button>
</div>
<p class="caption">A simulation using fictional messages. Nothing is sent to Codex or to your machine.</p>
</div>
<div class="cardstock" aria-live="polite" aria-atomic="true">
<div data-result="notes">
<span class="label">Line 01 &nbsp; / &nbsp; Release notes</span>
<p class="msg">“I’ve drafted the release notes. The platform support table is still pending.”</p>
<p class="caption">This line is read-only. <span class="hint" hidden>Select Platform tests to follow up with the agent running the checks.</span></p>
</div>
<div data-result="tests">
<span class="label">Line 02 &nbsp; / &nbsp; Platform tests</span>
<p class="msg">“The tests passed.”</p>
<div class="draft">
<p class="caption">Your follow-up</p>
<h2>${question}</h2>
<button class="control main transmit" hidden>Queue follow-up →</button>
<noscript><p>On the Platform tests line, you can read and queue a follow-up. In this simulation, queueing the question would mark it “Queued” on this line alone. Codex would decide when to pick it up.</p></noscript>
</div>
<div class="sent" hidden><div class="stamp">Queued</div>
<p>“${question}” is waiting in this conversation. Codex decides when to pick it up.</p></div>
</div>
</div>
</div>
<div class="actions"><a class="control" href="${p.url + manualPath}">How permissions work →</a><button class="restart" hidden>Restart demo</button></div>`;
}

function manual(p) {
  return `${strap(p, 'Operator’s manual')}
<h1>Who gets a line?</h1>
<div class="columns">
<div>
<h2>01 &nbsp; Choose what to share</h2>
<p>On the host, register a workspace and select individual Codex conversations. To pair a browser, open its private pairing link and confirm on the host that the two codes match.</p>
<h2>02 &nbsp; Separate reading from replying</h2>
<p>Choose which conversations the paired browser can see. Grant access to conversation details and message history separately. To allow a follow-up, grant both and explicitly enable queueing for that conversation.</p>
</div>
<div class="cardstock">
<div class="label">Operator’s note</div>
<h2>03 &nbsp; Know what “queued” means</h2>
<p>A follow-up can trigger work in an existing conversation. A “Queued” acknowledgment tells you the question entered the queue. Codex decides when to pick it up. Check the conversation for progress and results.</p>
<a class="control main" href="${p.url + dispatchPath}">Try the switchboard →</a>
</div>
</div>
<p class="caption">Browser queueing requires explicit authorization and a verified setup.</p>
<div class="actions"><a class="control" href="${p.url + supportPath}">Check current support →</a></div>`;
}

function support(p) {
  return `${strap(p, 'Compatibility')}
<h1>Will it work with my setup?</h1>
<p>Xenovox is designed as a self-hosted, cross-platform control center for AI coding agents. The goal is to let you check in from a browser on one platform while your agents run on another.</p>
<div class="ledger">
<section class="support-row"><div class="label">01 &nbsp; / &nbsp; Host</div>
<div><h2>Where your agents run</h2>
<p>The first native package targets macOS on Apple Silicon. Linux x86-64 is covered by compilation and portability checks only. It isn’t a supported host.</p></div></section>
<section class="support-row"><div class="label">02 &nbsp; / &nbsp; Browser</div>
<div><h2>Where you check in</h2>
<p>Local browser access has been verified on configured systems. Remote read-only access still needs testing in Safari on a physical iPhone. Remote queueing requires separate verification.</p></div></section>
<section class="support-row"><div class="label">03 &nbsp; / &nbsp; Agent</div>
<div><h2>Which conversations you can reach</h2>
<p>Codex is the first integration. Only selected conversations on a supported, managed Codex runtime qualify. Desktop sessions are excluded. Reading history and queueing follow-ups require separate permissions.</p></div></section>
</div>
<div class="actions"><a class="control main" href="${p.url + dispatchPath}">Try the demo →</a><a class="control" href="${p.url + manualPath}">Read the manual</a></div>`;
}

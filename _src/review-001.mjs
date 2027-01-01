// Each example follows the same request through Book and its capacity check.
// Keep the readable HTML as the fallback. The browser only selects a story and case.
const stories = [
  {
    id: 'capacity',
    title: 'Fill the last seat',
    cases: [
      ['Last seat', 1, 1, 'The old check required a spare seat. The new check accepts an exact fit.'],
      ['One too many', 1, 2, 'The old test covered only this case. It passes on both revisions, so it missed the last-seat bug.'],
      ['Room to spare', 2, 1, 'Both checks allow a booking when there’s a spare seat. Only an exact fit distinguishes them.'],
    ],
  },
  {
    id: 'validation',
    title: 'Reject invalid requests',
    cases: [
      ['Zero seats', 1, 0, 'The capacity check alone would still accept zero. The new guard in Book stops the request first.'],
      ['Negative count', 1, -1, 'The guard also catches negative counts. The PR tests zero but leaves this case uncovered.'],
      ['One seat', 1, 1, 'Here the stories meet. A valid request passes the new guard, then the capacity fix lets it take the last seat.'],
    ],
  },
];

function outcome(free, count, head) {
  const invalid = head && count <= 0;
  const accepted = !invalid && (head ? free >= count : free > count);
  const check = invalid ? `${count} ≤ 0` : `${free} ${head ? '≥' : '>'} ${count}`;
  const reason = invalid ? 'Book stops here' : `CanBook returns ${accepted}`;
  return `<section class="revision ${accepted ? 'accepted' : 'rejected'}">
<h3 class="label">${head ? 'This PR' : 'Before'}</h3>
<strong><span aria-hidden="true">${accepted ? '✓' : '×'}</span> ${accepted ? 'Accepted' : 'Rejected'}</strong>
<code>${check} · ${reason}</code>
</section>`;
}

function evidence(story, free, count) {
  const guard = story.id === 'validation' ? `<div class="label">02 / booking.go · Book</div>
<pre><code><ins>+ if n &lt;= 0 { return false }</ins>
  return CanBook(free, n)</code></pre>` : '';
  const capacity = count > 0 ? `<div class="label">01 / shuttle.go · CanBook</div>
<pre><code><del>- return free &gt; n</del>
<ins>+ return free &gt;= n</ins></code></pre>` : '';
  const test = count < 0 || free > 1
    ? 'No matching test in this PR.'
    : `${count === 2 ? 'Existing test' : 'New test'} expects Book(${free}, ${count}) to return ${count === 1}.`;
  return `${guard}${capacity}
<div class="label">03 / booking_test.go</div>
<p>${test}</p>`;
}

function example(story, [label, free, count, explanation], index) {
  return `<div data-example="${index}">
<h3 class="case-name">${label}</h3>
<p class="request"><code>Book(${free}, ${count})</code> ${free} ${free === 1 ? 'seat' : 'seats'} left · ${count} requested</p>
<div class="comparison">
${outcome(free, count, false)}
${outcome(free, count, true)}
</div>
<p class="finding">${explanation}</p>
<details>
<summary>Why? <span>Inspect the code and tests</span></summary>
${evidence(story, free, count)}
</details>
</div>`;
}

function storyPanel(story, index) {
  return `<section data-story="${story.id}">
<h2 class="case-name">Story ${index + 1} · ${story.title}</h2>
<div class="choice" role="group" aria-label="Choose a request" hidden>
${story.cases.map(([label], i) => `<button data-case="${i}">${label}</button>`).join('\n')}
</div>
<div aria-live="polite" aria-atomic="true">
${story.cases.map((c, i) => example(story, c, i)).join('\n')}
</div>
</section>`;
}

export function renderStories() {
  return `<div class="stories">
<div class="story-picker" role="group" aria-label="Choose a story" hidden>
${stories.map((s, i) => `<button data-pick="${s.id}"><span class="label">Story 0${i + 1}</span>${s.title}</button>`).join('\n')}
</div>
${stories.map(storyPanel).join('\n')}
</div>`;
}

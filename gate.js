// The spoiler warning shown over the library when the site opens.
// Any click or key press lifts it. It's shown once per visit: reloading the page in the
// same tab skips it, a new visit shows it again.
const SEEN_KEY = 'library-spoilers-seen';

function seen() {
  try {
    return sessionStorage.getItem(SEEN_KEY) === 'yes';
  } catch {
    return false;
  }
}

function remember() {
  try {
    sessionStorage.setItem(SEEN_KEY, 'yes');
  } catch {
    // not remembered; it shows again on reload
  }
}

function lift(gate) {
  remember();
  document.body.classList.remove('is-gated');
  gate.classList.add('is-lifting');
  const done = () => gate.remove();
  gate.addEventListener('transitionend', done, { once: true });
  setTimeout(done, 900); // in case the transition doesn't run (reduced motion)
  // the click that lifts it also counts as the visitor's first click, so music may start
  window.dispatchEvent(new CustomEvent('library:enter'));
}

if (!seen()) {
  const gate = document.createElement('button');
  gate.type = 'button';
  gate.className = 'spoiler-gate';
  gate.innerHTML = `
    <span class="spoiler-gate__title">SPOILERS FOR RE:ZERO UNTIL ARC 6</span>
    <span class="spoiler-gate__hint">press for continuing</span>`;
  gate.addEventListener('click', () => lift(gate), { once: true });
  document.addEventListener(
    'keydown',
    function onKey(event) {
      if (!gate.isConnected) return document.removeEventListener('keydown', onKey);
      if (event.key === 'Tab') return; // let keyboard users move focus normally
      event.preventDefault();
      document.removeEventListener('keydown', onKey);
      lift(gate);
    }
  );
  document.body.classList.add('is-gated');
  document.body.append(gate);
  gate.focus({ preventScroll: true });
}
document.body.classList.add('gate-ready');
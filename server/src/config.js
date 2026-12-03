// This is a guided, offline simulation. There is no live engine, console API or remote
// encoder, so the final-UI standard's no-real-call exception always offers Mock only.
// Legacy APG_MODE_REAL=1 / MODE=real settings cannot pretend otherwise.
export function realAvailableFrom() { return false; }

export function realProblemFrom() {
  return 'This lab has no live mode: it contacts no Privilege console and no remote encoder. Every guide remains available in Mock.';
}

export function modeFrom(env = process.env) {
  const m = env.MODE;
  if (m === undefined || m === '' || m === 'mock' || m === 'real') return 'mock';
  throw new Error(`MODE=${String(m).slice(0, 20)} is not available: this lab has only a mock mode`);
}

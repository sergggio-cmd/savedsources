// Tiny session log for the facilitator: every interaction is stored with the concept, the size of the module and the time since the tab was opened.
// Open the page with ?facilitator=1 to see the panel (copy as JSON / reset).
const events = [];
let t0 = performance.now();

export const resetClock = () => { t0 = performance.now(); };
export const logEvent = (concept, size, action, detail = '') => {
  events.push({ t: Math.round(performance.now() - t0), concept, size, action, detail });
  window.dispatchEvent(new CustomEvent('study-log'));
};
export const getEvents = () => events;
export const clearEvents = () => { events.length = 0; t0 = performance.now(); window.dispatchEvent(new CustomEvent('study-log')); };

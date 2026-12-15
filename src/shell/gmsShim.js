// Minimal stand-in for the GMS runtime (`window.__ace`) that the DJ Platform
// normally provides. @newscorp-djcs/gms-react reads/writes shared state (SideNav
// open, drawers, notifications) through it; without it, dispatches are no-ops.
const store = new Map();
const subscribers = new Map();

const actions = {
  getData: ([key]) => ({ [key]: store.get(key) }),
  setData: ([entries]) => {
    Object.entries(entries).forEach(([key, value]) => {
      store.set(key, value);
      subscribers.get(key)?.forEach((handler) => handler(value));
    });
  },
  subscribeData: ([handlers]) => {
    Object.entries(handlers).forEach(([key, handler]) => {
      if (!subscribers.has(key)) subscribers.set(key, new Set());
      subscribers.get(key).add(handler);
    });
  },
  unsubscribeData: ([handlers]) => {
    Object.entries(handlers).forEach(([key, handler]) => {
      subscribers.get(key)?.delete(handler);
    });
  },
};

if (typeof window !== 'undefined' && typeof window.__ace !== 'function') {
  window.__ace = (namespace, action, args = []) =>
    namespace === 'dataLayer' ? actions[action]?.(args) : undefined;
}

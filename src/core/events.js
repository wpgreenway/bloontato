import { CAPS } from '../data/config.js?v=mxzd4a5w';

// Presentation-only event records. main.js hands them to render + audio, then clears the list once.
export function emit(state, type, data) {
  const list = state.events;
  if (list.length >= CAPS.events) list.shift();
  list.push({ type, ...data });
}

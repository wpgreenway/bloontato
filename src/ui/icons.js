// Inline SVG icons for the DOM UI. Colours come from the :root tokens in styles.css (taken from render/theme.js).
// HUD and stat icons are toned like their canvas pieces; item and button icons are one colour (currentColor).
const svg = (body, cls = '') => `<svg class="ico${cls}" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${body}</svg>`;
const toned = body => svg(body, ' toned');
const HEART = 'M12 20.5C5 15.5 3 12.200 3 9a4.600 4.600 0 0 1 9-1.6A4.600 4.600 0 0 1 21 9c0 3.200-2 6.500-9 11.500z';
const SHIELD = 'M12 2.500l8 3v6c0 5-3.400 8.500-8 10-4.600-1.500-8-5-8-10v-6z';
const path = (d, extra = '') => `<path d="${d}"${extra}/>`;
const line = (d, w = 2.4) => `<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const fill = c => ` style="fill:var(${c})"`;
const soft = ' opacity=".55"';

export const ICONS = {
  // HUD and stat tiles
  round: toned(path('M5 3h2.500v18H5z', fill('--timber')) + path('M7.500 4h12l-3 4.500 3 4.500h-12z', fill('--terracotta'))),
  base: toned(path('M5 21V9h14v12z', fill('--stone-3')) + path('M4 10V4h3.500v2h2.700V4h3.600v2h2.700V4H20v6z', fill('--stone-1')) +
    path('M10 21v-4a2 2 0 0 1 4 0v4z', fill('--ink'))),
  hero: toned(path(HEART, fill('--berry'))),
  xp: toned(path('M12 2l7.500 10L12 22 4.500 12z', fill('--cerulean-lit')) + path('M12 2l7.500 10H12z', fill('--cerulean'))),
  gold: toned('<circle cx="12" cy="12" r="9.500"' + fill('--gold') + '/><circle cx="12" cy="12" r="5"' + fill('--gold-lit') + '/>'),

  // Store items
  heavy: svg(path('M9 3h6l2 6v12H7V9z') + path('M7 15h10v2.500H7z', soft)),
  twin: svg(path('M4.500 9L7.500 3l3 6v12h-6zM13.500 9l3-6 3 6v12h-6z')),
  ember: svg(path('M12 2c1 4.500 7 7 7 12.500a7 7 0 0 1-14 0C5 11 7 9.500 8 7.500c.5 2 1.500 3 2.500 3.200C10 7 10.500 4 12 2z')),
  arc: svg(path('M14 2L4.500 13.500H11L9.500 22 20 9.500h-6.700z')),
  frost: svg(line('M12 3v18M4.200 7.500l15.600 9M19.800 7.500l-15.600 9', 2.2) + line('M9.500 4.500L12 6.500l2.500-2M9.500 19.500L12 17.500l2.500 2', 1.8)),
  overcharge: svg(path('M7 21l1.500-9h7L17 21z', soft) + '<circle cx="12" cy="8" r="4"/>' + line('M4.500 4.500L6 6M19.500 4.500L18 6M3 11h2M19 11h2', 2)),
  mark: svg(line('M12 2v5M12 17v5M2 12h5M17 12h5', 2.2) + '<circle cx="12" cy="12" r="6.500" fill="none" stroke="currentColor" stroke-width="2.400"/><circle cx="12" cy="12" r="2"/>'),
  foreman: svg(path('M4 16a8 8 0 0 1 16 0z') + path('M10.500 6h3v5h-3z') + path('M2 17h20v3H2z', soft)),
  courier: svg(path('M10 6c4 0 8-2 12-3-1 3-3 4-5 5 2 0 3 0 4-.5-1 3-4 4.500-7 4.500z') +
    path('M7 9a5 5 0 1 1 0 10 5 5 0 0 1 0-10z') + line('M2 6h5M2 10h2', 2)),
  dash: svg(line('M3 7h9M2 12h6M3 17h9') + line('M13 6l7 6-7 6', 3.2)),
  tar: svg(path('M12 3c3.500 4.500 5 6.800 5 9a5 5 0 0 1-10 0c0-2.200 1.500-4.500 5-9z') + path('M3 20c0-1.700 4-3 9-3s9 1.300 9 3-4 2-9 2-9-.3-9-2z', soft)),
  glass: svg(line('M5 3h14l2 18-6-3-3 3.500L9 18l-6 3z', 2.1) + line('M14 4l-4 6 4 3-3 5', 1.7)),
  armour: svg(path(SHIELD) + path('M10.800 6h2.400v12h-2.400z', fill('--ink') + soft)),
  wind: svg(line('M19.500 12a7.500 7.500 0 1 1-2.500-5.600') + path('M20.500 2.500v7h-7z')),
  prospector: svg(line('M6 4v8a6 6 0 0 0 12 0V4', 4.5) + path('M3.700 3h4.600v3.500H3.700zM15.700 3h4.600v3.500h-4.600z', fill('--stone-3'))),
  medic: svg('<circle cx="12" cy="12" r="10" opacity=".35"/>' + path('M9.500 4.500h5v5h5v5h-5v5h-5v-5h-5v-5h5z')),

  // Base dock
  zap: svg(path('M7 22l2-10h6l2 10z') + '<circle cx="12" cy="7" r="4.500"/>' + line('M3 4l2.500 2M21 4l-2.500 2', 2)),
  mortar: svg(path('M9 13l5.500-9 5 3-5.500 9z') + '<circle cx="10" cy="16" r="4.500"/>' + path('M3 20h15v2.500H3z', soft)),
  upgrade: svg(line('M5 11l7-7 7 7M5 19l7-7 7 7', 3)),
  barricade: svg(path('M4 21V8l2.500-4L9 8v13zM15 21V8l2.500-4L20 8v13z') + path('M2 11h20v3.500H2z', soft)),
  repair: svg(path('M4 5h10l3 2.500V11H4z') + line('M10 11v10', 3.6)),
  maxhp: svg(path(HEART) + line('M12 8.500v6M9 11.500h6', 2.2).replace('currentColor', 'var(--ink)')),
  pulse: svg('<circle cx="12" cy="12" r="3.500"/><circle cx="12" cy="12" r="7" fill="none" stroke="currentColor" stroke-width="2"/>' +
    '<circle cx="12" cy="12" r="10.500" fill="none" stroke="currentColor" stroke-width="1.500" opacity=".55"/>'),

  // Controls
  play: svg(line('M6 5l7 7-7 7M13 5l7 7-7 7', 3.2)),
  refresh: svg(line('M19.500 12a7.500 7.500 0 1 1-2.500-5.600') + path('M20.500 2.500v7h-7z')),
  close: svg(line('M6 6l12 12M18 6L6 18', 3)),
  wrench: svg(line('M6 18l8-8', 4) + line('M18.500 5.500l-3 3 .5 1.500 1.500.5 3-3a4.500 4.500 0 1 1-2-2z', 2.2)),
};

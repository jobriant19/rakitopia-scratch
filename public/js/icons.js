// Ikon SVG khusus (garis, bukan emoji) untuk pop-up pilihan dan palet blok.
window.IC = (() => {
const P = {
  robot: '<rect x="5" y="8" width="14" height="11" rx="3"/><path d="M12 8V4M9.5 4h5"/><circle cx="9.5" cy="13" r="1.2"/><circle cx="14.5" cy="13" r="1.2"/><path d="M9.5 16.5h5"/>',
  slime: '<path d="M5 17c-1.5-5 1-11 7-11s8.5 6 7 11c0 1.5-2 2-3.5 1.5-1.5.8-3 .8-4.5 0C8 19 5 18.5 5 17z"/><circle cx="9.5" cy="12" r=".9"/><circle cx="14.5" cy="12" r=".9"/><path d="M10 15c1 .8 3 .8 4 0"/>',
  rocket: '<path d="M12 3c3 2 4.5 5.5 4.5 9l-2 3h-5l-2-3C7.5 8.5 9 5 12 3z"/><circle cx="12" cy="10" r="1.6"/><path d="M9.5 15L7 19l3-1M14.5 15L17 19l-3-1M12 17v4"/>',
  ufo: '<ellipse cx="12" cy="14" rx="9" ry="3.5"/><path d="M7.5 13c0-3 2-5 4.5-5s4.5 2 4.5 5M8 18l-1.5 3M16 18l1.5 3M12 17.5V21"/>',
  jungle: '<path d="M12 21V11"/><path d="M12 11c-3-.5-6 0-8 2.5M12 11c3-.5 6 0 8 2.5M12 11C11 8 9 6 6 5.5M12 11c1-3 3-5 6-5.5"/>',
  volcano: '<path d="M3 20l6-11h6l6 11z"/><path d="M9 9l1.5 2 1.5-2 1.5 2 1.5-2M10 5c0-1 1-1.5 1-3M14 5c0-1 1-1.5 1-3"/>',
  ocean: '<path d="M3 15c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 10c2-2 4-2 6 0s4 2 6 0 4-2 6 0M3 20c2-2 4-2 6 0s4 2 6 0 4-2 6 0"/>',
  ice: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M12 6l-2-2M12 6l2-2M12 18l-2 2M12 18l2 2"/>',
  burst: '<path d="M12 2v5M12 17v5M2 12h5M17 12h5M5 5l3.5 3.5M15.5 15.5L19 19M19 5l-3.5 3.5M8.5 15.5L5 19"/>',
  shake: '<path d="M3 12l3-4 3 8 3-8 3 8 3-4"/><path d="M3 18h18" opacity=".5"/>',
  flash: '<path d="M13 2L5 14h6l-1 8 8-12h-6z"/>',
  coin: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v10M9.5 9.5c0-1 1-1.5 2.5-1.5s2.5.8 2.5 1.7-1 1.4-2.5 1.8-2.5.9-2.5 1.8 1 1.7 2.5 1.7 2.5-.6 2.5-1.5"/>',
  gem: '<path d="M6 4h12l4 6-10 11L2 10z"/><path d="M2 10h20M9 4l-2 6 5 11 5-11-2-6"/>',
  heart: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 018-2.5A4.5 4.5 0 0120 9c0 6-8 11-8 11z"/>',
  enemy: '<circle cx="12" cy="12" r="5"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/><path d="M10 11l1.5 1M14 11l-1.5 1"/>',
  golem: '<path d="M6 20V10l3-5h6l3 5v10z"/><path d="M9 11h2M13 11h2M9 16h6M12 5v3"/>',
  shooter: '<rect x="3" y="12" width="13" height="6" rx="2"/><circle cx="7" cy="19.5" r="1.5"/><circle cx="12" cy="19.5" r="1.5"/><path d="M16 13l5-2v6l-5-2M6 12V9h5"/>',
  bat: '<path d="M12 8c-1-2-3-3-7-3 1.5 2 1.5 4 0 6.5 2.5-.5 3.5.5 3.5 2.2 1.2-1 2.3-1 3.5 0 1.2-1 2.3-1 3.5 0 0-1.7 1-2.7 3.5-2.2-1.5-2.5-1.5-4.5 0-6.5-4 0-6 1-7 3z"/>',
  drone: '<circle cx="12" cy="12" r="3"/><path d="M4 7h6M14 7h6M4 17h6M14 17h6M9.5 10L7.5 7.5M14.5 10l2-2.5M9.5 14l-2 2.5M14.5 14l2 2.5"/>',
  ghost: '<path d="M6 20V11a6 6 0 0112 0v9l-2-2-2 2-2-2-2 2-2-2z"/><circle cx="10" cy="11" r="1.1"/><circle cx="14" cy="11" r="1.1"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>', down: '<path d="M12 5v14M6 13l6 6 6-6"/>', left: '<path d="M19 12H5M11 6l-6 6 6 6"/>', right: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  jump: '<path d="M12 18V6M7 11l5-5 5 5M6 21h12"/>', dash: '<path d="M5 6l6 6-6 6M12 6l6 6-6 6"/>', attack: '<circle cx="12" cy="12" r="6"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>', swap: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
  key: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M7 10h.01M11 10h.01M15 10h.01M8 14h8"/>',
  speaker: '<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16 9a4 4 0 010 6M18.5 6.5a8 8 0 010 11"/>', music: '<path d="M9 18V6l10-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="16.5" cy="16" r="2.5"/>',
  blaster: '<path d="M3 9h11l3 2h4v3h-6l-1 5h-4l1-5H3z"/><path d="M17 11v3"/>', shotgun: '<path d="M2 9h15l5-2v6l-5-2H2z"/><path d="M6 13l-1 6h4l1-6"/>', laser: '<path d="M2 12h14M5 8h7M5 16h7"/><path d="M16 9l5 3-5 3z"/>',
  launcher: '<path d="M3 8h14l4 4-4 4H3z"/><path d="M8 16l-2 4h4l1-4M8 12h5"/>', sword: '<path d="M14 5l5-1-1 5-8 8-4-4z"/><path d="M5 17l-2 4M8 20l-4-4M7 14l4 4"/>', staff: '<circle cx="15" cy="9" r="4"/><path d="M12 12L4 20M13 5l-2-2M18 5l2-2M19 12l2 1"/>',
  mouse: '<path d="M5 3l13 6-5.5 2L10 17z"/>', auto: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="2"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>', autofire: '<circle cx="12" cy="12" r="5"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M9 9l6 6M15 9l-6 6"/>', move: '<path d="M12 3l6 13-6-3-6 3z"/>',
  classic: '<path d="M5 21V4M5 4h13l-3 4 3 4H5"/>', trophy: '<path d="M8 4h8v6a4 4 0 01-8 0z"/><path d="M8 6H4v2a4 4 0 004 4M16 6h4v2a4 4 0 01-4 4M12 14v4M8 21h8M10 18h4"/>',
  fireworks: '<path d="M12 4v4M12 16v4M4 12h4M16 12h4M6.5 6.5l2.5 2.5M15 15l2.5 2.5M17.5 6.5L15 9M9 15l-2.5 2.5"/><circle cx="12" cy="12" r="1.5"/>', podium: '<path d="M3 21v-7h6v7M9 21V9h6v12M15 21v-9h6v9z"/>', rainbow: '<path d="M3 19a9 9 0 0118 0M6 19a6 6 0 0112 0M9 19a3 3 0 016 0"/>',
  say: '<path d="M4 5h16v11H10l-4 4v-4H4z"/>', world: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>', floor: '<path d="M3 8l9-5 9 5-9 5z"/><path d="M3 13l9 5 9-5M3 17l9 5 9-5"/>',
  score: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>', life: '<path d="M12 20s-8-5-8-11a4.5 4.5 0 018-2.5A4.5 4.5 0 0120 9c0 6-8 11-8 11z"/><path d="M9 11h6"/>',
  goal: '<path d="M5 21V4M5 4h13l-3 4 3 4H5"/>', spawn: '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>', speed: '<path d="M4 17a8 8 0 1116 0"/><path d="M12 17l4-5"/>', wait: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
  none: '<circle cx="12" cy="12" r="8"/><path d="M6.5 6.5l11 11"/>', image: '<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="9" cy="10" r="2"/><path d="M4 18l5-5 4 4 3-3 4 4"/>',
  game: '<path d="M17.3 5H6.7a4 4 0 00-4 3.6C2.6 9.4 2 14.5 2 16a3 3 0 003 3c1 0 1.5-.5 2-1l1.4-1.4a2 2 0 011.4-.6h4.4a2 2 0 011.4.6L17 18c.5.5 1 1 2 1a3 3 0 003-3c0-1.5-.6-6.600-.7-7.300A4 4 0 0017.3 5z"/><path d="M6 11h4M8 9v4M15 12h.01M18 10h.01"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>', check: '<path d="M5 12l4 4 10-10"/>',
  warn: '<path d="M12 3l10 18H2z"/><path d="M12 10v5M12 18h.01"/>', ev_hit: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/><path d="M12 8v5M12 16h.01"/>'
};
const svg = n => '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true">' + (P[n] || P.none) + '</svg>';
return { P, svg };
})();

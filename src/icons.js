/* ============ custom SVG icon set (stroke, 24px grid) ============ */
const IC = {
  logo:`<defs><linearGradient id="lg1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6D4CFF"/><stop offset="1" stop-color="#22D3EE"/></linearGradient></defs>
    <rect x="2" y="2" width="60" height="60" rx="15" fill="url(#lg1)"/>
    <path fill="#fff" fill-rule="evenodd" d="M23 21.6 32.2 26.9v10.6L23 42.8l-9.2-5.3V26.9L23 21.6Zm0 3.7a6.7 6.7 0 1 0 0 13.4 6.7 6.7 0 0 0 0-13.4Z"/>
    <rect x="30" y="29.4" width="23" height="5.2" rx="2.6" fill="#fff"/>
    <rect x="43.5" y="34.6" width="3.4" height="8.2" rx="1.7" fill="#fff"/>
    <rect x="37.4" y="34.6" width="3.4" height="5.6" rx="1.7" fill="#fff"/>
    <path fill="#fff" d="m46.5 9.5 1.5 3.9 3.9 1.5-3.9 1.5-1.5 3.9-1.5-3.9-3.9-1.5 3.9-1.5 1.5-3.9Z"/>`,
  dashboard:`<rect x="3.5" y="3.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="7" rx="1.8"/>
    <rect x="3.5" y="13.5" width="7" height="7" rx="1.8"/><rect x="13.5" y="13.5" width="7" height="7" rx="1.8"/>`,
  keys:`<circle cx="7.5" cy="15.5" r="4.3"/><path d="M11.8 15.5H20.7M17.2 15.5v3.6M20.7 15.5v2.7"/>`,
  settings:`<path d="M4 7.5h9.5M18.6 7.5H20M4 16.5h4.5M13.6 16.5H20"/><circle cx="16" cy="7.5" r="2.6"/><circle cx="11" cy="16.5" r="2.6"/>`,
  search:`<circle cx="11" cy="11" r="6.6"/><path d="m16.2 16.2 4.8 4.8"/>`,
  plus:`<path d="M12 5v14M5 12h14"/>`,
  zap:`<path d="M13 2.5 4.5 13.5h6L10.5 21.5 19.5 10.5h-6L13 2.5Z"/>`,
  copy:`<rect x="9" y="9" width="11.5" height="11.5" rx="2.5"/><path d="M5.5 15H4.8A2.3 2.3 0 0 1 2.5 12.7V4.8a2.3 2.3 0 0 1 2.3-2.3h7.9a2.3 2.3 0 0 1 2.3 2.3v.7"/>`,
  check:`<path d="m4.5 12.5 5 5 10-11"/>`,
  x:`<path d="M6 6 18 18M18 6 6 18"/>`,
  sun:`<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M18.7 5.3l-1.6 1.6M6.9 17.1l-1.6 1.6"/>`,
  moon:`<path d="M20.6 13.6A8.6 8.6 0 1 1 10.4 3.4a7 7 0 0 0 10.2 10.2Z"/>`,
  auto:`<circle cx="12" cy="12" r="8.6"/><path d="M12 3.4v17.2" stroke-dasharray="2.4 2.8"/><path d="M12 3.4a8.6 8.6 0 0 1 0 17.2" fill="currentColor" fill-opacity=".25" stroke="none"/>`,
  globe:`<circle cx="12" cy="12" r="8.7"/><path d="M3.3 12h17.4M12 3.3c2.6 2.4 4 5.4 4 8.7s-1.4 6.3-4 8.7c-2.6-2.4-4-5.4-4-8.7s1.4-6.3 4-8.7Z"/>`,
  lock:`<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7"/><path d="M12 14.5v2.5"/>`,
  unlock:`<rect x="4.5" y="10.5" width="15" height="10" rx="2.5"/><path d="M8 10.5V7.8a4 4 0 0 1 7.7-1.4"/>`,
  eye:`<path d="M2.4 12S6 5.4 12 5.4 21.6 12 21.6 12 18 18.6 12 18.6 2.4 12 2.4 12Z"/><circle cx="12" cy="12" r="3.1"/>`,
  eyeoff:`<path d="M4.2 4.2 19.8 19.8M9.9 5.9A9.8 9.8 0 0 1 12 5.4c6 0 9.6 6.6 9.6 6.6a17.7 17.7 0 0 1-3.2 3.9M6.5 7.8A17.4 17.4 0 0 0 2.4 12s3.6 6.6 9.6 6.6a9.3 9.3 0 0 0 3.7-.7"/><path d="M9.9 9.9a3.1 3.1 0 0 0 4.3 4.3"/>`,
  trash:`<path d="M4 7h16M9.5 7V4.6h5V7M6.3 7l.9 13.1h9.6L17.7 7M10 11v5.5M14 11v5.5"/>`,
  pencil:`<path d="M16.8 3.2a2.9 2.9 0 0 1 4 4L7.5 20.5 2.5 22l1.5-5L16.8 3.2Z"/>`,
  star:`<path d="m12 3 2.7 5.7 6.3.7-4.7 4.3 1.3 6.2-5.6-3.2-5.6 3.2 1.3-6.2L3.3 9.4l6.3-.7L12 3Z"/>`,
  clock:`<circle cx="12" cy="12" r="8.7"/><path d="M12 6.8V12l3.6 2.1"/>`,
  refresh:`<path d="M20.5 12a8.5 8.5 0 0 1-14.9 5.6L3.5 15.4M3.5 12a8.5 8.5 0 0 1 14.9-5.6l2.1 2.2"/><path d="M20.8 3.6v5h-5M3.2 20.4v-5h5"/>`,
  download:`<path d="M12 3.5v11.4m0 0 4.6-4.6M12 14.9l-4.6-4.6"/><path d="M4.5 17.2v2.1a2.2 2.2 0 0 0 2.2 2.2h10.6a2.2 2.2 0 0 0 2.2-2.2v-2.1"/>`,
  upload:`<path d="M12 15.2V3.8m0 0 4.6 4.6M12 3.8 7.4 8.4"/><path d="M4.5 17.2v2.1a2.2 2.2 0 0 0 2.2 2.2h10.6a2.2 2.2 0 0 0 2.2-2.2v-2.1"/>`,
  terminal:`<rect x="2.8" y="4.2" width="18.4" height="15.6" rx="2.5"/><path d="m7 9.5 3 3-3 3M12.5 15.5H17"/>`,
  braces:`<path d="M8.5 3.5H7.6a2.1 2.1 0 0 0-2.1 2.1v3a2.1 2.1 0 0 1-2.1 2.1 2.1 2.1 0 0 1 2.1 2.1v3a2.1 2.1 0 0 0 2.1 2.1h.9M15.5 3.5h.9a2.1 2.1 0 0 1 2.1 2.1v3a2.1 2.1 0 0 0 2.1 2.1 2.1 2.1 0 0 0-2.1 2.1v3a2.1 2.1 0 0 1-2.1 2.1h-.9"/>`,
  filetext:`<path d="M13.6 3H6.5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V8.9L13.6 3Z"/><path d="M13.6 3v5.9h5.9M9 13h6M9 17h6"/>`,
  layers:`<path d="m12 3 9 4.9-9 4.9-9-4.9L12 3Z"/><path d="m3.6 12.3 8.4 4.6 8.4-4.6M3.6 16.7l8.4 4.6 8.4-4.6"/>`,
  chevron:`<path d="m6.5 9.5 5.5 5.5 5.5-5.5"/>`,
  external:`<path d="M13.8 4.5h6v6M19.8 4.5l-9.4 9.4"/><path d="M19.5 14.5v4.4a2.1 2.1 0 0 1-2.1 2.1H6.1a2.1 2.1 0 0 1-2.1-2.1V7.6a2.1 2.1 0 0 1 2.1-2.1h4.4"/>`,
  alert:`<path d="M12 3 2.8 19.6h18.4L12 3Z"/><path d="M12 9.6v4.6M12 17.4h.02"/>`,
  info:`<circle cx="12" cy="12" r="8.7"/><path d="M12 11v5.4M12 7.7h.02"/>`,
  sparkle:`<path d="M11 3.5 12.6 8l4.5 1.6-4.5 1.6L11 15.7 9.4 11.2 4.9 9.6 9.4 8 11 3.5Z"/><path d="m18 14.5.9 2.4 2.4.9-2.4.9-.9 2.4-.9-2.4-2.4-.9 2.4-.9.9-2.4Z"/>`,
  command:`<path d="M18 3a3 3 0 0 0-3 3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 0 0 3-3 3 3 0 0 0-3-3z"/>`,
  filter:`<path d="M3.5 5h17l-6.4 7.7v5.1l-4.2 2.3v-7.4L3.5 5Z"/>`,
  more:`<circle cx="5" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1.7" fill="currentColor" stroke="none"/><circle cx="19" cy="12" r="1.7" fill="currentColor" stroke="none"/>`,
  activity:`<path d="M3 12h4l3-7.5 4 15 3-7.5h4"/>`,
  shield:`<path d="m12 2.8 8 3v6.1c0 4.5-3.1 7.6-8 9.3-4.9-1.7-8-4.8-8-9.3V5.8l8-3Z"/><path d="m8.8 11.8 2.3 2.3 4.1-4.4"/>`,
  folder:`<path d="M3 6.7a2 2 0 0 1 2-2h4.1l2.5 2.6H19a2 2 0 0 1 2 2v7.9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6.7Z"/>`,
  palette:`<path d="M12 3a9 9 0 0 0 0 18h1.2a2 2 0 0 0 0-4H12a1.6 1.6 0 0 1 0-3.2h5.2a3.8 3.8 0 0 0 3.8-3.8C21 6.1 17 3 12 3Z"/><circle cx="7.6" cy="10.2" r="1.15" fill="currentColor" stroke="none"/><circle cx="11" cy="7" r="1.15" fill="currentColor" stroke="none"/><circle cx="15.6" cy="7.8" r="1.15" fill="currentColor" stroke="none"/>`,
  key2:`<circle cx="8" cy="8" r="4.5"/><path d="M11.2 11.2 20.5 20.5M17.2 17.2l2.2-2.2M14.5 14.5l2.2-2.2"/>`,
  list:`<path d="M8.5 6.2H21M8.5 12H21M8.5 17.8H21"/><circle cx="4" cy="6.2" r="1.1" fill="currentColor" stroke="none"/><circle cx="4" cy="12" r="1.1" fill="currentColor" stroke="none"/><circle cx="4" cy="17.8" r="1.1" fill="currentColor" stroke="none"/>`,
  lightbulb:`<path d="M9 18.2h6M10 21.2h4"/><path d="M12 2.8a6.4 6.4 0 0 0-3.6 11.7c.7.5 1.1 1.3 1.1 2.1h5c0-.9.4-1.6 1.1-2.1A6.4 6.4 0 0 0 12 2.8Z"/>`,
  history:`<path d="M3.5 12a8.5 8.5 0 1 1 2.5 6M3.5 12V7.5M3.5 12h4.5"/><path d="M12 7.5V12l3.3 2"/>`,
  wand:`<path d="m4 20 11-11M14.8 5.6 15.6 3l.8 2.6L19 6.4l-2.6.8-.8 2.6-.8-2.6L12.2 6.4l2.6-.8Z"/><path d="M19 14.4l.6 1.8 1.8.6-1.8.6-.6 1.8-.6-1.8-1.8-.6 1.8-.6.6-1.8Z"/>`,
  off:`<path d="M3.5 12S7 5.4 12 5.4c1.4 0 2.6.4 3.7 1M20.5 12s-.7 1.3-2 2.7M19.8 4.2 4.2 19.8"/><path d="M10.4 10.4a3.1 3.1 0 0 0 4.3 4.3"/>`,
  bell:`<path d="M18.2 9a6.2 6.2 0 1 0-12.4 0c0 5.6-2.1 7.1-2.1 7.1h16.6s-2.1-1.5-2.1-7.1"/><path d="M10.1 19.9a2 2 0 0 0 3.8 0"/>`,
  bellOff:`<path d="M8.2 4.2A6.2 6.2 0 0 1 18.2 9c0 5.6 2.1 7.1 2.1 7.1H6.4"/><path d="M3.5 3.5 20.5 20.5"/><path d="M10.1 19.9a2 2 0 0 0 3.8 0"/>`,
  gauge:`<path d="M4.5 17.2a8.6 8.6 0 1 1 15 0"/><path d="m12 16.8 3.6-5.4"/><circle cx="12" cy="16.8" r="1.3"/>`,
  wallet:`<path d="M4.5 8a2.2 2.2 0 0 1 2.2-2.2h10.6A2.2 2.2 0 0 1 19.5 8v8.3a2.2 2.2 0 0 1-2.2 2.2H6.7a2.2 2.2 0 0 1-2.2-2.2V8Z"/><path d="M4.5 9.5V6.9A1.9 1.9 0 0 1 6.4 5h8.9"/><path d="M16 13.3h3"/>`,
  panel:`<rect x="3.5" y="4.5" width="17" height="15" rx="2.6"/><path d="M9.6 4.5v15"/>`,
  calendar:`<rect x="3.5" y="5" width="17" height="15.5" rx="2.6"/><path d="M8 3v4M16 3v4M3.5 10.5h17"/><path d="M8 14.5h2.5M13.5 14.5H16M8 17.5h2.5"/>`,
  inbox:`<path d="M3.5 12.5h4l1.7 2.6h5.6l1.7-2.6h4"/><path d="M3.5 12.7 6 5.3h12l2.5 7.4V17a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 17v-4.3Z"/>`,
  layersPlus:`<path d="m12 2.8 8.4 4.6-8.4 4.6-8.4-4.6L12 2.8Z"/><path d="m3.6 12.2 8.4 4.6 8.4-4.6"/><path d="M18.7 17.6v5M16.2 20.1h5"/>`,
  collapseAll:`<path d="m7 10.5 5-5 5 5"/><path d="M4.5 19.5h15"/>`,
  expandAll:`<path d="m7 13.5 5 5 5-5"/><path d="M4.5 4.5h15"/>`,
  chevronsUp:`<path d="m7 14.5 5-5 5 5"/>`,
  model:`<path d="M4.5 7.5h15v11a1.8 1.8 0 0 1-1.8 1.8H6.3a1.8 1.8 0 0 1-1.8-1.8v-11Z"/><path d="M8.5 10.5h7M8.5 14h7M8.5 17.5h4"/>`,
  tag:`<path d="M3.5 12.5V4.5a1 1 0 0 1 1-1h8l8 8-8 8-8-8Z"/><circle cx="8" cy="8" r="1.4"/>`,
  percent:`<path d="M19 5 5 19"/><circle cx="7.5" cy="7.5" r="2.5"/><circle cx="16.5" cy="16.5" r="2.5"/>`,
};
function icon(name, size) {
  const inner = IC[name] || IC.info;
  const vb = name === 'logo' ? '0 0 64 64' : '0 0 24 24';
  const s = size ? `width="${size}" height="${size}"` : '';
  return `<svg viewBox="${vb}" ${s} fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
}
/* ============ provider marks (custom solid glyphs) ============ */
const MARKS = {
  openai:`<path d="M12 2.6 20.1 7.3v9.4L12 21.4 3.9 16.7V7.3L12 2.6Zm0 3.1L6.7 8.7v6.6l5.3 3 5.3-3V8.7L12 5.7Z" fill-rule="evenodd"/><circle cx="12" cy="12" r="3" />`,
  anthropic:`<path d="M13.3 4.5 20 19.5h-4.1l-1.2-3h-5.4l-1.2 3H4l6.7-15h2.6Zm-1.3 5-1.5 3.7h3L12 9.5Z" fill-rule="evenodd"/>`,
  gemini:`<path d="M12 2.8c.9 4.6 4.6 8.3 9.2 9.2-4.6.9-8.3 4.6-9.2 9.2-.9-4.6-4.6-8.3-9.2-9.2 4.6-.9 8.3-4.6 9.2-9.2Z"/>`,
  openrouter:`<circle cx="12" cy="12" r="3.4"/><ellipse rx="9.3" ry="4.2" transform="rotate(-24 12 12)"/><circle cx="19.5" cy="8" r="1.6" fill="currentColor" stroke="none"/>`,
  groq:`<path d="M13.2 2.6 4.3 13.8h6.1l-.9 7.6 8.9-11.2h-6.1l.9-7.6Z"/>`,
  deepseek:`<path d="M12 3.2c-4.9 0-8.8 3.7-8.8 8.3 0 2.6 1.3 5 3.4 6.6l1.3-1.8a6 6 0 0 1-2.3-4.8c0-3.4 2.9-6.1 6.4-6.1 1.7 0 3.2.6 4.3 1.6l1.2-1.9A8.9 8.9 0 0 0 12 3.2Z"/><path d="M17.4 6.3 16.2 8.2a6.2 6.2 0 0 1 1.3 3.3l2.2-.9a8.4 8.4 0 0 0-2.3-4.3ZM12 9.3a2.9 2.9 0 0 0-1.5 5.4l1.5-2.3 1.5 2.3a2.9 2.9 0 0 0-1.5-5.4Z"/>`,
  mistral:`<rect x="3" y="3" width="5" height="5" rx="1.2"/><rect x="16" y="3" width="5" height="5" rx="1.2" fill="currentColor" opacity=".45" stroke="none"/><rect x="9.5" y="3" width="5" height="5" rx="1.2"/><rect x="3" y="9.5" width="5" height="5" rx="1.2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1.2"/><rect x="16" y="9.5" width="5" height="5" rx="1.2" fill="currentColor" opacity=".45" stroke="none"/><rect x="3" y="16" width="5" height="5" rx="1.2" fill="currentColor" opacity=".45" stroke="none"/><rect x="9.5" y="16" width="5" height="5" rx="1.2"/><rect x="16" y="16" width="5" height="5" rx="1.2" fill="currentColor" opacity=".45" stroke="none"/>`,
  xai:`<path d="M3.5 3.5 10.6 12 3.5 20.5h4L12 14.4l4.5 6.1h4L13.4 12l7.1-8.5h-4L12 9.6 7.5 3.5h-4Z"/>`,
  together:`<path d="M12 2.8 20.5 7.6v8.8L12 21.2 3.5 16.4V7.6L12 2.8Zm0 3L6.3 9v6L12 18.2 17.7 15V9L12 5.8Z" fill-rule="evenodd"/><path d="M12 9.2l3.2 1.8v3.4L12 16.2l-3.2-1.8V11L12 9.2Z"/>`,
  perplexity:`<path d="M12 2.6 20.1 7.3v9.4L12 21.4 3.9 16.7V7.3L12 2.6Zm0 5.2a4.2 4.2 0 1 0 0 8.4 4.2 4.2 0 0 0 0-8.4Z" fill-rule="evenodd"/><circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none"/>`,
  cohere:`<path d="M4.5 4.5v15c4.5 0 6.8-2.2 6.8-5.4 0-2.5-1.6-4-3.9-4.4 2.1-.5 3.4-1.9 3.4-3.6 0-3.3-3.3-5.3-6.3-1.6Z" transform="translate(1.5 0)"/><path d="M12.5 19.5h4.2c2.7 0 4.3-1.6 4.3-3.9 0-2.2-1.6-3.8-4.3-3.8h-4.2Z"/>`,
  ollama:`<rect x="5" y="3.5" width="3.4" height="6" rx="1.5"/><rect x="15.6" y="3.5" width="3.4" height="6" rx="1.5"/><path d="M12 6.5c4.3 0 7.2 3.1 7.2 7.1 0 4.3-3.1 6.9-7.2 6.9s-7.2-2.6-7.2-6.9c0-4 2.9-7.1 7.2-7.1Z"/><circle cx="9.4" cy="13" r="1.1" fill="currentColor" stroke="none"/><circle cx="14.6" cy="13" r="1.1" fill="currentColor" stroke="none"/>`,
  custom:`<path d="M9.3 3.5H6a2.5 2.5 0 0 0-2.5 2.5v3.3a2.5 2.5 0 0 0 2.5 2.5h1.4v4.4a2.2 2.2 0 0 0 4.4 0v-4.4h1a2.5 2.5 0 0 0 2.5-2.5V6a2.5 2.5 0 0 0-2.5-2.5h-3.5Z" transform="translate(2 1)"/>`,
};
function mark(preset, size) {
  const inner = MARKS[preset] || MARKS.custom;
  const s = size ? `width="${size}" height="${size}"` : '';
  return `<svg viewBox="0 0 24 24" ${s} fill="currentColor" stroke="currentColor" stroke-width="1.1" stroke-linejoin="round" aria-hidden="true">${inner}</svg>`;
}

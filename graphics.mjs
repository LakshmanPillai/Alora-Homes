const drawings={
  pin:'<path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7.5 3v4M16.5 3v4M3 10h18M8 14h.15M12 14h.15M16 14h.15M8 17h.15M12 17h.15"/>',
  airbnb:'<path stroke-width="1.8" d="M12 15.9C11.2 17 8.4 21.8 5.4 21.8A3.8 3.8 0 0 1 1.9 16.5C3.45 12.6 6.2 6.8 8 3.7 9.93.22 14.1.2 16 3.7c1.8 3.1 4.56 8.9 6.1 12.8a3.8 3.8 0 0 1-3.5 5.3c-3 0-5.8-4.8-6.6-5.9Zm0 0c-1.6-2.1-3.1-4.7-3.1-6.2 0-3.8 6.2-3.8 6.2 0 0 1.5-1.5 4.1-3.1 6.2Z"/>',
  wa:'<path stroke-width="1.7" d="M3.5 17A10 10 0 1 1 7 20.6L2 22Z"/><path fill="currentColor" stroke="none" d="M7.2 7q1-1.1 2 .1l1.05 2.23q.2.4-.25.9l-.82.91c-.23.25.03.6.31 1a9 9 0 0 0 3.58 2.95c.34.14.56.09.77-.19l.92-1.17c.18-.26.48-.34.8-.17l2.35 1.1c.42.19.35.6.2 1.11-.36 1.52-1.99 2.18-3.4 1.84-3.57-.85-7.61-4.48-8.31-7.54-.3-1.3.13-2.25.8-3.07Z"/>',
  next:'<path d="m9 5 7 7-7 7"/>',prev:'<path d="m15 5-7 7 7 7"/>',
  down:'<path d="m5 9 7 7 7-7"/>',plus:'<path d="M5 12h14M12 5v14"/>',minus:'<path d="M5 12h14"/>',
  menu:'<path d="M2 8h20M2 16h20"/>',close:'<path d="M5 5l14 14M5 19 19 5"/>',
  guests:'<circle cx="9.2" cy="7.4" r="3.45"/><path d="M2.5 20v-1a5.8 5.8 0 0 1 5.8-5.7H10a5.8 5.8 0 0 1 5.9 5.7v1M15.5 4.2a3.4 3.4 0 0 1 0 6.5m2.1 2.9a5.9 5.9 0 0 1 4 5.5v.9"/>',
  room:'<path d="M5 21V5.5L15 3v18M4 4h15v17M2 21h20M12 12v2"/>',
  bed:'<path d="M3 13V6q0-1 2-1h14q2 0 2 1v7M5 12v-2a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v2-2a2 2 0 0 1 2-2h3a2 2 0 0 1 2 2v2M2 17v-3a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v3H2Zm1 0v2.5M21 17v2.5"/>',
  bath:'<path d="M2 12h20M3 12l1.1 4.1Q5 19 8 19h8q3 0 3.9-2.9L21 12M6 19l-1 2m13-2 1 2M5 12V5.7q0-2.7 2.5-2.7 1.7 0 2.5 2M8 8a2.7 2.7 0 1 1 5.4 0Z"/>',
  home:'<path d="M2 11 12 3l10 8M5 9v12h14V9M10 21v-7h4v7"/>',
  wifi:'<path d="M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0M8.5 15.5a5.5 5.5 0 0 1 7 0"/><circle cx="12" cy="19" r=".8"/>',
  wind:'<path d="M2 8h9a3 3 0 1 0-3-3M2 12h17a3 3 0 1 0-3-3M4 16h9a3 3 0 1 1-3 3"/>',
  pot:'<path d="M4 10h16v6q0 4-4 4H8q-4 0-4-4v-6ZM2 10h20M8 6h8M10 6V4h4v2M4 14H1M20 14h3"/>',
  desk:'<path d="M2 12h20M4 12v9m16-9v9M14 12V4H5v8m12-5h4l-1 5h-2ZM4 16h16"/>',
  car:'<path d="M3 12l2.5-6a2 2 0 0 1 2-1.4h9A2 2 0 0 1 18.6 6L21 12m-19 0q0-1 1-1h18q1 0 1 1v6H2ZM4 18v2m16-2v2M5 14.5h2m10 0h2"/>',
  plug:'<path d="M7 2v5m10-5v5M4 7h16v3c0 4-3 7-8 7s-8-3-8-7ZM12 17v5M13 9l-2 3h2l-2 2"/>',
  tv:'<rect x="2" y="4" width="20" height="14" rx="2"/><path d="M8 21h8m-4-3v3"/>',
  paw:'<ellipse cx="8.6" cy="5.8" rx="2" ry="2.9"/><ellipse cx="15.4" cy="5.8" rx="2" ry="2.9"/><ellipse cx="3.7" cy="11" rx="1.8" ry="2.4"/><ellipse cx="20.3" cy="11" rx="1.8" ry="2.4"/><path d="M5.1 17.5c0-1.9 4.3-7.1 6.9-7.1s6.9 5.2 6.9 7.1a3.3 3.3 0 0 1-4.2 3.2c-2.6-.9-2.8-.9-5.4 0a3.3 3.3 0 0 1-4.2-3.2Z"/>',
  grid:'<rect x="3" y="3" width="7" height="7" rx=".7"/><rect x="14" y="3" width="7" height="7" rx=".7"/><rect x="3" y="14" width="7" height="7" rx=".7"/><rect x="14" y="14" width="7" height="7" rx=".7"/>',
  book:'<path d="M12 6q-5-3-10-1v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14"/>',
  star:'<path fill="currentColor" stroke="none" d="m12 1.6 3.14 6.6 7.26 1.04-5.24 5.1L18.4 22 12 18.35 5.6 22l1.24-7.66-5.24-5.1L8.86 8.2Z"/>',
  expand:'<path d="M3 9V3h6m6 0h6v6M3 15v6h6m6 0h6v-6"/>'
};
export const icon=(n)=>'<svg class="icon i-'+n+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+drawings[n]+'</svg>';
export const badge='<svg viewBox="0 0 36 62" class="laurel" fill="currentColor" aria-hidden="true"><path d="M32 60Q3 43 16 12" fill="none" stroke="currentColor" stroke-width="1.8"/><path d="M14 18Q14 8 25 2q-1 10-11 16M11 28Q4 24 7 11q7 10 4 17m1-2q3-10 12-12-1 9-12 12M11 39Q1 34 1 24q10 6 10 15m1-1q-1-10 8-15 1 10-8 15m5 11Q5 48 1 37q12 3 16 12m0-2q-5-9 2-17 3 9-2 17m9 9Q14 60 7 50q10-1 19 6m0-1q-7-6-4-16 6 7 4 16Z"/></svg>';
export const mark='<svg viewBox="0 0 76 62" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="mark"><path d="M3 45q9-11 18-11 9 0 21 11t23 6M6 50q7-9 15-9t18 9q9 7 17 7M12 54q8-12 22 0l6 5M32 37q12-12 23-7 7 4 18 14M38 41q12-13 25 0l7 6M44 45q7-7 15 0l5 5M21 30a17 17 0 0 1 33-5"/>'+Array.from({length:15},(_,i)=>'<path transform="rotate('+(i*12-84)+' 38 31)" d="M38 9V'+(i%2===0?2:5)+'"/>').join('')+'</svg>';
export const logo='<a href="#home" class="brand" aria-label="Alora Homes, back to top">'+mark+'<span>Alora<small>HOMES</small></span></a>';


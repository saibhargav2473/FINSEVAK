import React from 'react';

const iconPaths = {
  bank: <><path d="m3 10 9-7 9 7" /><path d="M4 10h16M5 10v9m4-9v9m5-9v9m5-9v9M3 21h18" /></>,
  book: <><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" /></>,
  briefcase: <><rect x="3" y="7" width="18" height="14" rx="2" /><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 12h18m-11 0v2h4v-2" /></>,
  calculator: <><rect x="5" y="2" width="14" height="20" rx="2" /><path d="M8 6h8M8 11h.01M12 11h.01M16 11h.01M8 15h.01M12 15h.01M16 15h.01M8 19h.01M12 19h.01M16 19h.01" /></>,
  card: <><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20m-16 5h4" /></>,
  chart: <><path d="M3 3v18h18" /><path d="m7 14 4-4 4 3 6-7" /></>,
  flame: <><path d="M12 22c4.4 0 7-3 7-7 0-3-2-5-4-7-.2 2-1 3-2 4-1-4-3-7-6-9 1 5-3 7-3 12 0 4 3 7 8 7Z" /><path d="M12 22c-2 0-3-1.5-3-3.5 0-1.5 1-2.5 2-3.5 0 1.2.5 2 1.5 2.5.2-1.5 1-2.5 2-3.5.3 3.5 1.5 4 1.5 5 0 1.8-1.5 3-4 3Z" /></>,
  flask: <><path d="M9 3h6m-5 0v7l-5.5 9a2 2 0 0 0 1.7 3h11.6a2 2 0 0 0 1.7-3L14 10V3" /><path d="M8 16h8" /></>,
  lightbulb: <><path d="M9 18h6m-5 4h4m-6-7a7 7 0 1 1 8 0c-.8.6-1 1.2-1 3h-5c0-1.8-.2-2.4-1-3Z" /></>,
  lock: <><rect x="4" y="10" width="16" height="11" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2" /></>,
  map: <><path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3V6Z" /><path d="M9 3v15m6-12v15" /></>,
  robot: <><rect x="4" y="8" width="16" height="12" rx="3" /><path d="M12 4v4m-3 5h.01M15 13h.01M8 17h8M2 12v4m20-4v4" /><circle cx="12" cy="3" r="1" /></>,
  seedling: <><path d="M12 22v-9m0 3c-5 0-8-3-8-8 5 0 8 3 8 8Zm0-4c0-5 3-8 8-8 0 5-3 8-8 8Z" /></>,
  graduation: <><path d="m2 10 10-5 10 5-10 5-10-5Z" /><path d="M6 12v5c4 3 8 3 12 0v-5m4-2v6" /></>,
  repeat: <><path d="m17 2 4 4-4 4M3 11V9a3 3 0 0 1 3-3h15M7 22l-4-4 4-4m14-1v2a3 3 0 0 1-3 3H3" /></>,
  wallet: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 8h16a2 2 0 0 0 0-4H6a3 3 0 0 0-3 3v1Zm13 7h.01" /><path d="M17 12h4v5h-4a2.5 2.5 0 0 1 0-5Z" /></>,
  warning: <><path d="m10.3 3.9-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.7-3.1l-8-14a2 2 0 0 0-3.4 0Z" /><path d="M12 9v4m0 4h.01" /></>
};

function Icon({ name, size = 24, className, title }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden={title ? undefined : 'true'} role={title ? 'img' : undefined}>
      {title && <title>{title}</title>}
      {iconPaths[name] || iconPaths.chart}
    </svg>
  );
}

export default Icon;

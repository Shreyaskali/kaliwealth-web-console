import type { ReactNode } from "react";

type IconProps = { size?: number };

function Svg({ size = 16, children }: IconProps & { children: ReactNode }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={{ flexShrink: 0 }}>
      {children}
    </svg>
  );
}

export const Icon = {
  dashboard: (p: IconProps) => (<Svg {...p}><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M3 10h18M10 10v11" /></Svg>),
  chart: (p: IconProps) => (<Svg {...p}><path d="M3 3v18h18" /><path d="M7 15l4-5 3 3 5-6" /></Svg>),
  wallet: (p: IconProps) => (<Svg {...p}><rect x="3" y="6" width="18" height="13" rx="3" /><path d="M3 10h18" /><circle cx="16.5" cy="14.5" r="1" fill="currentColor" /></Svg>),
  target: (p: IconProps) => (<Svg {...p}><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="0.8" fill="currentColor" /></Svg>),
  plan: (p: IconProps) => (<Svg {...p}><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /><path d="M9 8h6M9 12h6" /></Svg>),
  repeat: (p: IconProps) => (<Svg {...p}><path d="M17 2l3 3-3 3" /><path d="M4 11V9a3 3 0 0 1 3-3h13M7 22l-3-3 3-3" /><path d="M20 13v2a3 3 0 0 1-3 3H4" /></Svg>),
  file: (p: IconProps) => (<Svg {...p}><path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" /><path d="M14 3v6h6M9 13h6M9 17h4" /></Svg>),
  percent: (p: IconProps) => (<Svg {...p}><path d="M19 5L5 19" /><circle cx="7" cy="7" r="2.4" /><circle cx="17" cy="17" r="2.4" /></Svg>),
  folder: (p: IconProps) => (<Svg {...p}><path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /></Svg>),
  search: (p: IconProps) => (<Svg {...p}><circle cx="11" cy="11" r="7" /><path d="M21 21l-4.3-4.3" /></Svg>),
  bell: (p: IconProps) => (<Svg {...p}><path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8M10.3 21a2 2 0 0 0 3.4 0" /></Svg>),
  trend: (p: IconProps) => (<Svg {...p}><path d="M3 17l6-6 4 4 8-8" /><path d="M15 7h6v6" /></Svg>),
  alert: (p: IconProps) => (<Svg {...p}><path d="M12 3.5L2.5 20h19z" /><path d="M12 10v4M12 17.2v.3" /></Svg>),
  gem: (p: IconProps) => (<Svg {...p}><path d="M6 3h12l4 6-10 12L2 9z" /><path d="M2 9h20" /></Svg>),
  checkCircle: (p: IconProps) => (<Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M8.5 12.5l2.5 2.5 4.5-5" /></Svg>),
  clock: (p: IconProps) => (<Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></Svg>),
  info: (p: IconProps) => (<Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M12 11v5M12 7.8v.3" /></Svg>),
  chevronDown: (p: IconProps) => (<Svg {...p}><path d="M6 9l6 6 6-6" /></Svg>),
  chevronRight: (p: IconProps) => (<Svg {...p}><path d="M9 6l6 6-6 6" /></Svg>),
  arrowUpRight: (p: IconProps) => (<Svg {...p}><path d="M7 17L17 7M9 7h8v8" /></Svg>),
  dots: (p: IconProps) => (<Svg {...p}><circle cx="5" cy="12" r="1.1" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1.1" fill="currentColor" stroke="none" /><circle cx="19" cy="12" r="1.1" fill="currentColor" stroke="none" /></Svg>),
  eye: (p: IconProps) => (<Svg {...p}><path d="M2 12s3.5-6.5 10-6.5S22 12 22 12s-3.5 6.5-10 6.5S2 12 2 12z" /><circle cx="12" cy="12" r="2.8" /></Svg>),
  repeatIcon: (p: IconProps) => (<Svg {...p}><path d="M17 2l3 3-3 3" /><path d="M4 11V9a3 3 0 0 1 3-3h13" /><path d="M7 22l-3-3 3-3" /><path d="M20 13v2a3 3 0 0 1-3 3H4" /></Svg>),
  columns: (p: IconProps) => (<Svg {...p}><path d="M4 5v14M10 5v14M16 5v14M21 5v14" /></Svg>),
  filter: (p: IconProps) => (<Svg {...p}><path d="M3 5h18l-7 8v5l-4 2v-7z" /></Svg>),
  plus: (p: IconProps) => (<Svg {...p}><path d="M12 5v14M5 12h14" /></Svg>),
  x: (p: IconProps) => (<Svg {...p}><path d="M6 6l12 12M18 6L6 18" /></Svg>),
  check: (p: IconProps) => (<Svg {...p}><path d="M4 12.5l5 5L20 6.5" /></Svg>),
  download: (p: IconProps) => (<Svg {...p}><path d="M12 3v12M7 11l5 5 5-5M4 21h16" /></Svg>),
  logout: (p: IconProps) => (<Svg {...p}><path d="M9 21H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h3M16 17l5-5-5-5M21 12H9" /></Svg>),
  settings: (p: IconProps) => (<Svg {...p}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .34 1.87l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06A1.7 1.7 0 0 0 15 19.4a1.7 1.7 0 0 0-1 1.55V21a2 2 0 1 1-4 0v-.09A1.7 1.7 0 0 0 9 19.4a1.7 1.7 0 0 0-1.87.34l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.7 1.7 0 0 0 4.6 15a1.7 1.7 0 0 0-1.55-1H3a2 2 0 1 1 0-4h.09A1.7 1.7 0 0 0 4.6 9a1.7 1.7 0 0 0-.34-1.87l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.7 1.7 0 0 0 9 4.6a1.7 1.7 0 0 0 1-1.55V3a2 2 0 1 1 4 0v.09a1.7 1.7 0 0 0 1 1.51 1.7 1.7 0 0 0 1.87-.34l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.7 1.7 0 0 0 19.4 9c.24.6.86 1 1.51 1H21a2 2 0 1 1 0 4h-.09c-.65 0-1.27.4-1.51 1z" /></Svg>),
  help: (p: IconProps) => (<Svg {...p}><circle cx="12" cy="12" r="9" /><path d="M9.5 9a2.5 2.5 0 0 1 4.9.7c0 1.6-2.4 2-2.4 3.3M12 17.2v.3" /></Svg>),
};

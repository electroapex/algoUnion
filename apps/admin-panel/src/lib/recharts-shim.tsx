import React from 'react';

export const ResponsiveContainer = (props: any) => {
  return <div style={{ width: '100%', height: '100%', minHeight: '300px' }} className="w-full h-full">{props.children}</div>;
};

export const AreaChart = (props: any) => {
  return (
    <svg width="100%" height="100%" viewBox="0 0 500 300" preserveAspectRatio="none" className="overflow-visible w-full h-full">
      <line x1="0" y1="50" x2="500" y2="50" stroke="currentColor" className="text-border/40" strokeWidth="0.5" strokeDasharray="3 3" />
      <line x1="0" y1="120" x2="500" y2="120" stroke="currentColor" className="text-border/40" strokeWidth="0.5" strokeDasharray="3 3" />
      <line x1="0" y1="190" x2="500" y2="190" stroke="currentColor" className="text-border/40" strokeWidth="0.5" strokeDasharray="3 3" />
      <line x1="0" y1="260" x2="500" y2="260" stroke="currentColor" className="text-border" strokeWidth="0.5" />
      
      <path d="M 0 200 Q 125 100, 250 180 T 500 80 L 500 260 L 0 260 Z" fill="url(#area-gradient)" opacity="0.15" />
      <path d="M 0 200 Q 125 100, 250 180 T 500 80" fill="none" stroke="var(--primary)" strokeWidth="2.5" />
      
      <defs>
        <linearGradient id="area-gradient" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="var(--primary)" />
          <stop offset="100%" stopColor="var(--primary)" stopOpacity="0" />
        </linearGradient>
      </defs>
      
      {props.children}
    </svg>
  );
};

export const Area = (props: any) => null;

export const BarChart = (props: any) => {
  const data = props.data;
  return (
    <div className="flex h-full w-full items-end justify-between gap-4 pt-8 pb-4 px-2">
      {data?.map((d: any, i: number) => {
        const val = d.value || d.apps || d.signups || 50;
        const max = 150; 
        const pct = Math.min(100, Math.max(15, (val / max) * 100));
        return (
          <div key={i} className="group relative flex flex-1 flex-col items-center gap-2 h-full justify-end">
            <div className="w-full rounded-t-lg bg-primary/20 hover:bg-primary/40 transition-all duration-200" style={{ height: `${pct}%` }}>
              <div className="absolute -top-7 left-1/2 -translate-x-1/2 scale-0 group-hover:scale-100 transition-transform bg-card text-card-foreground text-[10px] font-semibold rounded px-1.5 py-0.5 border border-border shadow-md whitespace-nowrap z-10">
                {val} {d.name ? `(${d.name})` : ''}
              </div>
            </div>
            <span className="text-[10px] text-muted-foreground truncate max-w-full font-medium mt-1">{d.name || d.month || d.day || i}</span>
          </div>
        );
      })}
      {props.children}
    </div>
  );
};

export const Bar = (props: any) => null;

export const LineChart = (props: any) => {
  return (
    <svg width="100%" height="100%" viewBox="0 0 500 300" preserveAspectRatio="none" className="overflow-visible w-full h-full">
      <line x1="0" y1="50" x2="500" y2="50" stroke="currentColor" className="text-border/40" strokeWidth="0.5" strokeDasharray="3 3" />
      <line x1="0" y1="120" x2="500" y2="120" stroke="currentColor" className="text-border/40" strokeWidth="0.5" strokeDasharray="3 3" />
      <line x1="0" y1="190" x2="500" y2="190" stroke="currentColor" className="text-border/40" strokeWidth="0.5" strokeDasharray="3 3" />
      <line x1="0" y1="260" x2="500" y2="260" stroke="currentColor" className="text-border" strokeWidth="0.5" />
      
      <path d="M 0 150 L 100 120 L 200 220 L 300 90 L 400 160 L 500 70" fill="none" stroke="var(--primary)" strokeWidth="2.5" />
      <path d="M 0 220 L 100 180 L 200 240 L 300 150 L 400 210 L 500 130" fill="none" stroke="var(--secondary)" strokeWidth="2" strokeDasharray="4 4" />
      
      {props.children}
    </svg>
  );
};

export const Line = (props: any) => null;

export const PieChart = (props: any) => {
  return (
    <div className="relative flex h-full w-full items-center justify-center min-h-[200px]">
      <svg width="140" height="140" viewBox="0 0 36 36" className="circular-chart transform -rotate-90">
        <circle cx="18" cy="18" r="15.915" fill="none" stroke="var(--muted)" strokeWidth="3" opacity="0.3" />
        <circle cx="18" cy="18" r="15.915" fill="none" stroke="var(--primary)" strokeWidth="3.2" strokeDasharray="45 55" strokeDashoffset="0" />
        <circle cx="18" cy="18" r="15.915" fill="none" stroke="var(--secondary)" strokeWidth="3.2" strokeDasharray="25 75" strokeDashoffset="-45" />
        <circle cx="18" cy="18" r="15.915" fill="none" stroke="var(--accent)" strokeWidth="3.2" strokeDasharray="30 70" strokeDashoffset="-70" />
      </svg>
      {props.children}
    </div>
  );
};

export const Pie = (props: any) => props.children || null;

export const Cell = (props: any) => null;

export const XAxis = (props: any) => null;
export const YAxis = (props: any) => null;
export const CartesianGrid = (props: any) => null;
export const Tooltip = (props: any) => null;
export const Legend = (props: any) => null;

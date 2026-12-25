import React from 'react';

export const BrandLogo: React.FC<{ light?: boolean; size?: 'sm' | 'md' }> = ({ light = false, size = 'md' }) => {
  const iconSize = size === 'sm' ? 24 : 28;
  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect
          width="32"
          height="32"
          rx="8"
          fill={light ? '#D6AE68' : '#102C4E'}
        />
        <path
          d="M7 20.5L25.5 11.5L19.5 15.8L22 22.5L19 23.2L15.4 17.7L9.5 21.3L7 20.5Z"
          fill={light ? '#102C4E' : '#FFFFFF'}
        />
        <circle cx="24" cy="9.5" r="1.6" fill={light ? '#102C4E' : '#D6AE68'} />
      </svg>
      <span
        className={`font-[var(--font-display)] font-semibold tracking-tight ${
          size === 'sm' ? 'text-base' : 'text-[18px]'
        } ${light ? 'text-white' : 'text-[#102C4E]'}`}
      >
        Meridian Sky
      </span>
    </span>
  );
};

export const AirlineEmblem: React.FC<{
  code: string;
  size?: 'sm' | 'md' | 'lg';
}> = ({ code, size = 'md' }) => {
  const palette: Record<string, { bg: string; fg: string; ring: string; label: string }> = {
    TK: { bg: '#C8102E', fg: '#FFFFFF', ring: '#F8D7DA', label: 'TK' },
    PA: { bg: '#0F4C81', fg: '#FFFFFF', ring: '#CFE2F3', label: 'PA' },
    QR: { bg: '#5C0632', fg: '#FFFFFF', ring: '#EBD3DE', label: 'QR' },
    EK: { bg: '#D71921', fg: '#FFFFFF', ring: '#FBD5D6', label: 'EK' },
    EY: { bg: '#8C6B2C', fg: '#FFFFFF', ring: '#EFE4CC', label: 'EY' },
    PK: { bg: '#006747', fg: '#FFFFFF', ring: '#CCE5DC', label: 'PK' },
  };
  const style = palette[code] || { bg: '#102C4E', fg: '#FFFFFF', ring: '#DCE7F3', label: code };
  const dims =
    size === 'sm'
      ? 'w-8 h-8 text-[11px] rounded-lg'
      : size === 'lg'
        ? 'w-12 h-12 text-sm rounded-xl'
        : 'w-10 h-10 text-xs rounded-lg';

  return (
    <div
      className={`${dims} inline-flex items-center justify-center font-semibold tracking-wider shrink-0 font-[var(--font-display)]`}
      style={{ backgroundColor: style.bg, color: style.fg }}
      aria-label={`${code} airline emblem`}
    >
      {style.label}
    </div>
  );
};

import React from 'react';

interface SmartLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const SmartLogo: React.FC<SmartLogoProps> = ({ className = '', size = 'md' }) => {
  const iconSize = size === 'sm' ? 'h-7 w-7' : size === 'lg' ? 'h-11 w-11' : 'h-8 w-8';
  const textSize = size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl';

  return (
    <span className={`inline-flex items-center gap-2.5 select-none whitespace-nowrap shrink-0 ${className}`}>
      {/* Faithful vector reproduction of the Smart opposing-arrows S circuit mark */}
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <g transform="skewX(-8) translate(4, 0)">
          {/* Upper circuit path forming top half of S with right-pointing arrow */}
          <path
            d="M46 21V15C46 11.6863 43.3137 9 40 9H21C16.5817 9 13 12.5817 13 17V25C13 28.866 16.134 32 20 32H38"
            stroke="#6CF600"
            strokeWidth="4.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="46" cy="22.5" r="3.4" fill="#6CF600" />
          {/* Top inner arrow */}
          <path
            d="M23 23.5V17.5H33.5"
            stroke="#6CF600"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polygon points="32,12.5 41.5,17.5 32,22.5" fill="#6CF600" />

          {/* Lower circuit path forming bottom half of S with left-pointing arrow */}
          <path
            d="M11 43V49C11 52.3137 13.6863 55 17 55H36C40.4183 55 44 51.4183 44 47V39C44 35.134 40.866 32 37 32H19"
            stroke="#6CF600"
            strokeWidth="4.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="11" cy="41.5" r="3.4" fill="#6CF600" />
          {/* Bottom inner arrow */}
          <path
            d="M34 40.5V46.5H23.5"
            stroke="#6CF600"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <polygon points="25,41.5 15.5,46.5 25,51.5" fill="#6CF600" />
        </g>
      </svg>
      <span
        className={`font-display font-extrabold italic tracking-tight text-[#6CF600] leading-none ${textSize}`}
      >
        SMART
      </span>
    </span>
  );
};

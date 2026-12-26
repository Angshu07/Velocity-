import React from 'react';

export default function VelocityLogo({ size = 'md' }) {
  const boxSize = size === 'lg' ? 'w-12 h-12 rounded-lg' : size === 'sm' ? 'w-9 h-9 rounded-md' : 'w-10 h-10 rounded-md';
  const svgSize = size === 'lg' ? 26 : size === 'sm' ? 20 : 24;

  return (
    <span className={`${boxSize} bg-primary-container border border-primary/40 flex items-center justify-center text-primary shrink-0`}>
      <svg width={svgSize} height={svgSize} viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path
          d="M4 12V10M8 15V7M12 18V4M16 14V8M20 12V10"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

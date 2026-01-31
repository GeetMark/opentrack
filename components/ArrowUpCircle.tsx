
import React from 'react';

const ArrowUpCircle: React.FC<{ size?: number, className?: string }> = ({ size = 24, className = "" }) => (
  <svg 
    xmlns="http://www.w3.org/2000/svg" 
    width={size} 
    height={size} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="2" 
    strokeLinecap="round" 
    strokeLinejoin="round" 
    className={className}
  >
    <circle cx="12" cy="12" r="10"/>
    <polyline points="16 12 12 8 8 12"/>
    <line x1="12" y1="16" x2="12" y2="8"/>
  </svg>
);

export default ArrowUpCircle;

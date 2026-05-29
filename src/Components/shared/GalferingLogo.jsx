import React from 'react';

export default function GalferingLogo({ size = 40, className = '' }) {
  return (
    <img
      src="https://media.base44.com/images/public/6a064bb49a90c4c2070ff7bd/497cac6e2_Screenshot2026-05-12130725.png"
      alt="Galfering Logo"
      style={{ width: size, height: size }}
      className={`object-contain ${className}`}
    />
  );
}
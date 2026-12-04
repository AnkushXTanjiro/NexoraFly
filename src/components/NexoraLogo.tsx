import React from 'react';

interface NexoraMarkProps {
  className?: string;
}

/**
 * Bespoke architectural N-Wing monogram for NexoraFly.
 * Combines a chamfered monolithic "N" with a detached soaring aerodynamic wing apex.
 */
export const NexoraMark: React.FC<NexoraMarkProps> = ({ className = 'w-6 h-6' }) => (
  <svg
    viewBox="0 0 44 44"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-hidden="true"
    className={className}
  >
    {/* Left architectural monolith pillar */}
    <path d="M6 39V10.5L12.2 5V39H6Z" fill="currentColor" />
    {/* Ascending/descending structural diagonal */}
    <path d="M12.2 5L31.8 31.5V39L12.2 12.5V5Z" fill="currentColor" />
    {/* Right monolith pillar with parallel 45-degree chamfer */}
    <path d="M31.8 39V17.5L38 12V39H31.8Z" fill="currentColor" />
    {/* Detached soaring flight-wing apex */}
    <path d="M20 10.8L38 5V9L27.5 14.8L20 10.8Z" fill="currentColor" />
  </svg>
);

export type NexoraLogoVariant = 'navbar' | 'hero' | 'footer' | 'compact';

interface NexoraLogoProps {
  brandName?: string;
  variant?: NexoraLogoVariant;
  className?: string;
}

function splitBrandParts(rawName?: string): { primary: string; accent: string | null } {
  const clean = (rawName || 'NexoraFly').trim() || 'NexoraFly';
  if (/^nexorafly$/i.test(clean)) {
    return { primary: 'NEXORA', accent: 'Fly' };
  }
  const match = clean.match(/^(.+?)(fly)$/i);
  if (match && match[1].length >= 2) {
    return { primary: match[1].toUpperCase(), accent: 'Fly' };
  }
  return { primary: clean.toUpperCase(), accent: null };
}

export const NexoraLogo: React.FC<NexoraLogoProps> = ({
  brandName,
  variant = 'navbar',
  className = '',
}) => {
  const { primary, accent } = splitBrandParts(brandName);

  if (variant === 'hero') {
    return (
      <span
        className={`inline-flex items-center gap-3.5 sm:gap-5 select-none text-white drop-shadow-[0_2px_24px_rgba(0,0,0,0.28)] ${className}`}
      >
        <NexoraMark className="w-[clamp(2.5rem,6.5vw,5.75rem)] h-[clamp(2.5rem,6.5vw,5.75rem)] shrink-0" />
        <span className="inline-flex items-baseline leading-[0.84]">
          <span className="font-condensed font-semibold uppercase tracking-[0.06em] text-[clamp(3.25rem,9.5vw,8.25rem)]">
            {primary}
          </span>
          {accent && (
            <span className="font-editorial italic font-light tracking-[-0.01em] text-[clamp(3.65rem,10.6vw,9.25rem)] ml-[0.04em]">
              {accent}
            </span>
          )}
        </span>
      </span>
    );
  }

  if (variant === 'footer') {
    return (
      <span className={`inline-flex items-center gap-3 sm:gap-5 select-none text-white ${className}`}>
        <NexoraMark className="w-[clamp(2.25rem,5.5vw,5rem)] h-[clamp(2.25rem,5.5vw,5rem)] shrink-0" />
        <span className="inline-flex items-baseline leading-[0.84]">
          <span className="font-condensed font-semibold uppercase tracking-[0.06em] text-[clamp(2.85rem,8vw,7.25rem)]">
            {primary}
          </span>
          {accent && (
            <span className="font-editorial italic font-light tracking-[-0.01em] text-[clamp(3.2rem,9vw,8.1rem)] ml-[0.04em]">
              {accent}
            </span>
          )}
        </span>
      </span>
    );
  }

  if (variant === 'compact') {
    return (
      <span className={`inline-flex items-center gap-2 whitespace-nowrap shrink-0 ${className}`}>
        <NexoraMark className="w-5 h-5 shrink-0" />
        <span className="inline-flex items-baseline leading-none">
          <span className="font-condensed font-semibold uppercase tracking-[0.1em] text-xl">
            {primary}
          </span>
          {accent && (
            <span className="font-editorial italic font-normal text-[1.45rem] leading-none ml-[0.04em]">
              {accent}
            </span>
          )}
        </span>
      </span>
    );
  }

  // Default: 'navbar'
  return (
    <span className={`inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 ${className}`}>
      <NexoraMark className="w-6 h-6 shrink-0" />
      <span className="inline-flex items-baseline leading-none">
        <span className="font-condensed font-semibold uppercase tracking-[0.11em] text-[22px]">
          {primary}
        </span>
        {accent && (
          <span className="font-editorial italic font-normal text-[26px] leading-none ml-[0.04em]">
            {accent}
          </span>
        )}
      </span>
    </span>
  );
};

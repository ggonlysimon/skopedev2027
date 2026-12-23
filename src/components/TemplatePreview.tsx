/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import type { TemplateNiche } from '../data/skope';

interface TemplatePreviewProps {
  id: TemplateNiche['id'];
}

export function TemplatePreview({ id }: TemplatePreviewProps) {
  return (
    <div className="aspect-[16/10] w-full overflow-hidden rounded-lg border border-black/8 bg-[#efefec] p-4 transition-colors group-hover:border-black/18">
      <svg
        viewBox="0 0 240 132"
        className="h-full w-full"
        fill="none"
        aria-hidden="true"
      >
        {/* Minimal browser frame header */}
        <rect
          x="0.5"
          y="0.5"
          width="239"
          height="131"
          rx="5.5"
          fill={id === 'student-portfolios' ? '#141414' : '#f7f7f5'}
          stroke="#111111"
          strokeOpacity={id === 'student-portfolios' ? '0.28' : '0.12'}
        />
        <line
          x1="0"
          y1="16"
          x2="240"
          y2="16"
          stroke={id === 'student-portfolios' ? '#ffffff' : '#111111'}
          strokeOpacity="0.1"
        />
        <circle cx="10" cy="8" r="2" fill={id === 'student-portfolios' ? '#ffffff' : '#111111'} fillOpacity="0.28" />
        <circle cx="18" cy="8" r="2" fill={id === 'student-portfolios' ? '#ffffff' : '#111111'} fillOpacity="0.18" />
        <circle cx="26" cy="8" r="2" fill={id === 'student-portfolios' ? '#ffffff' : '#111111'} fillOpacity="0.12" />

        {id === 'boutiques' && (
          <>
            <rect x="14" y="28" width="64" height="58" rx="3" fill="#111111" fillOpacity="0.09" />
            <rect x="88" y="28" width="64" height="58" rx="3" fill="#111111" fillOpacity="0.07" />
            <rect x="162" y="28" width="64" height="58" rx="3" fill="#111111" fillOpacity="0.11" />
            <rect x="14" y="92" width="44" height="5" rx="1.5" fill="#111111" fillOpacity="0.6" />
            <rect x="14" y="102" width="26" height="4" rx="1.5" fill="#111111" fillOpacity="0.22" />
            <rect x="88" y="92" width="48" height="5" rx="1.5" fill="#111111" fillOpacity="0.6" />
            <rect x="88" y="102" width="28" height="4" rx="1.5" fill="#111111" fillOpacity="0.22" />
            <rect x="162" y="92" width="40" height="5" rx="1.5" fill="#111111" fillOpacity="0.6" />
            <rect x="162" y="102" width="24" height="4" rx="1.5" fill="#111111" fillOpacity="0.22" />
          </>
        )}

        {id === 'restaurants' && (
          <>
            <rect x="14" y="26" width="212" height="36" rx="3" fill="#111111" fillOpacity="0.08" />
            <rect x="70" y="37" width="100" height="7" rx="2" fill="#111111" fillOpacity="0.7" />
            <rect x="88" y="48" width="64" height="4" rx="2" fill="#111111" fillOpacity="0.24" />
            <line x1="14" y1="78" x2="112" y2="78" stroke="#111111" strokeOpacity="0.22" strokeWidth="1.5" />
            <line x1="14" y1="92" x2="112" y2="92" stroke="#111111" strokeOpacity="0.12" strokeWidth="1.5" />
            <line x1="14" y1="106" x2="112" y2="106" stroke="#111111" strokeOpacity="0.12" strokeWidth="1.5" />
            <line x1="128" y1="78" x2="226" y2="78" stroke="#111111" strokeOpacity="0.22" strokeWidth="1.5" />
            <line x1="128" y1="92" x2="226" y2="92" stroke="#111111" strokeOpacity="0.12" strokeWidth="1.5" />
            <line x1="128" y1="106" x2="226" y2="106" stroke="#111111" strokeOpacity="0.12" strokeWidth="1.5" />
          </>
        )}

        {id === 'salons' && (
          <>
            <rect x="14" y="30" width="90" height="8" rx="2" fill="#111111" fillOpacity="0.75" />
            <rect x="14" y="44" width="76" height="5" rx="2" fill="#111111" fillOpacity="0.2" />
            <rect x="14" y="56" width="50" height="14" rx="7" fill="#111111" />
            <rect x="128" y="26" width="46" height="90" rx="23" fill="#111111" fillOpacity="0.09" />
            <rect x="180" y="38" width="46" height="78" rx="23" fill="#111111" fillOpacity="0.05" stroke="#111111" strokeOpacity="0.1" />
            <line x1="14" y1="90" x2="104" y2="90" stroke="#111111" strokeOpacity="0.18" strokeWidth="1.5" />
            <line x1="14" y1="104" x2="88" y2="104" stroke="#111111" strokeOpacity="0.12" strokeWidth="1.5" />
          </>
        )}

        {id === 'academies' && (
          <>
            <rect x="14" y="26" width="124" height="8" rx="2" fill="#111111" fillOpacity="0.74" />
            <rect x="14" y="38" width="92" height="4" rx="2" fill="#111111" fillOpacity="0.2" />
            <rect x="14" y="52" width="66" height="64" rx="3" fill="#111111" fillOpacity="0.06" stroke="#111111" strokeOpacity="0.1" />
            <rect x="87" y="52" width="66" height="64" rx="3" fill="#111111" fillOpacity="0.06" stroke="#111111" strokeOpacity="0.1" />
            <rect x="160" y="52" width="66" height="64" rx="3" fill="#111111" fillOpacity="0.06" stroke="#111111" strokeOpacity="0.1" />
            <rect x="22" y="64" width="38" height="4" rx="2" fill="#111111" fillOpacity="0.5" />
            <rect x="22" y="96" width="24" height="5" rx="2" fill="#111111" fillOpacity="0.65" />
            <rect x="95" y="64" width="42" height="4" rx="2" fill="#111111" fillOpacity="0.5" />
            <rect x="95" y="96" width="24" height="5" rx="2" fill="#111111" fillOpacity="0.65" />
            <rect x="168" y="64" width="34" height="4" rx="2" fill="#111111" fillOpacity="0.5" />
            <rect x="168" y="96" width="24" height="5" rx="2" fill="#111111" fillOpacity="0.65" />
          </>
        )}

        {id === 'clinics' && (
          <>
            <rect x="14" y="28" width="110" height="88" rx="4" fill="#111111" fillOpacity="0.05" stroke="#111111" strokeOpacity="0.1" />
            <path d="M69 54v28M55 68h28" stroke="#111111" strokeOpacity="0.45" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="138" y="34" width="84" height="7" rx="2" fill="#111111" fillOpacity="0.72" />
            <rect x="138" y="48" width="70" height="4" rx="2" fill="#111111" fillOpacity="0.2" />
            <rect x="138" y="58" width="62" height="4" rx="2" fill="#111111" fillOpacity="0.2" />
            <rect x="138" y="76" width="88" height="14" rx="3" fill="#111111" fillOpacity="0.06" stroke="#111111" strokeOpacity="0.12" />
            <rect x="138" y="98" width="54" height="14" rx="7" fill="#111111" />
          </>
        )}

        {id === 'student-portfolios' && (
          <>
            <circle cx="30" cy="40" r="12" fill="#ffffff" fillOpacity="0.16" />
            <rect x="52" y="33" width="84" height="7" rx="2" fill="#ffffff" fillOpacity="0.86" />
            <rect x="52" y="45" width="118" height="4" rx="2" fill="#ffffff" fillOpacity="0.32" />
            <rect x="14" y="64" width="102" height="52" rx="3" fill="#ffffff" fillOpacity="0.09" />
            <rect x="124" y="64" width="102" height="52" rx="3" fill="#ffffff" fillOpacity="0.05" stroke="#ffffff" strokeOpacity="0.18" />
            <line x1="134" y1="78" x2="188" y2="78" stroke="#ffffff" strokeOpacity="0.45" strokeWidth="1.5" />
            <line x1="134" y1="90" x2="212" y2="90" stroke="#ffffff" strokeOpacity="0.2" strokeWidth="1.5" />
            <line x1="134" y1="102" x2="198" y2="102" stroke="#ffffff" strokeOpacity="0.2" strokeWidth="1.5" />
          </>
        )}
      </svg>
    </div>
  );
}

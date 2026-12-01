import React from 'react';
import { type SpeciesId } from '../data/oceanData';

interface SpeciesIllustrationProps {
  id: SpeciesId;
  className?: string;
}

export const SpeciesIllustration: React.FC<SpeciesIllustrationProps> = ({
  id,
  className = 'w-full h-36',
}) => {
  switch (id) {
    case 'clownfish':
      return (
        <svg viewBox="0 0 220 120" className={className} fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="clownGrad" x1="40" y1="60" x2="180" y2="60" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#C4481C" />
              <stop offset="55%" stopColor="#EA6E32" />
              <stop offset="100%" stopColor="#D65924" />
            </linearGradient>
          </defs>
          <path d="M52 60 L20 34 Q14 60 20 86 Z" fill="#EA6E32" stroke="#13222E" strokeWidth="2.5" />
          <path d="M90 36 Q116 14 140 38" fill="#EA6E32" stroke="#13222E" strokeWidth="2.5" />
          <path d="M84 84 Q102 102 120 84" fill="#EA6E32" stroke="#13222E" strokeWidth="2.5" />
          <ellipse cx="115" cy="60" rx="64" ry="30" fill="url(#clownGrad)" stroke="#13222E" strokeWidth="2.5" />
          <path d="M142 32 Q136 60 142 88" stroke="#13222E" strokeWidth="14" strokeLinecap="round" />
          <path d="M142 32 Q136 60 142 88" stroke="#F4F7F8" strokeWidth="9" strokeLinecap="round" />
          <path d="M108 30 Q100 60 108 90" stroke="#13222E" strokeWidth="16" strokeLinecap="round" />
          <path d="M108 30 Q100 60 108 90" stroke="#F4F7F8" strokeWidth="11" strokeLinecap="round" />
          <path d="M72 38 Q68 60 72 82" stroke="#13222E" strokeWidth="12" strokeLinecap="round" />
          <path d="M72 38 Q68 60 72 82" stroke="#F4F7F8" strokeWidth="7" strokeLinecap="round" />
          <circle cx="160" cy="54" r="4.5" fill="#101A24" />
          <circle cx="161.5" cy="52.5" r="1.4" fill="#FFFFFF" />
        </svg>
      );

    case 'blue-tang':
      return (
        <svg viewBox="0 0 220 120" className={className} fill="none" aria-hidden="true">
          <path d="M56 60 L22 36 Q34 60 22 84 Z" fill="#E6C547" stroke="#0B1E33" strokeWidth="2" />
          <path d="M62 60 C72 24, 152 22, 182 60 C152 98, 72 96, 62 60 Z" fill="#1C6DD0" />
          <path d="M90 50 C112 36, 146 38, 162 56 C138 50, 114 54, 92 64 Z" fill="#0B1B2E" />
          <path d="M108 62 Q92 78 82 70" fill="#E6C547" opacity="0.85" />
          <circle cx="164" cy="54" r="4" fill="#0B1B2E" />
          <circle cx="165" cy="52.8" r="1.3" fill="#FFFFFF" />
        </svg>
      );

    case 'butterflyfish':
      return (
        <svg viewBox="0 0 220 120" className={className} fill="none" aria-hidden="true">
          <path d="M54 60 L26 42 L30 60 L26 78 Z" fill="#E6B83A" />
          <path d="M54 60 C68 18, 145 14, 178 58 L192 56 L178 66 C145 104, 68 102, 54 60 Z" fill="#E9EFF2" />
          <path d="M84 30 L126 88 M98 26 L138 82 M114 26 L148 72" stroke="#2B4860" strokeWidth="2" opacity="0.35" />
          <path d="M148 34 L154 88" stroke="#132433" strokeWidth="7" strokeLinecap="round" />
          <path d="M64 42 Q105 18 144 36" stroke="#E6B83A" strokeWidth="6" strokeLinecap="round" />
          <circle cx="151" cy="54" r="3.5" fill="#FFFFFF" opacity="0.8" />
          <circle cx="151" cy="54" r="2" fill="#0B1B2E" />
        </svg>
      );

    case 'angelfish':
      return (
        <svg viewBox="0 0 220 120" className={className} fill="none" aria-hidden="true">
          <path d="M54 60 L22 36 Q28 60 22 84 Z" fill="#E0A82E" />
          <path d="M54 60 C66 20, 148 16, 178 60 C148 104, 66 100, 54 60 Z" fill="#1D55A6" />
          <path d="M72 44 Q118 36 164 46 M68 54 Q118 48 168 56 M68 64 Q118 60 168 66 M74 74 Q118 72 162 76" stroke="#E6B845" strokeWidth="2.5" />
          <path d="M144 36 Q148 60 144 84" stroke="#0C1C30" strokeWidth="10" strokeLinecap="round" />
          <circle cx="156" cy="53" r="3.8" fill="#E6B845" />
          <circle cx="156" cy="53" r="2" fill="#0C1C30" />
        </svg>
      );

    case 'lionfish':
      return (
        <svg viewBox="0 0 220 120" className={className} fill="none" aria-hidden="true">
          {[0, 1, 2, 3, 4, 5, 6].map((i) => (
            <path
              key={i}
              d={`M${95 + i * 10} 44 Q${84 + i * 11} 20 ${74 + i * 14} 12`}
              stroke={i % 2 === 0 ? '#D8C7B4' : '#A63E2E'}
              strokeWidth="3"
              strokeLinecap="round"
            />
          ))}
          <path d="M58 62 L24 44 L34 62 L24 80 Z" fill="rgba(220,206,190,0.45)" />
          <ellipse cx="116" cy="62" rx="54" ry="23" fill="#B84A39" />
          {[78, 94, 110, 126, 142, 156].map((x) => (
            <rect key={x} x={x} y="41" width="5.5" height="42" rx="2" fill="#EAE0D5" />
          ))}
          <circle cx="154" cy="56" r="4" fill="#13222E" />
          <circle cx="155" cy="55" r="1.3" fill="#FFF" />
        </svg>
      );

    case 'moorish-idol':
      return (
        <svg viewBox="0 0 220 120" className={className} fill="none" aria-hidden="true">
          <path d="M116 32 Q80 6 34 10 Q84 26 98 46" stroke="#E9EFF2" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M58 64 L26 44 L36 64 L26 84 Z" fill="#132433" />
          <path d="M58 64 C72 26, 144 26, 180 64 C144 98, 72 98, 58 64 Z" fill="#E9EFF2" />
          <rect x="132" y="34" width="14" height="58" fill="#132433" />
          <rect x="82" y="34" width="16" height="58" fill="#132433" />
          <rect x="102" y="36" width="22" height="54" fill="#E2C044" />
          <circle cx="144" cy="55" r="3.5" fill="#FFF" />
          <circle cx="144" cy="55" r="2" fill="#0B1520" />
        </svg>
      );

    case 'parrotfish':
      return (
        <svg viewBox="0 0 220 120" className={className} fill="none" aria-hidden="true">
          <path d="M52 60 L20 34 Q34 60 20 86 Z" fill="#159BB5" />
          <ellipse cx="114" cy="60" rx="64" ry="28" fill="#0E7E8B" />
          <path d="M74 54 Q118 40 162 56" stroke="#52C49B" strokeWidth="8" strokeLinecap="round" opacity="0.65" />
          <path d="M174 58 Q186 60 176 66" stroke="#E8C794" strokeWidth="4" strokeLinecap="round" />
          <circle cx="156" cy="52" r="4" fill="#E89A56" />
          <circle cx="156" cy="52" r="2.2" fill="#0B1B2E" />
        </svg>
      );

    case 'yellow-tang':
      return (
        <svg viewBox="0 0 220 120" className={className} fill="none" aria-hidden="true">
          <path d="M56 60 L26 40 L34 60 L26 80 Z" fill="#E5C63B" />
          <path d="M56 60 C72 20, 148 20, 178 60 L190 62 L176 68 C148 100, 72 100, 56 60 Z" fill="#EED24C" />
          <rect x="66" y="58" width="16" height="4" rx="2" fill="#FFF8D2" />
          <circle cx="156" cy="54" r="4" fill="#13222E" />
          <circle cx="157" cy="53" r="1.2" fill="#FFF" />
        </svg>
      );

    case 'seahorse':
      return (
        <svg viewBox="0 0 220 120" className={className} fill="none" aria-hidden="true">
          <path
            d="M114 20 C128 20, 134 32, 124 42 C112 52, 128 66, 118 82 C110 94, 96 98, 96 86 C96 78, 106 78, 106 84"
            stroke="#D89B4C"
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path d="M124 28 L142 32" stroke="#D89B4C" strokeWidth="5" strokeLinecap="round" />
          <path d="M106 46 Q92 54 106 62" fill="#F0CFA0" opacity="0.7" />
          <circle cx="122" cy="27" r="2.5" fill="#13222E" />
        </svg>
      );

    case 'jellyfish':
      return (
        <svg viewBox="0 0 220 120" className={className} fill="none" aria-hidden="true">
          <path d="M74 54 C74 22, 146 22, 146 54 Q110 64 74 54 Z" fill="rgba(117, 217, 232, 0.36)" stroke="#75D9E8" strokeWidth="1.8" />
          <path d="M88 52 C88 32, 132 32, 132 52" stroke="#B4E5DC" strokeWidth="1.5" opacity="0.7" />
          {[-24, -12, 0, 12, 24].map((dx, idx) => (
            <path
              key={idx}
              d={`M${110 + dx} 56 Q${104 + dx} 80 ${114 + dx} 106`}
              stroke="#75D9E8"
              strokeWidth="1.5"
              strokeOpacity="0.6"
              strokeLinecap="round"
            />
          ))}
        </svg>
      );

    case 'manta-ray':
      return (
        <svg viewBox="0 0 220 120" className={className} fill="none" aria-hidden="true">
          <path
            d="M168 56 C130 34, 96 16, 62 12 C76 38, 76 52, 48 60 C76 68, 76 82, 62 108 C96 104, 130 86, 168 64 Z"
            fill="#1D4B66"
            stroke="#75D9E8"
            strokeOpacity="0.4"
            strokeWidth="1.5"
          />
          <path d="M48 60 L12 64" stroke="#1D4B66" strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="116" cy="60" rx="28" ry="12" fill="rgba(180,229,220,0.22)" />
        </svg>
      );

    case 'sea-turtle':
      return (
        <svg viewBox="0 0 220 120" className={className} fill="none" aria-hidden="true">
          <path d="M120 68 Q138 102 106 106 Q98 86 104 68 Z" fill="#4F7A65" />
          <path d="M122 48 Q134 22 108 18 Q102 36 108 50 Z" fill="#4F7A65" />
          <ellipse cx="104" cy="58" rx="44" ry="26" fill="#2E5244" stroke="#9BBF9E" strokeOpacity="0.45" strokeWidth="2" />
          <ellipse cx="158" cy="54" rx="16" ry="10" fill="#4F7A65" />
          <circle cx="165" cy="52" r="2.4" fill="#0B1B2E" />
        </svg>
      );

    case 'whale-shark':
      return (
        <svg viewBox="0 0 220 120" className={className} fill="none" aria-hidden="true">
          <path
            d="M192 58 C154 34, 100 32, 48 48 L18 28 L30 58 L18 88 L48 68 C100 84, 154 82, 192 62 Z"
            fill="#183A52"
          />
          {[
            [74, 52],
            [92, 48],
            [110, 52],
            [128, 48],
            [146, 52],
            [84, 62],
            [102, 64],
            [120, 62],
            [138, 62],
          ].map(([cx, cy], idx) => (
            <circle key={idx} cx={cx} cy={cy} r="2" fill="#94C9D9" opacity="0.7" />
          ))}
        </svg>
      );
  }
};

import type { ArtworkKind } from '../types';

interface ProductArtworkProps {
  kind?: ArtworkKind;
  title: string;
}

export function ProductArtwork({ kind = 'custom-cake', title }: ProductArtworkProps) {
  return (
    <div
      className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden select-none"
      style={{
        background:
          'linear-gradient(145deg, #FAF4EC 0%, #F3E6D8 100%)',
      }}
      role="img"
      aria-label={title}
    >
      <div
        className="absolute inset-0 opacity-35 pointer-events-none"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20% 20%, var(--brand-soft) 0%, transparent 55%), radial-gradient(circle at 80% 85%, #EBD6C3 0%, transparent 50%)',
        }}
      />

      {kind === 'custom-cake' && (
        <svg viewBox="0 0 160 120" className="w-32 h-24 relative z-10" fill="none">
          <ellipse cx="80" cy="100" rx="52" ry="8" fill="#E2CFC0" />
          <rect x="40" y="72" width="80" height="26" rx="6" fill="#FFFFFF" stroke="var(--brand)" strokeWidth="2.5" />
          <path d="M40 80 C50 86, 60 74, 70 80 C80 86, 90 74, 100 80 C110 86, 115 78, 120 80" stroke="var(--brand)" strokeWidth="2" strokeLinecap="round" />
          <rect x="52" y="47" width="56" height="25" rx="5" fill="#FFF8F3" stroke="var(--brand)" strokeWidth="2.5" />
          <rect x="64" y="27" width="32" height="20" rx="4" fill="#FFFFFF" stroke="var(--brand)" strokeWidth="2.5" />
          <line x1="80" y1="15" x2="80" y2="27" stroke="var(--brand)" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M80 9 C83 13, 83 16, 80 17 C77 16, 77 13, 80 9 Z" fill="#E89A3C" />
          <circle cx="62" cy="60" r="2.5" fill="var(--brand)" />
          <circle cx="80" cy="60" r="2.5" fill="var(--brand)" />
          <circle cx="98" cy="60" r="2.5" fill="var(--brand)" />
        </svg>
      )}

      {kind === 'jumbo-chops' && (
        <svg viewBox="0 0 160 120" className="w-32 h-24 relative z-10" fill="none">
          <rect x="26" y="34" width="108" height="62" rx="12" fill="#FFFDF9" stroke="var(--brand)" strokeWidth="2.5" />
          <circle cx="52" cy="56" r="10" fill="#E09446" stroke="#A65E1E" strokeWidth="2" />
          <circle cx="68" cy="64" r="10" fill="#E6A156" stroke="#A65E1E" strokeWidth="2" />
          <circle cx="54" cy="76" r="9" fill="#D9883B" stroke="#A65E1E" strokeWidth="2" />
          <polygon points="88,46 105,68 78,72" fill="#F0B96B" stroke="#A65E1E" strokeWidth="2" strokeLinejoin="round" />
          <polygon points="103,58 122,76 94,82" fill="#E8A958" stroke="#A65E1E" strokeWidth="2" strokeLinejoin="round" />
          <rect x="84" y="75" width="32" height="9" rx="4.5" fill="var(--brand)" />
        </svg>
      )}

      {kind === 'scotch-eggs' && (
        <svg viewBox="0 0 160 120" className="w-32 h-24 relative z-10" fill="none">
          <ellipse cx="80" cy="96" rx="48" ry="8" fill="#E2CFC0" />
          <ellipse cx="62" cy="66" rx="22" ry="26" fill="#C9793B" stroke="#8C481B" strokeWidth="2.5" />
          <ellipse cx="62" cy="66" rx="14" ry="18" fill="#FFFDF7" />
          <circle cx="62" cy="68" r="8.5" fill="#F0AD3C" />
          <ellipse cx="98" cy="62" rx="22" ry="25" fill="#D18243" stroke="#8C481B" strokeWidth="2.5" />
          <circle cx="93" cy="54" r="2" fill="#8C481B" />
          <circle cx="105" cy="64" r="2" fill="#8C481B" />
          <circle cx="96" cy="72" r="2" fill="#8C481B" />
        </svg>
      )}

      {kind === 'egg-roll' && (
        <svg viewBox="0 0 160 120" className="w-32 h-24 relative z-10" fill="none">
          <ellipse cx="80" cy="95" rx="50" ry="8" fill="#E2CFC0" />
          <circle cx="60" cy="66" r="23" fill="#E5A254" stroke="#9B5B20" strokeWidth="2.5" />
          <circle cx="60" cy="66" r="14" fill="#FFFDF7" />
          <circle cx="60" cy="67" r="7.5" fill="#F2B43F" />
          <circle cx="98" cy="62" r="24" fill="#DC9443" stroke="#9B5B20" strokeWidth="2.5" />
          <path d="M88 52 Q98 46 108 54" stroke="#B67028" strokeWidth="2" strokeLinecap="round" />
          <path d="M90 70 Q100 76 110 68" stroke="#B67028" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )}

      {kind === 'doughnuts' && (
        <svg viewBox="0 0 160 120" className="w-32 h-24 relative z-10" fill="none">
          <ellipse cx="80" cy="96" rx="52" ry="8" fill="#E2CFC0" />
          <circle cx="63" cy="66" r="24" fill="#E5A25A" stroke="#9B5B20" strokeWidth="2.5" />
          <path d="M40 62 C44 46, 82 46, 86 62 C80 68, 72 62, 63 66 C54 62, 46 68, 40 62 Z" fill="var(--brand)" />
          <circle cx="63" cy="66" r="8" fill="#FBF8F4" stroke="#9B5B20" strokeWidth="2" />
          <circle cx="99" cy="60" r="23" fill="#EBB06B" stroke="#9B5B20" strokeWidth="2.5" />
          <path d="M77 56 C81 40, 117 40, 121 56 C115 62, 107 56, 99 60 C91 56, 83 62, 77 56 Z" fill="#FFFDF9" />
          <circle cx="99" cy="60" r="7.5" fill="#FBF8F4" stroke="#9B5B20" strokeWidth="2" />
          <line x1="90" y1="48" x2="95" y2="50" stroke="var(--brand)" strokeWidth="2" strokeLinecap="round" />
          <line x1="106" y1="47" x2="110" y2="51" stroke="#E59A38" strokeWidth="2" strokeLinecap="round" />
        </svg>
      )}

      <span className="mt-1 text-[11px] font-medium tracking-wide text-[#7E6A60] relative z-10">
        Freshly Baked
      </span>
    </div>
  );
}

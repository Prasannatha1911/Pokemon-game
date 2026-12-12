interface PokemonBadgeSvgProps {
  pokemonId: string;
  size?: number;
  className?: string;
}

const PALETTE: Record<string, { bg: string; main: string; accent: string; label: string }> = {
  pikachu: { bg: '#422006', main: '#FACC15', accent: '#EF4444', label: 'Pikachu' },
  eevee: { bg: '#431407', main: '#C28B56', accent: '#FEF3C7', label: 'Eevee' },
  charmander: { bg: '#451A03', main: '#F97316', accent: '#FDE047', label: 'Charmander' },
  bulbasaur: { bg: '#052E16', main: '#22C55E', accent: '#86EFAC', label: 'Bulbasaur' },
  squirtle: { bg: '#082F49', main: '#38BDF8', accent: '#FEF3C7', label: 'Squirtle' },
  riolu: { bg: '#172554', main: '#60A5FA', accent: '#1E293B', label: 'Riolu' },
  mewtwo: { bg: '#2E1065', main: '#E2E8F0', accent: '#A855F7', label: 'Mewtwo' },
  zoroark: { bg: '#450A0A', main: '#374151', accent: '#EF4444', label: 'Zoroark' },
  dialga: { bg: '#172554', main: '#3B82F6', accent: '#BAE6FD', label: 'Dialga' },
  lucario: { bg: '#172554', main: '#2563EB', accent: '#FEF3C7', label: 'Lucario' },
  psyduck: { bg: '#422006', main: '#FBBF24', accent: '#FEF3C7', label: 'Psyduck' },
  arceus: { bg: '#1E1B4B', main: '#F8FAFC', accent: '#FBBF24', label: 'Arceus' },
  mimikyu: { bg: '#292524', main: '#E7E5E4', accent: '#F59E0B', label: 'Mimikyu' },
};

export function PokemonBadgeSvg({ pokemonId, size = 48, className = '' }: PokemonBadgeSvgProps) {
  const p = PALETTE[pokemonId] || PALETTE.arceus;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      className={className}
      aria-label={p.label}
    >
      <circle cx="32" cy="32" r="30" fill={p.bg} stroke={p.accent} strokeWidth="2" strokeOpacity="0.65" />
      {pokemonId === 'arceus' ? (
        <>
          <ellipse cx="32" cy="31" rx="21" ry="9" stroke="#FBBF24" strokeWidth="3.5" fill="none" />
          <ellipse cx="32" cy="33" rx="10" ry="14" fill="#F8FAFC" />
          <circle cx="32" cy="19" r="7" fill="#F8FAFC" />
          <circle cx="32" cy="11" r="2.5" fill="#FBBF24" />
        </>
      ) : pokemonId === 'dialga' ? (
        <>
          <circle cx="32" cy="34" r="14" fill="#1E3A8A" />
          <path d="M22 28 L32 12 L42 28 Z" fill="#93C5FD" />
          <path d="M32 27 L38 35 L32 43 L26 35 Z" fill="#E0F2FE" />
        </>
      ) : pokemonId === 'zoroark' ? (
        <>
          <path d="M16 42 L28 14 L46 28 L38 46 Z" fill="#DC2626" />
          <circle cx="32" cy="35" r="11" fill="#1F2937" />
          <circle cx="28" cy="34" r="2" fill="#22D3EE" />
          <circle cx="36" cy="34" r="2" fill="#22D3EE" />
        </>
      ) : pokemonId === 'mewtwo' ? (
        <>
          <path d="M22 24 L25 14 L30 22" fill="#E2E8F0" />
          <path d="M42 24 L39 14 L34 22" fill="#E2E8F0" />
          <circle cx="32" cy="32" r="13" fill="#E2E8F0" />
          <path d="M26 42 Q32 52 44 42" stroke="#9333EA" strokeWidth="4" strokeLinecap="round" fill="none" />
          <ellipse cx="27" cy="32" rx="2.5" ry="1.8" fill="#A855F7" />
          <ellipse cx="37" cy="32" rx="2.5" ry="1.8" fill="#A855F7" />
        </>
      ) : pokemonId === 'psyduck' ? (
        <>
          <path d="M32 17 L28 12 M32 17 L32 11 M32 17 L36 12" stroke="#1E293B" strokeWidth="2" />
          <circle cx="32" cy="33" r="14" fill="#FBBF24" />
          <ellipse cx="32" cy="40" rx="8" ry="5" fill="#FEF3C7" />
          <circle cx="27" cy="30" r="3" fill="#FFFFFF" />
          <circle cx="37" cy="30" r="3" fill="#FFFFFF" />
          <circle cx="27" cy="30" r="1.2" fill="#0F172A" />
          <circle cx="37" cy="30" r="1.2" fill="#0F172A" />
        </>
      ) : (
        <>
          <path d="M22 25 L19 13 L29 22 Z" fill={p.main} />
          <path d="M42 25 L45 13 L35 22 Z" fill={p.main} />
          <circle cx="32" cy="34" r="13" fill={p.main} />
          <circle cx="27" cy="33" r="2.2" fill="#0F172A" />
          <circle cx="37" cy="33" r="2.2" fill="#0F172A" />
          <circle cx="22" cy="38" r="2.6" fill={p.accent} fillOpacity="0.85" />
          <circle cx="42" cy="38" r="2.6" fill={p.accent} fillOpacity="0.85" />
        </>
      )}
    </svg>
  );
}

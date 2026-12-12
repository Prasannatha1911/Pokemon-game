import { AVATAR_OPTIONS } from '../data/worldData';
import { TrainerProfile } from '../types/game';

interface TrainerAvatarSvgProps {
  profile: TrainerProfile;
  size?: number;
  className?: string;
}

/**
 * Classic anime/RPG Pokemon-inspired Trainer portrait with crisp outlines,
 * expressive anime eyes, iconic trainer hat options, backpack straps, and jacket trim.
 */
export function TrainerAvatarSvg({ profile, size = 84, className = '' }: TrainerAvatarSvgProps) {
  const avatar = AVATAR_OPTIONS.find((a) => a.id === profile.avatarId) || AVATAR_OPTIONS[0];
  const skin = avatar.skinTone;
  const eye = avatar.eyeColor;
  const hair = profile.hairColor;
  const outfit = profile.outfitColor;
  const hat = profile.hatStyle || 'cap';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className={className}
      aria-label={`Trainer avatar ${profile.name || 'Trainer'}`}
    >
      <defs>
        <radialGradient id={`avatarBg_${profile.avatarId}`} cx="50%" cy="32%" r="65%">
          <stop offset="0%" stopColor={outfit} stopOpacity="0.45" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0.96" />
        </radialGradient>
      </defs>
      <circle
        cx="50"
        cy="50"
        r="47"
        fill={`url(#avatarBg_${profile.avatarId})`}
        stroke="rgba(253,224,71,0.55)"
        strokeWidth="2.4"
      />

      {/* Back hair for long hairstyle */}
      {profile.hairstyle === 'long' && (
        <path
          d="M24 44 C22 66, 27 78, 35 84 L65 84 C73 78, 78 66, 76 44 Z"
          fill={hair}
          stroke="#0F172A"
          strokeWidth="2"
        />
      )}

      {/* Trainer Jacket / Torso */}
      <path
        d="M17 92 C19 72, 33 65, 50 65 C67 65, 81 72, 83 92 Z"
        fill={outfit}
        stroke="#0F172A"
        strokeWidth="2.2"
      />
      {/* Backpack straps */}
      <path d="M31 68 L34 90" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />
      <path d="M69 68 L66 90" stroke="#F59E0B" strokeWidth="4" strokeLinecap="round" />

      {/* Inner white shirt & collar */}
      <path d="M41 66 L50 86 L59 66 Z" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.6" />
      {profile.outfitStyle === 'ranger' && (
        <>
          <path d="M35 67 L44 76 L50 67 L56 76 L65 67" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.6" />
          <line x1="50" y1="67" x2="50" y2="90" stroke="#0F172A" strokeWidth="1.4" />
        </>
      )}
      {profile.outfitStyle === 'scholar' && (
        <path
          d="M36 66 Q50 75 64 66"
          stroke="#FDE68A"
          strokeWidth="3.5"
          strokeLinecap="round"
          fill="none"
        />
      )}
      {profile.outfitStyle === 'voyager' && (
        <path
          d="M33 69 Q50 82 67 69"
          stroke="#38BDF8"
          strokeWidth="3"
          strokeLinecap="round"
          fill="none"
        />
      )}

      {/* Neck & Chin */}
      <rect x="44" y="57" width="12" height="11" rx="4" fill={skin} stroke="#0F172A" strokeWidth="1.6" />
      {/* Ears */}
      <circle cx="30" cy="46" r="4.5" fill={skin} stroke="#0F172A" strokeWidth="1.8" />
      <circle cx="70" cy="46" r="4.5" fill={skin} stroke="#0F172A" strokeWidth="1.8" />

      {/* Head shape (slightly anime rounded chin) */}
      <path
        d="M30 42 C30 27, 70 27, 70 42 C70 55, 60 63, 50 63 C40 63, 30 55, 30 42 Z"
        fill={skin}
        stroke="#0F172A"
        strokeWidth="2.1"
      />

      {/* Rosy cheeks */}
      <ellipse cx="37" cy="52" rx="3.4" ry="1.8" fill="#FB7185" fillOpacity="0.35" />
      <ellipse cx="63" cy="52" rx="3.4" ry="1.8" fill="#FB7185" fillOpacity="0.35" />

      {/* Expressive Anime Trainer Eyes */}
      <g>
        <ellipse cx="41.5" cy="46" rx="4.2" ry="5.1" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.4" />
        <ellipse cx="41.8" cy="46.6" rx="2.7" ry="3.7" fill={eye} />
        <ellipse cx="41.8" cy="46.8" rx="1.4" ry="2.1" fill="#0F172A" />
        <circle cx="40.6" cy="44.8" r="1.2" fill="#FFFFFF" />

        <ellipse cx="58.5" cy="46" rx="4.2" ry="5.1" fill="#FFFFFF" stroke="#0F172A" strokeWidth="1.4" />
        <ellipse cx="58.2" cy="46.6" rx="2.7" ry="3.7" fill={eye} />
        <ellipse cx="58.2" cy="46.8" rx="1.4" ry="2.1" fill="#0F172A" />
        <circle cx="57" cy="44.8" r="1.2" fill="#FFFFFF" />
      </g>

      {/* Eyebrows & Confident Smile */}
      <path d="M36.5 39.5 Q41.5 37.5 45.5 39.8" stroke="#0F172A" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <path d="M54.5 39.8 Q58.5 37.5 63.5 39.5" stroke="#0F172A" strokeWidth="1.5" strokeLinecap="round" fill="none" />
      <path d="M45 55.2 Q50 58.6 55 55.2" stroke="#7C2D12" strokeWidth="1.8" strokeLinecap="round" fill="none" />

      {/* Hair Bangs & Sides */}
      <path
        d="M27 42 C27 22, 73 22, 73 42 L68 38 L61 42 L56 34 L50 41 L43 33 L37 41 L31 37 Z"
        fill={hair}
        stroke="#0F172A"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      {profile.hairstyle === 'spiky' && (
        <>
          <path d="M26 39 L21 44 L29 45 Z" fill={hair} stroke="#0F172A" strokeWidth="1.4" />
          <path d="M74 39 L79 44 L71 45 Z" fill={hair} stroke="#0F172A" strokeWidth="1.4" />
        </>
      )}
      {profile.hairstyle === 'bob' && (
        <>
          <rect x="26" y="40" width="7" height="21" rx="3.5" fill={hair} stroke="#0F172A" strokeWidth="1.6" />
          <rect x="67" y="40" width="7" height="21" rx="3.5" fill={hair} stroke="#0F172A" strokeWidth="1.6" />
        </>
      )}
      {profile.hairstyle === 'parted' && (
        <path d="M30 37 Q46 21 70 35 Q54 29 38 39 Z" fill={hair} stroke="#0F172A" strokeWidth="1.5" />
      )}

      {/* Iconic Pokémon Trainer Hat Styles */}
      {hat === 'cap' && (
        <g>
          {/* Crown */}
          <path
            d="M26 33 C28 14, 72 14, 74 33 Z"
            fill={outfit}
            stroke="#0F172A"
            strokeWidth="2.1"
          />
          {/* White front panel */}
          <path d="M36 33 C38 19, 62 19, 64 33 Z" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.4" />
          {/* League emblem crest */}
          <path d="M44 29 L50 22 L56 29" stroke={outfit} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          {/* Curved Cap Visor */}
          <path
            d="M24 33 Q50 26 76 33 Q50 38 24 33 Z"
            fill="#1E293B"
            stroke="#0F172A"
            strokeWidth="1.8"
          />
        </g>
      )}
      {hat === 'beanie' && (
        <g>
          <path
            d="M25 34 C28 13, 72 13, 75 34 Z"
            fill={outfit}
            stroke="#0F172A"
            strokeWidth="2.1"
          />
          <rect x="24" y="29" width="52" height="8" rx="4" fill="#F8FAFC" stroke="#0F172A" strokeWidth="1.8" />
          <circle cx="50" cy="14" r="4.5" fill={outfit} stroke="#0F172A" strokeWidth="1.6" />
        </g>
      )}
      {hat === 'sunhat' && (
        <g>
          <ellipse cx="50" cy="31" rx="34" ry="7.5" fill="#FEF3C7" stroke="#0F172A" strokeWidth="1.8" />
          <path d="M30 29 C32 14, 68 14, 70 29 Z" fill="#FEF3C7" stroke="#0F172A" strokeWidth="1.9" />
          <path d="M30 27 Q50 31 70 27" stroke={outfit} strokeWidth="4" fill="none" />
        </g>
      )}
      {hat === 'none' && profile.hairstyle === 'spiky' && (
        <path
          d="M32 28 L37 15 L47 23 L54 13 L61 23 L70 17 L67 30 Z"
          fill={hair}
          stroke="#0F172A"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      )}
    </svg>
  );
}

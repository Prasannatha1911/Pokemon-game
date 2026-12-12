import { AVATAR_OPTIONS } from '../data/worldData';
import { TrainerProfile } from '../types/game';

interface TrainerAvatarSvgProps {
  profile: TrainerProfile;
  size?: number;
  className?: string;
}

export function TrainerAvatarSvg({ profile, size = 84, className = '' }: TrainerAvatarSvgProps) {
  const avatar = AVATAR_OPTIONS.find((a) => a.id === profile.avatarId) || AVATAR_OPTIONS[0];
  const skin = avatar.skinTone;
  const eye = avatar.eyeColor;
  const hair = profile.hairColor;
  const outfit = profile.outfitColor;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      className={className}
      aria-label={`Trainer avatar ${profile.name}`}
    >
      <defs>
        <radialGradient id="avatarGlow" cx="50%" cy="38%" r="60%">
          <stop offset="0%" stopColor={outfit} stopOpacity="0.35" />
          <stop offset="100%" stopColor="#0F172A" stopOpacity="0.95" />
        </radialGradient>
      </defs>
      <circle cx="50" cy="50" r="48" fill="url(#avatarGlow)" stroke="rgba(251,191,36,0.45)" strokeWidth="2" />

      {/* Back hair for long hairstyle */}
      {profile.hairstyle === 'long' && (
        <path d="M27 42 C25 65, 29 76, 36 82 L64 82 C71 76, 75 65, 73 42 Z" fill={hair} />
      )}

      {/* Shoulders / Outfit */}
      <path d="M20 90 C22 72, 34 65, 50 65 C66 65, 78 72, 80 90 Z" fill={outfit} />
      {profile.outfitStyle === 'scholar' && (
        <>
          <path d="M42 66 L50 86 L58 66 Z" fill="#FEF3C7" fillOpacity="0.9" />
          <path d="M36 67 L44 76 L50 66 L56 76 L64 67" stroke="#FDE68A" strokeWidth="2" fill="none" />
        </>
      )}
      {profile.outfitStyle === 'ranger' && (
        <path d="M30 70 Q50 78 70 70 L66 64 Q50 70 34 64 Z" fill="#F59E0B" />
      )}
      {profile.outfitStyle === 'voyager' && (
        <rect x="44" y="66" width="12" height="22" rx="3" fill="#E2E8F0" fillOpacity="0.85" />
      )}

      {/* Neck & Head */}
      <rect x="44" y="55" width="12" height="12" rx="4" fill={skin} />
      <circle cx="50" cy="43" r="19" fill={skin} />

      {/* Eyes */}
      <ellipse cx="43" cy="45" rx="2.7" ry="3.3" fill={eye} />
      <ellipse cx="57" cy="45" rx="2.7" ry="3.3" fill={eye} />
      <circle cx="42" cy="44" r="1" fill="#FFFFFF" />
      <circle cx="56" cy="44" r="1" fill="#FFFFFF" />

      {/* Gentle smile */}
      <path d="M45 53 Q50 56 55 53" stroke="#7C2D12" strokeWidth="1.6" strokeLinecap="round" fill="none" />

      {/* Hair top */}
      <path d="M29 41 C30 22, 70 22, 71 41 C65 34, 58 32, 50 32 C42 32, 35 34, 29 41 Z" fill={hair} />
      {profile.hairstyle === 'spiky' && (
        <path d="M34 30 L38 18 L47 26 L53 16 L60 26 L68 20 L65 33 Z" fill={hair} />
      )}
      {profile.hairstyle === 'bob' && (
        <>
          <rect x="29" y="38" width="7" height="22" rx="3.5" fill={hair} />
          <rect x="64" y="38" width="7" height="22" rx="3.5" fill={hair} />
        </>
      )}
      {profile.hairstyle === 'parted' && (
        <path d="M31 35 Q45 20 68 33 Q55 30 42 37 Z" fill={hair} />
      )}
    </svg>
  );
}

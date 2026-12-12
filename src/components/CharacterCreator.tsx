import { useState } from 'react';
import { ArrowRight, Check, X } from 'lucide-react';
import {
  AVATAR_OPTIONS,
  FAVORITE_OPTIONS,
  HAIR_COLORS,
  HAIRSTYLE_OPTIONS,
  OUTFIT_COLORS,
  OUTFIT_STYLES,
  STARTER_OPTIONS,
} from '../data/worldData';
import { HatStyleId, TrainerProfile } from '../types/game';
import { PokemonBadgeSvg } from './PokemonBadgeSvg';
import { TrainerAvatarSvg } from './TrainerAvatarSvg';

const HAT_OPTIONS: { id: HatStyleId; label: string }[] = [
  { id: 'cap', label: 'Trainer Cap' },
  { id: 'beanie', label: 'Beanie' },
  { id: 'sunhat', label: 'Sun Hat' },
  { id: 'none', label: 'No Hat' },
];

interface CharacterCreatorProps {
  initialProfile: TrainerProfile;
  mode: 'create' | 'edit';
  onSave: (profile: TrainerProfile) => void;
  onCancel?: () => void;
}

export function CharacterCreator({ initialProfile, mode, onSave, onCancel }: CharacterCreatorProps) {
  const [profile, setProfile] = useState<TrainerProfile>(() => ({
    ...initialProfile,
    name: mode === 'create' ? '' : initialProfile.name,
    hatStyle: initialProfile.hatStyle || 'cap',
  }));
  const [nameError, setNameError] = useState('');

  const update = <K extends keyof TrainerProfile>(key: K, value: TrainerProfile[K]) => {
    if (key === 'name' && nameError) setNameError('');
    setProfile((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedName = profile.name.trim();
    if (!cleanedName) {
      setNameError('Please enter your trainer name to begin.');
      return;
    }
    onSave({ ...profile, name: cleanedName });
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[#0B0F1A] text-slate-100 flex items-start lg:items-center justify-center p-3 sm:p-4 md:p-8 overflow-y-auto">
      <div className="w-full max-w-5xl bg-slate-900/95 border border-slate-800 rounded-2xl shadow-2xl overflow-hidden my-auto">
        <div className="flex items-center justify-between px-4 sm:px-6 py-4 sm:py-5 border-b border-slate-800">
          <div>
            <h2 className="font-display text-xl sm:text-2xl md:text-3xl font-semibold text-amber-100">
              {mode === 'create' ? 'Create Your Trainer' : 'Trainer Appearance'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Customize your look, companion, and profile for the Unwritten Region.
            </p>
          </div>
          {mode === 'edit' && onCancel && (
            <button
              type="button"
              onClick={onCancel}
              aria-label="Close appearance menu"
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-0">
          {/* Live Preview Column */}
          <aside className="lg:col-span-4 bg-slate-950/65 p-5 sm:p-6 md:p-8 flex flex-col items-center justify-between border-b lg:border-b-0 lg:border-r border-slate-800">
            <div className="w-full flex flex-col items-center text-center">
              <div className="relative mb-3 sm:mb-4 animate-float-slow">
                <TrainerAvatarSvg profile={profile} size={112} />
                <div className="absolute -bottom-2 -right-2 rounded-full ring-2 ring-slate-950">
                  <PokemonBadgeSvg pokemonId={profile.starterId} size={42} />
                </div>
              </div>

              <h3 className="font-display text-xl sm:text-2xl font-semibold text-slate-50">
                {profile.name.trim() || 'Your Name'}
              </h3>
              <p className="text-xs text-amber-300/90 mt-1">
                Starter: {STARTER_OPTIONS.find((s) => s.id === profile.starterId)?.name}
                {' · '}
                Favorite: {FAVORITE_OPTIONS.find((f) => f.id === profile.favoriteId)?.name}
              </p>
              <p className="text-xs text-slate-400 mt-2 sm:mt-3 max-w-xs leading-relaxed">
                {profile.bio.trim() || 'Curious wanderer of the Unwritten Region.'}
              </p>
            </div>

            <div className="w-full mt-5 sm:mt-8 space-y-2.5 sm:space-y-3">
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
              >
                {mode === 'create' ? (
                  <>
                    Enter the Unwritten Region
                    <ArrowRight className="w-4 h-4" />
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Save Appearance
                  </>
                )}
              </button>
              {onCancel && (
                <button
                  type="button"
                  onClick={onCancel}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-medium transition-colors cursor-pointer"
                >
                  {mode === 'create' ? 'Back to Title' : 'Cancel'}
                </button>
              )}
            </div>
          </aside>

          {/* Controls Column */}
          <div className="lg:col-span-8 p-4 sm:p-6 md:p-8 space-y-6 lg:max-h-[75vh] lg:overflow-y-auto">
            {/* Name & Bio */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="trainer-name" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Trainer Name
                </label>
                <input
                  id="trainer-name"
                  type="text"
                  maxLength={24}
                  required
                  value={profile.name}
                  onChange={(e) => update('name', e.target.value)}
                  placeholder="Enter your name"
                  className={`w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border focus:outline-none text-sm text-slate-100 ${
                    nameError
                      ? 'border-rose-400 focus:border-rose-400'
                      : 'border-slate-700 focus:border-amber-400'
                  }`}
                />
                {nameError && (
                  <p className="text-[11px] text-rose-300 mt-1">{nameError}</p>
                )}
              </div>
              <div>
                <label htmlFor="trainer-bio" className="block text-xs font-medium text-slate-300 mb-1.5">
                  Trainer Note / Motto
                </label>
                <input
                  id="trainer-bio"
                  type="text"
                  maxLength={72}
                  value={profile.bio}
                  onChange={(e) => update('bio', e.target.value)}
                  placeholder="Your personal motto"
                  className="w-full px-3.5 py-2.5 rounded-lg bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-none text-sm text-slate-100"
                />
              </div>
            </div>

            {/* Avatar Presets */}
            <div>
              <span className="block text-xs font-medium text-slate-300 mb-2">Trainer Avatar</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {AVATAR_OPTIONS.map((av) => {
                  const active = profile.avatarId === av.id;
                  return (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => update('avatarId', av.id)}
                      className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-amber-400/15 border-amber-400 text-amber-100'
                          : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
                      }`}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-5 h-5 rounded-full shrink-0 border border-white/20"
                          style={{ backgroundColor: av.skinTone }}
                        />
                        <span className="text-sm font-medium">{av.label}</span>
                      </div>
                      <p className="text-[11px] text-slate-400 mt-1">{av.tagline}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Hairstyle & Hair Color */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <span className="block text-xs font-medium text-slate-300 mb-2">Hairstyle</span>
                <div className="grid grid-cols-2 gap-2">
                  {HAIRSTYLE_OPTIONS.map((hs) => (
                    <button
                      key={hs.id}
                      type="button"
                      onClick={() => update('hairstyle', hs.id)}
                      className={`py-2 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                        profile.hairstyle === hs.id
                          ? 'bg-amber-400/15 border-amber-400 text-amber-100'
                          : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
                      }`}
                    >
                      {hs.label}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <span className="block text-xs font-medium text-slate-300 mb-2">Hair Color</span>
                <div className="flex flex-wrap gap-2.5">
                  {HAIR_COLORS.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => update('hairColor', c.hex)}
                      title={c.label}
                      aria-label={`Hair color ${c.label}`}
                      className={`w-9 h-9 rounded-full border-2 transition-transform cursor-pointer ${
                        profile.hairColor === c.hex
                          ? 'border-amber-300 scale-110'
                          : 'border-slate-700 hover:scale-105'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Hat / Cap Style */}
            <div>
              <span className="block text-xs font-medium text-slate-300 mb-2">Trainer Hat / Cap</span>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {HAT_OPTIONS.map((ht) => (
                  <button
                    key={ht.id}
                    type="button"
                    onClick={() => update('hatStyle', ht.id)}
                    className={`py-2 px-3 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                      (profile.hatStyle || 'cap') === ht.id
                        ? 'bg-amber-400/15 border-amber-400 text-amber-100'
                        : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
                    }`}
                  >
                    {ht.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Outfit Style & Color */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <span className="block text-xs font-medium text-slate-300 mb-2">Outfit Style</span>
                <div className="grid grid-cols-3 gap-2">
                  {OUTFIT_STYLES.map((os) => (
                    <button
                      key={os.id}
                      type="button"
                      onClick={() => update('outfitStyle', os.id)}
                      className={`py-2 px-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                        profile.outfitStyle === os.id
                          ? 'bg-amber-400/15 border-amber-400 text-amber-100'
                          : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
                      }`}
                    >
                      {os.label.split(' ')[0]}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <span className="block text-xs font-medium text-slate-300 mb-2">Outfit Color</span>
                <div className="flex flex-wrap gap-2.5">
                  {OUTFIT_COLORS.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      onClick={() => update('outfitColor', c.hex)}
                      title={c.label}
                      aria-label={`Outfit color ${c.label}`}
                      className={`w-9 h-9 rounded-full border-2 transition-transform cursor-pointer ${
                        profile.outfitColor === c.hex
                          ? 'border-amber-300 scale-110'
                          : 'border-slate-700 hover:scale-105'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Starter Pokémon Companion */}
            <div>
              <span className="block text-xs font-medium text-slate-300 mb-2">Starter Pokémon Companion</span>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                {STARTER_OPTIONS.map((st) => {
                  const active = profile.starterId === st.id;
                  return (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => update('starterId', st.id)}
                      className={`flex items-center gap-3 p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-amber-400/15 border-amber-400 text-amber-100'
                          : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
                      }`}
                    >
                      <PokemonBadgeSvg pokemonId={st.id} size={38} className="shrink-0" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold truncate">{st.name}</div>
                        <div className="text-[11px] text-slate-400">{st.type}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Favorite Pokémon */}
            <div>
              <span className="block text-xs font-medium text-slate-300 mb-2">Favorite Pokémon (for your Certificate)</span>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {FAVORITE_OPTIONS.map((fav) => {
                  const active = profile.favoriteId === fav.id;
                  return (
                    <button
                      key={fav.id}
                      type="button"
                      onClick={() => update('favoriteId', fav.id)}
                      className={`flex flex-col items-center gap-1 p-2 rounded-xl border transition-colors cursor-pointer ${
                        active
                          ? 'bg-amber-400/15 border-amber-400 text-amber-100'
                          : 'bg-slate-950/60 border-slate-800 hover:border-slate-700 text-slate-300'
                      }`}
                    >
                      <PokemonBadgeSvg pokemonId={fav.id} size={30} />
                      <span className="text-[11px] font-medium truncate w-full text-center">{fav.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

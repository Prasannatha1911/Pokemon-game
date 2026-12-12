import { Volume2, VolumeX, Award, Mail, Play, RotateCcw } from 'lucide-react';
import { IMAGE_ASSETS } from '../data/worldData';
import { SaveData } from '../types/game';

interface TitleScreenProps {
  existingSave: SaveData | null;
  muted: boolean;
  onToggleMute: () => void;
  onNewGame: () => void;
  onContinue: () => void;
  onOpenCertificate: () => void;
  onOpenLetter: () => void;
}

export function TitleScreen({
  existingSave,
  muted,
  onToggleMute,
  onNewGame,
  onContinue,
  onOpenCertificate,
  onOpenLetter,
}: TitleScreenProps) {
  return (
    <div className="relative min-h-[100dvh] w-full overflow-hidden flex flex-col justify-between bg-[#0B0F1A]">
      {/* Generated twilight sanctuary backdrop with fallback gradient */}
      <div className="absolute inset-0">
        <img
          src={IMAGE_ASSETS.titleBackdrop}
          alt="Mystical twilight sanctuary of the Unwritten Region"
          referrerPolicy="no-referrer"
          className="h-full w-full object-cover object-center opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#080C16] via-[#0B0F1A]/55 to-[#080C16]/70" />
      </div>

      {/* Minimal top header */}
      <header className="relative z-10 flex items-center justify-between px-6 py-5 md:px-10">
        <span className="font-display text-sm tracking-[0.18em] text-amber-200/90 whitespace-nowrap shrink-0">
          The Unwritten Region
        </span>
        <button
          type="button"
          onClick={onToggleMute}
          aria-label={muted ? 'Unmute audio' : 'Mute audio'}
          className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-950/60 hover:bg-slate-900/80 border border-white/15 text-slate-100 text-xs font-medium backdrop-blur-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-amber-300" />}
          <span>{muted ? 'Sound Off' : 'Sound On'}</span>
        </button>
      </header>

      {/* Center hero focus */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-10 text-center max-w-3xl mx-auto">
        <p className="text-xs md:text-sm font-medium tracking-[0.14em] text-amber-300/90 mb-3">
          A 2.5D Philosophical Birthday RPG
        </p>

        <h1
          className="font-display font-bold text-slate-50 tracking-tight leading-[1.08] mb-4 drop-shadow-lg"
          style={{ fontSize: 'clamp(2.35rem, 5.2vw, 4.25rem)', textWrap: 'balance' }}
        >
          Pokémon: The Last Question
        </h1>

        <p className="text-base md:text-lg text-slate-200/90 max-w-xl leading-relaxed mb-9">
          A journey beyond being a Pokémon Master. Explore five living sanctuaries, recover the five fragments, and uncover what waits beyond the final altar.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-3.5">
          {existingSave ? (
            <>
              <button
                type="button"
                onClick={onContinue}
                className="flex items-center gap-2.5 px-7 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm shadow-lg shadow-amber-950/40 transition-all hover:scale-[1.02] cursor-pointer whitespace-nowrap"
              >
                <Play className="w-4 h-4 fill-current" />
                Continue Adventure
              </button>
              <button
                type="button"
                onClick={onNewGame}
                className="flex items-center gap-2 px-6 py-3.5 rounded-xl bg-slate-900/75 hover:bg-slate-800/90 border border-white/20 text-slate-100 font-medium text-sm backdrop-blur-sm transition-colors cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                New Journey
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={onNewGame}
              className="flex items-center gap-2.5 px-8 py-4 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-base shadow-lg shadow-amber-950/40 transition-all hover:scale-[1.02] cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-current" />
              Begin Journey
            </button>
          )}
        </div>

        {existingSave && (
          <div className="mt-6 flex flex-wrap items-center justify-center gap-4 text-xs text-slate-300">
            <span>Trainer: {existingSave.trainer.name}</span>
            <span aria-hidden="true">·</span>
            <span className="tabular-nums">
              {existingSave.collectedFragments.length} / 5 Fragments
            </span>
            {existingSave.certificateUnlocked && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onOpenCertificate}
                  className="inline-flex items-center gap-1.5 text-amber-300 hover:text-amber-200 underline underline-offset-4 cursor-pointer"
                >
                  <Award className="w-3.5 h-3.5" />
                  View Certificate
                </button>
              </>
            )}
            {existingSave.letterUnlocked && (
              <>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={onOpenLetter}
                  className="inline-flex items-center gap-1.5 text-rose-300 hover:text-rose-200 underline underline-offset-4 cursor-pointer"
                >
                  <Mail className="w-3.5 h-3.5" />
                  Open Letter
                </button>
              </>
            )}
          </div>
        )}
      </main>

      {/* Quiet bottom legend */}
      <footer className="relative z-10 px-6 py-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-1 text-xs text-slate-300/80">
        <span>Move: WASD / Arrows</span>
        <span aria-hidden="true">·</span>
        <span>Interact: E / Space / Click</span>
        <span aria-hidden="true">·</span>
        <span>Pause: ESC</span>
        <span aria-hidden="true">·</span>
        <span>Mobile Touch Supported</span>
      </footer>
    </div>
  );
}

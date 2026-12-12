import { useEffect, useState } from 'react';
import { ChevronRight, FastForward } from 'lucide-react';
import { ChapterStory } from '../data/storyData';
import { PokemonBadgeSvg } from './PokemonBadgeSvg';

interface StoryCutsceneProps {
  story: ChapterStory;
  onComplete: () => void;
}

export function StoryCutscene({ story, onComplete }: StoryCutsceneProps) {
  const [beatIdx, setBeatIdx] = useState(0);
  const [typedLen, setTypedLen] = useState(0);

  const beat = story.beats[beatIdx];
  const fullText = beat?.text || '';
  const isTyping = typedLen < fullText.length;

  useEffect(() => {
    setBeatIdx(0);
    setTypedLen(0);
  }, [story.id]);

  useEffect(() => {
    setTypedLen(0);
    const id = window.setInterval(() => {
      setTypedLen((prev) => {
        if (prev >= fullText.length) {
          window.clearInterval(id);
          return prev;
        }
        return prev + 2;
      });
    }, 20);
    return () => window.clearInterval(id);
  }, [beatIdx, fullText]);

  const handleAdvance = () => {
    if (isTyping) {
      setTypedLen(fullText.length);
      return;
    }
    if (beatIdx + 1 < story.beats.length) {
      setBeatIdx((i) => i + 1);
    } else {
      onComplete();
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter' || e.key === 'e' || e.key === 'E') {
        e.preventDefault();
        handleAdvance();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!beat) return null;

  return (
    <div className="fixed inset-0 z-50 flex flex-col justify-between bg-[#080C16] overflow-hidden animate-fade-in-up">
      {/* Illustrated Backdrop with gentle atmospheric vignette */}
      <div className="absolute inset-0">
        <img
          src={story.backdrop}
          alt={story.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center scale-[1.03] opacity-90 transition-opacity duration-500"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#070B14] via-[#070B14]/45 to-[#070B14]/70" />
      </div>

      {/* Top Chapter Title */}
      <header className="relative z-10 flex items-start justify-between gap-4 px-5 pt-6 sm:px-10 sm:pt-8">
        <div>
          <p
            className="text-xs font-semibold tracking-[0.2em] uppercase"
            style={{ color: story.accentColor }}
          >
            {story.chapterLabel}
          </p>
          <h2 className="font-display text-2xl sm:text-4xl font-bold text-slate-50 mt-1 drop-shadow-md">
            {story.title}
          </h2>
          <p className="text-xs sm:text-sm text-slate-300/90 mt-1">
            {story.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onComplete}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-950/65 hover:bg-slate-900/85 border border-white/15 text-slate-200 text-xs font-medium backdrop-blur-sm cursor-pointer shrink-0"
        >
          <FastForward className="w-3.5 h-3.5" />
          Skip
        </button>
      </header>

      {/* Bottom Narrative Dialogue Panel */}
      <div className="relative z-10 px-4 pb-6 sm:px-10 sm:pb-10 safe-bottom-pad flex justify-center">
        <button
          type="button"
          onClick={handleAdvance}
          className="w-full max-w-3xl text-left bg-[#0B1120]/90 border border-white/20 hover:border-amber-300/60 rounded-2xl p-5 sm:p-7 shadow-2xl backdrop-blur-md transition-colors cursor-pointer"
        >
          <div className="flex items-start gap-4">
            {beat.pokemonId && (
              <div className="hidden sm:block shrink-0">
                <PokemonBadgeSvg pokemonId={beat.pokemonId} size={56} />
              </div>
            )}
            <div className="flex-1 min-w-0">
              {beat.speaker && (
                <div className="flex flex-wrap items-baseline gap-2 mb-1.5">
                  <span
                    className="font-display text-sm sm:text-base font-semibold"
                    style={{ color: story.accentColor }}
                  >
                    {beat.speaker}
                  </span>
                  {beat.role && <span className="text-xs text-slate-400">{beat.role}</span>}
                </div>
              )}
              <p className="text-sm sm:text-base md:text-lg text-slate-100 leading-relaxed min-h-[3.5rem]">
                {fullText.slice(0, typedLen)}
              </p>

              <div className="flex items-center justify-between mt-4 pt-3 border-t border-white/10 text-xs text-slate-400">
                <div className="flex items-center gap-1.5">
                  {story.beats.map((_, idx) => (
                    <span
                      key={idx}
                      className={`h-1.5 rounded-full transition-all ${
                        idx === beatIdx ? 'w-5 bg-amber-300' : idx < beatIdx ? 'w-2 bg-amber-300/50' : 'w-2 bg-slate-600'
                      }`}
                    />
                  ))}
                </div>
                <span className="inline-flex items-center gap-1 text-amber-200 font-medium">
                  {isTyping
                    ? 'Reveal'
                    : beatIdx + 1 < story.beats.length
                    ? 'Next'
                    : story.id === 'prologue'
                    ? 'Begin Chapter I'
                    : 'Enter Sanctuary'}
                  <ChevronRight className="w-4 h-4" />
                </span>
              </div>
            </div>
          </div>
        </button>
      </div>
    </div>
  );
}

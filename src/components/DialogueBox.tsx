import { useEffect, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { DialogueEntry } from '../types/game';
import { PokemonBadgeSvg } from './PokemonBadgeSvg';

interface DialogueBoxProps {
  lines: DialogueEntry[];
  onComplete: () => void;
  onAdvanceBlip?: () => void;
}

export function DialogueBox({ lines, onComplete, onAdvanceBlip }: DialogueBoxProps) {
  const [index, setIndex] = useState(0);
  const [displayedLen, setDisplayedLen] = useState(0);

  const current = lines[index];
  const fullText = current?.text || '';
  const isTyping = displayedLen < fullText.length;

  useEffect(() => {
    setIndex(0);
    setDisplayedLen(0);
  }, [lines]);

  useEffect(() => {
    setDisplayedLen(0);
    const id = window.setInterval(() => {
      setDisplayedLen((prev) => {
        if (prev >= fullText.length) {
          window.clearInterval(id);
          return prev;
        }
        return prev + 2;
      });
    }, 18);
    return () => window.clearInterval(id);
  }, [index, fullText]);

  const handleAdvance = () => {
    if (!current) {
      onComplete();
      return;
    }
    if (isTyping) {
      setDisplayedLen(fullText.length);
      return;
    }
    onAdvanceBlip?.();
    if (index + 1 < lines.length) {
      setIndex(index + 1);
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

  if (!current) return null;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 px-3 sm:px-4 safe-bottom-pad flex justify-center pointer-events-none">
      <button
        type="button"
        onClick={handleAdvance}
        className="pointer-events-auto w-full max-w-3xl max-h-[42dvh] overflow-y-auto text-left bg-[#0F172A]/95 border-2 border-amber-300/65 rounded-2xl p-4 sm:p-5 md:p-6 shadow-2xl backdrop-blur-md cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
      >
        <div className="flex items-start gap-4">
          {current.pokemonId && (
            <div className="shrink-0 hidden sm:block">
              <PokemonBadgeSvg pokemonId={current.pokemonId} size={52} />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <div className="flex items-baseline gap-2 mb-1.5">
              <span className="font-display text-sm md:text-base font-semibold text-amber-300">
                {current.speaker}
              </span>
              {current.speakerRole && (
                <span className="text-xs text-slate-400">{current.speakerRole}</span>
              )}
            </div>
            <p className="text-sm md:text-base text-slate-100 leading-relaxed min-h-[3.2rem]">
              {fullText.slice(0, displayedLen)}
            </p>
            <div className="flex items-center justify-between mt-3 text-[11px] text-slate-400">
              <span className="tabular-nums">
                {index + 1} / {lines.length}
              </span>
              <span className="inline-flex items-center gap-1 text-amber-200 font-medium">
                {isTyping ? 'Skip' : index + 1 < lines.length ? 'Continue' : 'Finish'}
                <ChevronRight className="w-3.5 h-3.5" />
              </span>
            </div>
          </div>
        </div>
      </button>
    </div>
  );
}

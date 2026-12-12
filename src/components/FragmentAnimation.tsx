import { FRAGMENT_META } from '../data/worldData';
import { FragmentId } from '../types/game';

interface FragmentAnimationProps {
  fragmentId: FragmentId;
  summary: string;
  onContinue: () => void;
}

export function FragmentAnimation({ fragmentId, summary, onContinue }: FragmentAnimationProps) {
  const meta = FRAGMENT_META[fragmentId];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 backdrop-blur-md p-6">
      <div className="max-w-md w-full text-center animate-fade-in-up space-y-6">
        <div className="relative mx-auto w-32 h-32 flex items-center justify-center">
          <div
            className="absolute inset-0 rounded-full blur-2xl opacity-55 animate-pulse-soft"
            style={{ backgroundColor: meta.color }}
          />
          <div
            className="relative w-24 h-24 rounded-2xl rotate-45 flex items-center justify-center border-2 border-white/80 shadow-2xl"
            style={{ backgroundColor: meta.color }}
          >
            <span className="-rotate-45 text-4xl font-bold text-slate-950">{meta.symbol}</span>
          </div>
        </div>

        <div>
          <p className="text-xs tracking-[0.18em] text-amber-300/90 uppercase font-medium">
            Fragment Collected
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-slate-50 mt-2">
            {meta.name}
          </h2>
          <p className="text-sm text-slate-300 mt-1">{meta.theme}</p>
        </div>

        <p className="text-sm text-slate-200 leading-relaxed">{summary}</p>

        <button
          type="button"
          onClick={onContinue}
          className="px-7 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
        >
          Continue Journey
        </button>
      </div>
    </div>
  );
}

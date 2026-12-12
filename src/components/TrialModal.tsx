import { useState } from 'react';
import { HelpCircle, ArrowRight, CheckCircle2, X } from 'lucide-react';
import { IMAGE_ASSETS } from '../data/worldData';
import { AreaConfig, PuzzleOption } from '../types/game';
import { PokemonBadgeSvg } from './PokemonBadgeSvg';

interface TrialModalProps {
  area: AreaConfig;
  existingHintsUsed: number;
  onHintUsed: (areaId: AreaConfig['id']) => void;
  onComplete: (payload: {
    selectedOption: PuzzleOption;
    explanation?: string;
    bonusOption?: PuzzleOption;
    hintsUsed: number;
  }) => void;
  onClose: () => void;
}

export function TrialModal({
  area,
  existingHintsUsed,
  onHintUsed,
  onComplete,
  onClose,
}: TrialModalProps) {
  const puzzle = area.puzzle!;
  const [stage, setStage] = useState<'main' | 'main_feedback' | 'bonus' | 'bonus_feedback'>('main');
  const [selectedMain, setSelectedMain] = useState<PuzzleOption | null>(null);
  const [selectedBonus, setSelectedBonus] = useState<PuzzleOption | null>(null);
  const [explanation, setExplanation] = useState('');
  const [hintLevel, setHintLevel] = useState(0);
  const [bonusHintLevel, setBonusHintLevel] = useState(0);
  const [hintsThisTrial, setHintsThisTrial] = useState(0);

  const handleRequestHint = () => {
    if (stage === 'main') {
      if (hintLevel < 2) {
        setHintLevel((h) => h + 1);
        setHintsThisTrial((t) => t + 1);
        onHintUsed(area.id);
      }
    } else if (stage === 'bonus' && area.bonusQuestion) {
      if (bonusHintLevel < 2) {
        setBonusHintLevel((h) => h + 1);
        setHintsThisTrial((t) => t + 1);
        onHintUsed(area.id);
      }
    }
  };

  const handleChooseMain = (opt: PuzzleOption) => {
    setSelectedMain(opt);
    setStage('main_feedback');
  };

  const handleChooseBonus = (opt: PuzzleOption) => {
    setSelectedBonus(opt);
    setStage('bonus_feedback');
  };

  const handleContinueFromFeedback = () => {
    if (!selectedMain) return;
    if (stage === 'main_feedback') {
      if (area.bonusQuestion) {
        setStage('bonus');
      } else {
        onComplete({
          selectedOption: selectedMain,
          explanation: explanation.trim() || undefined,
          hintsUsed: existingHintsUsed + hintsThisTrial,
        });
      }
    } else if (stage === 'bonus_feedback') {
      onComplete({
        selectedOption: selectedMain,
        explanation: explanation.trim() || undefined,
        bonusOption: selectedBonus || undefined,
        hintsUsed: existingHintsUsed + hintsThisTrial,
      });
    }
  };

  const isCelestial = area.id === 'celestial';

  return (
    <div className="fixed inset-0 z-50 flex items-start sm:items-center justify-center bg-slate-950/82 backdrop-blur-sm p-3 sm:p-4 overflow-y-auto safe-bottom-pad">
      <div className="w-full max-w-2xl bg-[#0F172A] border border-white/15 rounded-2xl shadow-2xl overflow-hidden my-auto max-h-[calc(100dvh-1.5rem)] overflow-y-auto animate-fade-in-up">
        {/* Optional celestial header banner for Arceus */}
        {isCelestial && (
          <div className="relative h-36 w-full overflow-hidden">
            <img
              src={IMAGE_ASSETS.arceusSanctuary}
              alt="Arceus's Celestial Temple"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0F172A] via-[#0F172A]/40 to-transparent" />
          </div>
        )}

        {/* Header */}
        <div className="flex items-start justify-between gap-4 px-6 pt-5 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3.5">
            <PokemonBadgeSvg pokemonId={area.legendaryId} size={48} className="shrink-0" />
            <div>
              <p className="text-xs font-medium" style={{ color: area.accentColor }}>
                {stage === 'bonus' || stage === 'bonus_feedback'
                  ? area.bonusQuestion?.title
                  : puzzle.title}
                {' · '}
                {area.philosopher}
              </p>
              <h3 className="font-display text-lg md:text-xl font-semibold text-slate-50 mt-0.5">
                {area.legendaryName}’s Trial
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close trial"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5">
          {stage === 'main' && (
            <>
              <p className="text-base md:text-lg text-slate-100 leading-relaxed font-medium">
                {puzzle.question}
              </p>

              <div className="space-y-2.5">
                {puzzle.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleChooseMain(opt)}
                    className="w-full text-left flex items-start gap-3.5 p-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-amber-300/70 transition-colors cursor-pointer group"
                  >
                    <span className="w-7 h-7 rounded-lg bg-slate-950 border border-slate-700 group-hover:border-amber-300 group-hover:text-amber-300 flex items-center justify-center text-xs font-bold text-slate-300 shrink-0 mt-0.5">
                      {opt.id}
                    </span>
                    <span className="text-sm md:text-base text-slate-100 leading-snug">{opt.text}</span>
                  </button>
                ))}
              </div>

              {puzzle.allowExplanation && (
                <div>
                  <label htmlFor="trial-explanation" className="block text-xs text-slate-400 mb-1.5">
                    {puzzle.explanationPrompt || 'Optional reflection'}
                  </label>
                  <textarea
                    id="trial-explanation"
                    rows={3}
                    value={explanation}
                    onChange={(e) => setExplanation(e.target.value)}
                    placeholder="Write your thoughts before choosing an option…"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 focus:border-amber-400 focus:outline-none text-sm text-slate-100 resize-none"
                  />
                </div>
              )}

              {/* Progressive Hints */}
              <div className="pt-2 border-t border-slate-800 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handleRequestHint}
                    disabled={hintLevel >= 2}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 disabled:cursor-not-allowed text-amber-200 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    <HelpCircle className="w-4 h-4" />
                    {hintLevel === 0
                      ? 'NEED A HINT?'
                      : hintLevel === 1
                      ? 'SHOW HINT 2'
                      : 'ALL HINTS SHOWN'}
                  </button>
                  <span className="text-[11px] text-slate-400">
                    Hints are never penalized
                  </span>
                </div>

                {hintLevel >= 1 && (
                  <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-sm text-amber-100 leading-relaxed">
                    <span className="font-semibold text-amber-300">Hint 1: </span>
                    {puzzle.hints[0]}
                  </div>
                )}
                {hintLevel >= 2 && (
                  <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-400/30 text-sm text-amber-100 leading-relaxed">
                    <span className="font-semibold text-amber-300">Hint 2: </span>
                    {puzzle.hints[1]}
                  </div>
                )}
              </div>
            </>
          )}

          {stage === 'main_feedback' && selectedMain && (
            <div className="space-y-4">
              <div className="p-5 rounded-xl bg-slate-900 border border-amber-400/40 space-y-2.5">
                <div className="flex items-center gap-2 text-amber-300 text-sm font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{selectedMain.feedbackTitle}</span>
                </div>
                <p className="text-xs text-slate-400">
                  Your choice ({selectedMain.id}): “{selectedMain.text}”
                </p>
                <p className="text-sm md:text-base text-slate-100 leading-relaxed pt-1">
                  {selectedMain.feedbackBody}
                </p>
                {explanation.trim() && (
                  <div className="mt-3 pt-3 border-t border-slate-800 text-xs text-slate-300">
                    <span className="text-amber-200 font-medium">Your note: </span>
                    “{explanation.trim()}”
                  </div>
                )}
              </div>

              <div className="flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={handleContinueFromFeedback}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm transition-colors cursor-pointer"
                >
                  {area.bonusQuestion
                    ? 'Bonus Riddle'
                    : isCelestial
                    ? 'Receive Your Title'
                    : `Claim Fragment of ${area.fragmentName}`}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {stage === 'bonus' && area.bonusQuestion && (
            <>
              <p className="text-base text-slate-100 leading-relaxed font-medium">
                {area.bonusQuestion.prompt}
              </p>
              <div className="space-y-2.5">
                {area.bonusQuestion.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleChooseBonus(opt)}
                    className="w-full text-left flex items-start gap-3.5 p-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-emerald-300/70 transition-colors cursor-pointer"
                  >
                    <span className="w-7 h-7 rounded-lg bg-slate-950 border border-slate-700 flex items-center justify-center text-xs font-bold text-slate-300 shrink-0 mt-0.5">
                      {opt.id}
                    </span>
                    <span className="text-sm text-slate-100 leading-snug">{opt.text}</span>
                  </button>
                ))}
              </div>
              <div className="pt-2 border-t border-slate-800 space-y-2.5">
                <button
                  type="button"
                  onClick={handleRequestHint}
                  disabled={bonusHintLevel >= 2}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-emerald-200 text-xs font-semibold cursor-pointer"
                >
                  <HelpCircle className="w-4 h-4" />
                  {bonusHintLevel === 0 ? 'NEED A HINT?' : bonusHintLevel === 1 ? 'SHOW HINT 2' : 'ALL HINTS SHOWN'}
                </button>
                {bonusHintLevel >= 1 && (
                  <p className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-xs text-emerald-100">
                    <strong className="text-emerald-300">Hint 1: </strong>
                    {area.bonusQuestion.hints[0]}
                  </p>
                )}
                {bonusHintLevel >= 2 && (
                  <p className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-400/30 text-xs text-emerald-100">
                    <strong className="text-emerald-300">Hint 2: </strong>
                    {area.bonusQuestion.hints[1]}
                  </p>
                )}
              </div>
            </>
          )}

          {stage === 'bonus_feedback' && selectedBonus && (
            <div className="space-y-4">
              <div className="p-5 rounded-xl bg-slate-900 border border-emerald-400/40 space-y-2">
                <div className="text-emerald-300 text-sm font-semibold">{selectedBonus.feedbackTitle}</div>
                <p className="text-sm md:text-base text-slate-100 leading-relaxed">
                  {selectedBonus.feedbackBody}
                </p>
              </div>
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleContinueFromFeedback}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-semibold text-sm cursor-pointer"
                >
                  Claim Fragment of {area.fragmentName}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

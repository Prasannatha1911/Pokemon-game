import { CheckCircle2, Lock, MapPin, X } from 'lucide-react';
import { AREA_ORDER, WORLD_AREAS } from '../data/worldData';
import { AreaId, FragmentId } from '../types/game';
import { PokemonBadgeSvg } from './PokemonBadgeSvg';

interface WorldMapModalProps {
  currentArea: AreaId;
  completedAreas: AreaId[];
  collectedFragments: FragmentId[];
  onSelectArea: (areaId: AreaId) => void;
  onClose: () => void;
}

export function WorldMapModal({
  currentArea,
  completedAreas,
  collectedFragments,
  onSelectArea,
  onClose,
}: WorldMapModalProps) {
  const allFiveCollected = collectedFragments.length >= 5;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-3xl bg-[#0F172A] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-fade-in-up">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div>
            <h3 className="font-display text-xl font-semibold text-amber-100">
              Map of the Unwritten Region
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Travel to any unlocked sanctuary or replay a completed trial.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close map"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[70vh] overflow-y-auto">
          {AREA_ORDER.map((id, idx) => {
            const area = WORLD_AREAS[id];
            const isCurrent = currentArea === id;
            const isDone = completedAreas.includes(id);
            const prevDone = idx === 0 || completedAreas.includes(AREA_ORDER[idx - 1]);
            const unlocked = id === 'celestial' ? allFiveCollected : prevDone || isDone;

            return (
              <button
                key={id}
                type="button"
                disabled={!unlocked}
                onClick={() => {
                  onSelectArea(id);
                  onClose();
                }}
                className={`text-left p-4 rounded-xl border transition-colors flex items-start gap-3.5 ${
                  isCurrent
                    ? 'bg-amber-400/15 border-amber-400'
                    : unlocked
                    ? 'bg-slate-900 hover:bg-slate-800 border-slate-700 cursor-pointer'
                    : 'bg-slate-950/60 border-slate-800 opacity-55 cursor-not-allowed'
                }`}
              >
                <PokemonBadgeSvg pokemonId={area.legendaryId} size={44} className="shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-semibold text-slate-100 truncate">
                      {area.shortName}
                    </span>
                    {isDone ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                    ) : isCurrent ? (
                      <MapPin className="w-4 h-4 text-amber-300 shrink-0" />
                    ) : !unlocked ? (
                      <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                    ) : null}
                  </div>
                  <p className="text-xs mt-0.5" style={{ color: area.accentColor }}>
                    {area.theme}
                  </p>
                  <p className="text-[11px] text-slate-400 mt-1.5">
                    {isDone
                      ? 'Completed · Click to revisit'
                      : isCurrent
                      ? 'Current location'
                      : unlocked
                      ? 'Available to travel'
                      : id === 'celestial'
                      ? 'Collect all 5 fragments to unlock'
                      : 'Complete the previous sanctuary'}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

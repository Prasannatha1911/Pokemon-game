import { CheckCircle2, Circle, X } from 'lucide-react';
import { FRAGMENT_META, FRAGMENT_ORDER, WORLD_AREAS } from '../data/worldData';
import { SaveData } from '../types/game';

interface QuestLogModalProps {
  save: SaveData;
  onClose: () => void;
}

export function QuestLogModal({ save, onClose }: QuestLogModalProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-2xl bg-[#0F172A] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-fade-in-up">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div>
            <h3 className="font-display text-xl font-semibold text-amber-100">
              Quest Log & Fragments
            </h3>
            <p className="text-xs text-slate-400 mt-0.5 tabular-nums">
              {save.collectedFragments.length} / 5 Fragments Collected · Hints Used: {save.totalHintsUsed}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close quest log"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-3 max-h-[70vh] overflow-y-auto">
          {FRAGMENT_ORDER.map((fid) => {
            const meta = FRAGMENT_META[fid];
            const area = WORLD_AREAS[meta.areaId];
            const collected = save.collectedFragments.includes(fid);
            const record = save.trialRecords[meta.areaId];
            const cluesFound = area.clues.filter((c) => save.inspectedClues.includes(c.id)).length;

            return (
              <div
                key={fid}
                className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 flex items-start gap-3.5"
              >
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold shrink-0 ${
                    collected ? 'text-slate-950' : 'text-slate-500 bg-slate-950 border border-slate-800'
                  }`}
                  style={collected ? { backgroundColor: meta.color } : undefined}
                >
                  {meta.symbol}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-semibold text-slate-100">
                      Fragment of {meta.name}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                      {collected ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-emerald-300">Collected</span>
                        </>
                      ) : (
                        <>
                          <Circle className="w-3.5 h-3.5" />
                          <span>Pending</span>
                        </>
                      )}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-0.5">
                    {area.name} · {meta.theme} · Clues {cluesFound}/{area.clues.length}
                  </p>
                  {record && (
                    <p className="text-[11px] text-slate-300 mt-1.5">
                      Recorded answer: Option {record.selectedOptionId}
                      {record.explanation ? ` — “${record.explanation}”` : ''}
                    </p>
                  )}
                </div>
              </div>
            );
          })}

          <div className="p-4 rounded-xl bg-amber-400/10 border border-amber-400/30 flex items-center justify-between gap-3">
            <div>
              <p className="font-display text-sm font-semibold text-amber-200">
                Arceus’s Celestial Temple
              </p>
              <p className="text-xs text-slate-300 mt-0.5">
                {save.arceusCompleted
                  ? 'Completed — Your certificate and birthday letter are unlocked.'
                  : save.collectedFragments.length >= 5
                  ? 'Unlocked! Open the Map to enter the Celestial Temple.'
                  : 'Collect all five fragments to unlock the final encounter.'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

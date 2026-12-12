import { useState } from 'react';
import { Award, Home, Mail, Play, RotateCcw, Shirt, Volume2, VolumeX, X } from 'lucide-react';
import { AudioSettings } from '../types/game';

interface PauseMenuModalProps {
  audio: AudioSettings;
  certificateUnlocked: boolean;
  letterUnlocked: boolean;
  onResume: () => void;
  onUpdateAudio: (next: AudioSettings) => void;
  onOpenAppearance: () => void;
  onOpenCertificate: () => void;
  onOpenLetter: () => void;
  onReturnTitle: () => void;
  onRestartGame: () => void;
}

export function PauseMenuModal({
  audio,
  certificateUnlocked,
  letterUnlocked,
  onResume,
  onUpdateAudio,
  onOpenAppearance,
  onOpenCertificate,
  onOpenLetter,
  onReturnTitle,
  onRestartGame,
}: PauseMenuModalProps) {
  const [confirmRestart, setConfirmRestart] = useState(false);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-md bg-[#0F172A] border border-slate-800 rounded-2xl shadow-2xl overflow-hidden animate-fade-in-up">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <h3 className="font-display text-xl font-semibold text-amber-100">Paused</h3>
          <button
            type="button"
            onClick={onResume}
            aria-label="Resume game"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <button
            type="button"
            onClick={onResume}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            Resume Journey
          </button>

          {/* Audio Controls */}
          <div className="p-4 rounded-xl bg-slate-900 border border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-200">Sound Settings</span>
              <button
                type="button"
                onClick={() => onUpdateAudio({ ...audio, muted: !audio.muted })}
                className="inline-flex items-center gap-1.5 text-xs text-amber-300 hover:text-amber-200 cursor-pointer"
              >
                {audio.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                {audio.muted ? 'Muted' : 'Enabled'}
              </button>
            </div>
            <label className="block text-[11px] text-slate-400">
              Ambient Music ({Math.round(audio.musicVolume * 100)}%)
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={audio.musicVolume}
                onChange={(e) => onUpdateAudio({ ...audio, musicVolume: Number(e.target.value) })}
                className="w-full accent-amber-400 mt-1"
              />
            </label>
            <label className="block text-[11px] text-slate-400">
              Sound Effects ({Math.round(audio.sfxVolume * 100)}%)
              <input
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={audio.sfxVolume}
                onChange={(e) => onUpdateAudio({ ...audio, sfxVolume: Number(e.target.value) })}
                className="w-full accent-amber-400 mt-1"
              />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-2">
            <button
              type="button"
              onClick={onOpenAppearance}
              className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-sm text-slate-200 cursor-pointer"
            >
              <Shirt className="w-4 h-4 text-emerald-300" />
              Trainer Appearance
            </button>

            {certificateUnlocked && (
              <button
                type="button"
                onClick={onOpenCertificate}
                className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-sm text-amber-200 cursor-pointer"
              >
                <Award className="w-4 h-4 text-amber-300" />
                View Certificate
              </button>
            )}

            {letterUnlocked && (
              <button
                type="button"
                onClick={onOpenLetter}
                className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-sm text-rose-200 cursor-pointer"
              >
                <Mail className="w-4 h-4 text-rose-300" />
                Reopen Birthday Letter
              </button>
            )}

            <button
              type="button"
              onClick={onReturnTitle}
              className="flex items-center gap-2.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-sm text-slate-200 cursor-pointer"
            >
              <Home className="w-4 h-4 text-sky-300" />
              Return to Title
            </button>
          </div>

          <div className="pt-2 border-t border-slate-800">
            {!confirmRestart ? (
              <button
                type="button"
                onClick={() => setConfirmRestart(true)}
                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs text-rose-300 hover:bg-rose-500/10 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restart Entire Adventure
              </button>
            ) : (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-400/30 space-y-2.5 text-center">
                <p className="text-xs text-rose-100">Reset all saved progress and start fresh?</p>
                <div className="flex gap-2 justify-center">
                  <button
                    type="button"
                    onClick={onRestartGame}
                    className="px-4 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-white text-xs font-semibold cursor-pointer"
                  >
                    Confirm Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmRestart(false)}
                    className="px-4 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

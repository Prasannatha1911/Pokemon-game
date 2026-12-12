import { useRef, useState } from 'react';
import {
  BookOpen,
  Map as MapIcon,
  Pause,
  Shirt,
  Sparkles,
  Volume2,
  VolumeX,
  Hand,
} from 'lucide-react';
import { FRAGMENT_META, FRAGMENT_ORDER, WORLD_AREAS, getLevelInfo } from '../data/worldData';
import { AreaId, FragmentId, NearbyInteractable, TrainerProfile } from '../types/game';
import { TrainerAvatarSvg } from './TrainerAvatarSvg';

interface GameHUDProps {
  areaId: AreaId;
  trainer: TrainerProfile;
  score: number;
  collectedFragments: FragmentId[];
  muted: boolean;
  nearby: NearbyInteractable | null;
  showTutorial: boolean;
  onDismissTutorial: () => void;
  onToggleMute: () => void;
  onOpenMap: () => void;
  onOpenQuestLog: () => void;
  onOpenAppearance: () => void;
  onOpenPause: () => void;
  onInteract: () => void;
  onJoystickMove: (x: number, y: number) => void;
}

export function GameHUD({
  areaId,
  trainer,
  score,
  collectedFragments,
  muted,
  nearby,
  showTutorial,
  onDismissTutorial,
  onToggleMute,
  onOpenMap,
  onOpenQuestLog,
  onOpenAppearance,
  onOpenPause,
  onInteract,
  onJoystickMove,
}: GameHUDProps) {
  const area = WORLD_AREAS[areaId];
  const levelInfo = getLevelInfo(score);
  const stickBaseRef = useRef<HTMLDivElement | null>(null);
  const [stickOffset, setStickOffset] = useState({ x: 0, y: 0 });
  const draggingRef = useRef(false);

  const handlePointerStick = (clientX: number, clientY: number) => {
    const el = stickBaseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxR = rect.width * 0.36;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxR) {
      dx = (dx / dist) * maxR;
      dy = (dy / dist) * maxR;
    }
    setStickOffset({ x: dx, y: dy });
    onJoystickMove(dx / maxR, dy / maxR);
  };

  const resetStick = () => {
    draggingRef.current = false;
    setStickOffset({ x: 0, y: 0 });
    onJoystickMove(0, 0);
  };

  return (
    <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between safe-area-pad">
      {/* Top Bar */}
      <div className="flex items-start justify-between gap-2">
        {/* Trainer + Area summary */}
        <div className="pointer-events-auto flex items-center gap-2 sm:gap-3 bg-slate-950/82 border border-white/10 backdrop-blur-md rounded-xl px-2.5 sm:px-3 py-1.5 sm:py-2 shadow-lg min-w-0 max-w-[54vw] sm:max-w-none">
          <TrainerAvatarSvg profile={trainer} size={34} className="shrink-0 sm:w-10 sm:h-10" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-display text-[11px] sm:text-sm font-semibold text-amber-100 truncate">
                {area.shortName}
              </span>
              <span aria-hidden="true" className="text-slate-600 hidden sm:inline">
                ·
              </span>
              <span className="text-[11px] text-slate-300 hidden sm:inline truncate">
                {area.theme}
              </span>
            </div>
            <div className="flex items-center gap-1 sm:gap-1.5 mt-1">
              {FRAGMENT_ORDER.map((fid) => {
                const owned = collectedFragments.includes(fid);
                const meta = FRAGMENT_META[fid];
                return (
                  <span
                    key={fid}
                    title={`${meta.name}: ${owned ? 'Collected' : 'Not yet found'}`}
                    className={`w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-sm flex items-center justify-center text-[9px] sm:text-[10px] border transition-colors ${
                      owned
                        ? 'text-slate-950 font-bold border-white/50'
                        : 'text-slate-500 border-slate-700 bg-slate-900/70'
                    }`}
                    style={owned ? { backgroundColor: meta.color } : undefined}
                  >
                    {meta.symbol}
                  </span>
                );
              })}
              <span className="text-[10px] sm:text-[11px] text-slate-400 ml-0.5 tabular-nums">
                {collectedFragments.length}/5
              </span>
            </div>
            {/* Level & XP Bar */}
            <div className="flex items-center gap-2 mt-1.5">
              <span className="text-[10px] font-bold text-amber-300 tabular-nums whitespace-nowrap">
                Lv.{levelInfo.level}
              </span>
              <div className="flex-1 h-1.5 bg-slate-800 rounded-full overflow-hidden min-w-[60px]">
                <div
                  className="h-full bg-gradient-to-r from-amber-400 to-yellow-200 transition-all duration-300"
                  style={{ width: `${levelInfo.progressPct}%` }}
                />
              </div>
              <span className="text-[9px] text-slate-400 tabular-nums hidden sm:inline whitespace-nowrap">
                {levelInfo.currentXp}/{levelInfo.nextLevelXp} XP
              </span>
            </div>
          </div>
        </div>

        {/* Utility Menu Buttons */}
        <div className="pointer-events-auto flex items-center gap-0.5 sm:gap-1.5 bg-slate-950/82 border border-white/10 backdrop-blur-md rounded-xl p-1 sm:p-1.5 shadow-lg shrink-0">
          <button
            type="button"
            onClick={onOpenQuestLog}
            title="Quest Log"
            aria-label="Open Quest Log"
            className="flex items-center justify-center gap-1.5 min-w-[36px] min-h-[36px] px-2 sm:px-2.5 rounded-lg hover:bg-slate-800 text-slate-200 text-xs font-medium transition-colors cursor-pointer"
          >
            <BookOpen className="w-4 h-4 text-amber-300" />
            <span className="hidden md:inline">Quests</span>
          </button>
          <button
            type="button"
            onClick={onOpenMap}
            title="Region Map"
            aria-label="Open Region Map"
            className="flex items-center justify-center gap-1.5 min-w-[36px] min-h-[36px] px-2 sm:px-2.5 rounded-lg hover:bg-slate-800 text-slate-200 text-xs font-medium transition-colors cursor-pointer"
          >
            <MapIcon className="w-4 h-4 text-sky-300" />
            <span className="hidden md:inline">Map</span>
          </button>
          <button
            type="button"
            onClick={onOpenAppearance}
            title="Trainer Appearance"
            aria-label="Edit Appearance"
            className="flex items-center justify-center min-w-[36px] min-h-[36px] rounded-lg hover:bg-slate-800 text-slate-200 transition-colors cursor-pointer"
          >
            <Shirt className="w-4 h-4 text-emerald-300" />
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            title={muted ? 'Unmute Audio' : 'Mute Audio'}
            aria-label={muted ? 'Unmute Audio' : 'Mute Audio'}
            className="flex items-center justify-center min-w-[36px] min-h-[36px] rounded-lg hover:bg-slate-800 text-slate-200 transition-colors cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-amber-300" />}
          </button>
          <button
            type="button"
            onClick={onOpenPause}
            title="Pause Menu (ESC)"
            aria-label="Pause Menu"
            className="flex items-center justify-center min-w-[36px] min-h-[36px] rounded-lg hover:bg-slate-800 text-slate-200 transition-colors cursor-pointer"
          >
            <Pause className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Tutorial Toast (first time entering game) */}
      {showTutorial && (
        <div className="pointer-events-auto self-center max-w-md w-full bg-slate-950/92 border border-amber-400/40 backdrop-blur-md rounded-xl p-4 shadow-2xl animate-fade-in-up">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
            <div>
              <h4 className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                How to Explore
              </h4>
              <p className="text-xs text-slate-200 mt-1.5 leading-relaxed">
                On mobile, drag the <strong>joystick</strong> or <strong>tap anywhere</strong> to walk. On desktop, use <strong>WASD / Arrows</strong>. Tap <strong>Interact</strong> (or press <strong>E / Space</strong>) near glowing clues and guardian Pokémon.
              </p>
            </div>
            <button
              type="button"
              onClick={onDismissTutorial}
              className="px-4 py-2 rounded-lg bg-amber-400 text-slate-950 text-xs font-semibold shrink-0 cursor-pointer hover:bg-amber-300 self-end sm:self-auto"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {/* Bottom Controls: Touch joystick + Contextual Interact Button */}
      <div className="flex items-end justify-between gap-3">
        {/* Virtual Joystick (prominent on mobile, subtle on desktop) */}
        <div
          ref={stickBaseRef}
          onPointerDown={(e) => {
            draggingRef.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            handlePointerStick(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (!draggingRef.current) return;
            handlePointerStick(e.clientX, e.clientY);
          }}
          onPointerUp={resetStick}
          onPointerCancel={resetStick}
          className="pointer-events-auto opacity-85 md:opacity-45 hover:opacity-100 transition-opacity relative w-28 h-28 sm:w-24 sm:h-24 rounded-full bg-slate-950/65 border-2 border-white/25 backdrop-blur-sm touch-none select-none flex items-center justify-center shrink-0"
          aria-label="Virtual movement joystick"
        >
          <div
            className="w-11 h-11 sm:w-10 sm:h-10 rounded-full bg-amber-400/90 border border-amber-200 shadow-lg"
            style={{
              transform: `translate(${stickOffset.x}px, ${stickOffset.y}px)`,
            }}
          />
        </div>

        {/* Contextual Interact CTA */}
        <div className="pointer-events-auto flex flex-col items-end gap-2 max-w-[60vw]">
          {nearby ? (
            <button
              type="button"
              onClick={onInteract}
              className="flex items-center gap-2 min-h-[48px] px-4 sm:px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-xs sm:text-sm shadow-xl shadow-amber-950/50 transition-transform active:scale-95 cursor-pointer"
            >
              <Hand className="w-4 h-4 shrink-0" />
              <span className="truncate max-w-[140px] sm:max-w-none">{nearby.label}</span>
              <span className="text-[11px] font-bold opacity-75 hidden sm:inline">[E]</span>
            </button>
          ) : (
            <span className="md:hidden text-[11px] text-slate-300/80 bg-slate-950/65 px-3 py-1.5 rounded-lg border border-white/10 text-right">
              Tap floor or use joystick
            </span>
          )}
          <div className="hidden md:block text-[11px] text-slate-300/80 bg-slate-950/65 px-3 py-1.5 rounded-lg border border-white/10">
            {area.objective}
          </div>
        </div>
      </div>
    </div>
  );
}

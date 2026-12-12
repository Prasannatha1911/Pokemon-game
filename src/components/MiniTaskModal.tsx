import { useEffect, useState } from 'react';
import {
  CheckCircle2,
  Flame,
  Hammer,
  KeyRound,
  RotateCcw,
  Sparkles,
  Sword,
  X,
} from 'lucide-react';
import { soundEngine } from '../audio/soundEngine';
import { AreaId } from '../types/game';

export type MiniTaskKind =
  | 'wires'
  | 'hammer_glass'
  | 'lantern_pattern'
  | 'sword_slash'
  | 'clock_calibrate'
  | 'key_wind'
  | 'clear_debris'
  | 'shield_break'
  | 'lake_wave'
  | 'torch_ignite'
  | 'fragment_sigils';

interface MiniTaskModalProps {
  areaId: AreaId;
  taskKind: MiniTaskKind;
  clueTitle: string;
  onComplete: () => void;
  onClose: () => void;
}

interface Shard {
  id: number;
  x: number;
  y: number;
  tx: string;
  ty: string;
  rot: string;
  color: string;
  size: number;
}

export function MiniTaskModal({ taskKind, clueTitle, onComplete, onClose }: MiniTaskModalProps) {
  const [done, setDone] = useState(false);

  const markDone = () => {
    setDone(true);
    window.setTimeout(() => onComplete(), 720);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/84 backdrop-blur-sm p-4 safe-bottom-pad">
      <div className="w-full max-w-md bg-[#0F172A] border border-amber-300/40 rounded-2xl shadow-2xl overflow-hidden animate-fade-in-up">
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-800">
          <div>
            <p className="text-[11px] uppercase tracking-[0.16em] text-amber-300 font-semibold">
              Interactive Action Task
            </p>
            <h3 className="font-display text-lg font-semibold text-slate-50">{clueTitle}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close task"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6">
          {done ? (
            <div className="py-9 text-center space-y-3 animate-fade-in-up">
              <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
              <p className="font-display text-xl text-emerald-300 font-semibold">Task Complete!</p>
              <p className="text-xs text-slate-300">+55 XP · Unlocking sanctuary record…</p>
            </div>
          ) : taskKind === 'wires' ? (
            <WireTask onSolve={markDone} />
          ) : taskKind === 'hammer_glass' ? (
            <HammerGlassTask variant="glass" onSolve={markDone} />
          ) : taskKind === 'lantern_pattern' ? (
            <LanternPatternTask onSolve={markDone} />
          ) : taskKind === 'sword_slash' ? (
            <SwordSlashTask onSolve={markDone} />
          ) : taskKind === 'clock_calibrate' ? (
            <ClockCalibrateTask onSolve={markDone} />
          ) : taskKind === 'key_wind' ? (
            <KeyWindTask onSolve={markDone} />
          ) : taskKind === 'clear_debris' ? (
            <ClearDebrisTask onSolve={markDone} />
          ) : taskKind === 'shield_break' ? (
            <HammerGlassTask variant="stone" onSolve={markDone} />
          ) : taskKind === 'lake_wave' ? (
            <LakeWaveTask onSolve={markDone} />
          ) : taskKind === 'torch_ignite' ? (
            <TorchIgniteTask onSolve={markDone} />
          ) : (
            <FragmentSigilsTask onSolve={markDone} />
          )}
        </div>
      </div>
    </div>
  );
}

/* =========================================================
 * ANIMATED TOOL TASK 1: PICK UP HAMMER & SHATTER GLASS / SEAL
 * Used in Lab (Glass Pod) & Ruins (Collapsed Stone Seal)
 * ========================================================= */
function HammerGlassTask({ variant, onSolve }: { variant: 'glass' | 'stone'; onSolve: () => void }) {
  const [hasHammer, setHasHammer] = useState(false);
  const [hits, setHits] = useState(0);
  const [swinging, setSwinging] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [shards, setShards] = useState<Shard[]>([]);
  const maxHits = 3;
  const isGlass = variant === 'glass';

  const spawnShards = (count: number) => {
    const colors = isGlass ? ['#BAE6FD', '#E0F2FE', '#C4B5FD'] : ['#D6D3D1', '#F59E0B', '#A8A29E'];
    const batch: Shard[] = Array.from({ length: count }).map((_, i) => {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const dist = 55 + Math.random() * 75;
      return {
        id: Date.now() + i + Math.random(),
        x: 50,
        y: 50,
        tx: `${Math.cos(ang) * dist}px`,
        ty: `${Math.sin(ang) * dist}px`,
        rot: `${(Math.random() - 0.5) * 320}deg`,
        color: colors[i % colors.length],
        size: 10 + Math.random() * 12,
      };
    });
    setShards((prev) => [...prev, ...batch]);
    window.setTimeout(() => {
      setShards((prev) => prev.filter((s) => !batch.some((b) => b.id === s.id)));
    }, 580);
  };

  const handleSwing = () => {
    if (!hasHammer || swinging || hits >= maxHits) return;
    setSwinging(true);
    setShaking(true);
    const nextHits = hits + 1;
    soundEngine.playGlassHit(nextHits === maxHits);
    spawnShards(nextHits === maxHits ? 14 : 6);
    setHits(nextHits);

    window.setTimeout(() => setSwinging(false), 340);
    window.setTimeout(() => setShaking(false), 280);
    if (nextHits >= maxHits) {
      window.setTimeout(onSolve, 420);
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-300">
        {!hasHammer
          ? `Step 1: Pick up the ${isGlass ? 'Heavy Hammer' : 'Aura Hammer'} below.`
          : `Step 2: Tap the ${isGlass ? 'cracked containment glass' : 'stone seal'} ${maxHits - hits} more ${
              maxHits - hits === 1 ? 'time' : 'times'
            } to shatter it!`}
      </p>

      {/* Interactive Target Stage */}
      <div
        className={`relative h-56 rounded-xl border overflow-hidden flex items-center justify-center ${
          isGlass
            ? 'bg-gradient-to-br from-slate-900 via-indigo-950/60 to-slate-950 border-sky-400/35'
            : 'bg-gradient-to-br from-amber-950/80 via-stone-900 to-slate-950 border-amber-400/35'
        } ${shaking ? 'animate-impact-shake' : ''}`}
      >
        <button
          type="button"
          onClick={handleSwing}
          disabled={!hasHammer || hits >= maxHits}
          className={`relative w-44 h-44 rounded-2xl border-2 flex items-center justify-center transition-all ${
            hasHammer ? 'cursor-pointer active:scale-95' : 'opacity-70 cursor-not-allowed'
          } ${
            hits >= maxHits
              ? 'opacity-0 scale-110 duration-300'
              : isGlass
              ? 'bg-cyan-300/15 border-sky-200/70 shadow-inner shadow-sky-300/30'
              : 'bg-stone-600/75 border-amber-300/60 shadow-inner shadow-amber-950'
          }`}
          aria-label={isGlass ? 'Strike the glass' : 'Strike the stone seal'}
        >
          {/* Spreading Crack Lines SVG */}
          <svg viewBox="0 0 120 120" className="w-full h-full pointer-events-none">
            {hits >= 0 && (
              <path
                d="M60 60 L48 44 M60 60 L74 52 M60 60 L56 78"
                stroke={isGlass ? '#E0F2FE' : '#FDE68A'}
                strokeWidth="2.2"
                strokeLinecap="round"
                fill="none"
              />
            )}
            {hits >= 1 && (
              <path
                d="M48 44 L24 22 M48 44 L36 62 M74 52 L98 30 M74 52 L88 76 M56 78 L40 104"
                stroke={isGlass ? '#BAE6FD' : '#FBBF24'}
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="none"
              />
            )}
            {hits >= 2 && (
              <path
                d="M24 22 L10 48 M98 30 L108 66 M88 76 L96 106 M40 104 L16 90 M60 60 L60 12"
                stroke="#FFFFFF"
                strokeWidth="3"
                strokeLinecap="round"
                fill="none"
              />
            )}
          </svg>
          <span className="absolute text-[11px] font-bold tracking-wider text-white/85 bg-slate-950/55 px-2.5 py-1 rounded-lg">
            {hasHammer ? `HIT (${hits}/${maxHits})` : 'LOCKED'}
          </span>
        </button>

        {/* Animated Hammer Sprite Overlay */}
        {hasHammer && (
          <div
            className={`pointer-events-none absolute right-6 top-6 origin-bottom-right ${
              swinging ? 'animate-hammer-swing' : '-rotate-12'
            }`}
          >
            <div className="p-3 rounded-full bg-amber-400/20 border border-amber-300/60 shadow-lg">
              <Hammer className="w-10 h-10 text-amber-300 drop-shadow" />
            </div>
          </div>
        )}

        {/* Flying Shatter Shards */}
        {shards.map((s) => (
          <span
            key={s.id}
            className="pointer-events-none absolute animate-shard-fly rounded-sm"
            style={
              {
                left: `${s.x}%`,
                top: `${s.y}%`,
                width: s.size,
                height: s.size * 0.7,
                backgroundColor: s.color,
                '--tx': s.tx,
                '--ty': s.ty,
                '--rot': s.rot,
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Tool Pickup Button */}
      <div className="flex items-center justify-between gap-3">
        {!hasHammer ? (
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              setHasHammer(true);
            }}
            className="w-full py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-95"
          >
            <Hammer className="w-4 h-4" />
            Pick Up {isGlass ? 'Heavy Hammer' : 'Aura Hammer'}
          </button>
        ) : (
          <div className="w-full flex items-center justify-between text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5 text-amber-300 font-medium">
              <Hammer className="w-3.5 h-3.5" />
              Equipped
            </span>
            <span className="tabular-nums">
              Integrity: {Math.max(0, Math.round(((maxHits - hits) / maxHits) * 100))}%
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

/* =========================================================
 * ANIMATED TOOL TASK 2: PICK UP SWORD & SLASH ILLUSIONS
 * Used in Zoroark's Illusion Forest
 * ========================================================= */
function SwordSlashTask({ onSolve }: { onSolve: () => void }) {
  const [hasSword, setHasSword] = useState(false);
  const [targets, setTargets] = useState([
    { id: 1, x: 20, y: 26, cut: false, label: 'Mirage I' },
    { id: 2, x: 62, y: 40, cut: false, label: 'Mirage II' },
    { id: 3, x: 28, y: 64, cut: false, label: 'Mirage III' },
  ]);
  const [slashingId, setSlashingId] = useState<number | null>(null);
  const [shaking, setShaking] = useState(false);

  const handleSlash = (id: number) => {
    if (!hasSword || slashingId !== null) return;
    soundEngine.playSwordSlash();
    setSlashingId(id);
    setShaking(true);

    window.setTimeout(() => {
      setTargets((prev) => {
        const next = prev.map((t) => (t.id === id ? { ...t, cut: true } : t));
        if (next.every((t) => t.cut)) {
          window.setTimeout(onSolve, 380);
        }
        return next;
      });
      setSlashingId(null);
      setShaking(false);
    }, 300);
  };

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-300">
        {!hasSword
          ? 'Step 1: Draw the Aura Blade to cut through Zoroark’s illusions.'
          : 'Step 2: Tap each glowing mirage to slice it apart!'}
      </p>

      <div
        className={`relative h-56 rounded-xl bg-gradient-to-br from-emerald-950/90 via-slate-900 to-slate-950 border border-emerald-400/35 overflow-hidden ${
          shaking ? 'animate-impact-shake' : ''
        }`}
      >
        {targets.map((t) => (
          <button
            key={t.id}
            type="button"
            disabled={!hasSword || t.cut}
            onClick={() => handleSlash(t.id)}
            style={{ left: `${t.x}%`, top: `${t.y}%` }}
            className={`absolute px-4 py-3 rounded-xl border-2 text-xs font-semibold transition-all duration-300 ${
              t.cut
                ? 'opacity-0 scale-125 pointer-events-none'
                : hasSword
                ? 'bg-emerald-400/20 border-emerald-300 text-emerald-100 hover:bg-emerald-400/35 cursor-pointer shadow-lg shadow-emerald-900/50'
                : 'bg-slate-800/70 border-slate-600 text-slate-400 cursor-not-allowed'
            }`}
          >
            {t.label}
            {slashingId === t.id && (
              <span className="pointer-events-none absolute inset-0 flex items-center justify-center">
                <span className="block w-24 h-1.5 rounded-full bg-gradient-to-r from-transparent via-white to-cyan-300 shadow-[0_0_16px_#67e8f9] animate-sword-slash" />
              </span>
            )}
          </button>
        ))}

        {hasSword && (
          <div className="pointer-events-none absolute right-4 bottom-4 p-2.5 rounded-full bg-emerald-400/20 border border-emerald-300/60">
            <Sword className="w-7 h-7 text-emerald-200 -rotate-45" />
          </div>
        )}
      </div>

      {!hasSword ? (
        <button
          type="button"
          onClick={() => {
            soundEngine.playSwordSlash();
            setHasSword(true);
          }}
          className="w-full py-3 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-95"
        >
          <Sword className="w-4 h-4" />
          Pick Up Aura Blade
        </button>
      ) : (
        <p className="text-xs text-emerald-300 text-center tabular-nums">
          {targets.filter((t) => t.cut).length} / {targets.length} illusions sliced
        </p>
      )}
    </div>
  );
}

/* =========================================================
 * ANIMATED TOOL TASK 3: GOLDEN KEY & WIND THE TIME GEAR
 * Used in Dialga's Temple of Time
 * ========================================================= */
function KeyWindTask({ onSolve }: { onSolve: () => void }) {
  const [hasKey, setHasKey] = useState(false);
  const [turns, setTurns] = useState(0);
  const [angle, setAngle] = useState(0);
  const maxTurns = 4;

  const handleTurn = () => {
    if (!hasKey || turns >= maxTurns) return;
    soundEngine.playGearTurn();
    const nextTurns = turns + 1;
    setTurns(nextTurns);
    setAngle((a) => a + 90);
    if (nextTurns >= maxTurns) {
      window.setTimeout(onSolve, 420);
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-300">
        {!hasKey
          ? 'Step 1: Take the Chrono Key to restart the frozen temple hourglass.'
          : `Step 2: Turn the golden key ${maxTurns - turns} more ${maxTurns - turns === 1 ? 'time' : 'times'}!`}
      </p>

      <div className="relative h-56 rounded-xl bg-gradient-to-br from-indigo-950 via-slate-900 to-slate-950 border border-sky-400/35 flex flex-col items-center justify-center gap-4">
        <button
          type="button"
          onClick={handleTurn}
          disabled={!hasKey || turns >= maxTurns}
          className={`w-32 h-32 rounded-full border-4 border-amber-300/70 bg-sky-500/10 flex items-center justify-center transition-transform duration-500 ${
            hasKey ? 'cursor-pointer hover:bg-sky-400/20' : 'opacity-60 cursor-not-allowed'
          }`}
          style={{ transform: `rotate(${angle}deg)` }}
          aria-label="Turn Chrono Key"
        >
          <KeyRound className="w-12 h-12 text-amber-300" />
        </button>
        <span className="text-xs font-semibold text-sky-200 tabular-nums">
          {turns} / {maxTurns} Gear Turns
        </span>
      </div>

      {!hasKey && (
        <button
          type="button"
          onClick={() => {
            soundEngine.playClick();
            setHasKey(true);
          }}
          className="w-full py-3 rounded-xl bg-sky-400 hover:bg-sky-300 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <KeyRound className="w-4 h-4" />
          Pick Up Chrono Key
        </button>
      )}
    </div>
  );
}

/* =========================================================
 * ANIMATED TOOL TASK 4: STARLIGHT TORCH & IGNITE LANTERNS
 * Used in Psyduck's Lake of Nothingness
 * ========================================================= */
function TorchIgniteTask({ onSolve }: { onSolve: () => void }) {
  const [hasTorch, setHasTorch] = useState(false);
  const [lit, setLit] = useState([false, false, false]);

  const ignite = (idx: number) => {
    if (!hasTorch || lit[idx]) return;
    soundEngine.playIgnite();
    const next = lit.map((v, i) => (i === idx ? true : v));
    setLit(next);
    if (next.every(Boolean)) {
      window.setTimeout(onSolve, 400);
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-300">
        {!hasTorch
          ? 'Step 1: Pick up the Starlight Torch to warm the floating lake lanterns.'
          : 'Step 2: Tap all three floating lanterns to ignite them!'}
      </p>

      <div className="relative h-56 rounded-xl bg-gradient-to-br from-indigo-950 via-purple-950/60 to-slate-950 border border-pink-400/35 flex items-center justify-around px-6">
        {lit.map((isLit, i) => (
          <button
            key={i}
            type="button"
            disabled={!hasTorch || isLit}
            onClick={() => ignite(i)}
            className={`w-20 h-28 rounded-2xl border-2 flex flex-col items-center justify-center gap-2 transition-all duration-300 ${
              isLit
                ? 'bg-amber-300/30 border-amber-200 shadow-[0_0_28px_rgba(251,191,36,0.65)] scale-105'
                : hasTorch
                ? 'bg-slate-900 border-pink-300/60 hover:border-amber-300 cursor-pointer'
                : 'bg-slate-900/60 border-slate-700 opacity-60 cursor-not-allowed'
            }`}
          >
            <Flame className={`w-8 h-8 ${isLit ? 'text-amber-300 animate-pulse' : 'text-slate-500'}`} />
            <span className="text-[11px] font-medium text-slate-200">{isLit ? 'Lit!' : 'Tap'}</span>
          </button>
        ))}
      </div>

      {!hasTorch && (
        <button
          type="button"
          onClick={() => {
            soundEngine.playIgnite();
            setHasTorch(true);
          }}
          className="w-full py-3 rounded-xl bg-pink-400 hover:bg-pink-300 text-slate-950 font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <Flame className="w-4 h-4" />
          Pick Up Starlight Torch
        </button>
      )}
    </div>
  );
}

/* =========================================================
 * ANIMATED TASK 5: FUSE THE 5 FRAGMENT SIGILS
 * Used in Arceus's Celestial Temple
 * ========================================================= */
function FragmentSigilsTask({ onSolve }: { onSolve: () => void }) {
  const sigils = [
    { name: 'Existence', color: '#A78BFA' },
    { name: 'Identity', color: '#34D399' },
    { name: 'Choice', color: '#60A5FA' },
    { name: 'Duty', color: '#F59E0B' },
    { name: 'Meaning', color: '#F472B6' },
  ];
  const [activated, setActivated] = useState<boolean[]>([false, false, false, false, false]);

  const toggleSigil = (idx: number) => {
    if (activated[idx]) return;
    soundEngine.playIgnite();
    const next = activated.map((a, i) => (i === idx ? true : a));
    setActivated(next);
    if (next.every(Boolean)) {
      window.setTimeout(onSolve, 480);
    }
  };

  return (
    <div className="space-y-4 text-center">
      <p className="text-xs text-slate-300">
        Tap all five fragment sigils to resonate with Arceus’s celestial pillar.
      </p>
      <div className="flex flex-wrap items-center justify-center gap-3 py-4">
        {sigils.map((s, i) => (
          <button
            key={s.name}
            type="button"
            onClick={() => toggleSigil(i)}
            className={`px-4 py-3 rounded-xl border-2 text-xs font-semibold flex items-center gap-2 transition-all cursor-pointer ${
              activated[i] ? 'scale-105 text-slate-950 border-white shadow-lg' : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-amber-300'
            }`}
            style={activated[i] ? { backgroundColor: s.color } : undefined}
          >
            <Sparkles className="w-3.5 h-3.5" />
            {s.name}
          </button>
        ))}
      </div>
    </div>
  );
}

/* =========================================================
 * CLASSIC AMONG-US STYLE TASKS (Clue 1 of each sanctuary)
 * ========================================================= */
const WIRE_COLORS = [
  { id: 'violet', label: 'Violet', hex: '#A78BFA' },
  { id: 'cyan', label: 'Cyan', hex: '#22D3EE' },
  { id: 'amber', label: 'Amber', hex: '#FBBF24' },
  { id: 'rose', label: 'Rose', hex: '#FB7185' },
];
const RIGHT_ORDER = ['amber', 'rose', 'violet', 'cyan'];

function WireTask({ onSolve }: { onSolve: () => void }) {
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [connected, setConnected] = useState<string[]>([]);
  const [shake, setShake] = useState(false);

  const handleRightTap = (rightId: string) => {
    if (!selectedLeft) return;
    if (selectedLeft === rightId) {
      soundEngine.playClick();
      const next = [...connected, rightId];
      setConnected(next);
      setSelectedLeft(null);
      if (next.length === WIRE_COLORS.length) onSolve();
    } else {
      setShake(true);
      window.setTimeout(() => setShake(false), 260);
      setSelectedLeft(null);
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-300">
        Tap a colored wire on the left, then tap its matching socket on the right to restore terminal power.
      </p>
      <div className={`grid grid-cols-2 gap-8 py-2 ${shake ? 'animate-impact-shake' : ''}`}>
        <div className="space-y-3">
          {WIRE_COLORS.map((w) => {
            const isConn = connected.includes(w.id);
            const isSel = selectedLeft === w.id;
            return (
              <button
                key={w.id}
                type="button"
                disabled={isConn}
                onClick={() => setSelectedLeft(w.id)}
                className={`w-full h-11 rounded-xl border-2 flex items-center justify-between px-3 text-xs font-semibold transition-all cursor-pointer ${
                  isConn
                    ? 'opacity-45 border-emerald-400 bg-slate-900'
                    : isSel
                    ? 'border-white scale-[1.03] shadow-lg'
                    : 'border-slate-700 hover:border-slate-500 bg-slate-900'
                }`}
                style={{ color: w.hex }}
              >
                <span>{w.label}</span>
                <span className="w-4 h-4 rounded-full" style={{ backgroundColor: w.hex }} />
              </button>
            );
          })}
        </div>
        <div className="space-y-3">
          {RIGHT_ORDER.map((rid) => {
            const w = WIRE_COLORS.find((c) => c.id === rid)!;
            const isConn = connected.includes(w.id);
            return (
              <button
                key={w.id}
                type="button"
                disabled={isConn}
                onClick={() => handleRightTap(w.id)}
                className={`w-full h-11 rounded-xl border-2 flex items-center justify-between px-3 text-xs font-semibold transition-all cursor-pointer ${
                  isConn
                    ? 'opacity-45 border-emerald-400 bg-slate-900'
                    : 'border-slate-700 hover:border-amber-300 bg-slate-900'
                }`}
                style={{ color: w.hex }}
              >
                <span className="w-4 h-4 rounded-full" style={{ backgroundColor: w.hex }} />
                <span>{isConn ? 'Linked' : w.label}</span>
              </button>
            );
          })}
        </div>
      </div>
      <p className="text-[11px] text-slate-400 text-center tabular-nums">
        {connected.length} / {WIRE_COLORS.length} wires connected
      </p>
    </div>
  );
}

function LanternPatternTask({ onSolve }: { onSolve: () => void }) {
  const [sequence] = useState<number[]>(() => [0, 4, 2, 7]);
  const [activeTile, setActiveTile] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [inputStep, setInputStep] = useState(0);
  const [status, setStatus] = useState('Watch the 4 lanterns glow, then repeat them in order.');

  const playPattern = () => {
    if (playing) return;
    setPlaying(true);
    setInputStep(0);
    setStatus('Watch carefully…');
    sequence.forEach((tile, idx) => {
      window.setTimeout(() => {
        setActiveTile(tile);
        soundEngine.playDialogueBlip();
        window.setTimeout(() => setActiveTile(null), 320);
        if (idx === sequence.length - 1) {
          window.setTimeout(() => {
            setPlaying(false);
            setStatus('Your turn! Tap the lanterns in order.');
          }, 420);
        }
      }, 480 * (idx + 1));
    });
  };

  useEffect(() => {
    const t = window.setTimeout(playPattern, 350);
    return () => window.clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleTap = (idx: number) => {
    if (playing) return;
    setActiveTile(idx);
    window.setTimeout(() => setActiveTile(null), 180);
    if (idx === sequence[inputStep]) {
      soundEngine.playIgnite();
      if (inputStep + 1 === sequence.length) {
        onSolve();
      } else {
        setInputStep((s) => s + 1);
        setStatus(`Nice! ${sequence.length - (inputStep + 1)} left.`);
      }
    } else {
      setInputStep(0);
      setStatus('Illusion shifted! Let’s replay the pattern.');
      window.setTimeout(playPattern, 550);
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-xs text-emerald-200">{status}</p>
      <div className="grid grid-cols-3 gap-2.5 max-w-[260px] mx-auto">
        {Array.from({ length: 9 }).map((_, idx) => {
          const lit = activeTile === idx;
          return (
            <button
              key={idx}
              type="button"
              disabled={playing}
              onClick={() => handleTap(idx)}
              className={`aspect-square rounded-xl border-2 transition-all cursor-pointer ${
                lit
                  ? 'bg-emerald-300 border-white scale-95 shadow-lg shadow-emerald-400/50'
                  : 'bg-slate-900 border-slate-700 hover:border-emerald-400/60'
              }`}
              aria-label={`Lantern ${idx + 1}`}
            />
          );
        })}
      </div>
      <div className="flex items-center justify-between text-[11px] text-slate-400">
        <span className="tabular-nums">
          Step {inputStep} / {sequence.length}
        </span>
        <button
          type="button"
          onClick={playPattern}
          disabled={playing}
          className="inline-flex items-center gap-1 text-emerald-300 hover:text-emerald-200 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Replay
        </button>
      </div>
    </div>
  );
}

function ClockCalibrateTask({ onSolve }: { onSolve: () => void }) {
  const [locked, setLocked] = useState([false, false, false]);
  const [pos, setPos] = useState([12, 48, 82]);
  const [dirs, setDirs] = useState([1, -1, 1]);

  useEffect(() => {
    const id = window.setInterval(() => {
      setPos((prev) =>
        prev.map((val, i) => {
          if (locked[i]) return val;
          const speed = 2.4 + i * 0.7;
          let next = val + dirs[i] * speed;
          if (next >= 96) {
            next = 96;
            setDirs((d) => d.map((dv, di) => (di === i ? -1 : dv)));
          } else if (next <= 4) {
            next = 4;
            setDirs((d) => d.map((dv, di) => (di === i ? 1 : dv)));
          }
          return next;
        })
      );
    }, 30);
    return () => window.clearInterval(id);
  }, [locked, dirs]);

  const lockDial = (idx: number) => {
    if (locked[idx]) return;
    if (pos[idx] >= 36 && pos[idx] <= 64) {
      soundEngine.playGearTurn();
      const next = locked.map((l, i) => (i === idx ? true : l));
      setLocked(next);
      if (next.every(Boolean)) onSolve();
    }
  };

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-300">
        Tap <strong>Lock</strong> when each blue pulse passes through the golden center window.
      </p>
      <div className="space-y-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="relative flex-1 h-9 rounded-lg bg-slate-950 border border-slate-700 overflow-hidden">
              <div className="absolute inset-y-0 left-[36%] right-[36%] bg-amber-400/25 border-x border-amber-300/70" />
              <div
                className={`absolute top-1 bottom-1 w-3 rounded-sm -translate-x-1/2 ${
                  locked[i] ? 'bg-emerald-400' : 'bg-sky-400'
                }`}
                style={{ left: `${pos[i]}%` }}
              />
            </div>
            <button
              type="button"
              disabled={locked[i]}
              onClick={() => lockDial(i)}
              className={`min-w-[68px] py-2 rounded-lg text-xs font-semibold cursor-pointer ${
                locked[i]
                  ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                  : 'bg-amber-400 hover:bg-amber-300 text-slate-950'
              }`}
            >
              {locked[i] ? 'Locked' : 'Lock'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function ClearDebrisTask({ onSolve }: { onSolve: () => void }) {
  const [remaining, setRemaining] = useState([
    { id: 1, x: 18, y: 24, size: 52 },
    { id: 2, x: 64, y: 20, size: 56 },
    { id: 3, x: 40, y: 48, size: 60 },
    { id: 4, x: 16, y: 66, size: 48 },
    { id: 5, x: 68, y: 62, size: 54 },
  ]);

  const clearStone = (id: number) => {
    soundEngine.playGlassHit(false);
    const next = remaining.filter((r) => r.id !== id);
    setRemaining(next);
    if (next.length === 0) onSolve();
  };

  return (
    <div className="space-y-3">
      <p className="text-xs text-slate-300">
        Tap every fallen boulder to uncover the ancient aura tablet beneath.
      </p>
      <div className="relative h-56 w-full rounded-xl bg-gradient-to-br from-amber-950/70 to-slate-950 border border-amber-500/30 overflow-hidden">
        <div className="absolute inset-0 flex items-center justify-center text-amber-200/35 font-display text-sm tracking-widest">
          AURA SEAL
        </div>
        {remaining.map((r) => (
          <button
            key={r.id}
            type="button"
            onClick={() => clearStone(r.id)}
            className="absolute rounded-2xl bg-gradient-to-br from-stone-400 to-stone-700 border-2 border-stone-300/60 shadow-xl active:scale-75 transition-transform cursor-pointer flex items-center justify-center text-[10px] font-bold text-stone-950"
            style={{
              left: `${r.x}%`,
              top: `${r.y}%`,
              width: r.size,
              height: r.size * 0.85,
            }}
            aria-label="Clear boulder"
          >
            TAP
          </button>
        ))}
      </div>
      <p className="text-[11px] text-slate-400 text-center tabular-nums">
        {remaining.length} boulders remaining
      </p>
    </div>
  );
}

function LakeWaveTask({ onSolve }: { onSolve: () => void }) {
  const targets = [70, 35, 80];
  const [vals, setVals] = useState([20, 80, 30]);

  const updateVal = (idx: number, nextVal: number) => {
    const next = vals.map((v, i) => (i === idx ? nextVal : v));
    setVals(next);
    if (next.every((v, i) => Math.abs(v - targets[i]) <= 6)) {
      soundEngine.playIgnite();
      onSolve();
    }
  };

  const labels = ['Clarity', 'Drift', 'Stillness'];

  return (
    <div className="space-y-4">
      <p className="text-xs text-slate-300">
        Slide all three lake harmonics until they match their glowing target markers.
      </p>
      <div className="space-y-4">
        {labels.map((label, i) => {
          const matched = Math.abs(vals[i] - targets[i]) <= 6;
          return (
            <div key={label} className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-slate-200 font-medium">{label}</span>
                <span className={matched ? 'text-emerald-300 font-semibold' : 'text-pink-300'}>
                  {matched ? 'Aligned ✓' : `Target: ${targets[i]}`}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={vals[i]}
                onChange={(e) => updateVal(i, Number(e.target.value))}
                className="w-full accent-pink-400 cursor-pointer h-3"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}

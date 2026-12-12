import { useEffect, useState } from 'react';
import { Award, Camera, MailOpen, Plus, RotateCcw, Volume2, VolumeX, ArrowLeft } from 'lucide-react';
import { BIRTHDAY_CONFIG } from '../config/birthdayConfig';
import { IMAGE_ASSETS } from '../data/worldData';

interface BirthdayLetterViewProps {
  signatures: string[];
  muted: boolean;
  onToggleMute: () => void;
  onAddSignature: (name: string) => void;
  onViewCertificate: () => void;
  onBackToGame: () => void;
}

export function BirthdayLetterView({
  signatures,
  muted,
  onToggleMute,
  onAddSignature,
  onViewCertificate,
  onBackToGame,
}: BirthdayLetterViewProps) {
  const [opened, setOpened] = useState(false);
  const [replayKey, setReplayKey] = useState(0);
  const [typedCount, setTypedCount] = useState(0);
  const [newSig, setNewSig] = useState('');

  const mainBody = BIRTHDAY_CONFIG.letterParagraphs[0];
  const closingLine = BIRTHDAY_CONFIG.letterParagraphs[1];
  const fullLength = mainBody.length + closingLine.length;

  useEffect(() => {
    if (!opened) return;
    setTypedCount(0);
    const timer = window.setInterval(() => {
      setTypedCount((prev) => {
        if (prev >= fullLength) {
          window.clearInterval(timer);
          return prev;
        }
        return prev + 1;
      });
    }, 34);
    return () => window.clearInterval(timer);
  }, [opened, fullLength, replayKey]);

  const handleReadAgain = () => {
    setReplayKey((k) => k + 1);
  };

  const handleAddSigSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newSig.trim();
    if (!trimmed) return;
    onAddSignature(trimmed);
    setNewSig('');
  };

  const visibleMain = mainBody.slice(0, Math.min(typedCount, mainBody.length));
  const visibleClosing =
    typedCount > mainBody.length ? closingLine.slice(0, typedCount - mainBody.length) : '';
  const finishedTyping = typedCount >= fullLength;

  return (
    <div className="relative min-h-[100dvh] w-full overflow-x-hidden flex flex-col bg-[#0E1322]">
      {/* Generated warm starry sunset backdrop */}
      <div className="fixed inset-0 pointer-events-none">
        <img
          src={IMAGE_ASSETS.letterSunset}
          alt="Warm sunset sky over a starry lake"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#090D18]/85 via-[#0E1322]/45 to-[#090D18]/60" />
      </div>

      {/* Top Controls */}
      <header className="relative z-10 flex items-center justify-between gap-3 px-5 py-4 md:px-8">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onViewCertificate}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-950/60 hover:bg-slate-900/80 border border-white/15 text-amber-200 text-xs font-medium backdrop-blur-sm cursor-pointer"
          >
            <Award className="w-3.5 h-3.5" />
            Certificate
          </button>
          <button
            type="button"
            onClick={onBackToGame}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-950/60 hover:bg-slate-900/80 border border-white/15 text-slate-200 text-xs font-medium backdrop-blur-sm cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            World
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleMute}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-950/60 hover:bg-slate-900/80 border border-white/15 text-slate-100 text-xs font-medium backdrop-blur-sm cursor-pointer"
        >
          {muted ? <VolumeX className="w-4 h-4 text-slate-400" /> : <Volume2 className="w-4 h-4 text-amber-300" />}
          <span>{muted ? 'Music Off' : 'Music On'}</span>
        </button>
      </header>

      {/* Center Stage */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-8 md:py-12">
        {!opened ? (
          /* Animated Envelope */
          <button
            type="button"
            onClick={() => setOpened(true)}
            className="group w-full max-w-[390px] flex flex-col items-center gap-6 focus:outline-none cursor-pointer animate-fade-in-up"
          >
            <p className="font-display text-lg sm:text-xl md:text-3xl tracking-[0.14em] text-amber-100 drop-shadow-lg text-center">
              {BIRTHDAY_CONFIG.envelopeTitle}
            </p>

            <div className="relative w-full aspect-[3/2] rounded-xl bg-gradient-to-br from-[#FAF0DC] via-[#F3E2C1] to-[#E5CA99] shadow-2xl border border-amber-700/35 overflow-hidden transition-transform duration-300 group-hover:-translate-y-2 group-hover:scale-[1.02]">
              {/* Envelope flap */}
              <div
                className="absolute inset-x-0 top-0 h-[55%] bg-gradient-to-b from-[#F5E7CC] to-[#E2C692] border-b border-amber-800/20 origin-top transition-transform duration-500 group-hover:scale-y-95"
                style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }}
              />
              {/* Bottom fold lines */}
              <div
                className="absolute inset-x-0 bottom-0 h-[62%] bg-[#ECD7AE]/60"
                style={{ clipPath: 'polygon(0 100%, 50% 15%, 100% 100%)' }}
              />
              {/* Wax seal */}
              <div className="absolute left-1/2 top-[52%] -translate-x-1/2 -translate-y-1/2 w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-gradient-to-br from-amber-500 to-amber-800 border-2 border-amber-200/80 shadow-xl flex items-center justify-center text-amber-50">
                <MailOpen className="w-6 h-6 sm:w-7 sm:h-7" />
              </div>
            </div>

            <span className="px-6 py-3 rounded-xl bg-amber-400 group-hover:bg-amber-300 text-slate-950 font-semibold text-sm shadow-lg transition-colors">
              Tap to open the letter
            </span>
          </button>
        ) : (
          /* Opened Handwritten Letter */
          <article className="w-full max-w-3xl bg-[#FDF7EB]/96 text-slate-800 rounded-2xl shadow-2xl border-2 border-amber-700/35 p-5 sm:p-10 md:p-12 space-y-6 sm:space-y-8 animate-fade-in-up">
            <div className="text-center border-b border-amber-800/15 pb-5">
              <p className="font-display text-sm tracking-[0.2em] text-amber-800 uppercase">
                {BIRTHDAY_CONFIG.envelopeTitle}
              </p>
            </div>

            {/* Exact Required Letter Text with gentle typewriter reveal */}
            <div className="space-y-6">
              <p
                className="font-handwriting text-2xl sm:text-3xl md:text-[34px] leading-[1.52] text-slate-800 whitespace-pre-wrap"
                onClick={() => {
                  if (!finishedTyping) setTypedCount(fullLength);
                }}
              >
                {visibleMain}
                {!finishedTyping && typedCount <= mainBody.length && (
                  <span className="inline-block w-0.5 h-7 bg-amber-700 ml-0.5 animate-pulse align-middle" />
                )}
              </p>

              {visibleClosing && (
                <p className="font-handwriting text-4xl sm:text-5xl font-bold text-amber-800 text-center pt-2 drop-shadow-sm">
                  <span className="px-3 py-1 rounded-lg bg-amber-200/55">
                    {visibleClosing}
                  </span>
                </p>
              )}
            </div>

            {/* Optional Keepsake Photo Placeholder */}
            <div className="rounded-xl border border-dashed border-amber-800/35 bg-amber-950/5 p-5 flex flex-col sm:flex-row items-center gap-5">
              {BIRTHDAY_CONFIG.photoUrl ? (
                <img
                  src={BIRTHDAY_CONFIG.photoUrl}
                  alt={BIRTHDAY_CONFIG.photoPlaceholderLabel}
                  referrerPolicy="no-referrer"
                  className="w-36 h-28 object-cover rounded-lg border border-amber-700/30 shadow-sm shrink-0"
                />
              ) : (
                <div className="w-36 h-28 rounded-lg bg-amber-100/80 border border-amber-700/25 flex flex-col items-center justify-center text-amber-800/70 shrink-0">
                  <Camera className="w-6 h-6 mb-1" />
                  <span className="text-[11px] font-medium">Photo Space</span>
                </div>
              )}
              <div className="text-center sm:text-left">
                <p className="font-display text-sm font-semibold text-amber-950">
                  {BIRTHDAY_CONFIG.photoPlaceholderLabel}
                </p>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                  {BIRTHDAY_CONFIG.photoPlaceholderHint}
                </p>
              </div>
            </div>

            {/* Friends' Signatures Section */}
            <div className="pt-4 border-t border-amber-800/15 space-y-4">
              <p className="font-display text-xs tracking-[0.18em] uppercase text-amber-800">
                {BIRTHDAY_CONFIG.signaturesHeading}
              </p>
              <div className="flex flex-wrap gap-3">
                {signatures.map((sig, i) => (
                  <span
                    key={`${sig}-${i}`}
                    className="font-handwriting text-2xl text-slate-700 px-3 py-1 rounded-lg bg-amber-950/5 border border-amber-800/15"
                  >
                    — {sig}
                  </span>
                ))}
              </div>
              <form onSubmit={handleAddSigSubmit} className="flex flex-wrap gap-2 pt-1">
                <input
                  type="text"
                  value={newSig}
                  onChange={(e) => setNewSig(e.target.value)}
                  maxLength={32}
                  placeholder="Sign a name or short note…"
                  className="flex-1 min-w-[200px] px-3.5 py-2 rounded-lg bg-white border border-amber-800/25 focus:border-amber-600 focus:outline-none text-sm text-slate-800"
                />
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-amber-700 hover:bg-amber-600 text-amber-50 text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Add Signature
                </button>
              </form>
            </div>

            {/* Controls: Read Again (letter never disappears automatically) */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-amber-800/15">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleReadAgain}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-amber-200 hover:bg-amber-300 text-amber-950 text-xs font-semibold cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Read Again
                </button>
                {!finishedTyping && (
                  <button
                    type="button"
                    onClick={() => setTypedCount(fullLength)}
                    className="px-3.5 py-2 rounded-lg bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-medium cursor-pointer"
                  >
                    Show Full Letter
                  </button>
                )}
              </div>
              <button
                type="button"
                onClick={onViewCertificate}
                className="text-xs font-medium text-amber-800 hover:text-amber-700 underline underline-offset-4 cursor-pointer"
              >
                Revisit Certificate
              </button>
            </div>
          </article>
        )}
      </main>
    </div>
  );
}

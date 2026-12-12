import { Download, Mail, Printer, ArrowLeft } from 'lucide-react';
import {
  FAVORITE_OPTIONS,
  FRAGMENT_META,
  FRAGMENT_ORDER,
  IMAGE_ASSETS,
  getTrainerRank,
} from '../data/worldData';
import { SaveData } from '../types/game';
import { PokemonBadgeSvg } from './PokemonBadgeSvg';
import { TrainerAvatarSvg } from './TrainerAvatarSvg';

interface CertificateViewProps {
  save: SaveData;
  onContinueToLetter: () => void;
  onBackToGame: () => void;
}

export function CertificateView({ save, onContinueToLetter, onBackToGame }: CertificateViewProps) {
  const rank = getTrainerRank(save.score, save.totalHintsUsed);
  const favName =
    FAVORITE_OPTIONS.find((f) => f.id === save.trainer.favoriteId)?.name || 'Lucario';
  const completionDate =
    save.completionDate ||
    new Date().toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="840" viewBox="0 0 1200 840">
      <rect width="1200" height="840" fill="#FBF6E9"/>
      <rect x="36" y="36" width="1128" height="768" fill="none" stroke="#B45309" stroke-width="6"/>
      <rect x="52" y="52" width="1096" height="736" fill="none" stroke="#D97706" stroke-width="2"/>
      <text x="600" y="135" text-anchor="middle" font-family="Georgia, serif" font-size="20" letter-spacing="5" fill="#92400E">POKÉMON: THE LAST QUESTION</text>
      <text x="600" y="210" text-anchor="middle" font-family="Georgia, serif" font-size="44" font-weight="bold" fill="#1E293B">Trainer Certificate</text>
      <text x="600" y="280" text-anchor="middle" font-family="Georgia, serif" font-size="20" fill="#475569">This certifies that</text>
      <text x="600" y="348" text-anchor="middle" font-family="Georgia, serif" font-size="52" font-weight="bold" fill="#78350F">${escapeXml(save.trainer.name)}</text>
      <text x="600" y="405" text-anchor="middle" font-family="Georgia, serif" font-size="22" fill="#334155">has recovered all five philosophical fragments and earned the title</text>
      <text x="600" y="468" text-anchor="middle" font-family="Georgia, serif" font-size="30" font-weight="bold" fill="#92400E">THE ONE WHO ASKED THE LAST QUESTION</text>
      <text x="600" y="548" text-anchor="middle" font-family="Georgia, serif" font-size="18" fill="#475569">Existence  ·  Identity  ·  Choice  ·  Responsibility  ·  Meaning</text>
      <text x="600" y="620" text-anchor="middle" font-family="Georgia, serif" font-size="20" fill="#1E293B">Favorite Pokémon: ${escapeXml(favName)}  ·  Rank: ${escapeXml(rank)}</text>
      <text x="600" y="688" text-anchor="middle" font-family="Georgia, serif" font-size="18" fill="#64748B">Completed on ${escapeXml(completionDate)}</text>
      <circle cx="600" cy="752" r="28" fill="#D97706" stroke="#92400E" stroke-width="3"/>
    </svg>`;
    const blob = new Blob([svgContent], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `trainer-certificate-${save.trainer.name.toLowerCase().replace(/\s+/g, '-')}.svg`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-[100dvh] w-full bg-[#0B0F1A] py-6 sm:py-8 px-3 sm:px-4 flex flex-col items-center justify-center gap-5 sm:gap-6">
      {/* Certificate Parchment */}
      <div className="print-certificate w-full max-w-4xl rounded-xl bg-[#FBF6E9] text-slate-900 p-3 sm:p-4 md:p-6 shadow-2xl border-4 border-amber-700/80">
        <div className="border-2 border-amber-600/70 rounded-lg px-4 py-6 sm:px-6 sm:py-8 md:px-12 md:py-10 text-center space-y-5 sm:space-y-6 relative overflow-hidden">
          {/* Corner ornaments */}
          <div className="flex items-center justify-between text-amber-700/60 font-display text-lg">
            <span>✦</span>
            <span className="text-xs tracking-[0.28em] uppercase font-semibold text-amber-800">
              The Unwritten Region · Official Record
            </span>
            <span>✦</span>
          </div>

          <div>
            <p className="text-xs tracking-[0.22em] uppercase text-amber-700 font-medium">
              Pokémon: The Last Question
            </p>
            <h1 className="font-display text-3xl md:text-5xl font-bold text-slate-900 mt-2">
              Trainer Certificate
            </h1>
          </div>

          <div className="flex items-center justify-center gap-6 py-2">
            <TrainerAvatarSvg profile={save.trainer} size={92} />
            <div className="flex flex-col items-center">
              <PokemonBadgeSvg pokemonId={save.trainer.favoriteId} size={64} />
              <span className="text-[11px] font-medium text-amber-900 mt-1">
                Favorite: {favName}
              </span>
            </div>
          </div>

          <div className="space-y-2">
            <p className="text-sm text-slate-600">This certifies that</p>
            <p className="font-display text-3xl md:text-4xl font-bold text-amber-900">
              {save.trainer.name}
            </p>
            <p className="text-sm text-slate-700 max-w-xl mx-auto leading-relaxed">
              has explored the five sanctuaries, pondered the deepest questions of being, and earned the enduring title of
            </p>
            <p className="font-display text-lg md:text-2xl font-bold tracking-wide text-amber-800 pt-1">
              THE ONE WHO ASKED THE LAST QUESTION
            </p>
          </div>

          {/* Five Philosophical Fragments */}
          <div className="pt-2">
            <p className="text-[11px] uppercase tracking-[0.18em] text-slate-500 mb-3">
              Collected Philosophical Fragments
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              {FRAGMENT_ORDER.map((fid) => {
                const meta = FRAGMENT_META[fid];
                return (
                  <div
                    key={fid}
                    className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-amber-950/5 border border-amber-800/20 text-xs font-medium text-slate-800"
                  >
                    <span
                      className="w-5 h-5 rounded-sm flex items-center justify-center text-[11px] text-slate-950 font-bold"
                      style={{ backgroundColor: meta.color }}
                    >
                      {meta.symbol}
                    </span>
                    <span>{meta.name}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Rank, Date, and Wax Seal */}
          <div className="pt-4 border-t border-amber-800/20 grid grid-cols-1 md:grid-cols-3 items-center gap-6">
            <div className="text-center md:text-left">
              <p className="text-[11px] uppercase tracking-wider text-slate-500">Trainer Rank</p>
              <p className="font-display text-sm font-bold text-slate-900 mt-0.5">{rank}</p>
            </div>

            <div className="flex justify-center">
              <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-amber-700/60 shadow-md bg-[#FBF6E9]">
                <img
                  src={IMAGE_ASSETS.certificateSeal}
                  alt="Legendary antique gold wax seal"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            <div className="text-center md:text-right">
              <p className="text-[11px] uppercase tracking-wider text-slate-500">Completion Date</p>
              <p className="font-display text-sm font-bold text-slate-900 mt-0.5 tabular-nums">
                {completionDate}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="no-print flex flex-wrap items-center justify-center gap-3">
        <button
          type="button"
          onClick={onContinueToLetter}
          className="flex items-center gap-2 px-7 py-3.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-semibold text-sm shadow-lg shadow-amber-950/50 transition-all hover:scale-[1.02] cursor-pointer"
        >
          <Mail className="w-4 h-4" />
          Open Your Birthday Surprise
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="flex items-center gap-2 px-5 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-sm font-medium cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Download Certificate
        </button>
        <button
          type="button"
          onClick={handlePrint}
          className="flex items-center gap-2 px-5 py-3.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 text-sm font-medium cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          Print
        </button>
        <button
          type="button"
          onClick={onBackToGame}
          className="flex items-center gap-2 px-5 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 text-sm cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to World
        </button>
      </div>
    </div>
  );
}

function escapeXml(input: string): string {
  return input
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

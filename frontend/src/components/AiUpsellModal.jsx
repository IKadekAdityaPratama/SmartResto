import React from 'react';
import { Sparkles, Plus, X } from 'lucide-react';

export default function AiUpsellModal({ recommendation, onAdd, onClose }) {
  if (!recommendation || !recommendation.menu) return null;

  const { menu, confidence, reasoning } = recommendation;

  const formatRupiah = (val) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 max-w-sm w-full animate-in slide-in-from-bottom-5 duration-300">
      <div className="bg-gradient-to-br from-stone-900 via-stone-900 to-amber-950 text-white rounded-2xl p-4 shadow-2xl border border-amber-500/50 relative overflow-hidden">
        {/* Glow accent */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none"></div>

        {/* Header Badge */}
        <div className="flex items-center justify-between mb-2.5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-500 text-stone-950 shadow-sm shadow-amber-500/30">
            <Sparkles className="w-3 h-3 fill-stone-950" />
            {confidence ? `AI UPSELLING ENGINE (${confidence}% MATCH)` : 'AI UPSELLING PENDAMPING'}
          </div>
          <button
            onClick={onClose}
            className="p-1 text-stone-400 hover:text-white rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* AI Commentary */}
        <p className="text-xs text-amber-200/90 font-medium leading-relaxed mb-3 italic">
          "{reasoning}"
        </p>

        {/* Recommended Menu Item Card */}
        <div className="bg-stone-800/80 rounded-xl p-2.5 border border-stone-700/60 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={menu.gambar}
              alt={menu.nama_menu}
              className="w-12 h-12 rounded-lg object-cover shrink-0"
            />
            <div className="overflow-hidden">
              <h4 className="font-bold text-xs text-white truncate">{menu.nama_menu}</h4>
              <p className="text-[11px] text-amber-400 font-extrabold mt-0.5">
                {formatRupiah(menu.harga)}
              </p>
            </div>
          </div>

          <button
            onClick={() => onAdd(menu)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-stone-950 font-bold text-xs shadow-md transition-all active:scale-95 cursor-pointer shrink-0"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" />
            Tambah
          </button>
        </div>
      </div>
    </div>
  );
}

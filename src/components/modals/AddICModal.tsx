import React, { useState } from 'react';
import { ALL_ICS } from '../../simulation/icRegistry';
import { Search, X, Check, Cpu } from 'lucide-react';

interface AddICModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedBaseIndex: number;
  onSelectBase: (baseIdx: number) => void;
  onInsertIC: (baseIdx: number, icId: string) => void;
  currentBases: (any | null)[];
}

export const AddICModal: React.FC<AddICModalProps> = ({
  isOpen,
  onClose,
  selectedBaseIndex,
  onSelectBase,
  onInsertIC,
  currentBases
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'combinational' | 'sequential'>('all');

  if (!isOpen) return null;

  const filtered = ALL_ICS.filter((ic) => {
    const matchesSearch =
      ic.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ic.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ic.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = categoryFilter === 'all' || ic.category === categoryFilter;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-xl shadow-2xl max-w-2xl w-full flex flex-col max-h-[85vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <Cpu className="w-5 h-5 text-blue-400" />
            <h3 className="font-display text-base font-bold text-white tracking-wide">
              Select Integrated Circuit (IC)
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Target Base Selector & Filter Bar */}
        <div className="p-4 border-b border-slate-800 bg-slate-950/40 space-y-3">
          {/* Base selection */}
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-slate-300 font-semibold">
              Target Socket Base:
            </span>
            <div className="flex space-x-1.5">
              {[0, 1, 2, 3, 4, 5].map((idx) => {
                const isOccupied = currentBases[idx] !== null;
                const isSelected = selectedBaseIndex === idx;

                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => onSelectBase(idx)}
                    className={`px-2.5 py-1 rounded font-mono text-xs font-bold transition-all border ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-400 shadow-md ring-1 ring-blue-300'
                        : isOccupied
                        ? 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
                        : 'bg-slate-900 text-slate-400 border-dashed border-slate-700 hover:border-slate-500'
                    }`}
                  >
                    Base {idx + 1}
                    {isOccupied && <span className="ml-1 text-[9px] text-amber-400">●</span>}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Search Input & Category Pills */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search IC (e.g., 7408, AND, Flip-Flop, Counter)..."
                className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-700 rounded-lg text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono"
              />
            </div>

            <div className="flex space-x-1">
              {(['all', 'combinational', 'sequential'] as const).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase font-semibold transition-colors border ${
                    categoryFilter === cat
                      ? 'bg-slate-700 text-white border-slate-500'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* IC List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {filtered.length === 0 ? (
            <div className="text-center py-8 text-slate-500 font-mono text-sm">
              No integrated circuits matched your search.
            </div>
          ) : (
            filtered.map((ic) => (
              <div
                key={ic.id}
                className="flex items-center justify-between p-3 rounded-lg bg-slate-950/60 border border-slate-800 hover:border-slate-700 hover:bg-slate-800/40 transition-all group"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-sm font-bold text-blue-400">
                      {ic.name}
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-mono uppercase bg-slate-800 text-slate-300 border border-slate-700">
                      DIP-{ic.pinCount}
                    </span>
                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-mono uppercase ${
                      ic.category === 'sequential' 
                        ? 'bg-purple-950/80 text-purple-300 border border-purple-800'
                        : 'bg-emerald-950/80 text-emerald-300 border border-emerald-800'
                    }`}>
                      {ic.category}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 font-sans">
                    {ic.description}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    onInsertIC(selectedBaseIndex, ic.id);
                    onClose();
                  }}
                  className="flex items-center space-x-1 px-3 py-1.5 rounded-md bg-blue-600 hover:bg-blue-500 active:scale-95 text-white font-mono text-xs font-bold shadow-md transition-all cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Insert</span>
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

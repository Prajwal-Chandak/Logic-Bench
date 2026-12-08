import React, { useState } from 'react';
import { ALL_ICS } from '../../simulation/icRegistry';
import { Search, Layers, FileText, Cpu, ArrowRight } from 'lucide-react';
import { NavTab } from '../Navbar';

interface ICLibraryViewProps {
  onSelectICForDatasheet: (icId: string) => void;
  onNavigate: (tab: NavTab) => void;
}

export const ICLibraryView: React.FC<ICLibraryViewProps> = ({
  onSelectICForDatasheet,
  onNavigate
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<'all' | 'combinational' | 'sequential'>('all');

  const filtered = ALL_ICS.filter((ic) => {
    const matchesSearch =
      ic.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ic.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      ic.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCat = filterCategory === 'all' || ic.category === filterCategory;
    return matchesSearch && matchesCat;
  });

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between pb-4 border-b border-slate-800 gap-4">
        <div>
          <h1 className="font-display text-2xl font-black text-white flex items-center space-x-2">
            <Layers className="w-6 h-6 text-emerald-400" />
            <span>Digital Integrated Circuit (IC) Library</span>
          </h1>
          <p className="font-mono text-xs text-slate-400 mt-1">
            29+ TTL 74LS and 74HC series digital integrated circuits modeled with physical pin configurations.
          </p>
        </div>

        {/* Search & Filter */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search ICs..."
              className="pl-9 pr-3 py-1.5 bg-slate-900 border border-slate-700 rounded-lg text-xs font-mono text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 w-48 sm:w-60"
            />
          </div>

          <div className="flex space-x-1">
            {(['all', 'combinational', 'sequential'] as const).map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase font-semibold transition-colors border ${
                  filterCategory === cat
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

      {/* Grid of IC Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.map((ic) => (
          <div
            key={ic.id}
            className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 flex flex-col justify-between space-y-4 shadow-md transition-all group"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="font-mono text-base font-extrabold text-blue-400 group-hover:text-blue-300 transition-colors">
                  {ic.name}
                </span>
                <span className={`text-[10px] font-mono px-2 py-0.5 rounded uppercase font-bold ${
                  ic.category === 'sequential'
                    ? 'bg-purple-950 text-purple-300 border border-purple-800'
                    : 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                }`}>
                  {ic.category}
                </span>
              </div>

              <div className="flex items-center space-x-2 text-[10px] font-mono text-slate-400 mb-2">
                <span className="px-1.5 py-0.5 rounded bg-slate-800">
                  DIP-{ic.pinCount}
                </span>
                <span>•</span>
                <span>{ic.datasheet.propagationDelay}</span>
              </div>

              <p className="text-xs text-slate-300 font-sans line-clamp-2">
                {ic.description}
              </p>
            </div>

            <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between">
              <button
                type="button"
                onClick={() => onSelectICForDatasheet(ic.id)}
                className="flex items-center space-x-1 text-xs font-mono text-blue-400 hover:text-blue-300 transition-colors cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5" />
                <span>Datasheet</span>
              </button>

              <button
                type="button"
                onClick={() => onNavigate('simulator')}
                className="px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-mono font-semibold transition-colors flex items-center space-x-1 cursor-pointer border border-slate-700"
              >
                <span>Use in Lab</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

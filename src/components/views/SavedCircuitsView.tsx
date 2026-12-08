import React, { useState, useEffect } from 'react';
import { loadStoredCircuits, persistStoredCircuits, SavedCircuitItem } from '../modals/SaveLoadModal';
import { FolderOpen, Play, Download, Trash2, ArrowRight } from 'lucide-react';
import { NavTab } from '../Navbar';

interface SavedCircuitsViewProps {
  onLoadCircuitAndOpen: (saved: SavedCircuitItem) => void;
  onNavigate: (tab: NavTab) => void;
}

export const SavedCircuitsView: React.FC<SavedCircuitsViewProps> = ({
  onLoadCircuitAndOpen,
  onNavigate
}) => {
  const [circuits, setCircuits] = useState<SavedCircuitItem[]>([]);

  useEffect(() => {
    setCircuits(loadStoredCircuits());
  }, []);

  const handleDelete = (id: string) => {
    const updated = circuits.filter((c) => c.id !== id);
    setCircuits(updated);
    persistStoredCircuits(updated);
  };

  const handleExportJSON = (c: SavedCircuitItem) => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(c, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `${c.name.replace(/\s+/g, '_')}.logicbench.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.removeChild(downloadAnchor);
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div>
          <h1 className="font-display text-2xl font-black text-white flex items-center space-x-2">
            <FolderOpen className="w-6 h-6 text-blue-400" />
            <span>Saved Lab Circuits</span>
          </h1>
          <p className="font-mono text-xs text-slate-400 mt-1">
            Reopen, manage, and export your saved virtual breadboard configurations.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('simulator')}
          className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-mono text-xs font-bold transition-all shadow-md flex items-center space-x-1.5 cursor-pointer"
        >
          <span>Go to Trainer Kit</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {circuits.length === 0 ? (
        <div className="text-center py-20 bg-slate-900/40 rounded-2xl border border-slate-800 space-y-3">
          <FolderOpen className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="font-display text-base font-bold text-white">
            No Saved Circuits Found
          </h3>
          <p className="font-mono text-xs text-slate-400 max-w-sm mx-auto">
            Build your digital logic circuits in the Trainer Kit and click the Save button on the toolbar to persist them here.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {circuits.map((item) => (
            <div
              key={item.id}
              className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 flex flex-col justify-between space-y-3 shadow-md transition-all"
            >
              <div>
                <h3 className="font-mono text-sm font-bold text-white">
                  {item.name}
                </h3>
                {item.description && (
                  <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                    {item.description}
                  </p>
                )}
                <div className="flex items-center space-x-2 text-[10px] font-mono text-slate-500 mt-2">
                  <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                  <span>•</span>
                  <span>{item.icPlacements.length} ICs</span>
                  <span>•</span>
                  <span>{item.wires.length} Wires</span>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => onLoadCircuitAndOpen(item)}
                  className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-mono text-xs font-bold transition-colors flex items-center space-x-1 cursor-pointer"
                >
                  <Play className="w-3 h-3" />
                  <span>Load Circuit</span>
                </button>

                <div className="flex items-center space-x-1">
                  <button
                    type="button"
                    onClick={() => handleExportJSON(item)}
                    className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                    title="Export JSON"
                  >
                    <Download className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    className="p-1.5 rounded bg-red-950/60 hover:bg-red-900 text-red-300 transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

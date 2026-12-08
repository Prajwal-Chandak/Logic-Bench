import React, { useState, useEffect } from 'react';
import { ICInstance, Wire } from '../../types/circuit';
import { Save, FolderOpen, Download, Upload, Trash2, X, Plus } from 'lucide-react';

export interface SavedCircuitItem {
  id: string;
  name: string;
  description: string;
  timestamp: number;
  icPlacements: { baseIndex: number; icType: string }[];
  wires: Wire[];
  inputSwitches: boolean[];
  clockFrequency: number;
}

const STORAGE_KEY = 'logicbench_saved_circuits_v1';
const LEGACY_STORAGE_KEY = 'deldsim_saved_circuits_v1';

export const loadStoredCircuits = (): SavedCircuitItem[] => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Failed to load saved circuits', e);
    return [];
  }
};

export const persistStoredCircuits = (items: SavedCircuitItem[]): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (e) {
    console.error('Failed to persist saved circuits', e);
  }
};

interface SaveLoadModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentCircuit: {
    icBases: (ICInstance | null)[];
    wires: Wire[];
    inputSwitches: boolean[];
    clockFrequency: number;
  };
  onLoadCircuit: (saved: SavedCircuitItem) => void;
}

export const SaveLoadModal: React.FC<SaveLoadModalProps> = ({
  isOpen,
  onClose,
  currentCircuit,
  onLoadCircuit
}) => {
  const [circuits, setCircuits] = useState<SavedCircuitItem[]>([]);
  const [circuitName, setCircuitName] = useState('');
  const [circuitDesc, setCircuitDesc] = useState('');
  const [tab, setTab] = useState<'save' | 'load'>('load');

  useEffect(() => {
    if (isOpen) {
      setCircuits(loadStoredCircuits());
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!circuitName.trim()) return;

    const icPlacements = currentCircuit.icBases
      .map((ic, idx) => (ic ? { baseIndex: idx, icType: ic.icType } : null))
      .filter(Boolean) as { baseIndex: number; icType: string }[];

    const newItem: SavedCircuitItem = {
      id: `circuit_${Date.now()}`,
      name: circuitName.trim(),
      description: circuitDesc.trim(),
      timestamp: Date.now(),
      icPlacements,
      wires: currentCircuit.wires,
      inputSwitches: currentCircuit.inputSwitches,
      clockFrequency: currentCircuit.clockFrequency
    };

    const updated = [newItem, ...circuits];
    setCircuits(updated);
    persistStoredCircuits(updated);
    setCircuitName('');
    setCircuitDesc('');
    setTab('load');
  };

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

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    if (e.target.files && e.target.files[0]) {
      fileReader.readAsText(e.target.files[0], 'UTF-8');
      fileReader.onload = (event) => {
        try {
          const parsed: SavedCircuitItem = JSON.parse(event.target?.result as string);
          if (parsed && parsed.wires && parsed.icPlacements) {
            parsed.id = `circuit_${Date.now()}`;
            parsed.timestamp = Date.now();
            const updated = [parsed, ...circuits];
            setCircuits(updated);
            persistStoredCircuits(updated);
            onLoadCircuit(parsed);
            onClose();
          }
        } catch (err) {
          alert('Invalid circuit file JSON format.');
        }
      };
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-xl shadow-2xl max-w-2xl w-full flex flex-col max-h-[85vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <FolderOpen className="w-5 h-5 text-blue-400" />
            <h3 className="font-display text-base font-bold text-white tracking-wide">
              Circuit Storage Manager
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab switch */}
        <div className="flex border-b border-slate-800 bg-slate-950/40">
          <button
            type="button"
            onClick={() => setTab('load')}
            className={`flex-1 py-2.5 text-xs font-mono font-bold uppercase transition-colors border-b-2 ${
              tab === 'load'
                ? 'border-blue-500 text-blue-400 bg-slate-900/60'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Saved Circuits ({circuits.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('save')}
            className={`flex-1 py-2.5 text-xs font-mono font-bold uppercase transition-colors border-b-2 ${
              tab === 'save'
                ? 'border-blue-500 text-blue-400 bg-slate-900/60'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            Save Current Circuit
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-4">
          {tab === 'save' ? (
            <form onSubmit={handleSave} className="space-y-4 max-w-md mx-auto py-4">
              <div>
                <label className="block text-xs font-mono text-slate-300 font-semibold mb-1">
                  Circuit Name *
                </label>
                <input
                  type="text"
                  required
                  value={circuitName}
                  onChange={(e) => setCircuitName(e.target.value)}
                  placeholder="e.g., 4-Bit Binary Ripple Counter"
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-slate-100 font-mono focus:outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-300 font-semibold mb-1">
                  Description / Lab Notes
                </label>
                <textarea
                  rows={3}
                  value={circuitDesc}
                  onChange={(e) => setCircuitDesc(e.target.value)}
                  placeholder="e.g., Realized using IC 7493 with QA connected to CKB..."
                  className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-lg text-sm text-slate-100 font-mono focus:outline-none focus:border-blue-500"
                />
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  type="submit"
                  className="flex items-center space-x-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-mono text-xs font-bold transition-colors shadow-md cursor-pointer"
                >
                  <Save className="w-4 h-4" />
                  <span>Save Circuit Design</span>
                </button>
              </div>
            </form>
          ) : (
            <div className="space-y-3">
              {/* Import JSON button */}
              <div className="flex justify-between items-center pb-2 border-b border-slate-800">
                <span className="text-xs font-mono text-slate-400">
                  Select a circuit to load into the Trainer Kit:
                </span>
                <label className="flex items-center space-x-1 px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-xs cursor-pointer border border-slate-700 transition-colors">
                  <Upload className="w-3.5 h-3.5 text-blue-400" />
                  <span>Import JSON</span>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleImportJSON}
                    className="hidden"
                  />
                </label>
              </div>

              {circuits.length === 0 ? (
                <div className="text-center py-12 text-slate-500 font-mono text-sm">
                  No saved circuits yet. Switch to "Save Current Circuit" to persist your designs.
                </div>
              ) : (
                circuits.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-lg bg-slate-950/60 border border-slate-800 hover:border-slate-700 flex items-center justify-between transition-colors"
                  >
                    <div>
                      <h4 className="font-mono text-sm font-bold text-white">
                        {item.name}
                      </h4>
                      {item.description && (
                        <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">
                          {item.description}
                        </p>
                      )}
                      <div className="flex items-center space-x-3 text-[10px] font-mono text-slate-500 mt-1">
                        <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                        <span>•</span>
                        <span>{item.icPlacements.length} ICs</span>
                        <span>•</span>
                        <span>{item.wires.length} Wires</span>
                      </div>
                    </div>

                    <div className="flex items-center space-x-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onLoadCircuit(item);
                          onClose();
                        }}
                        className="px-3 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-mono text-xs font-bold transition-colors cursor-pointer"
                      >
                        Load
                      </button>

                      <button
                        type="button"
                        onClick={() => handleExportJSON(item)}
                        className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors"
                        title="Export JSON file"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 rounded bg-red-950/60 hover:bg-red-900 text-red-300 transition-colors"
                        title="Delete circuit"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

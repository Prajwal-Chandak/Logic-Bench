import React, { useState } from 'react';
import { ALL_ICS, getICDefinition } from '../../simulation/icRegistry';
import { FileText, X, Search, Zap, Clock } from 'lucide-react';

interface DatasheetModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialICId?: string;
}

export const DatasheetModal: React.FC<DatasheetModalProps> = ({
  isOpen,
  onClose,
  initialICId = '7408'
}) => {
  const [selectedICId, setSelectedICId] = useState<string>(initialICId);
  const [searchQuery, setSearchQuery] = useState('');

  if (!isOpen) return null;

  const currentIC = getICDefinition(selectedICId) || ALL_ICS[0];
  const { datasheet } = currentIC;

  const filteredICs = ALL_ICS.filter(
    (ic) =>
      ic.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ic.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-xl shadow-2xl max-w-4xl w-full flex flex-col max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <FileText className="w-5 h-5 text-blue-400" />
            <h3 className="font-display text-base font-bold text-white tracking-wide">
              Official IC Datasheets & Pin Configurations
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content split into Left Sidebar (IC list) and Right Detail Panel */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">
          {/* Left Sidebar: IC Selector */}
          <div className="w-full md:w-60 border-r border-slate-800 bg-slate-950/50 flex flex-col">
            <div className="p-3 border-b border-slate-800">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Filter ICs..."
                  className="w-full pl-8 pr-3 py-1.5 bg-slate-900 border border-slate-700 rounded text-xs text-slate-100 placeholder-slate-500 font-mono focus:outline-none focus:border-blue-500"
                />
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-2 space-y-1">
              {filteredICs.map((ic) => (
                <button
                  key={ic.id}
                  onClick={() => setSelectedICId(ic.id)}
                  className={`w-full text-left px-2.5 py-1.5 rounded text-xs font-mono transition-colors flex items-center justify-between ${
                    selectedICId === ic.id
                      ? 'bg-blue-600 text-white font-bold'
                      : 'text-slate-300 hover:bg-slate-800/60'
                  }`}
                >
                  <span>{ic.name}</span>
                  <span className="text-[10px] opacity-75">{ic.category.slice(0, 4)}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Right Detail Panel: Full Datasheet */}
          <div className="flex-1 overflow-y-auto p-5 space-y-5 bg-slate-900">
            {/* Title & Metadata */}
            <div className="border-b border-slate-800 pb-4">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-xl font-black text-white">
                  {datasheet.icNumber} - {datasheet.title}
                </h2>
                <span className="px-2 py-1 rounded bg-blue-950 text-blue-400 border border-blue-800 text-xs font-mono font-bold">
                  {datasheet.family}
                </span>
              </div>
              <p className="text-sm text-slate-300 font-sans mt-2">
                {datasheet.functionSummary}
              </p>

              {/* Specs badges */}
              <div className="flex items-center space-x-4 mt-3 text-xs font-mono text-slate-400">
                <span className="flex items-center space-x-1">
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  <span>VCC: {datasheet.supplyVoltage}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <Clock className="w-3.5 h-3.5 text-blue-400" />
                  <span>tpd: {datasheet.propagationDelay}</span>
                </span>
                <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  Package: DIP-{datasheet.pinCount}
                </span>
              </div>
            </div>

            {/* Pin Diagram & Table */}
            <div>
              <h4 className="font-display text-sm font-bold text-slate-200 uppercase tracking-wider mb-2">
                Pin Configuration
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs font-mono">
                {datasheet.pinDescriptions.map((p) => (
                  <div
                    key={p.pin}
                    className="p-2 rounded bg-slate-950/60 border border-slate-800 flex items-start space-x-2"
                  >
                    <span className="w-6 h-6 rounded bg-slate-800 text-blue-400 font-bold flex items-center justify-center flex-shrink-0">
                      {p.pin}
                    </span>
                    <div>
                      <span className="font-bold text-slate-200">{p.symbol}</span>
                      <p className="text-slate-400 font-sans text-[11px] mt-0.5">
                        {p.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Truth Table */}
            <div>
              <h4 className="font-display text-sm font-bold text-slate-200 uppercase tracking-wider mb-2">
                Function / Truth Table
              </h4>
              <div className="overflow-x-auto rounded border border-slate-800">
                <table className="w-full text-center border-collapse font-mono text-xs">
                  <thead>
                    <tr className="bg-slate-950 text-slate-300 border-b border-slate-800">
                      {datasheet.truthTable.headers.map((h, i) => (
                        <th key={i} className="p-2 border-r border-slate-800 last:border-r-0">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {datasheet.truthTable.rows.map((row, rIdx) => (
                      <tr key={rIdx} className="border-b border-slate-800/60 hover:bg-slate-800/30">
                        {row.map((cell, cIdx) => (
                          <td key={cIdx} className="p-2 border-r border-slate-800 last:border-r-0 text-slate-300">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {datasheet.truthTable.notes && (
                <p className="text-[11px] font-sans text-slate-400 mt-1.5 italic">
                  * {datasheet.truthTable.notes}
                </p>
              )}
            </div>

            {/* Operating Notes */}
            <div>
              <h4 className="font-display text-sm font-bold text-slate-200 uppercase tracking-wider mb-2">
                Laboratory Practical Guidelines
              </h4>
              <ul className="list-disc list-inside text-xs text-slate-300 font-sans space-y-1 bg-slate-950/40 p-3 rounded border border-slate-800">
                {datasheet.operatingNotes.map((note, idx) => (
                  <li key={idx}>{note}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

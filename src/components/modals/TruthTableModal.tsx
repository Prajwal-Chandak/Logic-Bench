import React, { useState, useEffect } from 'react';
import { ICInstance, Wire } from '../../types/circuit';
import { runSimulation } from '../../simulation/engine';
import { Table, X, Download, Copy, Check } from 'lucide-react';

interface TruthTableModalProps {
  isOpen: boolean;
  onClose: () => void;
  wires: Wire[];
  icBases: (ICInstance | null)[];
  powerOn: boolean;
}

export const TruthTableModal: React.FC<TruthTableModalProps> = ({
  isOpen,
  onClose,
  wires,
  icBases,
  powerOn
}) => {
  const [tableData, setTableData] = useState<{
    inputIndices: number[];
    outputIndices: number[];
    rows: { inputs: boolean[]; outputs: string[] }[];
  } | null>(null);

  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isOpen) return;

    // 1. Identify which input ports are actively wired to anything
    const activeInputs = new Set<number>();
    const activeOutputs = new Set<number>();

    for (const w of wires) {
      if (w.from.type === 'INPUT_PORT' && w.from.portIndex !== undefined) {
        activeInputs.add(w.from.portIndex);
      }
      if (w.to.type === 'INPUT_PORT' && w.to.portIndex !== undefined) {
        activeInputs.add(w.to.portIndex);
      }
      if (w.from.type === 'OUTPUT_PORT' && w.from.portIndex !== undefined) {
        activeOutputs.add(w.from.portIndex);
      }
      if (w.to.type === 'OUTPUT_PORT' && w.to.portIndex !== undefined) {
        activeOutputs.add(w.to.portIndex);
      }
    }

    const inputArr = Array.from(activeInputs).sort((a, b) => a - b);
    const outputArr = Array.from(activeOutputs).sort((a, b) => a - b);

    // Limit inputs to max 6 (64 combinations) to maintain responsive real-time execution
    const effectiveInputs = inputArr.slice(0, 6);
    const totalCombos = Math.pow(2, effectiveInputs.length);

    const generatedRows: { inputs: boolean[]; outputs: string[] }[] = [];

    // Clone IC bases state for isolated truth table evaluation
    const clonedBases: (ICInstance | null)[] = icBases.map((ic) =>
      ic ? { ...ic, state: typeof ic.state === 'object' ? { ...ic.state } : ic.state } : null
    );

    for (let c = 0; c < totalCombos; c++) {
      const currentInputs = Array(16).fill(false);
      const rowInputs: boolean[] = [];

      // Set input combinations
      effectiveInputs.forEach((inIdx, bitPos) => {
        // bitPos 0 is MSB or LSB
        const bitVal = Boolean((c >> (effectiveInputs.length - 1 - bitPos)) & 1);
        currentInputs[inIdx] = bitVal;
        rowInputs.push(bitVal);
      });

      // Run simulation engine with this input pattern
      const sim = runSimulation({
        powerOn: true,
        strictPowerRequired: false,
        inputSwitches: currentInputs,
        clockSignal: '0',
        manualPulseSignal: '0',
        icBases: clonedBases,
        wires
      });

      const rowOutputs = outputArr.map((outIdx) => sim.outputPortStates[outIdx]);
      generatedRows.push({ inputs: rowInputs, outputs: rowOutputs });
    }

    setTableData({
      inputIndices: effectiveInputs,
      outputIndices: outputArr,
      rows: generatedRows
    });
  }, [isOpen, wires, icBases]);

  if (!isOpen) return null;

  const handleCopy = () => {
    if (!tableData) return;
    const inHeaders = tableData.inputIndices.map((i) => `IN${i}`);
    const outHeaders = tableData.outputIndices.map((i) => `OUT${i}`);
    const headerLine = [...inHeaders, ...outHeaders].join('\t');

    const rowLines = tableData.rows.map((r) => {
      const inVals = r.inputs.map((b) => (b ? '1' : '0'));
      return [...inVals, ...r.outputs].join('\t');
    });

    const fullText = [headerLine, ...rowLines].join('\n');
    navigator.clipboard.writeText(fullText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadCSV = () => {
    if (!tableData) return;
    const inHeaders = tableData.inputIndices.map((i) => `IN${i}`);
    const outHeaders = tableData.outputIndices.map((i) => `OUT${i}`);
    const headerLine = [...inHeaders, ...outHeaders].join(',');

    const rowLines = tableData.rows.map((r) => {
      const inVals = r.inputs.map((b) => (b ? '1' : '0'));
      return [...inVals, ...r.outputs].join(',');
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headerLine, ...rowLines].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `truth_table_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-xl shadow-2xl max-w-3xl w-full flex flex-col max-h-[85vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-slate-800">
          <div className="flex items-center space-x-2">
            <Table className="w-5 h-5 text-emerald-400" />
            <h3 className="font-display text-base font-bold text-white tracking-wide">
              Automated Truth Table Generator
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Action Bar */}
        <div className="flex items-center justify-between p-3 border-b border-slate-800 bg-slate-950/40 text-xs font-mono">
          <span className="text-slate-400">
            Detected: {tableData?.inputIndices.length ?? 0} Inputs, {tableData?.outputIndices.length ?? 0} Outputs ({tableData?.rows.length ?? 0} combinations)
          </span>

          <div className="flex space-x-2">
            <button
              type="button"
              onClick={handleCopy}
              className="flex items-center space-x-1 px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Table'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownloadCSV}
              className="flex items-center space-x-1 px-3 py-1.5 rounded bg-emerald-600 hover:bg-emerald-500 text-white font-semibold transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>
          </div>
        </div>

        {/* Truth Table Body */}
        <div className="flex-1 overflow-y-auto p-4">
          {!tableData || tableData.inputIndices.length === 0 ? (
            <div className="text-center py-12 text-slate-500 font-mono text-sm">
              No input switches connected to the circuit. Connect input switches (IN0-IN15) to IC pins to generate a truth table.
            </div>
          ) : (
            <table className="w-full text-center border-collapse font-mono text-xs">
              <thead>
                <tr className="bg-slate-950 text-slate-300 border-b border-slate-800">
                  <th className="p-2 border-r border-slate-800">#</th>
                  {tableData.inputIndices.map((i) => (
                    <th key={`in-${i}`} className="p-2 bg-blue-950/40 text-blue-300 border-r border-slate-800">
                      IN{i}
                    </th>
                  ))}
                  {tableData.outputIndices.map((o) => (
                    <th key={`out-${o}`} className="p-2 bg-emerald-950/40 text-emerald-300 border-r border-slate-800">
                      OUT{o}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tableData.rows.map((row, rIdx) => (
                  <tr
                    key={rIdx}
                    className="border-b border-slate-800/60 hover:bg-slate-800/30 transition-colors"
                  >
                    <td className="p-2 text-slate-500 border-r border-slate-800">{rIdx}</td>
                    {row.inputs.map((val, iIdx) => (
                      <td key={iIdx} className="p-2 border-r border-slate-800">
                        <span
                          className={`inline-block w-5 h-5 leading-5 rounded text-[10px] font-bold ${
                            val ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400'
                          }`}
                        >
                          {val ? '1' : '0'}
                        </span>
                      </td>
                    ))}
                    {row.outputs.map((val, oIdx) => (
                      <td key={oIdx} className="p-2 border-r border-slate-800">
                        <span
                          className={`inline-block w-5 h-5 leading-5 rounded text-[10px] font-bold ${
                            val === '1'
                              ? 'bg-emerald-600 text-white'
                              : val === '0'
                              ? 'bg-slate-800 text-slate-400'
                              : 'bg-amber-600 text-white'
                          }`}
                        >
                          {val}
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};

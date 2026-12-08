import React, { useState } from 'react';
import { BookOpen, CheckCircle, HelpCircle } from 'lucide-react';

export const StudyMaterialsView: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'boolean' | 'kmaps' | 'ttl-cmos' | 'pinouts'>('boolean');

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      {/* Header */}
      <div className="pb-4 border-b border-slate-800">
        <h1 className="font-display text-2xl font-black text-white flex items-center space-x-2">
          <BookOpen className="w-6 h-6 text-blue-400" />
          <span>Digital Electronics Study Materials & Theory</span>
        </h1>
        <p className="font-mono text-xs text-slate-400 mt-1">
          Essential reference guides for digital laboratory coursework, viva preparation, and circuit design.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex space-x-2 border-b border-slate-800 pb-2 overflow-x-auto">
        {[
          { id: 'boolean', label: 'Boolean Laws & De Morgan' },
          { id: 'kmaps', label: 'Karnaugh Maps (K-Maps)' },
          { id: 'ttl-cmos', label: 'TTL vs CMOS Logic' },
          { id: 'pinouts', label: '74-Series IC Quick Reference' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setActiveTab(t.id as any)}
            className={`px-3 py-1.5 rounded-lg text-xs font-mono font-bold uppercase transition-colors whitespace-nowrap ${
              activeTab === t.id
                ? 'bg-blue-600 text-white'
                : 'bg-slate-900 text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-6">
        {activeTab === 'boolean' && (
          <div className="space-y-6">
            <h2 className="font-display text-lg font-bold text-white">
              Fundamental Laws of Boolean Algebra
            </h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-mono">
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                <h3 className="font-bold text-blue-400">Identity & Dominance Laws</h3>
                <ul className="space-y-1 text-slate-300">
                  <li>A • 1 = A (AND Identity)</li>
                  <li>A + 0 = A (OR Identity)</li>
                  <li>A • 0 = 0 (AND Dominance)</li>
                  <li>A + 1 = 1 (OR Dominance)</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                <h3 className="font-bold text-emerald-400">Idempotent & Inverse Laws</h3>
                <ul className="space-y-1 text-slate-300">
                  <li>A • A = A</li>
                  <li>A + A = A</li>
                  <li>A • A' = 0</li>
                  <li>A + A' = 1</li>
                  <li>(A')' = A (Double Negation)</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                <h3 className="font-bold text-amber-400">Commutative & Associative Laws</h3>
                <ul className="space-y-1 text-slate-300">
                  <li>A • B = B • A</li>
                  <li>A + B = B + A</li>
                  <li>(A • B) • C = A • (B • C)</li>
                  <li>(A + B) + C = A + (B + C)</li>
                </ul>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                <h3 className="font-bold text-purple-400">De Morgan's Theorems</h3>
                <ul className="space-y-1 text-slate-300">
                  <li>(A • B)' = A' + B' (NAND is equivalent to Inverted OR)</li>
                  <li>(A + B)' = A' • B' (NOR is equivalent to Inverted AND)</li>
                </ul>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'kmaps' && (
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-white">
              Karnaugh Maps (K-Maps) Optimization
            </h2>
            <p className="text-xs text-slate-300 font-sans leading-relaxed">
              A Karnaugh Map is a graphical method for minimizing Boolean expressions without complex algebraic manipulation.
            </p>

            <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3 text-xs font-sans text-slate-300">
              <h3 className="font-display text-sm font-bold text-blue-400">Rules for Grouping Cells:</h3>
              <ul className="list-disc list-inside space-y-1">
                <li>Groups must only contain 1s (for Sum of Products / SOP) or 0s (for Product of Sums / POS).</li>
                <li>Group sizes must always be powers of 2 (1, 2, 4, 8, 16).</li>
                <li>Groups must be as large as possible to eliminate the maximum number of variables.</li>
                <li>Groups may wrap around the edges (toroidal geometry).</li>
                <li>Overlapping of groups is permitted and encouraged to minimize terms.</li>
              </ul>
            </div>
          </div>
        )}

        {activeTab === 'ttl-cmos' && (
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-white">
              TTL (74LS) vs CMOS (74HC) Logic Families
            </h2>
            <div className="overflow-x-auto rounded-lg border border-slate-800 text-xs font-mono">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-950 text-slate-400 border-b border-slate-800">
                    <th className="p-3">Characteristic</th>
                    <th className="p-3 text-blue-400">TTL (74LS Series)</th>
                    <th className="p-3 text-emerald-400">CMOS (74HC Series)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800 text-slate-300">
                  <tr>
                    <td className="p-3 font-bold">Supply Voltage (VCC)</td>
                    <td className="p-3">4.75V to 5.25V (Strict 5V)</td>
                    <td className="p-3">2.0V to 6.0V (Flexible)</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold">Input Logic HIGH (VIH min)</td>
                    <td className="p-3">2.0 V</td>
                    <td className="p-3">3.5 V (at 5V VCC)</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold">Input Logic LOW (VIL max)</td>
                    <td className="p-3">0.8 V</td>
                    <td className="p-3">1.0 V (at 5V VCC)</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold">Static Power Dissipation</td>
                    <td className="p-3">~2 mW per gate</td>
                    <td className="p-3">~10 nW per gate (Virtually zero)</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold">Propagation Delay</td>
                    <td className="p-3">~9 to 10 ns</td>
                    <td className="p-3">~8 to 11 ns</td>
                  </tr>
                  <tr>
                    <td className="p-3 font-bold">Fan-out</td>
                    <td className="p-3">10 LS loads</td>
                    <td className="p-3">&gt; 50 CMOS loads</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'pinouts' && (
          <div className="space-y-4">
            <h2 className="font-display text-lg font-bold text-white">
              Standard 74-Series Pinout Reference
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 text-xs font-mono">
              {[
                { ic: '7400', desc: 'Quad 2-Input NAND', vcc: 14, gnd: 7 },
                { ic: '7402', desc: 'Quad 2-Input NOR', vcc: 14, gnd: 7 },
                { ic: '7404', desc: 'Hex Inverter (NOT)', vcc: 14, gnd: 7 },
                { ic: '7408', desc: 'Quad 2-Input AND', vcc: 14, gnd: 7 },
                { ic: '7432', desc: 'Quad 2-Input OR', vcc: 14, gnd: 7 },
                { ic: '7486', desc: 'Quad 2-Input XOR', vcc: 14, gnd: 7 },
                { ic: '7474', desc: 'Dual D Flip-Flop', vcc: 14, gnd: 7 },
                { ic: '7476', desc: 'Dual J-K Flip-Flop', vcc: 5, gnd: 13 },
                { ic: '7490', desc: 'BCD Decade Counter', vcc: 5, gnd: 10 },
                { ic: '7493', desc: '4-Bit Binary Counter', vcc: 5, gnd: 10 },
                { ic: '7495', desc: '4-Bit Parallel-Access Shift Register', vcc: 14, gnd: 7 },
                { ic: '74138', desc: '3-to-8 Line Decoder', vcc: 16, gnd: 8 },
                { ic: '74151', desc: '8-to-1 Multiplexer', vcc: 16, gnd: 8 },
                { ic: '74194', desc: '4-Bit Universal Shift Register', vcc: 16, gnd: 8 },
              ].map((item) => (
                <div key={item.ic} className="p-3 rounded-lg bg-slate-950/60 border border-slate-800">
                  <div className="flex items-center justify-between font-bold text-blue-400">
                    <span>IC {item.ic}</span>
                    <span className="text-[10px] text-slate-500">VCC:{item.vcc} GND:{item.gnd}</span>
                  </div>
                  <p className="text-slate-300 font-sans text-xs mt-1">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { BookOpen, CheckCircle2, ArrowRight, Play, Cpu, Zap, Activity } from 'lucide-react';
import { NavTab } from '../Navbar';

export const TUTORIALS_DATA = [
  {
    id: 'tut-1',
    title: 'Trainer Kit Overview & Workstation Controls',
    category: 'Basics',
    summary: 'Learn the core anatomy of the Digital IC Trainer Kit: power supplies, IC bases, switches, LEDs, and clock sources.',
    sections: [
      {
        heading: '1. Power Supply (+5V VCC and GND)',
        content: 'Digital TTL ICs (74LS series) operate at +5.0 Volts DC. In physical laboratories and in this simulator, every active IC must receive power. Pin 14 (or Pin 16 / 20 depending on IC package) is typically connected to VCC (+5V), and Pin 7 (or Pin 8 / 10) is connected to Ground (0V GND).'
      },
      {
        heading: '2. Input Switches (SPDT)',
        content: 'The 16 Logic Input Switches provide digital HIGH (+5V / logic 1) when switched up, and LOW (0V / logic 0) when switched down. Connect wires from these switches to your IC gate inputs.'
      },
      {
        heading: '3. Output LED Indicators',
        content: 'The 16 Logic Output Indicators monitor TTL signal levels. When an IC output pin drives a HIGH (+5V) state, the corresponding LED illuminates brightly.'
      }
    ]
  },
  {
    id: 'tut-2',
    title: 'Interactive Wiring & Jumper Cable Guide',
    category: 'Wiring',
    summary: 'Master the pin-to-pin wiring system, wire color coding, signal tracing, and wire deletion.',
    sections: [
      {
        heading: '1. Making Pin-to-Pin Connections',
        content: 'Click any terminal socket (such as an Input switch or IC pin) to start a jumper wire. Move your cursor to the destination terminal socket and click once more to lock the wire in place.'
      },
      {
        heading: '2. Wire Color Conventions',
        content: 'Use standard laboratory color conventions: Red for +5V VCC, Black for GND, Blue for inputs and gate logic, Green for circuit outputs, and Yellow for clock signals.'
      },
      {
        heading: '3. Deleting and Inspecting Wires',
        content: 'Click any wire to select it. Press the Delete or Backspace key (or click the "Disconnect Wire" toolbar button) to remove it. Hover over any wire to see its live logic state.'
      }
    ]
  },
  {
    id: 'tut-3',
    title: 'Testing Your First IC: Quad 2-Input AND Gate (7408)',
    category: 'Experiments',
    summary: 'Walk through placing your first IC, connecting power rails, wiring input switches, and observing logic outputs.',
    sections: [
      {
        heading: 'Step 1: Place IC 7408',
        content: 'Click the "Add IC" button on the top toolbar. Select "7408" and place it into IC Base 1.'
      },
      {
        heading: 'Step 2: Connect Power Rails',
        content: 'Connect a Red wire from +5V VCC to Pin 14 of IC 7408. Connect a Black wire from 0V GND to Pin 7 of IC 7408.'
      },
      {
        heading: 'Step 3: Connect Inputs and Output',
        content: 'Connect Input Switch 0 (IN0) to Pin 1 (1A), Input Switch 1 (IN1) to Pin 2 (1B), and Pin 3 (1Y) to Output LED 0 (OUT0).'
      },
      {
        heading: 'Step 4: Verify Truth Table',
        content: 'Flip IN0 and IN1. Notice that OUT0 turns ON only when both IN0 and IN1 are set to 1.'
      }
    ]
  },
  {
    id: 'tut-4',
    title: 'Clock Generation & Sequential Circuits (Flip-Flops & Counters)',
    category: 'Sequential',
    summary: 'Learn how to drive edge-triggered sequential logic using the Automatic Clock and Manual Pulse Generators.',
    sections: [
      {
        heading: '1. Automatic Clock Generator',
        content: 'Select clock frequencies from 0.5 Hz (half-second ticks) up to 1000 Hz. The blinking amber LED shows the live clock transitions. Wire the CLK OUT terminal to your counter or flip-flop clock pins.'
      },
      {
        heading: '2. Manual Single Pulse Generator',
        content: 'For step-by-step state machine testing and debugging, connect the MANUAL PULSE terminal to your clock pin and press TRIGGER PULSE to step one cycle at a time.'
      },
      {
        heading: '3. Edge-Triggering Behavior',
        content: 'Observe that IC 7474 triggers on the rising (0->1) edge, while IC 7476 and IC 7493 trigger on the falling (1->0) edge.'
      }
    ]
  }
];

interface TutorialsViewProps {
  onNavigate: (tab: NavTab) => void;
}

export const TutorialsView: React.FC<TutorialsViewProps> = ({ onNavigate }) => {
  const [selectedTut, setSelectedTut] = useState(TUTORIALS_DATA[0]);

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12">
      <div className="pb-4 border-b border-slate-800">
        <h1 className="font-display text-2xl font-black text-white flex items-center space-x-2">
          <BookOpen className="w-6 h-6 text-amber-400" />
          <span>Interactive Digital Laboratory Tutorials</span>
        </h1>
        <p className="font-mono text-xs text-slate-400 mt-1">
          Comprehensive step-by-step practical guides from basic wiring to complex sequential systems.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Tutorials List */}
        <div className="space-y-2">
          {TUTORIALS_DATA.map((tut) => (
            <div
              key={tut.id}
              onClick={() => setSelectedTut(tut)}
              className={`p-3.5 rounded-xl border cursor-pointer transition-all ${
                selectedTut.id === tut.id
                  ? 'bg-amber-950/40 border-amber-500 shadow-md ring-1 ring-amber-500'
                  : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-800/40'
              }`}
            >
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800 text-amber-400 font-bold uppercase">
                {tut.category}
              </span>
              <h3 className="font-mono text-xs font-bold text-white mt-1.5 line-clamp-1">
                {tut.title}
              </h3>
              <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                {tut.summary}
              </p>
            </div>
          ))}
        </div>

        {/* Right: Tutorial Content */}
        <div className="lg:col-span-2 bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6 shadow-xl">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <div>
              <span className="text-xs font-mono font-bold text-amber-400 uppercase tracking-wider">
                Guided Practical Tutorial
              </span>
              <h2 className="font-display text-lg font-bold text-white mt-1">
                {selectedTut.title}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('simulator')}
              className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-mono text-xs font-bold transition-all shadow-md flex items-center space-x-1.5 cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Open Trainer Kit</span>
            </button>
          </div>

          <div className="space-y-4">
            {selectedTut.sections.map((sec, idx) => (
              <div key={idx} className="p-4 rounded-xl bg-slate-950/40 border border-slate-800 space-y-2">
                <h3 className="font-display text-sm font-bold text-blue-300">
                  {sec.heading}
                </h3>
                <p className="text-xs text-slate-300 font-sans leading-relaxed">
                  {sec.content}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

import React, { useState } from 'react';
import { Navbar, NavTab } from './components/Navbar';
import { TrainerKit } from './components/trainer/TrainerKit';
import { DashboardView } from './components/views/DashboardView';
import { CombinationalView } from './components/views/CombinationalView';
import { SequentialView } from './components/views/SequentialView';
import { TutorialsView } from './components/views/TutorialsView';
import { ICLibraryView } from './components/views/ICLibraryView';
import { SavedCircuitsView } from './components/views/SavedCircuitsView';
import { StudyMaterialsView } from './components/views/StudyMaterialsView';
import { SettingsView } from './components/views/SettingsView';
import { DatasheetModal } from './components/modals/DatasheetModal';
import { COMBINATIONAL_EXPERIMENTS, SEQUENTIAL_EXPERIMENTS } from './data/experiments';
import { CircuitExperiment, Wire } from './types/circuit';
import { SavedCircuitItem } from './components/modals/SaveLoadModal';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<NavTab>('simulator');
  const [circuitToLoad, setCircuitToLoad] = useState<SavedCircuitItem | null>(null);
  const [standaloneDatasheetIC, setStandaloneDatasheetIC] = useState<string | null>(null);

  // Helper to load an experiment circuit and switch to simulator
  const handleLoadExperiment = (exp: CircuitExperiment) => {
    if (exp.prebuiltCircuit) {
      const wiresWithIds: Wire[] = exp.prebuiltCircuit.wires.map((w, idx) => ({
        id: `exp_wire_${Date.now()}_${idx}`,
        from: w.from,
        to: w.to,
        color: w.color
      }));

      const savedItem: SavedCircuitItem = {
        id: `exp_${exp.id}`,
        name: exp.title,
        description: exp.objective,
        timestamp: Date.now(),
        icPlacements: exp.prebuiltCircuit.icPlacements,
        wires: wiresWithIds,
        inputSwitches: exp.prebuiltCircuit.initialInputs || Array(16).fill(false),
        clockFrequency: 1
      };

      setCircuitToLoad(savedItem);
      setActiveTab('simulator');
    }
  };

  const handleLaunchExperimentById = (expId: string, category: 'combinational' | 'sequential') => {
    const list = category === 'sequential' ? SEQUENTIAL_EXPERIMENTS : COMBINATIONAL_EXPERIMENTS;
    const found = list.find((e) => e.id === expId);
    if (found) {
      handleLoadExperiment(found);
    }
  };

  return (
    <div className="min-h-screen bg-[#0b0f17] text-slate-100 flex flex-col font-sans">
      {/* Navigation Header */}
      <Navbar activeTab={activeTab} onSelectTab={setActiveTab} />

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-6 overflow-y-auto">
        {activeTab === 'dashboard' && (
          <DashboardView
            onNavigate={setActiveTab}
            onLaunchExperiment={handleLaunchExperimentById}
          />
        )}

        {activeTab === 'simulator' && (
          <TrainerKit
            initialCircuit={circuitToLoad}
            onClearInitialCircuit={() => setCircuitToLoad(null)}
          />
        )}

        {activeTab === 'combinational' && (
          <CombinationalView onLoadExperiment={handleLoadExperiment} />
        )}

        {activeTab === 'sequential' && (
          <SequentialView onLoadExperiment={handleLoadExperiment} />
        )}

        {activeTab === 'tutorials' && (
          <TutorialsView onNavigate={setActiveTab} />
        )}

        {activeTab === 'ic-library' && (
          <ICLibraryView
            onSelectICForDatasheet={(icId) => setStandaloneDatasheetIC(icId)}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'saved-circuits' && (
          <SavedCircuitsView
            onLoadCircuitAndOpen={(item) => {
              setCircuitToLoad(item);
              setActiveTab('simulator');
            }}
            onNavigate={setActiveTab}
          />
        )}

        {activeTab === 'study-materials' && <StudyMaterialsView />}

        {activeTab === 'settings' && <SettingsView />}
      </main>

      {/* Standalone Datasheet Modal */}
      {standaloneDatasheetIC && (
        <DatasheetModal
          isOpen={Boolean(standaloneDatasheetIC)}
          onClose={() => setStandaloneDatasheetIC(null)}
          initialICId={standaloneDatasheetIC}
        />
      )}
    </div>
  );
};

export default App;

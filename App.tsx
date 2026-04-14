import { useState, useEffect } from 'react';
import { WelcomeScreen } from './components/WelcomeScreen';
import { DecisionTypeScreen } from './components/DecisionTypeScreen';
import { VariableSelectionScreen } from './components/VariableSelectionScreen';
import { PairwiseComparisonScreen } from './components/PairwiseComparisonScreen';
import { WeightsSummaryScreen } from './components/WeightsSummaryScreen';
import { RatingMatrixScreen } from './components/RatingMatrixScreen';
import { ResultsScreen } from './components/ResultsScreen';
import { AutoSaveIndicator } from './components/AutoSaveIndicator';
import { DashboardScreen, CompletedDecision } from './components/DashboardScreen';
import { DecisionDetailScreen } from './components/DecisionDetailScreen';

export type DecisionVariable = {
  id: string;
  name: string;
  description: string;
  userDefinition?: string;
  weight?: number;
};

export type DecisionOption = {
  id: string;
  name: string;
  ratings: { [variableId: string]: number }; // 3, 7, or 10
};

export type Decision = {
  id: string;
  type: string;
  typeName: string;
  variables: DecisionVariable[];
  options: DecisionOption[];
  pairwiseComparisons?: { [key: string]: string }; // "var1-var2": "var1" or "var2"
};

type Screen = 
  | 'welcome'
  | 'dashboard'
  | 'decision-detail'
  | 'decision-type'
  | 'variable-selection'
  | 'pairwise-comparison'
  | 'weights-summary'
  | 'rating-matrix'
  | 'results';

type SavedProgress = {
  screen: Screen;
  decision: Decision;
  timestamp: number;
};

const STORAGE_KEY = 'decidewise_progress';

export default function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('welcome');
  const [decision, setDecision] = useState<Decision>({
    id: '',
    type: '',
    typeName: '',
    variables: [],
    options: [],
    pairwiseComparisons: {},
  });
  const [hasSavedProgress, setHasSavedProgress] = useState(false);
  const [viewingDecision, setViewingDecision] = useState<CompletedDecision | null>(null);

  // Load saved progress on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const progress: SavedProgress = JSON.parse(saved);
        // Check if saved progress is less than 7 days old
        const daysSinceLastSave = (Date.now() - progress.timestamp) / (1000 * 60 * 60 * 24);
        if (daysSinceLastSave < 7) {
          setHasSavedProgress(true);
        } else {
          // Clear old progress
          localStorage.removeItem(STORAGE_KEY);
        }
      }
    } catch (error) {
      console.error('Error loading saved progress:', error);
    }
  }, []);

  // Auto-save progress whenever decision or screen changes
  useEffect(() => {
    if (decision.id && currentScreen !== 'welcome' && currentScreen !== 'results') {
      const progress: SavedProgress = {
        screen: currentScreen,
        decision,
        timestamp: Date.now(),
      };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
      } catch (error) {
        console.error('Error saving progress:', error);
      }
    }
  }, [decision, currentScreen]);

  const loadSavedProgress = () => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const progress: SavedProgress = JSON.parse(saved);
        setDecision(progress.decision);
        setCurrentScreen(progress.screen);
        setHasSavedProgress(false);
      }
    } catch (error) {
      console.error('Error loading saved progress:', error);
    }
  };

  const clearSavedProgress = () => {
    localStorage.removeItem(STORAGE_KEY);
    setHasSavedProgress(false);
  };

  const updateDecision = (updates: Partial<Decision>) => {
    setDecision(prev => ({ ...prev, ...updates }));
  };

  const startNewDecision = () => {
    clearSavedProgress();
    setDecision({
      id: '',
      type: '',
      typeName: '',
      variables: [],
      options: [],
      pairwiseComparisons: {},
    });
    setCurrentScreen('decision-type');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50">
      <AutoSaveIndicator trigger={decision.id ? JSON.stringify(decision) : null} />
      
      {currentScreen === 'welcome' && (
        <WelcomeScreen 
          onStart={startNewDecision}
          onResume={hasSavedProgress ? loadSavedProgress : undefined}
          onViewDashboard={() => setCurrentScreen('dashboard')}
        />
      )}
      
      {currentScreen === 'dashboard' && (
        <DashboardScreen
          onStartNew={startNewDecision}
          onViewDecision={(completed) => {
            setViewingDecision(completed);
            setCurrentScreen('decision-detail');
          }}
          onBack={() => setCurrentScreen('welcome')}
        />
      )}
      
      {currentScreen === 'decision-detail' && viewingDecision && (
        <DecisionDetailScreen
          completedDecision={viewingDecision}
          onBack={() => setCurrentScreen('dashboard')}
        />
      )}
      
      {currentScreen === 'decision-type' && (
        <DecisionTypeScreen
          onSelect={(type, typeName) => {
            updateDecision({ type, typeName, id: Date.now().toString() });
            setCurrentScreen('variable-selection');
          }}
          onBack={() => setCurrentScreen('welcome')}
        />
      )}
      
      {currentScreen === 'variable-selection' && (
        <VariableSelectionScreen
          decisionType={decision.type}
          selectedVariables={decision.variables}
          onContinue={(variables) => {
            updateDecision({ variables });
            setCurrentScreen('pairwise-comparison');
          }}
          onBack={() => setCurrentScreen('decision-type')}
        />
      )}
      
      {currentScreen === 'pairwise-comparison' && (
        <PairwiseComparisonScreen
          variables={decision.variables}
          onContinue={(variables, comparisons) => {
            updateDecision({ variables, pairwiseComparisons: comparisons });
            setCurrentScreen('weights-summary');
          }}
          onBack={() => setCurrentScreen('variable-selection')}
        />
      )}
      
      {currentScreen === 'weights-summary' && (
        <WeightsSummaryScreen
          variables={decision.variables}
          decisionType={decision.typeName}
          initialOptions={decision.options}
          onContinue={(options) => {
            updateDecision({ options });
            setCurrentScreen('rating-matrix');
          }}
          onBack={() => setCurrentScreen('pairwise-comparison')}
        />
      )}
      
      {currentScreen === 'rating-matrix' && (
        <RatingMatrixScreen
          variables={decision.variables}
          options={decision.options}
          onContinue={(options) => {
            updateDecision({ options });
            setCurrentScreen('results');
          }}
          onBack={() => setCurrentScreen('weights-summary')}
        />
      )}
      
      {currentScreen === 'results' && (
        <ResultsScreen
          decision={decision}
          onStartNew={() => {
            clearSavedProgress();
            setDecision({
              id: '',
              type: '',
              typeName: '',
              variables: [],
              options: [],
              pairwiseComparisons: {},
            });
            setCurrentScreen('welcome');
          }}
          onBack={() => setCurrentScreen('rating-matrix')}
          onViewDashboard={() => setCurrentScreen('dashboard')}
        />
      )}
    </div>
  );
}

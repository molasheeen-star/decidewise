import { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { ChevronLeft, Zap } from 'lucide-react';
import { DecisionVariable } from '../App';
import { Progress } from './ui/progress';
import { ProgressFooter } from './ProgressFooter';

type PairwiseComparisonScreenProps = {
  variables: DecisionVariable[];
  onContinue: (variables: DecisionVariable[], comparisons: { [key: string]: string }) => void;
  onBack: () => void;
};

type Comparison = {
  var1: DecisionVariable;
  var2: DecisionVariable;
  key: string;
};

export function PairwiseComparisonScreen({
  variables,
  onContinue,
  onBack
}: PairwiseComparisonScreenProps) {
  const [comparisons, setComparisons] = useState<Comparison[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [results, setResults] = useState<{ [key: string]: string }>({});

  useEffect(() => {
    const pairs: Comparison[] = [];
    for (let i = 0; i < variables.length; i++) {
      for (let j = i + 1; j < variables.length; j++) {
        pairs.push({
          var1: variables[i],
          var2: variables[j],
          key: `${variables[i].id}-${variables[j].id}`
        });
      }
    }
    setComparisons(pairs);
  }, [variables]);

  const currentComparison = comparisons[currentIndex];
  const progress = comparisons.length > 0 ? ((currentIndex + 1) / comparisons.length) * 100 : 0;

  const handleSelection = (selectedId: string) => {
    const newResults = {
      ...results,
      [currentComparison.key]: selectedId
    };
    setResults(newResults);

    setTimeout(() => {
      if (currentIndex < comparisons.length - 1) {
        setCurrentIndex(currentIndex + 1);
      } else {
        calculateWeights(newResults);
      }
    }, 300);
  };

  const calculateWeights = (finalResults: { [key: string]: string }) => {
    const scores: { [id: string]: number } = {};
    
    variables.forEach(v => {
      scores[v.id] = 0;
    });

    Object.values(finalResults).forEach(winnerId => {
      scores[winnerId]++;
    });

    const totalComparisons = comparisons.length;
    const variablesWithWeights = variables.map(v => ({
      ...v,
      weight: totalComparisons > 0 ? (scores[v.id] / totalComparisons) * 100 : 0
    }));

    const totalWeight = variablesWithWeights.reduce((sum, v) => sum + (v.weight || 0), 0);
    const normalizedVariables = variablesWithWeights.map(v => ({
      ...v,
      weight: totalWeight > 0 ? ((v.weight || 0) / totalWeight) * 100 : 0
    }));

    onContinue(normalizedVariables, finalResults);
  };

  if (!currentComparison) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  return (
    <div className="min-h-screen p-6 pb-32">
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Button
            variant="ghost"
            onClick={onBack}
            className="mb-4 -ml-2"
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back
          </Button>

          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-gray-600">
                Comparison {currentIndex + 1} of {comparisons.length}
              </span>
              <span className="text-indigo-600">{Math.round(progress)}%</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          <h1 className="text-indigo-950 mb-3">Quick question...</h1>
          <p className="text-gray-600 mb-2">
            If you could only prioritize one, which would you choose?
          </p>
          <p className="text-indigo-600">
            💭 Think: Which would you regret compromising on more?
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <motion.div
            key={`${currentComparison.key}-1`}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <Card
              className="p-6 cursor-pointer hover:shadow-2xl transition-all border-2 border-transparent hover:border-indigo-400 bg-gradient-to-br from-indigo-500 to-indigo-600 text-white h-full flex flex-col justify-between min-h-48"
              onClick={() => handleSelection(currentComparison.var1.id)}
            >
              <div>
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center mb-3">
                  <span className="text-white">A</span>
                </div>
                <h2 className="text-white mb-2">{currentComparison.var1.name}</h2>
                <p className="text-indigo-100 mb-3">{currentComparison.var1.description}</p>
              </div>
              {currentComparison.var1.userDefinition && (
                <div className="bg-white/10 rounded-lg p-3 backdrop-blur-sm">
                  <p className="text-indigo-100">
                    {currentComparison.var1.userDefinition}
                  </p>
                </div>
              )}
            </Card>
          </motion.div>

          <motion.div
            key={`${currentComparison.key}-2`}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
          >
            <Card
              className="p-6 cursor-pointer hover:shadow-2xl transition-all border-2 border-transparent hover:border-purple-400 bg-gradient-to-br from-purple-500 to-purple-600 text-white h-full flex flex-col justify-between min-h-48"
              onClick={() => handleSelection(currentComparison.var2.id)}
            >
              <div>
                <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center mb-3">
                  <span className="text-white">B</span>
                </div>
                <h2 className="text-white mb-2">{currentComparison.var2.name}</h2>
                <p className="text-purple-100 mb-3">{currentComparison.var2.description}</p>
              </div>
              {currentComparison.var2.userDefinition && (
                <div className="bg-white/10 rounded-lg p-3 backdrop-blur-sm">
                  <p className="text-purple-100">
                    {currentComparison.var2.userDefinition}
                  </p>
                </div>
              )}
            </Card>
          </motion.div>
        </div>

        <div className="mt-6 text-center">
          <p className="text-gray-500">Tap the option that matters more to you</p>
        </div>
        
        <ProgressFooter />
      </div>
    </div>
  );
}

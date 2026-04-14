import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';
import { ChevronLeft, TrendingUp, Plus, X } from 'lucide-react';
import { DecisionVariable, DecisionOption } from '../App';
import { Progress } from './ui/progress';
import { ProgressFooter } from './ProgressFooter';

type WeightsSummaryScreenProps = {
  variables: DecisionVariable[];
  decisionType: string;
  initialOptions?: DecisionOption[];
  onContinue: (options: DecisionOption[]) => void;
  onBack: () => void;
};

export function WeightsSummaryScreen({
  variables,
  decisionType,
  initialOptions = [],
  onContinue,
  onBack
}: WeightsSummaryScreenProps) {
  const [options, setOptions] = useState<DecisionOption[]>(initialOptions);
  const [newOptionName, setNewOptionName] = useState('');

  const sortedVariables = [...variables].sort((a, b) => (b.weight || 0) - (a.weight || 0));

  const addOption = () => {
    if (newOptionName.trim()) {
      setOptions([
        ...options,
        {
          id: Date.now().toString() + Math.random(),
          name: newOptionName.trim(),
          ratings: {}
        }
      ]);
      setNewOptionName('');
    }
  };

  const removeOption = (id: string) => {
    setOptions(options.filter(o => o.id !== id));
  };

  const getPlaceholder = () => {
    if (decisionType.toLowerCase().includes('car')) return 'e.g., Toyota Camry 2024';
    if (decisionType.toLowerCase().includes('job')) return 'e.g., Tech Co - Senior Dev';
    if (decisionType.toLowerCase().includes('home')) return 'e.g., Downtown Apartment';
    if (decisionType.toLowerCase().includes('business')) return 'e.g., Coffee Shop';
    return 'Enter option name...';
  };

  return (
    <div className="min-h-screen p-6 pb-32">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Button variant="ghost" onClick={onBack} className="mb-4 -ml-2">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back
          </Button>

          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-indigo-950">Here's what matters most</h1>
              <p className="text-gray-600">Based on your comparisons</p>
            </div>
          </div>
        </motion.div>

        <Card className="p-6 mb-8 bg-gradient-to-br from-indigo-50 to-purple-50">
          <h2 className="text-indigo-950 mb-4">Your Priority Ranking</h2>
          <div className="space-y-3">
            {sortedVariables.map((variable, index) => (
              <motion.div
                key={variable.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-lg p-4"
              >
                <div className="flex items-start gap-3 mb-2">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                    index === 0 ? 'bg-gradient-to-br from-yellow-400 to-orange-500 text-white' :
                    index === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-white' :
                    index === 2 ? 'bg-gradient-to-br from-orange-400 to-orange-600 text-white' :
                    'bg-gray-200 text-gray-700'
                  }`}>
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-gray-900">{variable.name}</h3>
                      <span className="text-indigo-600">{variable.weight?.toFixed(1)}%</span>
                    </div>
                    <Progress value={variable.weight || 0} className="h-2 mb-2" />
                    <p className="text-gray-600">{variable.description}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </Card>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="text-gray-900 mb-4">Now, add your options to compare</h2>
          
          <Card className="p-4 mb-4">
            <div className="flex gap-2">
              <Input
                value={newOptionName}
                onChange={(e) => setNewOptionName(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addOption()}
                placeholder={getPlaceholder()}
                className="flex-1"
              />
              <Button onClick={addOption} disabled={!newOptionName.trim()}>
                <Plus className="w-4 h-4 mr-2" />
                Add
              </Button>
            </div>
          </Card>

          <div className="space-y-2 mb-6">
            <AnimatePresence>
              {options.map((option, index) => (
                <motion.div
                  key={option.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="p-3 bg-white border-l-4 border-indigo-500">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center flex-shrink-0">
                          {index + 1}
                        </div>
                        <span className="text-gray-900">{option.name}</span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeOption(option.id)}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>

          {options.length === 0 && (
            <div className="text-center py-8 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
              <Plus className="w-8 h-8 text-gray-400 mx-auto mb-2" />
              <p className="text-gray-500">Add at least 2 options to compare</p>
            </div>
          )}
        </motion.div>

        <ProgressFooter />

        <div className="fixed bottom-0 left-0 right-0 p-6 bg-white border-t">
          <div className="max-w-3xl mx-auto">
            <Button
              onClick={() => onContinue(options)}
              disabled={options.length < 2}
              size="lg"
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
            >
              Rate {options.length} {options.length === 1 ? 'option' : 'options'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

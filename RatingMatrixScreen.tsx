import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { ChevronLeft, Info, Star } from 'lucide-react';
import { DecisionVariable, DecisionOption } from '../App';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from './ui/tooltip';
import { ProgressFooter } from './ProgressFooter';

type RatingMatrixScreenProps = {
  variables: DecisionVariable[];
  options: DecisionOption[];
  onContinue: (options: DecisionOption[]) => void;
  onBack: () => void;
};

const ratingOptions = [
  { label: 'Poor', value: 3, color: 'border-red-200 bg-red-50 hover:bg-red-100', selectedColor: 'border-red-500 bg-red-100', textColor: 'text-red-700', emoji: '😟' },
  { label: 'Average', value: 7, color: 'border-amber-200 bg-amber-50 hover:bg-amber-100', selectedColor: 'border-amber-500 bg-amber-100', textColor: 'text-amber-700', emoji: '😐' },
  { label: 'Excellent', value: 10, color: 'border-green-200 bg-green-50 hover:bg-green-100', selectedColor: 'border-green-500 bg-green-100', textColor: 'text-green-700', emoji: '😊' }
];

export function RatingMatrixScreen({
  variables,
  options,
  onContinue,
  onBack
}: RatingMatrixScreenProps) {
  const [updatedOptions, setUpdatedOptions] = useState<DecisionOption[]>(options);

  const setRating = (optionId: string, variableId: string, value: number) => {
    setUpdatedOptions(prev => 
      prev.map(option => 
        option.id === optionId
          ? { ...option, ratings: { ...option.ratings, [variableId]: value } }
          : option
      )
    );
  };

  const getRating = (optionId: string, variableId: string): number | undefined => {
    return updatedOptions.find(o => o.id === optionId)?.ratings[variableId];
  };

  const allRated = updatedOptions.every(option => 
    variables.every(variable => option.ratings[variable.id] !== undefined)
  );

  const totalRatings = options.length * variables.length;
  const completedRatings = updatedOptions.reduce((sum, option) => 
    sum + Object.keys(option.ratings).length, 0
  );

  return (
    <div className="min-h-screen p-6 pb-32">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Button variant="ghost" onClick={onBack} className="mb-4 -ml-2">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back
          </Button>

          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-indigo-950 mb-2">Rate your options</h1>
              <p className="text-gray-600">
                How does each option perform on each criterion?
              </p>
            </div>
            <Card className="p-4 bg-gradient-to-r from-indigo-500 to-purple-500 text-white">
              <div className="text-center">
                <p className="text-white/90 mb-1">Progress</p>
                <p className="text-2xl">{completedRatings} / {totalRatings}</p>
                <div className="w-32 h-1.5 bg-white/30 rounded-full overflow-hidden mt-2">
                  <div 
                    className="h-full bg-white transition-all duration-500"
                    style={{ width: `${(completedRatings / totalRatings) * 100}%` }}
                  />
                </div>
              </div>
            </Card>
          </div>

          <Card className="p-4 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200 mb-6">
            <div className="flex items-start gap-3">
              <Info className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <div className="flex gap-6 items-center mb-2">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">😟</span>
                    <span className="text-blue-900"><strong>Poor (3)</strong> - Below expectations</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">😐</span>
                    <span className="text-blue-900"><strong>Average (7)</strong> - Meets requirements</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">😊</span>
                    <span className="text-blue-900"><strong>Excellent (10)</strong> - Exceeds expectations</span>
                  </div>
                </div>
                <p className="text-blue-700">
                  Refer to your definitions for each criterion to guide your ratings
                </p>
              </div>
            </div>
          </Card>
        </motion.div>

        <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
          <div className="min-w-max bg-white">
            {/* Header Row - Options */}
            <div className="flex border-b border-gray-200 bg-gray-50 sticky top-0 z-10">
              <div className="w-72 flex-shrink-0 p-4 border-r border-gray-200">
                <p className="text-gray-500 uppercase tracking-wide">Criteria</p>
              </div>
              {updatedOptions.map((option, index) => (
                <motion.div
                  key={option.id}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="w-80 flex-shrink-0 p-4 border-r border-gray-200 last:border-r-0"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full flex items-center justify-center flex-shrink-0">
                      <span className="text-white">{index + 1}</span>
                    </div>
                    <div>
                      <h3 className="text-gray-900">{option.name}</h3>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Variable Rows */}
            {variables.map((variable, variableIndex) => (
              <motion.div
                key={variable.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: variableIndex * 0.1 }}
                className="flex border-b border-gray-200 last:border-b-0 hover:bg-gray-50 transition-colors"
              >
                {/* Variable Info */}
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <div className="w-72 flex-shrink-0 p-4 border-r border-gray-200">
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1">
                            <h3 className="text-gray-900 mb-1">{variable.name}</h3>
                            <p className="text-gray-500">{variable.description}</p>
                            {variable.userDefinition && (
                              <p className="text-indigo-600 mt-2 text-sm italic">
                                "{variable.userDefinition}"
                              </p>
                            )}
                          </div>
                          <div className="flex items-center gap-1 px-2 py-1 bg-indigo-100 text-indigo-700 rounded-full flex-shrink-0">
                            <Star className="w-3 h-3 fill-current" />
                            <span className="text-sm">{variable.weight?.toFixed(0)}%</span>
                          </div>
                        </div>
                      </div>
                    </TooltipTrigger>
                    <TooltipContent side="right" className="max-w-xs">
                      <p className="mb-1">{variable.description}</p>
                      {variable.userDefinition && (
                        <p className="text-indigo-600">Your definition: {variable.userDefinition}</p>
                      )}
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>

                {/* Rating Cells */}
                {updatedOptions.map((option) => {
                  const currentRating = getRating(option.id, variable.id);
                  const selectedOption = ratingOptions.find(r => r.value === currentRating);
                  
                  return (
                    <div key={option.id} className="w-80 flex-shrink-0 p-4 border-r border-gray-200 last:border-r-0">
                      <div className="flex gap-2">
                        {ratingOptions.map((rating) => (
                          <button
                            key={rating.value}
                            onClick={() => setRating(option.id, variable.id, rating.value)}
                            className={`flex-1 py-3 px-2 rounded-lg border-2 transition-all ${
                              currentRating === rating.value
                                ? rating.selectedColor + ' shadow-md scale-105'
                                : rating.color
                            }`}
                            title={rating.label}
                          >
                            <div className="text-center">
                              <div className="text-2xl mb-1">{rating.emoji}</div>
                              <div className={`text-sm ${currentRating === rating.value ? rating.textColor : 'text-gray-500'}`}>
                                {rating.value}
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </motion.div>
            ))}
          </div>
        </div>

        <AnimatePresence>
          {!allRated && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-6 bg-amber-50 border-2 border-amber-200 rounded-lg p-4"
            >
              <p className="text-amber-900 flex items-center gap-2">
                <span className="text-xl">⚠️</span>
                <span>Please rate all options on all criteria to continue</span>
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        <ProgressFooter />

        <div className="fixed bottom-0 left-0 right-0 p-6 bg-white border-t">
          <div className="max-w-7xl mx-auto">
            <Button
              onClick={() => onContinue(updatedOptions)}
              disabled={!allRated}
              size="lg"
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50"
            >
              {allRated ? 'See Results' : `Rate ${totalRatings - completedRatings} more to continue`}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

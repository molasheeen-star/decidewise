import { useMemo } from 'react';
import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Trophy, Calendar, ChevronLeft, Star, TrendingUp } from 'lucide-react';
import { CompletedDecision } from './DashboardScreen';
import { Progress } from './ui/progress';

type DecisionDetailScreenProps = {
  completedDecision: CompletedDecision;
  onBack: () => void;
};

type ScoredOption = {
  id: string;
  name: string;
  totalScore: number;
  maxPossibleScore: number;
  percentageScore: number;
  breakdown: {
    variableId: string;
    variableName: string;
    weight: number;
    rating: number;
    weightedScore: number;
  }[];
};

export function DecisionDetailScreen({ completedDecision, onBack }: DecisionDetailScreenProps) {
  const { decision } = completedDecision;

  const scoredOptions = useMemo(() => {
    const results: ScoredOption[] = decision.options.map(option => {
      const breakdown = decision.variables.map(variable => {
        const weight = variable.weight || 0;
        const rating = option.ratings[variable.id] || 0;
        const weightedScore = (rating * weight) / 100;
        
        return {
          variableId: variable.id,
          variableName: variable.name,
          weight,
          rating,
          weightedScore
        };
      });

      const totalScore = breakdown.reduce((sum, b) => sum + b.weightedScore, 0);
      const maxPossibleScore = decision.variables.reduce((sum, v) => sum + ((v.weight || 0) * 10) / 100, 0);
      const percentageScore = maxPossibleScore > 0 ? (totalScore / maxPossibleScore) * 100 : 0;

      return {
        id: option.id,
        name: option.name,
        totalScore,
        maxPossibleScore,
        percentageScore,
        breakdown
      };
    });

    return results.sort((a, b) => b.totalScore - a.totalScore);
  }, [decision]);

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleDateString('en-US', { 
      weekday: 'long',
      year: 'numeric', 
      month: 'long', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getRatingLabel = (rating: number) => {
    if (rating === 10) return 'Excellent';
    if (rating === 7) return 'Average';
    if (rating === 3) return 'Poor';
    return rating.toString();
  };

  const getRatingColor = (rating: number) => {
    if (rating === 10) return 'text-green-600';
    if (rating === 7) return 'text-amber-600';
    if (rating === 3) return 'text-red-600';
    return 'text-gray-600';
  };

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Button variant="ghost" onClick={onBack} className="mb-4 -ml-2">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Dashboard
          </Button>

          <div className="mb-6">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center">
                <Trophy className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-indigo-950">{completedDecision.title}</h1>
                <div className="flex items-center gap-2 text-gray-500">
                  <Calendar className="w-4 h-4" />
                  <span>{formatDate(completedDecision.completedAt)}</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Winner Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-8"
        >
          <Card className="p-8 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 border-2 border-indigo-200">
            <div className="flex items-center gap-4 mb-4">
              <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
                <Trophy className="w-8 h-8 text-white" />
              </div>
              <div>
                <p className="text-indigo-600 mb-1">Recommended Choice</p>
                <h2 className="text-indigo-950">{scoredOptions[0].name}</h2>
              </div>
            </div>
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-700">Overall Score</span>
                <span className="text-indigo-950">{scoredOptions[0].percentageScore.toFixed(1)}%</span>
              </div>
              <Progress value={scoredOptions[0].percentageScore} className="h-3" />
            </div>
            <p className="text-gray-600">
              This option scored the highest based on your weighted criteria.
            </p>
          </Card>
        </motion.div>

        {/* All Options Rankings */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mb-8"
        >
          <h2 className="text-indigo-950 mb-4">Complete Rankings</h2>
          <div className="space-y-4">
            {scoredOptions.map((option, index) => (
              <Card key={option.id} className={`p-6 ${index === 0 ? 'border-2 border-indigo-300 shadow-lg' : ''}`}>
                <div className="flex items-center gap-4 mb-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                    index === 0 ? 'bg-gradient-to-br from-yellow-400 to-orange-500' :
                    index === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400' :
                    index === 2 ? 'bg-gradient-to-br from-orange-300 to-orange-400' :
                    'bg-gray-200'
                  }`}>
                    <span className={index < 3 ? 'text-white' : 'text-gray-600'}>
                      {index + 1}
                    </span>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-gray-900 mb-1">{option.name}</h3>
                    <div className="flex items-center gap-4">
                      <Progress value={option.percentageScore} className="flex-1 h-2" />
                      <span className="text-gray-700 min-w-[60px] text-right">
                        {option.percentageScore.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>

                {/* Breakdown */}
                <div className="space-y-2">
                  {option.breakdown.map((item) => (
                    <div key={item.variableId} className="flex items-center gap-3 text-sm">
                      <div className="flex items-center gap-2 flex-1">
                        <Star className="w-3 h-3 text-indigo-500 fill-indigo-500" />
                        <span className="text-gray-700">{item.variableName}</span>
                        <span className="text-gray-400">({item.weight.toFixed(0)}%)</span>
                      </div>
                      <span className={`min-w-[80px] text-right ${getRatingColor(item.rating)}`}>
                        {getRatingLabel(item.rating)}
                      </span>
                      <span className="text-gray-900 min-w-[60px] text-right">
                        {item.weightedScore.toFixed(2)}
                      </span>
                    </div>
                  ))}
                  <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                    <span className="text-gray-700">Total Score</span>
                    <span className="text-indigo-950">{option.totalScore.toFixed(2)} / {option.maxPossibleScore.toFixed(2)}</span>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </motion.div>

        {/* Criteria Weights */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <h2 className="text-indigo-950 mb-4">Decision Criteria</h2>
          <Card className="p-6">
            <div className="space-y-4">
              {decision.variables.map((variable) => (
                <div key={variable.id} className="pb-4 border-b border-gray-200 last:border-b-0 last:pb-0">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <div className="flex-1">
                      <h3 className="text-gray-900 mb-1">{variable.name}</h3>
                      <p className="text-gray-600">{variable.description}</p>
                      {variable.userDefinition && (
                        <p className="text-indigo-600 mt-2 italic">
                          Your definition: "{variable.userDefinition}"
                        </p>
                      )}
                    </div>
                    <div className="flex items-center gap-1 px-3 py-1 bg-indigo-100 text-indigo-700 rounded-full flex-shrink-0">
                      <Star className="w-3 h-3 fill-current" />
                      <span>{variable.weight?.toFixed(0)}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}

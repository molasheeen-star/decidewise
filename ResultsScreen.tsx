import { useMemo, useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Trophy, TrendingUp, Sparkles, RotateCcw, ChevronLeft, Save, LayoutDashboard } from 'lucide-react';
import { Decision } from '../App';
import { Progress } from './ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from './ui/dialog';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { saveCompletedDecision, CompletedDecision } from './DashboardScreen';

type ResultsScreenProps = {
  decision: Decision;
  onStartNew: () => void;
  onBack: () => void;
  onViewDashboard: () => void;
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

export function ResultsScreen({ decision, onStartNew, onBack, onViewDashboard }: ResultsScreenProps) {
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [decisionTitle, setDecisionTitle] = useState('');
  const [isSaved, setIsSaved] = useState(false);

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

  const winner = scoredOptions[0];
  const topReasons = winner.breakdown
    .sort((a, b) => b.weightedScore - a.weightedScore)
    .slice(0, 3);

  useEffect(() => {
    // Auto-generate a default title
    setDecisionTitle(`${decision.typeName || 'Decision'} - ${new Date().toLocaleDateString()}`);
  }, [decision.typeName]);

  const handleSaveDecision = () => {
    if (!decisionTitle.trim()) return;

    const completedDecision: CompletedDecision = {
      id: Date.now().toString(),
      title: decisionTitle.trim(),
      completedAt: Date.now(),
      decision,
      winnerName: winner.name,
      winnerScore: winner.percentageScore,
    };

    saveCompletedDecision(completedDecision);
    setIsSaved(true);
    setShowSaveDialog(false);
  };

  const generateInsight = () => {
    const topReason = topReasons[0];
    const scoreDifference = scoredOptions.length > 1 
      ? ((winner.percentageScore - scoredOptions[1].percentageScore)).toFixed(1)
      : '0';

    return `Based on your priorities, ${winner.name} is your best choice. It scored ${winner.percentageScore.toFixed(1)}% overall${
      scoredOptions.length > 1 ? `, outperforming the next option by ${scoreDifference}%` : ''
    }. The most significant factor in this recommendation is ${topReason.variableName.toLowerCase()}, which accounts for ${topReason.weight.toFixed(1)}% of your decision criteria and where this option ${
      topReason.rating === 10 ? 'excels' : topReason.rating === 7 ? 'performs adequately' : 'falls short'
    }.`;
  };

  return (
    <div className="min-h-screen p-6 pb-24">
      <div className="max-w-3xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Button variant="ghost" onClick={onBack} className="mb-4 -ml-2">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Ratings
          </Button>
          
          <div className="text-center mb-6">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
              className="w-20 h-20 mx-auto bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center shadow-xl mb-4"
            >
              <Trophy className="w-10 h-10 text-white" />
            </motion.div>
            <h1 className="text-indigo-950 mb-2">Your Best Choice</h1>
            <p className="text-gray-600">Based on systematic analysis of your priorities</p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="p-8 mb-6 bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 border-2 border-indigo-200">
            <div className="flex items-center gap-3 mb-4">
              <Sparkles className="w-6 h-6 text-indigo-600" />
              <h2 className="text-indigo-950">{winner.name}</h2>
            </div>
            
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-gray-700">Overall Score</span>
                <span className="text-indigo-600">{winner.percentageScore.toFixed(1)}%</span>
              </div>
              <Progress value={winner.percentageScore} className="h-3" />
            </div>

            <div className="bg-white rounded-lg p-4 mb-4">
              <p className="text-gray-700 leading-relaxed">{generateInsight()}</p>
            </div>

            <div className="space-y-2">
              <h3 className="text-gray-900">Top Factors</h3>
              {topReasons.map((reason, index) => (
                <div key={reason.variableId} className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center flex-shrink-0">
                    {index + 1}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-gray-700">{reason.variableName}</span>
                      <span className="text-indigo-600">{reason.weightedScore.toFixed(2)}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-600">
                      <span>Weight: {reason.weight.toFixed(1)}%</span>
                      <span>•</span>
                      <span>Rating: {reason.rating}/10</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="mb-6"
        >
          <h2 className="text-gray-900 mb-4">All Options Compared</h2>
          <div className="space-y-3">
            {scoredOptions.map((option, index) => (
              <Card
                key={option.id}
                className={`p-4 ${index === 0 ? 'border-2 border-green-400 bg-green-50' : ''}`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                      index === 0 ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-600'
                    }`}>
                      {index + 1}
                    </div>
                    <h3 className="text-gray-900">{option.name}</h3>
                  </div>
                  <span className={`${index === 0 ? 'text-green-600' : 'text-gray-600'}`}>
                    {option.percentageScore.toFixed(1)}%
                  </span>
                </div>
                <Progress value={option.percentageScore} className="h-2 mb-3" />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {option.breakdown.map(item => (
                    <div key={item.variableId} className="flex items-center justify-between text-gray-600 bg-white rounded px-3 py-2">
                      <span>{item.variableName}</span>
                      <span>{item.weightedScore.toFixed(2)}</span>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mb-6"
        >
          <Card className="p-6 bg-gradient-to-r from-blue-50 to-indigo-50 border-blue-200">
            <div className="flex items-start gap-3">
              <TrendingUp className="w-6 h-6 text-blue-600 flex-shrink-0 mt-1" />
              <div>
                <h3 className="text-blue-900 mb-2">Understanding Your Results</h3>
                <p className="text-blue-800 mb-2">
                  Each option was scored based on how well it meets your criteria, weighted by the importance you assigned through pairwise comparison.
                </p>
                <ul className="space-y-1 text-blue-700">
                  <li>• Excellent ratings (10 pts) indicate the option exceeds expectations</li>
                  <li>• Average ratings (7 pts) mean it meets basic requirements</li>
                  <li>• Poor ratings (3 pts) show it falls short of your needs</li>
                </ul>
              </div>
            </div>
          </Card>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {!isSaved ? (
            <Button
              onClick={() => setShowSaveDialog(true)}
              size="lg"
              variant="outline"
              className="border-indigo-200 text-indigo-700 hover:bg-indigo-50"
            >
              <Save className="w-4 h-4 mr-2" />
              Save Decision
            </Button>
          ) : (
            <Button
              onClick={onViewDashboard}
              size="lg"
              variant="outline"
              className="border-green-200 text-green-700 hover:bg-green-50"
            >
              <LayoutDashboard className="w-4 h-4 mr-2" />
              View Dashboard
            </Button>
          )}
          <Button
            onClick={onStartNew}
            size="lg"
            className="md:col-span-2 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Start New Decision
          </Button>
        </div>
      </div>

      {/* Save Dialog */}
      <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save Your Decision</DialogTitle>
            <DialogDescription>
              Give this decision a name so you can easily find it later in your dashboard.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4">
            <Label htmlFor="decision-title" className="text-gray-700 mb-2 block">
              Decision Name
            </Label>
            <Input
              id="decision-title"
              value={decisionTitle}
              onChange={(e) => setDecisionTitle(e.target.value)}
              placeholder="e.g., Summer Vacation Destination"
              className="w-full"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && decisionTitle.trim()) {
                  handleSaveDecision();
                }
              }}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSaveDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSaveDecision}
              disabled={!decisionTitle.trim()}
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
            >
              <Save className="w-4 h-4 mr-2" />
              Save
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

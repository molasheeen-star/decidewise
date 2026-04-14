import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Trophy, Calendar, TrendingUp, Plus, Trash2, Eye, ChevronLeft } from 'lucide-react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from './ui/alert-dialog';
import { Decision } from '../App';

export type CompletedDecision = {
  id: string;
  title: string;
  completedAt: number;
  decision: Decision;
  winnerName: string;
  winnerScore: number;
};

type DashboardScreenProps = {
  onStartNew: () => void;
  onViewDecision: (completedDecision: CompletedDecision) => void;
  onBack: () => void;
};

const COMPLETED_DECISIONS_KEY = 'decidewise_completed_decisions';

export function DashboardScreen({ onStartNew, onViewDecision, onBack }: DashboardScreenProps) {
  const [completedDecisions, setCompletedDecisions] = useState<CompletedDecision[]>([]);

  useEffect(() => {
    loadCompletedDecisions();
  }, []);

  const loadCompletedDecisions = () => {
    try {
      const saved = localStorage.getItem(COMPLETED_DECISIONS_KEY);
      if (saved) {
        const decisions: CompletedDecision[] = JSON.parse(saved);
        // Sort by completion date (newest first)
        decisions.sort((a, b) => b.completedAt - a.completedAt);
        setCompletedDecisions(decisions);
      }
    } catch (error) {
      console.error('Error loading completed decisions:', error);
    }
  };

  const deleteDecision = (id: string) => {
    try {
      const filtered = completedDecisions.filter(d => d.id !== id);
      localStorage.setItem(COMPLETED_DECISIONS_KEY, JSON.stringify(filtered));
      setCompletedDecisions(filtered);
    } catch (error) {
      console.error('Error deleting decision:', error);
    }
  };

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) {
      return 'Today';
    } else if (diffDays === 1) {
      return 'Yesterday';
    } else if (diffDays < 7) {
      return `${diffDays} days ago`;
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
    }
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
            Back
          </Button>

          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-indigo-950 mb-2">My Decisions</h1>
              <p className="text-gray-600">
                Review your past decisions and insights
              </p>
            </div>
            <Button
              onClick={onStartNew}
              size="lg"
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Decision
            </Button>
          </div>
        </motion.div>

        {completedDecisions.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-16"
          >
            <div className="w-20 h-20 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Trophy className="w-10 h-10 text-indigo-600" />
            </div>
            <h2 className="text-gray-900 mb-3">No decisions yet</h2>
            <p className="text-gray-600 mb-6 max-w-md mx-auto">
              Complete your first decision to see it here. Your decision history will help you track your choices over time.
            </p>
            <Button
              onClick={onStartNew}
              size="lg"
              className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
            >
              <Plus className="w-4 h-4 mr-2" />
              Start Your First Decision
            </Button>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <AnimatePresence mode="popLayout">
              {completedDecisions.map((completed, index) => (
                <motion.div
                  key={completed.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <Card className="p-6 hover:shadow-lg transition-all border-2 border-transparent hover:border-indigo-200 group">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center">
                            <Trophy className="w-4 h-4 text-white" />
                          </div>
                          <h3 className="text-gray-900 line-clamp-1">{completed.title}</h3>
                        </div>
                        <div className="flex items-center gap-2 text-gray-500">
                          <Calendar className="w-3 h-3" />
                          <span className="text-sm">{formatDate(completed.completedAt)}</span>
                        </div>
                      </div>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="opacity-0 group-hover:opacity-100 transition-opacity -mt-2 -mr-2"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete decision?</AlertDialogTitle>
                            <AlertDialogDescription>
                              This will permanently delete "{completed.title}". This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => deleteDecision(completed.id)}
                              className="bg-red-600 hover:bg-red-700"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>

                    <div className="mb-4">
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingUp className="w-4 h-4 text-indigo-600" />
                        <p className="text-gray-700">Winner: <strong>{completed.winnerName}</strong></p>
                      </div>
                      <div className="w-full h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-indigo-500 to-purple-500"
                          style={{ width: `${completed.winnerScore}%` }}
                        />
                      </div>
                      <p className="text-sm text-gray-500 mt-1">{completed.winnerScore.toFixed(0)}% score</p>
                    </div>

                    <div className="flex items-center gap-2 text-sm text-gray-500 mb-4">
                      <span>{completed.decision.options.length} options</span>
                      <span>•</span>
                      <span>{completed.decision.variables.length} criteria</span>
                    </div>

                    <Button
                      onClick={() => onViewDecision(completed)}
                      variant="outline"
                      className="w-full border-indigo-200 text-indigo-700 hover:bg-indigo-50"
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      View Details
                    </Button>
                  </Card>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}

export function saveCompletedDecision(completed: CompletedDecision) {
  try {
    const saved = localStorage.getItem(COMPLETED_DECISIONS_KEY);
    const decisions: CompletedDecision[] = saved ? JSON.parse(saved) : [];
    
    // Add new decision at the beginning
    decisions.unshift(completed);
    
    // Keep only last 50 decisions
    if (decisions.length > 50) {
      decisions.length = 50;
    }
    
    localStorage.setItem(COMPLETED_DECISIONS_KEY, JSON.stringify(decisions));
  } catch (error) {
    console.error('Error saving completed decision:', error);
  }
}

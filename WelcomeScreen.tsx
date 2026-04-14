import { useState } from 'react';
import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Sparkles, Brain, Target, PlayCircle, AlertTriangle, LayoutDashboard } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from './ui/alert-dialog';

type WelcomeScreenProps = {
  onStart: () => void;
  onResume?: () => void;
  onViewDashboard: () => void;
};

export function WelcomeScreen({ onStart, onResume, onViewDashboard }: WelcomeScreenProps) {
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);

  const handleStartClick = () => {
    if (onResume) {
      setShowConfirmDialog(true);
    } else {
      onStart();
    }
  };

  const confirmStart = () => {
    setShowConfirmDialog(false);
    onStart();
  };
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="max-w-md w-full text-center space-y-8"
      >
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
          className="w-24 h-24 mx-auto bg-gradient-to-br from-indigo-500 to-purple-600 rounded-3xl flex items-center justify-center shadow-lg"
        >
          <Brain className="w-12 h-12 text-white" />
        </motion.div>

        <div className="space-y-4">
          <h1 className="text-indigo-950">DecideWise</h1>
          <p className="text-gray-600">
            Stop overthinking. Make confident decisions through systematic analysis.
          </p>
        </div>

        <div className="space-y-4 pt-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="flex items-start gap-3 text-left"
          >
            <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center flex-shrink-0">
              <Target className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h3 className="text-gray-900">Define What Matters</h3>
              <p className="text-gray-600">Identify the criteria that truly matter to you</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5 }}
            className="flex items-start gap-3 text-left"
          >
            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center flex-shrink-0">
              <Brain className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="text-gray-900">Systematic Comparison</h3>
              <p className="text-gray-600">Use proven frameworks to rank your priorities</p>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
            className="flex items-start gap-3 text-left"
          >
            <div className="w-10 h-10 bg-pink-100 rounded-full flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-5 h-5 text-pink-600" />
            </div>
            <div>
              <h3 className="text-gray-900">Clear Recommendation</h3>
              <p className="text-gray-600">Get data-driven insights for your best choice</p>
            </div>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="pt-4 space-y-3"
        >
          {onResume && (
            <Button
              onClick={onResume}
              size="lg"
              className="w-full bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
            >
              <PlayCircle className="w-5 h-5 mr-2" />
              Resume Saved Progress
            </Button>
          )}
          <Button
            onClick={handleStartClick}
            size="lg"
            variant={onResume ? "outline" : "default"}
            className={onResume ? "w-full" : "w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"}
          >
            Start New Decision
          </Button>
          <Button
            onClick={onViewDashboard}
            size="lg"
            variant="outline"
            className="w-full border-indigo-200 text-indigo-700 hover:bg-indigo-50"
          >
            <LayoutDashboard className="w-5 h-5 mr-2" />
            View Past Decisions
          </Button>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="text-gray-500"
        >
          Your path from confusion to clarity starts here
        </motion.p>
      </motion.div>

      <AlertDialog open={showConfirmDialog} onOpenChange={setShowConfirmDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-500" />
              Start a new decision?
            </AlertDialogTitle>
            <AlertDialogDescription>
              You have saved progress from a previous decision. Starting a new decision will replace your saved progress. Are you sure you want to continue?
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmStart} className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700">
              Start New
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

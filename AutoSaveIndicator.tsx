import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Check, Cloud } from 'lucide-react';

type AutoSaveIndicatorProps = {
  trigger: any; // Will re-trigger when this value changes
};

export function AutoSaveIndicator({ trigger }: AutoSaveIndicatorProps) {
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle');

  useEffect(() => {
    if (!trigger) return;
    
    setStatus('saving');
    const timer = setTimeout(() => {
      setStatus('saved');
      const hideTimer = setTimeout(() => {
        setStatus('idle');
      }, 2000);
      return () => clearTimeout(hideTimer);
    }, 500);

    return () => clearTimeout(timer);
  }, [trigger]);

  return (
    <AnimatePresence>
      {status !== 'idle' && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          className="fixed top-6 right-6 z-50"
        >
          <div className={`flex items-center gap-2 px-4 py-2 rounded-full shadow-lg ${
            status === 'saving' 
              ? 'bg-blue-500 text-white' 
              : 'bg-green-500 text-white'
          }`}>
            {status === 'saving' ? (
              <>
                <Cloud className="w-4 h-4 animate-pulse" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Check className="w-4 h-4" />
                <span>Saved</span>
              </>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

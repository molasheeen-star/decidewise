import { Save } from 'lucide-react';

export function ProgressFooter() {
  return (
    <div className="fixed bottom-20 left-0 right-0 pointer-events-none">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex justify-center">
          <div className="bg-white/80 backdrop-blur-sm border border-gray-200 rounded-full px-3 py-1.5 shadow-sm">
            <div className="flex items-center gap-2 text-gray-600">
              <Save className="w-3.5 h-3.5" />
              <span className="text-xs">Progress saved automatically</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

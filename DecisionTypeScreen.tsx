import { motion } from 'motion/react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { ChevronLeft, Car, Briefcase, Home, Lightbulb, Heart, GraduationCap } from 'lucide-react';

type DecisionTypeScreenProps = {
  onSelect: (type: string, typeName: string) => void;
  onBack: () => void;
};

const decisionTypes = [
  {
    id: 'car',
    name: 'Buying a Car',
    icon: Car,
    color: 'from-blue-500 to-cyan-500',
    description: 'Compare vehicles based on your priorities'
  },
  {
    id: 'job',
    name: 'Job Offer',
    icon: Briefcase,
    color: 'from-indigo-500 to-purple-500',
    description: 'Evaluate career opportunities systematically'
  },
  {
    id: 'home',
    name: 'Choosing a Home',
    icon: Home,
    color: 'from-orange-500 to-red-500',
    description: 'Find the perfect place to live'
  },
  {
    id: 'business',
    name: 'Business Idea',
    icon: Lightbulb,
    color: 'from-yellow-500 to-orange-500',
    description: 'Select the right business to pursue'
  },
  {
    id: 'education',
    name: 'Education Path',
    icon: GraduationCap,
    color: 'from-green-500 to-emerald-500',
    description: 'Choose the best course or university'
  },
  {
    id: 'relationship',
    name: 'Life Partner',
    icon: Heart,
    color: 'from-pink-500 to-rose-500',
    description: 'Make important relationship decisions'
  }
];

export function DecisionTypeScreen({ onSelect, onBack }: DecisionTypeScreenProps) {
  return (
    <div className="min-h-screen p-6 pb-24">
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
          
          <h1 className="text-indigo-950 mb-2">What needs deciding?</h1>
          <p className="text-gray-600">
            Choose the type of decision you're facing, or select a custom decision
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {decisionTypes.map((type, index) => (
            <motion.div
              key={type.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Card
                className="p-6 cursor-pointer hover:shadow-lg transition-all hover:scale-105 active:scale-95 border-2 border-transparent hover:border-indigo-200"
                onClick={() => onSelect(type.id, type.name)}
              >
                <div className="flex items-start gap-4">
                  <div className={`w-12 h-12 bg-gradient-to-br ${type.color} rounded-xl flex items-center justify-center flex-shrink-0`}>
                    <type.icon className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="text-gray-900 mb-1">{type.name}</h3>
                    <p className="text-gray-600">{type.description}</p>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

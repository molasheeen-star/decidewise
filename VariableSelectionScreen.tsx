import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Badge } from './ui/badge';
import { ChevronLeft, Plus, X, Check, Edit2 } from 'lucide-react';
import { DecisionVariable } from '../App';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { ProgressFooter } from './ProgressFooter';

type VariableSelectionScreenProps = {
  decisionType: string;
  selectedVariables: DecisionVariable[];
  onContinue: (variables: DecisionVariable[]) => void;
  onBack: () => void;
};

const variableTemplates: { [key: string]: { name: string; description: string }[] } = {
  car: [
    { name: 'Price', description: 'Total cost of the vehicle' },
    { name: 'Safety Rating', description: 'Number of airbags and safety features' },
    { name: 'Fuel Efficiency', description: 'Miles per gallon or km per liter' },
    { name: 'Horsepower', description: 'Engine power and acceleration' },
    { name: 'Ground Clearance', description: 'Height from ground to avoid bumps' },
    { name: 'Interior Space', description: 'Cabin and cargo room' },
    { name: 'Air Conditioning', description: 'AC performance and climate control' },
    { name: 'High-Speed Stability', description: 'Handling at high speeds' },
    { name: 'Maintenance Cost', description: 'Estimated annual maintenance' },
    { name: 'Resale Value', description: 'Projected value after years of use' },
    { name: 'Technology Features', description: 'Infotainment and driver assistance' },
    { name: 'Brand Reputation', description: 'Reliability and brand trust' }
  ],
  job: [
    { name: 'Salary', description: 'Base compensation package' },
    { name: 'Career Growth', description: 'Opportunities for advancement' },
    { name: 'Work-Life Balance', description: 'Hours, flexibility, and time off' },
    { name: 'Company Culture', description: 'Values and work environment' },
    { name: 'Location', description: 'Commute time and office location' },
    { name: 'Benefits Package', description: 'Health, retirement, and perks' },
    { name: 'Job Security', description: 'Stability and company outlook' },
    { name: 'Learning Opportunities', description: 'Training and skill development' },
    { name: 'Team Quality', description: 'Colleagues and leadership' },
    { name: 'Impact', description: 'Meaningfulness of the work' },
    { name: 'Remote Options', description: 'Work from home flexibility' },
    { name: 'Industry Reputation', description: 'Sector growth and prestige' }
  ],
  home: [
    { name: 'Price', description: 'Purchase or rental cost' },
    { name: 'Location', description: 'Neighborhood and accessibility' },
    { name: 'Size', description: 'Square footage and number of rooms' },
    { name: 'Safety', description: 'Crime rates and security' },
    { name: 'School District', description: 'Quality of nearby schools' },
    { name: 'Commute Time', description: 'Distance to work and amenities' },
    { name: 'Property Condition', description: 'Age and maintenance needs' },
    { name: 'Future Value', description: 'Investment and appreciation potential' },
    { name: 'Outdoor Space', description: 'Yard, balcony, or garden' },
    { name: 'Amenities', description: 'Features and community facilities' },
    { name: 'Natural Light', description: 'Windows and sun exposure' },
    { name: 'Noise Level', description: 'Peace and quiet of the area' }
  ],
  business: [
    { name: 'Initial Investment', description: 'Startup capital required' },
    { name: 'Market Demand', description: 'Customer need and market size' },
    { name: 'Profit Potential', description: 'Expected revenue and margins' },
    { name: 'Competitive Advantage', description: 'Unique selling proposition' },
    { name: 'Scalability', description: 'Growth potential and expansion' },
    { name: 'Personal Interest', description: 'Passion and enthusiasm for the idea' },
    { name: 'Time Commitment', description: 'Hours and effort required' },
    { name: 'Risk Level', description: 'Probability of failure' },
    { name: 'Market Timing', description: 'Current market readiness' },
    { name: 'Skills Match', description: 'Alignment with your expertise' },
    { name: 'Exit Strategy', description: 'Future sale or transition options' },
    { name: 'Impact', description: 'Social or environmental benefit' }
  ],
  education: [
    { name: 'Tuition Cost', description: 'Total education expenses' },
    { name: 'Program Reputation', description: 'Rankings and prestige' },
    { name: 'Career Outcomes', description: 'Job placement and starting salaries' },
    { name: 'Course Content', description: 'Curriculum and specializations' },
    { name: 'Faculty Quality', description: 'Professors and mentors' },
    { name: 'Location', description: 'Campus location and accessibility' },
    { name: 'Duration', description: 'Length of the program' },
    { name: 'Networking', description: 'Alumni network and connections' },
    { name: 'Flexibility', description: 'Online options and scheduling' },
    { name: 'Facilities', description: 'Labs, libraries, and resources' },
    { name: 'Financial Aid', description: 'Scholarships and assistance' },
    { name: 'Student Life', description: 'Campus culture and activities' }
  ],
  relationship: [
    { name: 'Shared Values', description: 'Core beliefs and life goals' },
    { name: 'Communication', description: 'Quality of dialogue and understanding' },
    { name: 'Emotional Support', description: 'Empathy and encouragement' },
    { name: 'Trust', description: 'Reliability and honesty' },
    { name: 'Physical Attraction', description: 'Chemistry and connection' },
    { name: 'Family Compatibility', description: 'Relationship with families' },
    { name: 'Financial Alignment', description: 'Money management and goals' },
    { name: 'Shared Interests', description: 'Hobbies and activities in common' },
    { name: 'Conflict Resolution', description: 'How disagreements are handled' },
    { name: 'Future Vision', description: 'Aligned plans for the future' },
    { name: 'Personal Growth', description: 'Support for individual development' },
    { name: 'Respect', description: 'Mutual admiration and consideration' }
  ]
};

export function VariableSelectionScreen({
  decisionType,
  selectedVariables,
  onContinue,
  onBack
}: VariableSelectionScreenProps) {
  const [variables, setVariables] = useState<DecisionVariable[]>(selectedVariables);
  const [customVariableName, setCustomVariableName] = useState('');
  const [showCustomInput, setShowCustomInput] = useState(false);
  const [editingDefinition, setEditingDefinition] = useState<string | null>(null);

  const templates = variableTemplates[decisionType] || variableTemplates.job;

  const toggleVariable = (template: { name: string; description: string }) => {
    const exists = variables.find(v => v.name === template.name);
    if (exists) {
      setVariables(variables.filter(v => v.name !== template.name));
    } else {
      setVariables([
        ...variables,
        {
          id: Date.now().toString() + Math.random(),
          name: template.name,
          description: template.description,
          userDefinition: ''
        }
      ]);
    }
  };

  const addCustomVariable = () => {
    if (customVariableName.trim()) {
      setVariables([
        ...variables,
        {
          id: Date.now().toString() + Math.random(),
          name: customVariableName.trim(),
          description: 'Custom criterion',
          userDefinition: ''
        }
      ]);
      setCustomVariableName('');
      setShowCustomInput(false);
    }
  };

  const updateUserDefinition = (id: string, definition: string) => {
    setVariables(variables.map(v => 
      v.id === id ? { ...v, userDefinition: definition } : v
    ));
  };

  const isSelected = (name: string) => variables.some(v => v.name === name);

  return (
    <div className="min-h-screen p-6 pb-32">
      <div className="max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <Button variant="ghost" onClick={onBack} className="mb-4 -ml-2">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back
          </Button>

          <h1 className="text-indigo-950 mb-2">What matters to you?</h1>
          <p className="text-gray-600 mb-4">
            Select the criteria that are important for your decision. Choose at least 3.
          </p>
          
          {variables.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap mb-4">
              <span className="text-gray-600">Selected:</span>
              {variables.map(v => (
                <Badge key={v.id} variant="secondary" className="gap-1">
                  {v.name}
                  <X
                    className="w-3 h-3 cursor-pointer"
                    onClick={() => setVariables(variables.filter(variable => variable.id !== v.id))}
                  />
                </Badge>
              ))}
            </div>
          )}
        </motion.div>

        <div className="space-y-3 mb-6">
          {templates.map((template, index) => (
            <motion.div
              key={template.name}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
            >
              <Card
                className={`p-4 transition-all hover:shadow-md border-2 ${
                  isSelected(template.name)
                    ? 'border-indigo-500 bg-indigo-50'
                    : 'border-transparent hover:border-gray-200'
                }`}
              >
                <div 
                  className="flex items-start gap-3 cursor-pointer"
                  onClick={() => toggleVariable(template)}
                >
                  <div
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${
                      isSelected(template.name)
                        ? 'bg-indigo-500 border-indigo-500'
                        : 'border-gray-300'
                    }`}
                  >
                    {isSelected(template.name) && <Check className="w-4 h-4 text-white" />}
                  </div>
                  <div className="flex-1">
                    <h3 className="text-gray-900">{template.name}</h3>
                    <p className="text-gray-600">{template.description}</p>
                  </div>
                </div>
              </Card>
            </motion.div>
          ))}
        </div>

        {variables.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6"
          >
            <h2 className="text-gray-900 mb-4">Define Your Criteria</h2>
            <p className="text-gray-600 mb-4">
              Add specific details about what each criterion means to you (optional but recommended)
            </p>
            <div className="space-y-3">
              {variables.map((variable) => (
                <Card key={variable.id} className="p-4 bg-gradient-to-r from-indigo-50 to-purple-50">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <h3 className="text-indigo-900 mb-1">{variable.name}</h3>
                      <p className="text-indigo-700 mb-2">{variable.description}</p>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setEditingDefinition(editingDefinition === variable.id ? null : variable.id)}
                      className="text-indigo-600"
                    >
                      <Edit2 className="w-4 h-4" />
                    </Button>
                  </div>
                  
                  <AnimatePresence>
                    {(editingDefinition === variable.id || variable.userDefinition) && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                      >
                        <Textarea
                          value={variable.userDefinition || ''}
                          onChange={(e) => updateUserDefinition(variable.id, e.target.value)}
                          placeholder={`e.g., "$40k-50k" or "Less than 30 min commute"`}
                          className="bg-white"
                        />
                      </motion.div>
                    )}
                  </AnimatePresence>
                  
                  {!editingDefinition && !variable.userDefinition && (
                    <p className="text-indigo-600 cursor-pointer hover:underline" onClick={() => setEditingDefinition(variable.id)}>
                      + Add your definition
                    </p>
                  )}
                </Card>
              ))}
            </div>
          </motion.div>
        )}

        <AnimatePresence>
          {showCustomInput ? (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mb-6"
            >
              <Card className="p-4">
                <div className="flex gap-2">
                  <Input
                    placeholder="Enter custom criterion..."
                    value={customVariableName}
                    onChange={(e) => setCustomVariableName(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addCustomVariable()}
                    autoFocus
                  />
                  <Button onClick={addCustomVariable} size="sm">Add</Button>
                  <Button onClick={() => setShowCustomInput(false)} size="sm" variant="outline">
                    Cancel
                  </Button>
                </div>
              </Card>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
            >
              <Button
                variant="outline"
                onClick={() => setShowCustomInput(true)}
                className="w-full border-dashed"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Custom Criterion
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        <ProgressFooter />
        
        <div className="fixed bottom-0 left-0 right-0 p-6 bg-white border-t">
          <div className="max-w-2xl mx-auto">
            <Button
              onClick={() => onContinue(variables)}
              disabled={variables.length < 3}
              size="lg"
              className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700"
            >
              Continue with {variables.length} {variables.length === 1 ? 'criterion' : 'criteria'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

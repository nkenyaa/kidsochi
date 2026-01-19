import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { GlassCard } from '@/components/ui/glass-card';
import { Chip } from '@/components/ui/chip';
import { useAuth } from '@/contexts/AuthContext';
import { 
  ChevronRight, 
  ChevronLeft, 
  Users,
  Check,
  BookOpen,
  Palette,
  Languages,
  Calculator,
  Music,
  Cpu,
} from 'lucide-react';

const mockGroups = [
  { id: '1', name: 'Солнышко', ageRange: '3-4 года', students: 8, icon: '🌞' },
  { id: '2', name: 'Звёздочки', ageRange: '5-6 лет', students: 10, icon: '⭐' },
  { id: '3', name: 'Радуга', ageRange: '4-5 лет', students: 7, icon: '🌈' },
  { id: '4', name: 'Умники', ageRange: '6-7 лет', students: 12, icon: '🎓' },
];

const subjects = [
  { id: 'math', label: 'Математика', icon: Calculator },
  { id: 'english', label: 'Английский', icon: Languages },
  { id: 'art', label: 'Творчество', icon: Palette },
  { id: 'music', label: 'Музыка', icon: Music },
  { id: 'reading', label: 'Чтение', icon: BookOpen },
  { id: 'robotics', label: 'Робототехника', icon: Cpu },
];

const TeacherOnboarding = () => {
  const navigate = useNavigate();
  const { profile, completeOnboarding } = useAuth();
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedGroups, setSelectedGroups] = useState<string[]>([]);
  const [selectedSubjects, setSelectedSubjects] = useState<string[]>([]);

  const toggleGroup = (id: string) => {
    setSelectedGroups(prev => 
      prev.includes(id) ? prev.filter(g => g !== id) : [...prev, id]
    );
  };

  const toggleSubject = (id: string) => {
    setSelectedSubjects(prev => 
      prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]
    );
  };

  const handleComplete = () => {
    completeOnboarding();
    navigate('/teacher/classes');
  };

  return (
    <div className="min-h-screen bg-background gradient-mesh flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-accent-yellow/10 rounded-full blur-3xl" />
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-accent-green/10 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg relative z-10"
      >
        <GlassCard className="p-8">
          {/* Progress */}
          <div className="flex items-center justify-center gap-2 mb-8">
            {[0, 1].map((step) => (
              <div
                key={step}
                className={`w-16 h-2 rounded-full transition-colors ${
                  step <= currentStep ? 'bg-accent-yellow' : 'bg-border'
                }`}
              />
            ))}
          </div>

          <AnimatePresence mode="wait">
            {currentStep === 0 && (
              <motion.div
                key="groups"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-yellow to-accent-green mx-auto mb-4 flex items-center justify-center">
                    <Users className="w-8 h-8 text-white" />
                  </div>
                  <h2 className="font-display text-2xl font-bold mb-2">
                    Здравствуйте, {profile?.full_name?.split(' ')[0] || 'Педагог'}!
                  </h2>
                  <p className="text-muted-foreground">
                    Выберите группы, с которыми вы работаете
                  </p>
                </div>

                <div className="space-y-3">
                  {mockGroups.map((group) => (
                    <button
                      key={group.id}
                      onClick={() => toggleGroup(group.id)}
                      className={`w-full p-4 rounded-2xl border-2 transition-all text-left ${
                        selectedGroups.includes(group.id)
                          ? 'border-accent-yellow bg-accent-yellow/10'
                          : 'border-border hover:border-muted-foreground/30'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <span className="text-3xl">{group.icon}</span>
                          <div>
                            <p className="font-semibold">{group.name}</p>
                            <p className="text-sm text-muted-foreground">
                              {group.ageRange} • {group.students} учеников
                            </p>
                          </div>
                        </div>
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                          selectedGroups.includes(group.id) 
                            ? 'bg-accent-yellow text-white' 
                            : 'bg-secondary'
                        }`}>
                          {selectedGroups.includes(group.id) && <Check className="w-4 h-4" />}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setCurrentStep(1)}
                  disabled={selectedGroups.length === 0}
                  className="w-full py-4 rounded-2xl bg-gradient-to-r from-accent-yellow to-accent-green text-white font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <span>Далее</span>
                  <ChevronRight className="w-5 h-5" />
                </button>
              </motion.div>
            )}

            {currentStep === 1 && (
              <motion.div
                key="subjects"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div className="text-center">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-accent-green to-accent-cyan mx-auto mb-4 flex items-center justify-center">
                    <BookOpen className="w-8 h-8 text-white" />
                  </div>
                  <h2 className="font-display text-2xl font-bold mb-2">Ваши предметы</h2>
                  <p className="text-muted-foreground">
                    Укажите предметы, которые вы преподаёте
                  </p>
                </div>

                <div className="flex flex-wrap gap-3 justify-center">
                  {subjects.map((subject) => {
                    const Icon = subject.icon;
                    const isSelected = selectedSubjects.includes(subject.id);
                    return (
                      <button
                        key={subject.id}
                        onClick={() => toggleSubject(subject.id)}
                      >
                        <Chip
                          variant={isSelected ? 'green' : 'muted'}
                          size="lg"
                          icon={<Icon className="w-4 h-4" />}
                        >
                          {subject.label}
                        </Chip>
                      </button>
                    );
                  })}
                </div>

                <div className="p-4 rounded-xl bg-secondary/50 text-center">
                  <p className="text-sm text-muted-foreground">
                    Выбрано групп: <span className="font-bold text-foreground">{selectedGroups.length}</span>
                    {' '} | {' '}
                    Предметов: <span className="font-bold text-foreground">{selectedSubjects.length}</span>
                  </p>
                </div>

                <div className="flex items-center justify-between pt-4">
                  <button
                    onClick={() => setCurrentStep(0)}
                    className="flex items-center gap-2 px-4 py-2 text-muted-foreground hover:text-foreground"
                  >
                    <ChevronLeft className="w-5 h-5" />
                    <span>Назад</span>
                  </button>

                  <button
                    onClick={handleComplete}
                    disabled={selectedSubjects.length === 0}
                    className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-accent-yellow to-accent-green text-white font-semibold disabled:opacity-50"
                  >
                    <span>Начать работу</span>
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </GlassCard>
      </motion.div>
    </div>
  );
};

export default TeacherOnboarding;

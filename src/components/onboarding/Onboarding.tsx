import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Droplets, Pill, Heart, Activity, Sparkles, 
  ChevronRight, Check, ArrowRight
} from 'lucide-react';
import { Button } from '@/components/ui/button';

interface OnboardingProps {
  onComplete: () => void;
}

const slides = [
  {
    id: 1,
    icon: Droplets,
    title: 'Stay Hydrated',
    description: 'Track your daily water intake with smart reminders and beautiful visualizations.',
    color: 'from-primary to-secondary',
    bgColor: 'bg-primary/10',
    iconColor: 'text-primary',
  },
  {
    id: 2,
    icon: Pill,
    title: 'Medication Tracking',
    description: 'Never miss a dose with intelligent medication reminders and adherence tracking.',
    color: 'from-secondary to-wellness-lavender',
    bgColor: 'bg-secondary/10',
    iconColor: 'text-secondary',
  },
  {
    id: 3,
    icon: Heart,
    title: 'Period & Fertility',
    description: 'Track your cycle, predict ovulation, and get personalized insights for your health.',
    color: 'from-period-pink to-period-rose',
    bgColor: 'bg-period-pink/10',
    iconColor: 'text-period-pink',
  },
  {
    id: 4,
    icon: Activity,
    title: 'Vitals & Wellness',
    description: 'Monitor blood pressure, glucose, and other vitals. Your health data, beautifully organized.',
    color: 'from-wellness-green to-accent',
    bgColor: 'bg-wellness-green/10',
    iconColor: 'text-wellness-green',
  },
  {
    id: 5,
    icon: Sparkles,
    title: 'AI Health Insights',
    description: 'Get personalized health tips and insights powered by AI to optimize your wellness journey.',
    color: 'from-wellness-gold to-wellness-gold',
    bgColor: 'bg-wellness-gold/10',
    iconColor: 'text-wellness-gold',
  },
];

export function Onboarding({ onComplete }: OnboardingProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState(1);

  const nextSlide = () => {
    if (currentSlide < slides.length - 1) {
      setDirection(1);
      setCurrentSlide(prev => prev + 1);
    } else {
      onComplete();
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setDirection(-1);
      setCurrentSlide(prev => prev - 1);
    }
  };

  const goToSlide = (index: number) => {
    setDirection(index > currentSlide ? 1 : -1);
    setCurrentSlide(index);
  };

  const slide = slides[currentSlide];
  const Icon = slide.icon;
  const isLastSlide = currentSlide === slides.length - 1;

  const slideVariants = {
    enter: (direction: number) => ({
      x: direction > 0 ? 300 : -300,
      opacity: 0,
      scale: 0.9,
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
    },
    exit: (direction: number) => ({
      x: direction > 0 ? -300 : 300,
      opacity: 0,
      scale: 0.9,
    }),
  };

  return (
    <motion.div 
      className="fixed inset-0 z-50 bg-background flex flex-col overflow-hidden"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          className={`absolute -top-40 -left-40 w-96 h-96 rounded-full bg-gradient-to-br ${slide.color} opacity-20 blur-3xl`}
          animate={{ 
            x: [0, 30, 0], 
            y: [0, -20, 0],
            scale: [1, 1.2, 1]
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className={`absolute top-1/2 -right-32 w-80 h-80 rounded-full bg-gradient-to-br ${slide.color} opacity-15 blur-3xl`}
          animate={{ 
            x: [0, -20, 0], 
            y: [0, 30, 0],
            scale: [1, 1.15, 1]
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className="absolute bottom-20 left-1/4 w-64 h-64 rounded-full bg-accent/10 blur-3xl"
          animate={{ 
            x: [0, 40, 0], 
            y: [0, -30, 0],
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      {/* Skip button */}
      <motion.div 
        className="absolute top-6 right-6 z-10"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
      >
        <Button 
          variant="ghost" 
          size="sm" 
          onClick={onComplete}
          className="text-muted-foreground hover:text-foreground"
        >
          Skip
        </Button>
      </motion.div>

      {/* Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-8 relative">
        <AnimatePresence mode="wait" custom={direction}>
          <motion.div
            key={currentSlide}
            custom={direction}
            variants={slideVariants}
            initial="enter"
            animate="center"
            exit="exit"
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
            className="flex flex-col items-center text-center max-w-sm"
          >
            {/* Icon */}
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 15, delay: 0.2 }}
              className={`w-28 h-28 rounded-3xl ${slide.bgColor} flex items-center justify-center mb-8 shadow-lg`}
            >
              <motion.div
                animate={{ 
                  rotate: [0, 10, -10, 0],
                  scale: [1, 1.1, 1]
                }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              >
                <Icon className={`w-14 h-14 ${slide.iconColor}`} />
              </motion.div>
            </motion.div>

            {/* Title */}
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-3xl font-bold text-foreground mb-4"
            >
              {slide.title}
            </motion.h1>

            {/* Description */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-muted-foreground text-lg leading-relaxed"
            >
              {slide.description}
            </motion.p>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Bottom Navigation */}
      <div className="px-8 pb-12 space-y-6">
        {/* Progress Dots */}
        <div className="flex justify-center gap-2">
          {slides.map((_, index) => (
            <motion.button
              key={index}
              onClick={() => goToSlide(index)}
              className={`h-2 rounded-full transition-all duration-300 ${
                index === currentSlide 
                  ? 'w-8 bg-gradient-to-r ' + slide.color
                  : 'w-2 bg-muted hover:bg-muted-foreground/50'
              }`}
              whileHover={{ scale: 1.2 }}
              whileTap={{ scale: 0.9 }}
            />
          ))}
        </div>

        {/* Action Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Button
              onClick={nextSlide}
              className={`w-full h-14 rounded-2xl text-lg font-semibold bg-gradient-to-r ${slide.color} text-white shadow-lg`}
            >
              {isLastSlide ? (
                <>
                  Get Started
                  <Check className="ml-2 h-5 w-5" />
                </>
              ) : (
                <>
                  Continue
                  <ArrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>
          </motion.div>
        </motion.div>

        {/* Back Button (if not first slide) */}
        <AnimatePresence>
          {currentSlide > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="flex justify-center"
            >
              <Button
                variant="ghost"
                onClick={prevSlide}
                className="text-muted-foreground"
              >
                <ChevronRight className="mr-1 h-4 w-4 rotate-180" />
                Back
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

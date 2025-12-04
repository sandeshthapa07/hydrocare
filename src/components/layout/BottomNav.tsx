import { NavLink, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Pill, Droplets, Sparkles, User } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/medications', icon: Pill, label: 'Meds' },
  { path: '/hydration', icon: Droplets, label: 'Water' },
  { path: '/insights', icon: Sparkles, label: 'AI' },
  { path: '/profile', icon: User, label: 'Profile' },
];

export function BottomNav() {
  const location = useLocation();

  return (
    <motion.nav 
      className="fixed bottom-0 left-0 right-0 z-50 bg-card/80 backdrop-blur-2xl border-t border-border/20 safe-bottom shadow-lg"
      initial={{ y: 100 }}
      animate={{ y: 0 }}
      transition={{ type: 'spring', stiffness: 300, damping: 30, delay: 0.2 }}
    >
      <div className="flex items-center justify-around h-18 max-w-lg mx-auto px-2 py-1">
        {navItems.map((item, index) => {
          const isActive = location.pathname === item.path;
          const Icon = item.icon;
          
          return (
            <NavLink
              key={item.path}
              to={item.path}
              className="relative flex flex-col items-center justify-center w-16 h-16"
            >
              {/* Active Background Pill */}
              <AnimatePresence>
                {isActive && (
                  <motion.div
                    layoutId="activeNavTab"
                    className="absolute inset-1 gradient-primary rounded-2xl shadow-button"
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                )}
              </AnimatePresence>

              {/* Ripple effect on tap */}
              <motion.div
                className="absolute inset-0 rounded-2xl"
                whileTap={{ 
                  backgroundColor: isActive ? 'transparent' : 'hsl(var(--primary) / 0.1)',
                  scale: 0.95
                }}
                transition={{ duration: 0.1 }}
              />

              {/* Icon and Label Container */}
              <motion.div
                className="relative z-10 flex flex-col items-center gap-0.5"
                initial={{ opacity: 0, y: 10 }}
                animate={{ 
                  opacity: 1, 
                  y: 0,
                  scale: isActive ? 1 : 0.9,
                }}
                transition={{ 
                  delay: index * 0.05,
                  type: 'spring',
                  stiffness: 400,
                  damping: 25
                }}
                whileHover={{ scale: isActive ? 1 : 0.95 }}
                whileTap={{ scale: 0.85 }}
              >
                {/* Icon with bounce animation when active */}
                <motion.div
                  animate={isActive ? {
                    y: [0, -3, 0],
                    rotate: [0, -5, 5, 0],
                  } : {}}
                  transition={{ 
                    duration: 0.4,
                    ease: "easeOut"
                  }}
                >
                  <Icon className={cn(
                    'h-5 w-5 transition-all duration-200',
                    isActive 
                      ? 'text-primary-foreground stroke-[2.5] drop-shadow-sm' 
                      : 'text-muted-foreground stroke-[2]'
                  )} />
                </motion.div>

                {/* Label with fade animation */}
                <motion.span 
                  className={cn(
                    'text-[10px] font-semibold transition-all duration-200',
                    isActive ? 'text-primary-foreground' : 'text-muted-foreground'
                  )}
                  animate={{
                    opacity: isActive ? 1 : 0.7,
                    y: isActive ? 0 : 1,
                  }}
                >
                  {item.label}
                </motion.span>
              </motion.div>

              {/* Active Dot Indicator (alternative subtle indicator) */}
              <AnimatePresence>
                {isActive && (
                  <motion.div
                    className="absolute -bottom-0.5 w-1 h-1 rounded-full bg-primary"
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    transition={{ delay: 0.1 }}
                  />
                )}
              </AnimatePresence>
            </NavLink>
          );
        })}
      </div>
    </motion.nav>
  );
}

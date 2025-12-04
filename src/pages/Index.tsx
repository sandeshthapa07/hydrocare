import { motion, AnimatePresence } from 'framer-motion';
import { 
  Bell, Pill, Droplets, Activity, Heart, Calendar, Users, Sparkles, 
  ChevronRight, AlertTriangle, Trophy, BarChart2, Smile, Plus, Clock, TrendingUp
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageContainer } from '@/components/layout/PageContainer';
import { StatCard } from '@/components/ui/stat-card';
import { HydrationWidget } from '@/components/dashboard/HydrationWidget';
import { TodayMedications } from '@/components/dashboard/TodayMedications';
import { PeriodWidget } from '@/components/dashboard/PeriodWidget';
import { useApp } from '@/contexts/AppContext';
import { Button } from '@/components/ui/button';
import { format, isToday, isTomorrow } from 'date-fns';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
} as const;

const itemVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { type: 'spring' as const, stiffness: 400, damping: 25 }
  },
};

export default function Index() {
  const { state } = useApp();
  const activeMeds = state.medications.filter((m) => m.isActive);
  
  // Calculate adherence
  const todayLogs = state.medicationLogs.filter(
    (log) => new Date(log.scheduledTime).toDateString() === new Date().toDateString()
  );
  const takenToday = todayLogs.filter((log) => log.status === 'taken').length;
  const adherencePercent = activeMeds.length > 0 
    ? Math.round((takenToday / activeMeds.length) * 100)
    : 100;

  // Get upcoming appointment
  const upcomingAppointment = state.appointments
    .filter(a => !a.isCompleted && new Date(a.dateTime) > new Date())
    .sort((a, b) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime())[0];

  // Get unread insights
  const unreadInsights = state.healthInsights.filter(i => !i.isRead).length;

  // Check for low stock medications
  const lowStockMeds = state.medications.filter(
    m => m.isActive && m.pillCount !== undefined && m.refillThreshold !== undefined && m.pillCount <= m.refillThreshold
  );

  const currentHour = new Date().getHours();
  const greeting = currentHour < 12 ? 'Good morning' : currentHour < 17 ? 'Good afternoon' : 'Good evening';
  const greetingEmoji = currentHour < 12 ? '🌅' : currentHour < 17 ? '☀️' : '🌙';

  // Calculate today's vitals count
  const todayVitals = state.vitalsLogs.filter(
    (v) => new Date(v.loggedAt).toDateString() === new Date().toDateString()
  ).length;

  return (
    <PageContainer>
      {/* Animated Background */}
      <div className="fixed inset-0 -z-10 overflow-hidden pointer-events-none">
        <motion.div 
          className="absolute -top-40 -left-40 w-80 h-80 rounded-full bg-primary/10 blur-3xl"
          animate={{ 
            x: [0, 30, 0], 
            y: [0, -20, 0],
            scale: [1, 1.1, 1]
          }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className="absolute top-1/3 -right-32 w-96 h-96 rounded-full bg-secondary/10 blur-3xl"
          animate={{ 
            x: [0, -20, 0], 
            y: [0, 30, 0],
            scale: [1, 1.15, 1]
          }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.div 
          className="absolute bottom-20 left-1/4 w-64 h-64 rounded-full bg-accent/8 blur-3xl"
          animate={{ 
            x: [0, 40, 0], 
            y: [0, -30, 0],
            scale: [1, 1.2, 1]
          }}
          transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-4 pb-4 relative"
      >
        {/* Header with greeting */}
        <motion.div
          variants={itemVariants}
          className="flex items-center justify-between pt-1"
        >
          <div className="space-y-0.5">
            <motion.p 
              className="text-muted-foreground text-sm flex items-center gap-1.5"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 }}
            >
              {greeting} {greetingEmoji}
            </motion.p>
            <motion.h1 
              className="text-2xl font-bold text-foreground tracking-tight"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 }}
            >
              {state.userName || 'Welcome'}
            </motion.h1>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/insights">
              <motion.div 
                whileHover={{ scale: 1.08, rotate: 5 }}
                whileTap={{ scale: 0.92 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
              >
                <Button variant="ghost" size="icon" className="relative h-11 w-11 rounded-2xl bg-card/80 backdrop-blur-sm shadow-card border border-border/50">
                  <Bell className="h-5 w-5 text-muted-foreground" />
                  <AnimatePresence>
                    {unreadInsights > 0 && (
                      <motion.span
                        initial={{ scale: 0, rotate: -180 }}
                        animate={{ scale: 1, rotate: 0 }}
                        exit={{ scale: 0, rotate: 180 }}
                        transition={{ type: "spring", stiffness: 500, damping: 15 }}
                        className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-destructive text-destructive-foreground text-[10px] flex items-center justify-center font-bold shadow-lg"
                      >
                        {unreadInsights}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Button>
              </motion.div>
            </Link>
          </div>
        </motion.div>

        {/* Low Stock Alert */}
        <AnimatePresence>
          {lowStockMeds.length > 0 && (
            <motion.div
              variants={itemVariants}
              initial={{ opacity: 0, x: -30, scale: 0.9 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -30, scale: 0.9 }}
              transition={{ type: "spring", stiffness: 300, damping: 20 }}
            >
              <Link to="/medications">
                <motion.div 
                  whileHover={{ scale: 1.02, x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  className="bg-destructive/10 border border-destructive/20 rounded-2xl p-4 flex items-center gap-3 backdrop-blur-sm"
                >
                  <motion.div
                    className="w-11 h-11 rounded-xl bg-destructive/20 flex items-center justify-center"
                    animate={{ scale: [1, 1.15, 1], rotate: [0, 5, -5, 0] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    <AlertTriangle className="h-5 w-5 text-destructive" />
                  </motion.div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-destructive">Refill Needed</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {lowStockMeds.map(m => m.name).join(', ')}
                    </p>
                  </div>
                  <motion.div
                    animate={{ x: [0, 4, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity }}
                  >
                    <ChevronRight className="h-5 w-5 text-destructive/60 flex-shrink-0" />
                  </motion.div>
                </motion.div>
              </Link>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Hydration Hero Widget */}
        <motion.div variants={itemVariants}>
          <HydrationWidget />
        </motion.div>

        {/* Period Tracker Widget */}
        <motion.div variants={itemVariants}>
          <PeriodWidget />
        </motion.div>

        {/* Quick Stats */}
        <motion.div variants={itemVariants}>
          <div className="grid grid-cols-2 gap-3">
            <Link to="/medications" className="block">
              <motion.div 
                whileHover={{ y: -4, scale: 1.02 }} 
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
              >
                <StatCard
                  icon={<Pill className="h-5 w-5" />}
                  label="Medications"
                  value={activeMeds.length}
                  subtitle={`${adherencePercent}% today`}
                  progress={adherencePercent}
                />
              </motion.div>
            </Link>
            
            <Link to="/vitals" className="block">
              <motion.div 
                whileHover={{ y: -4, scale: 1.02 }} 
                whileTap={{ scale: 0.97 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
              >
                <StatCard
                  icon={<Activity className="h-5 w-5" />}
                  label="Vitals"
                  value={todayVitals}
                  subtitle="Logged today"
                  variant="secondary"
                />
              </motion.div>
            </Link>
          </div>
        </motion.div>

        {/* Today's Medications */}
        <motion.div variants={itemVariants}>
          <TodayMedications />
        </motion.div>

        {/* Quick Actions Grid */}
        <motion.div variants={itemVariants}>
          <p className="text-xs font-semibold text-muted-foreground mb-3 px-0.5 uppercase tracking-wide">Quick Access</p>
          <div className="grid grid-cols-4 gap-3">
            {[
              { path: '/appointments', icon: Calendar, label: 'Appointments', gradient: 'from-primary/20 via-primary/10 to-transparent' },
              { path: '/family', icon: Users, label: 'Family', gradient: 'from-secondary/20 via-secondary/10 to-transparent' },
              { path: '/insights', icon: Sparkles, label: 'AI Chat', gradient: 'from-wellness-gold/20 via-wellness-gold/10 to-transparent', badge: unreadInsights },
              { path: '/doctors', icon: Heart, label: 'Doctors', gradient: 'from-destructive/20 via-destructive/10 to-transparent' },
            ].map((item, index) => (
              <Link key={item.path} to={item.path}>
                <motion.div
                  whileHover={{ y: -6, scale: 1.05, rotate: 2 }}
                  whileTap={{ scale: 0.92 }}
                  transition={{ type: "spring", stiffness: 400, damping: 15 }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  custom={index}
                  className={`relative bg-gradient-to-b ${item.gradient} rounded-2xl p-3.5 text-center border border-border/30 shadow-card backdrop-blur-sm`}
                >
                  <motion.div 
                    className="w-10 h-10 mx-auto mb-2 rounded-xl bg-card shadow-soft flex items-center justify-center"
                    whileHover={{ rotate: [0, -10, 10, 0] }}
                    transition={{ duration: 0.4 }}
                  >
                    <item.icon className="h-5 w-5 text-foreground" />
                  </motion.div>
                  <p className="text-[11px] font-medium text-foreground leading-tight">{item.label}</p>
                  {item.badge && item.badge > 0 && (
                    <motion.span 
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full gradient-primary text-primary-foreground text-[10px] flex items-center justify-center font-bold shadow-button"
                    >
                      {item.badge}
                    </motion.span>
                  )}
                </motion.div>
              </Link>
            ))}
          </div>
        </motion.div>

        {/* Secondary Actions */}
        <motion.div variants={itemVariants}>
          <div className="grid grid-cols-4 gap-2.5">
            {[
              { icon: AlertTriangle, label: 'Emergency', path: '/emergency', color: 'text-destructive', bg: 'bg-destructive/10' },
              { icon: Smile, label: 'Wellness', path: '/wellness', color: 'text-wellness-green', bg: 'bg-wellness-green/10' },
              { icon: BarChart2, label: 'Charts', path: '/charts', color: 'text-primary', bg: 'bg-primary/10' },
              { icon: Trophy, label: 'Rewards', path: '/achievements', color: 'text-wellness-gold', bg: 'bg-wellness-gold/10' },
            ].map((module, index) => (
              <Link key={module.path} to={module.path}>
                <motion.div
                  whileHover={{ y: -3, scale: 1.05 }}
                  whileTap={{ scale: 0.93 }}
                  transition={{ type: "spring", stiffness: 400, damping: 17 }}
                  className="bg-card rounded-xl p-3 shadow-card text-center border border-border/30"
                >
                  <motion.div
                    whileHover={{ scale: 1.2, rotate: 10 }}
                    className={`w-9 h-9 mx-auto mb-1.5 rounded-lg ${module.bg} flex items-center justify-center`}
                  >
                    <module.icon className={`h-4.5 w-4.5 ${module.color}`} />
                  </motion.div>
                  <p className="text-[10px] font-medium text-muted-foreground">{module.label}</p>
                </motion.div>
              </Link>
            ))}
          </div>
        </motion.div>

        {/* Upcoming Appointment */}
        <AnimatePresence>
          {upcomingAppointment && (
            <motion.div variants={itemVariants}>
              <Link to="/appointments">
                <motion.div 
                  whileHover={{ y: -4, scale: 1.01 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ type: "spring", stiffness: 300, damping: 20 }}
                  className="bg-card rounded-2xl p-4 shadow-card border border-border/30 overflow-hidden relative"
                >
                  {/* Subtle gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent pointer-events-none" />
                  
                  <div className="flex items-center gap-4 relative">
                    <motion.div 
                      className="w-14 h-14 rounded-2xl gradient-primary flex flex-col items-center justify-center text-primary-foreground shadow-button"
                      whileHover={{ scale: 1.1, rotate: 5 }}
                    >
                      <span className="text-lg font-bold leading-none">
                        {format(new Date(upcomingAppointment.dateTime), 'd')}
                      </span>
                      <span className="text-[10px] uppercase font-medium opacity-90">
                        {format(new Date(upcomingAppointment.dateTime), 'MMM')}
                      </span>
                    </motion.div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 mb-0.5">
                        <motion.div
                          animate={{ scale: [1, 1.2, 1] }}
                          transition={{ duration: 2, repeat: Infinity }}
                        >
                          <Clock className="h-3 w-3 text-primary" />
                        </motion.div>
                        <p className="text-xs text-primary font-semibold">
                          {isToday(new Date(upcomingAppointment.dateTime)) 
                            ? 'Today' 
                            : isTomorrow(new Date(upcomingAppointment.dateTime))
                              ? 'Tomorrow'
                              : format(new Date(upcomingAppointment.dateTime), 'EEE, MMM d')
                          }
                        </p>
                      </div>
                      <h3 className="font-semibold text-foreground truncate">{upcomingAppointment.title}</h3>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(upcomingAppointment.dateTime), 'h:mm a')}
                      </p>
                    </div>
                    <motion.div
                      animate={{ x: [0, 5, 0] }}
                      transition={{ duration: 1.5, repeat: Infinity }}
                    >
                      <ChevronRight className="h-5 w-5 text-muted-foreground flex-shrink-0" />
                    </motion.div>
                  </div>
                </motion.div>
              </Link>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Health Tips Card */}
        <motion.div variants={itemVariants}>
          <motion.div
            whileHover={{ y: -3 }}
            className="relative overflow-hidden rounded-2xl p-4 border border-primary/10"
          >
            {/* Animated gradient background */}
            <motion.div 
              className="absolute inset-0 bg-gradient-to-br from-primary/8 via-secondary/8 to-accent/8"
              animate={{ 
                backgroundPosition: ['0% 0%', '100% 100%', '0% 0%'],
              }}
              transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
              style={{ backgroundSize: '200% 200%' }}
            />
            
            <div className="flex items-start gap-3 relative">
              <motion.div 
                className="w-11 h-11 rounded-xl gradient-primary flex items-center justify-center flex-shrink-0 shadow-button"
                animate={{ rotate: [0, 5, -5, 0], scale: [1, 1.05, 1] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                <TrendingUp className="h-5 w-5 text-primary-foreground" />
              </motion.div>
              <div className="flex-1 min-w-0">
                <h4 className="font-semibold text-foreground mb-1 text-sm">Daily Health Tip</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {currentHour < 12 
                    ? "Start your day with water to boost metabolism and rehydrate."
                    : currentHour < 17
                      ? "Take a break! Stretch and drink water. Your body will thank you."
                      : "Wind down with light activities. Less screen time = better sleep."}
                </p>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </motion.div>
    </PageContainer>
  );
}

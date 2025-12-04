import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  User, Settings, Bell, Shield, Download, ChevronRight, 
  Moon, Sun, HelpCircle, LogOut, Heart, Droplets, Pill, Edit2,
  Calendar, Users, Activity, Sparkles, AlertTriangle, Trophy,
  MessageCircle, BarChart2, Stethoscope, Smile
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { useApp } from '@/contexts/AppContext';
import { useToast } from '@/hooks/use-toast';

const quickLinks = [
  { icon: User, label: 'Full Profile', path: '/my-profile', color: '#3ABEFF' },
  { icon: Calendar, label: 'Appointments', path: '/appointments', color: '#2EC4B6' },
  { icon: Users, label: 'Family Care', path: '/family', color: '#FF6B6B' },
];

const healthModules = [
  { icon: Activity, label: 'Health Vitals', path: '/vitals', color: '#FF6B6B', description: 'Track BP, glucose, weight' },
  { icon: BarChart2, label: 'Health Charts', path: '/charts', color: '#3ABEFF', description: 'View trends & patterns' },
  { icon: AlertTriangle, label: 'Symptoms', path: '/symptoms', color: '#FFE66D', description: 'Log symptoms & side effects' },
  { icon: Stethoscope, label: 'Doctors', path: '/doctors', color: '#2EC4B6', description: 'Your healthcare providers' },
  { icon: Heart, label: 'Period Tracker', path: '/period-tracker', color: '#F472B6', description: 'Track cycle & fertility' },
];

const moreFeatures = [
  { icon: Sparkles, label: 'AI Chat', path: '/ai-chat', color: '#DDA0DD', description: 'Health assistant' },
  { icon: AlertTriangle, label: 'Emergency', path: '/emergency', color: '#FF6B6B', description: 'Emergency info card' },
  { icon: Smile, label: 'Wellness', path: '/wellness', color: '#95E1D3', description: 'Daily check-ins' },
  { icon: Trophy, label: 'Achievements', path: '/achievements', color: '#FFE66D', description: 'Badges & streaks' },
];

const menuItems = [
  { icon: Settings, label: 'Settings', path: '/settings', description: 'Notifications, theme, privacy' },
  { icon: Bell, label: 'Notifications', description: 'Manage reminders' },
  { icon: Shield, label: 'Privacy & Security', description: 'PIN, biometrics' },
  { icon: Download, label: 'Export Data', description: 'PDF, CSV reports' },
  { icon: HelpCircle, label: 'Help & Support', description: 'FAQs, contact us' },
];

export default function Profile() {
  const { state, dispatch } = useApp();
  const { toast } = useToast();
  const [showEditName, setShowEditName] = useState(false);
  const [nameInput, setNameInput] = useState(state.userName);
  const [darkMode, setDarkMode] = useState(document.documentElement.classList.contains('dark'));

  const handleSaveName = () => {
    dispatch({ type: 'SET_USER_NAME', payload: nameInput });
    setShowEditName(false);
    toast({
      title: 'Profile updated',
      description: 'Your name has been saved',
    });
  };

  const handleToggleDarkMode = (enabled: boolean) => {
    setDarkMode(enabled);
    if (enabled) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  // Calculate stats
  const totalMedsTaken = state.medicationLogs.filter((l) => l.status === 'taken').length;
  const totalWaterLogged = state.hydrationLogs.reduce((sum, log) => sum + log.amountMl, 0);
  const totalVitalsLogged = state.vitalsLogs.length;

  // Get avatar from localStorage
  const savedProfile = localStorage.getItem('user-profile');
  const userAvatar = savedProfile ? JSON.parse(savedProfile).avatar : null;

  return (
    <PageContainer>
      {/* Profile Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative gradient-primary rounded-3xl p-6 text-primary-foreground mb-6 overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
        <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />
        
        <div className="relative flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center text-2xl overflow-hidden">
            {userAvatar ? (
              <img src={userAvatar} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              state.userName ? state.userName.charAt(0).toUpperCase() : '👤'
            )}
          </div>
          <div className="flex-1">
            <h1 className="text-xl font-bold">
              {state.userName || 'Set your name'}
            </h1>
            <p className="text-sm opacity-80">HydroMedi Member</p>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="text-white hover:bg-white/20"
            onClick={() => {
              setNameInput(state.userName);
              setShowEditName(true);
            }}
          >
            <Edit2 className="h-5 w-5" />
          </Button>
        </div>
      </motion.div>

      {/* Stats */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-3 gap-3 mb-6"
      >
        <div className="bg-card rounded-2xl p-4 shadow-card text-center">
          <Pill className="h-5 w-5 mx-auto mb-2 text-primary" />
          <p className="text-xl font-bold text-foreground">{totalMedsTaken}</p>
          <p className="text-xs text-muted-foreground">Doses Taken</p>
        </div>
        <div className="bg-card rounded-2xl p-4 shadow-card text-center">
          <Droplets className="h-5 w-5 mx-auto mb-2 text-primary" />
          <p className="text-xl font-bold text-foreground">
            {(totalWaterLogged / 1000).toFixed(1)}L
          </p>
          <p className="text-xs text-muted-foreground">Water Logged</p>
        </div>
        <div className="bg-card rounded-2xl p-4 shadow-card text-center">
          <Heart className="h-5 w-5 mx-auto mb-2 text-primary" />
          <p className="text-xl font-bold text-foreground">{totalVitalsLogged}</p>
          <p className="text-xs text-muted-foreground">Vitals Logged</p>
        </div>
      </motion.div>

      {/* Quick Links */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.12 }}
        className="grid grid-cols-3 gap-3 mb-6"
      >
        {quickLinks.map((link) => (
          <Link key={link.path} to={link.path}>
            <div className="bg-card rounded-xl p-3 shadow-card text-center hover:shadow-soft transition-all">
              <div 
                className="w-10 h-10 mx-auto mb-2 rounded-xl flex items-center justify-center"
                style={{ backgroundColor: `${link.color}20` }}
              >
                <link.icon className="h-5 w-5" style={{ color: link.color }} />
              </div>
              <p className="text-xs font-medium text-foreground">{link.label}</p>
            </div>
          </Link>
        ))}
      </motion.div>

      {/* Health Modules */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.14 }}
        className="mb-6"
      >
        <h3 className="text-sm font-medium text-muted-foreground mb-3 px-1">Health Tracking</h3>
        <div className="grid grid-cols-2 gap-3">
          {healthModules.map((module) => (
            <Link key={module.path} to={module.path}>
              <div className="bg-card rounded-xl p-3 shadow-card hover:shadow-soft transition-all">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: `${module.color}20` }}
                  >
                    <module.icon className="h-5 w-5" style={{ color: module.color }} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground">{module.label}</p>
                    <p className="text-xs text-muted-foreground truncate">{module.description}</p>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </motion.section>

      {/* More Features */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.16 }}
        className="mb-6"
      >
        <h3 className="text-sm font-medium text-muted-foreground mb-3 px-1">More Features</h3>
        <div className="grid grid-cols-2 gap-3">
          {moreFeatures.map((feature) => (
            <Link key={feature.path} to={feature.path}>
              <div className="bg-card rounded-xl p-3 shadow-card hover:shadow-soft transition-all">
                <div className="flex items-center gap-3">
                  <div 
                    className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                    style={{ backgroundColor: `${feature.color}20` }}
                  >
                    <feature.icon className="h-5 w-5" style={{ color: feature.color }} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground">{feature.label}</p>
                    <p className="text-xs text-muted-foreground truncate">{feature.description}</p>
                  </div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </motion.section>

      {/* Quick Settings */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.18 }}
        className="bg-card rounded-2xl shadow-card mb-6"
      >
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-3">
            {darkMode ? (
              <Moon className="h-5 w-5 text-muted-foreground" />
            ) : (
              <Sun className="h-5 w-5 text-muted-foreground" />
            )}
            <span className="font-medium">Dark Mode</span>
          </div>
          <Switch checked={darkMode} onCheckedChange={handleToggleDarkMode} />
        </div>
      </motion.div>

      {/* Menu Items */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-card rounded-2xl shadow-card overflow-hidden"
      >
        {menuItems.map((item, index) => {
          const Icon = item.icon;
          const content = (
            <button
              className="flex items-center justify-between w-full p-4 hover:bg-muted/50 transition-colors text-left"
              style={{ borderBottom: index < menuItems.length - 1 ? '1px solid hsl(var(--border))' : 'none' }}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                  <Icon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-foreground">{item.label}</p>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </button>
          );

          if (item.path) {
            return <Link key={item.label} to={item.path}>{content}</Link>;
          }
          return <div key={item.label}>{content}</div>;
        })}
      </motion.div>

      {/* App Version */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="text-center mt-8 text-sm text-muted-foreground"
      >
        <p>HydroMedi Reminder v1.0.0</p>
        <p className="text-xs mt-1">Made with 💙 for your health</p>
      </motion.div>

      {/* Edit Name Sheet */}
      <Sheet open={showEditName} onOpenChange={setShowEditName}>
        <SheetContent side="bottom" className="rounded-t-3xl">
          <SheetHeader className="text-left pb-4">
            <SheetTitle>Edit Profile</SheetTitle>
          </SheetHeader>
          <div className="space-y-4 pb-8">
            <div className="space-y-2">
              <Label>Your Name</Label>
              <Input
                placeholder="Enter your name..."
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="rounded-xl"
              />
            </div>
            <Button
              onClick={handleSaveName}
              className="w-full gradient-primary shadow-button rounded-full h-12"
            >
              Save Changes
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </PageContainer>
  );
}

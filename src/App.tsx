import { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AppProvider } from "@/contexts/AppContext";
import { BottomNav } from "@/components/layout/BottomNav";
import { Onboarding } from "@/components/onboarding/Onboarding";
import { SplashScreen } from "@/components/splash/SplashScreen";
import Index from "./pages/Index";
import Medications from "./pages/Medications";
import Hydration from "./pages/Hydration";
import Vitals from "./pages/Vitals";
import Profile from "./pages/Profile";
import Appointments from "./pages/Appointments";
import Family from "./pages/Family";
import Insights from "./pages/Insights";
import Settings from "./pages/Settings";
import Emergency from "./pages/Emergency";
import Wellness from "./pages/Wellness";
import Achievements from "./pages/Achievements";
import AIChat from "./pages/AIChat";
import Symptoms from "./pages/Symptoms";
import Charts from "./pages/Charts";
import FullProfile from "./pages/FullProfile";
import NotFound from "./pages/NotFound";
import Doctors from "./pages/Doctors";
import PeriodTracker from "./pages/PeriodTracker";

const queryClient = new QueryClient();

const ONBOARDING_KEY = 'hydromedi_onboarding_complete';

function AppContent() {
  const [showSplash, setShowSplash] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // Check onboarding status while splash is showing
    const onboardingComplete = localStorage.getItem(ONBOARDING_KEY);
    if (!onboardingComplete) {
      setShowOnboarding(true);
    }
  }, []);

  const handleSplashComplete = () => {
    setShowSplash(false);
    setIsReady(true);
  };

  const handleOnboardingComplete = () => {
    localStorage.setItem(ONBOARDING_KEY, 'true');
    setShowOnboarding(false);
  };

  return (
    <>
      {/* Splash Screen */}
      <AnimatePresence>
        {showSplash && (
          <SplashScreen onComplete={handleSplashComplete} />
        )}
      </AnimatePresence>

      {/* Onboarding */}
      <AnimatePresence>
        {isReady && showOnboarding && (
          <Onboarding onComplete={handleOnboardingComplete} />
        )}
      </AnimatePresence>
      
      {/* Main App */}
      {isReady && !showOnboarding && (
        <BrowserRouter>
          <div className="max-w-lg mx-auto min-h-screen bg-background">
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/medications" element={<Medications />} />
              <Route path="/hydration" element={<Hydration />} />
              <Route path="/vitals" element={<Vitals />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/appointments" element={<Appointments />} />
              <Route path="/family" element={<Family />} />
              <Route path="/insights" element={<Insights />} />
              <Route path="/settings" element={<Settings />} />
              <Route path="/emergency" element={<Emergency />} />
              <Route path="/wellness" element={<Wellness />} />
              <Route path="/achievements" element={<Achievements />} />
              <Route path="/ai-chat" element={<AIChat />} />
              <Route path="/symptoms" element={<Symptoms />} />
              <Route path="/charts" element={<Charts />} />
              <Route path="/my-profile" element={<FullProfile />} />
              <Route path="/doctors" element={<Doctors />} />
              <Route path="/period-tracker" element={<PeriodTracker />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
            <BottomNav />
          </div>
        </BrowserRouter>
      )}
    </>
  );
}

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AppProvider>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <AppContent />
      </TooltipProvider>
    </AppProvider>
  </QueryClientProvider>
);

export default App;

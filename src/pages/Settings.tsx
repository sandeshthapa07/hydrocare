import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Bell, Shield, Download, Globe, Moon, Sun, Volume2, VolumeX,
  Fingerprint, Lock, ChevronRight, FileText, Database,
  Smartphone, Languages, Palette
} from 'lucide-react';
import { PageContainer } from '@/components/layout/PageContainer';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/contexts/LanguageContext';
import { cn } from '@/lib/utils';

export default function Settings() {
  const { toast } = useToast();
  const { language, setLanguage, t } = useLanguage();
  const [darkMode, setDarkMode] = useState(document.documentElement.classList.contains('dark'));
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [vibrationEnabled, setVibrationEnabled] = useState(true);
  const [biometricEnabled, setBiometricEnabled] = useState(false);
  const [pinEnabled, setPinEnabled] = useState(false);
  const [showPinSheet, setShowPinSheet] = useState(false);
  const [pin, setPin] = useState('');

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

  const handleExportData = (format: 'json' | 'csv' | 'pdf') => {
    const data = localStorage.getItem('hydromedi-state');
    if (!data) {
      toast({ title: 'No data to export', description: 'Start logging to generate data' });
      return;
    }

    const parsedData = JSON.parse(data);
    const dateStr = new Date().toISOString().split('T')[0];

    if (format === 'json') {
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hydromedi-backup-${dateStr}.json`;
      a.click();
      URL.revokeObjectURL(url);
    } else if (format === 'csv') {
      // Generate CSV for medications
      let csvContent = 'Type,Name,Date,Details\n';
      
      // Medications
      parsedData.medications?.forEach((med: any) => {
        csvContent += `Medication,"${med.name}",${new Date().toISOString()},"${med.dosage} ${med.unit}"\n`;
      });
      
      // Medication logs
      parsedData.medicationLogs?.forEach((log: any) => {
        csvContent += `Dose Taken,${log.medicationId},${log.takenTime || log.scheduledTime},${log.status}\n`;
      });
      
      // Hydration logs
      parsedData.hydrationLogs?.forEach((log: any) => {
        csvContent += `Hydration,Water,${log.loggedAt},${log.amountMl}ml\n`;
      });
      
      // Vitals logs
      parsedData.vitalsLogs?.forEach((log: any) => {
        csvContent += `Vital,${log.type},${log.loggedAt},${log.value} ${log.unit}\n`;
      });

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `hydromedi-export-${dateStr}.csv`;
      a.click();
      URL.revokeObjectURL(url);
    } else if (format === 'pdf') {
      // Generate HTML report and trigger print dialog
      const report = `
        <!DOCTYPE html>
        <html>
        <head>
          <title>HydroMedi Health Report - ${dateStr}</title>
          <style>
            body { font-family: system-ui, sans-serif; padding: 40px; max-width: 800px; margin: 0 auto; }
            h1 { color: #3ABEFF; border-bottom: 2px solid #3ABEFF; padding-bottom: 10px; }
            h2 { color: #2EC4B6; margin-top: 30px; }
            table { width: 100%; border-collapse: collapse; margin: 15px 0; }
            th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
            th { background: #f5f5f5; }
            .stats { display: flex; gap: 20px; margin: 20px 0; }
            .stat { background: #f0f9ff; padding: 15px; border-radius: 8px; flex: 1; }
            .stat-value { font-size: 24px; font-weight: bold; color: #3ABEFF; }
          </style>
        </head>
        <body>
          <h1>🏥 HydroMedi Health Report</h1>
          <p>Generated on ${new Date().toLocaleDateString()}</p>
          
          <div class="stats">
            <div class="stat">
              <div class="stat-value">${parsedData.medications?.length || 0}</div>
              <div>Medications</div>
            </div>
            <div class="stat">
              <div class="stat-value">${parsedData.vitalsLogs?.length || 0}</div>
              <div>Vitals Logged</div>
            </div>
            <div class="stat">
              <div class="stat-value">${((parsedData.hydrationLogs?.reduce((s: number, l: any) => s + l.amountMl, 0) || 0) / 1000).toFixed(1)}L</div>
              <div>Water Logged</div>
            </div>
          </div>

          <h2>💊 Medications</h2>
          <table>
            <tr><th>Name</th><th>Dosage</th><th>Schedule</th></tr>
            ${parsedData.medications?.map((m: any) => `<tr><td>${m.name}</td><td>${m.dosage} ${m.unit}</td><td>${m.schedule?.type || 'Daily'}</td></tr>`).join('') || '<tr><td colspan="3">No medications</td></tr>'}
          </table>

          <h2>❤️ Recent Vitals</h2>
          <table>
            <tr><th>Type</th><th>Value</th><th>Date</th></tr>
            ${parsedData.vitalsLogs?.slice(-10).map((v: any) => `<tr><td>${v.type}</td><td>${v.value} ${v.unit}</td><td>${new Date(v.loggedAt).toLocaleDateString()}</td></tr>`).join('') || '<tr><td colspan="3">No vitals</td></tr>'}
          </table>

          <p style="margin-top: 40px; color: #888; font-size: 12px;">
            This report was generated by HydroMedi Reminder. Consult your healthcare provider for medical advice.
          </p>
        </body>
        </html>
      `;

      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(report);
        printWindow.document.close();
        printWindow.print();
      }
    }

    toast({ title: 'Data exported', description: `Saved as ${format.toUpperCase()}` });
  };

  const handleSetPin = () => {
    if (pin.length === 4) {
      localStorage.setItem('hydromedi-pin', pin);
      setPinEnabled(true);
      setShowPinSheet(false);
      setPin('');
      toast({ title: 'PIN set successfully' });
    }
  };

  const settingSections = [
    {
      title: 'Notifications',
      items: [
        {
          icon: Volume2,
          label: 'Sound',
          description: 'Play sound for reminders',
          type: 'switch' as const,
          value: soundEnabled,
          onChange: setSoundEnabled,
        },
        {
          icon: Smartphone,
          label: 'Vibration',
          description: 'Vibrate for reminders',
          type: 'switch' as const,
          value: vibrationEnabled,
          onChange: setVibrationEnabled,
        },
      ],
    },
    {
      title: 'Appearance',
      items: [
        {
          icon: darkMode ? Moon : Sun,
          label: 'Dark Mode',
          description: 'Switch between light and dark theme',
          type: 'switch' as const,
          value: darkMode,
          onChange: handleToggleDarkMode,
        },
        {
          icon: Languages,
          label: t('settings.language'),
          description: language === 'en' ? 'English' : 'नेपाली',
          type: 'select' as const,
          value: language,
          options: [
            { value: 'en', label: 'English' },
            { value: 'ne', label: 'नेपाली (Nepali)' },
          ],
          onChange: (lang: string) => setLanguage(lang as 'en' | 'ne'),
        },
      ],
    },
    {
      title: 'Security',
      items: [
        {
          icon: Fingerprint,
          label: 'Biometric Lock',
          description: 'Use fingerprint or face ID',
          type: 'switch' as const,
          value: biometricEnabled,
          onChange: (v: boolean) => {
            setBiometricEnabled(v);
            toast({ title: v ? 'Biometric enabled' : 'Biometric disabled', description: 'This feature requires backend integration' });
          },
        },
        {
          icon: Lock,
          label: 'PIN Protection',
          description: pinEnabled ? 'PIN is set' : 'Set a 4-digit PIN',
          type: 'action' as const,
          onClick: () => setShowPinSheet(true),
        },
      ],
    },
    {
      title: 'Data',
      items: [
        {
          icon: Download,
          label: 'Export JSON',
          description: 'Full data backup',
          type: 'action' as const,
          onClick: () => handleExportData('json'),
        },
        {
          icon: FileText,
          label: 'Export CSV',
          description: 'Spreadsheet format',
          type: 'action' as const,
          onClick: () => handleExportData('csv'),
        },
        {
          icon: FileText,
          label: 'Print Report',
          description: 'Generate PDF report',
          type: 'action' as const,
          onClick: () => handleExportData('pdf'),
        },
        {
          icon: Database,
          label: 'Backup',
          description: 'Data saved locally',
          type: 'info' as const,
        },
      ],
    },
  ];

  return (
    <PageContainer
      header={
        <h1 className="text-xl font-bold text-foreground">Settings</h1>
      }
    >
      <div className="space-y-6 mt-4">
        {settingSections.map((section, sectionIndex) => (
          <motion.section
            key={section.title}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: sectionIndex * 0.05 }}
          >
            <h2 className="text-sm font-medium text-muted-foreground mb-3 px-1">
              {section.title}
            </h2>
            <div className="bg-card rounded-2xl shadow-card overflow-hidden">
              {section.items.map((item, index) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.label}
                    className={cn(
                      'flex items-center justify-between p-4',
                      index < section.items.length - 1 && 'border-b border-border'
                    )}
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
                    {item.type === 'switch' && (
                      <Switch
                        checked={item.value as boolean}
                        onCheckedChange={item.onChange as (v: boolean) => void}
                      />
                    )}
                    {item.type === 'select' && (
                      <select
                        value={item.value as string}
                        onChange={(e) => (item.onChange as (v: string) => void)(e.target.value)}
                        className="text-sm bg-muted rounded-lg px-3 py-1.5 border-none"
                      >
                        {item.options?.map((opt) => (
                          <option key={opt.value} value={opt.value}>{opt.label}</option>
                        ))}
                      </select>
                    )}
                    {item.type === 'action' && (
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={item.onClick}
                      >
                        <ChevronRight className="h-5 w-5 text-muted-foreground" />
                      </Button>
                    )}
                    {item.type === 'info' && (
                      <span className="text-sm text-muted-foreground">✓</span>
                    )}
                  </div>
                );
              })}
            </div>
          </motion.section>
        ))}

        {/* App Info */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="text-center pt-4 pb-8 text-sm text-muted-foreground"
        >
          <p>HydroMedi Reminder v1.0.0</p>
          <p className="text-xs mt-1">Made with 💙 for your health</p>
        </motion.div>
      </div>

      {/* PIN Sheet */}
      <Sheet open={showPinSheet} onOpenChange={setShowPinSheet}>
        <SheetContent side="bottom" className="rounded-t-3xl">
          <SheetHeader className="text-left pb-4">
            <SheetTitle>Set PIN</SheetTitle>
          </SheetHeader>
          <div className="space-y-4 pb-8">
            <div className="space-y-2">
              <Label>Enter 4-digit PIN</Label>
              <Input
                type="password"
                maxLength={4}
                placeholder="••••"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                className="rounded-xl text-center text-2xl tracking-widest"
              />
            </div>
            <Button
              onClick={handleSetPin}
              disabled={pin.length !== 4}
              className="w-full gradient-primary shadow-button rounded-full h-12"
            >
              Set PIN
            </Button>
          </div>
        </SheetContent>
      </Sheet>
    </PageContainer>
  );
}

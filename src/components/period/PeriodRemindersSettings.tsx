import { useState } from 'react';
import { motion } from 'framer-motion';
import { Bell, Calendar, Sparkles, Heart, BellRing, BellOff } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useApp } from '@/contexts/AppContext';
import { useNotifications } from '@/hooks/use-notifications';
import { toast } from '@/hooks/use-toast';
import { CycleReminders } from '@/types';

const defaultReminders: CycleReminders = {
  periodReminder: true,
  periodReminderDays: 2,
  fertileReminder: false,
  ovulationReminder: false,
};

export function PeriodRemindersSettings() {
  const { state, dispatch } = useApp();
  const { permission, isSupported, requestPermission, isGranted, sendNotification } = useNotifications();
  const [requesting, setRequesting] = useState(false);
  
  const reminders = state.cycleData.reminders || defaultReminders;
  const mode = state.cycleData.mode || 'tracking_only';

  const updateReminders = async (updates: Partial<CycleReminders>) => {
    // If enabling any reminder, check permission first
    const isEnabling = Object.values(updates).some(v => v === true);
    
    if (isEnabling && !isGranted) {
      setRequesting(true);
      const granted = await requestPermission();
      setRequesting(false);
      
      if (!granted) {
        toast({
          title: 'Permission Required',
          description: 'Please allow notifications to receive reminders.',
          variant: 'destructive',
        });
        return;
      }
    }

    dispatch({
      type: 'UPDATE_CYCLE_DATA',
      payload: {
        reminders: { ...reminders, ...updates },
      },
    });

    // Send a test notification if enabling
    if (isEnabling && isGranted) {
      sendNotification('Reminder Enabled ✓', {
        body: 'You will receive cycle reminders as scheduled.',
        tag: 'reminder-test',
      });
    }

    toast({
      title: updates.periodReminder !== undefined || updates.fertileReminder !== undefined || updates.ovulationReminder !== undefined
        ? (Object.values(updates).some(v => v === true) ? 'Reminder Enabled' : 'Reminder Disabled')
        : 'Settings Updated',
      description: Object.values(updates).some(v => v === true)
        ? 'You will be notified at the scheduled time.'
        : 'Your preferences have been saved.',
    });
  };

  const handleEnableAll = async () => {
    setRequesting(true);
    const granted = await requestPermission();
    setRequesting(false);
    
    if (granted) {
      updateReminders({
        periodReminder: true,
        fertileReminder: true,
        ovulationReminder: true,
      });
    }
  };

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2">
          <Bell className="h-5 w-5 text-rose-500" />
          Reminders
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Permission Status */}
        {isSupported && !isGranted && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-3 rounded-lg bg-amber-500/10 border border-amber-200 dark:border-amber-800"
          >
            <div className="flex items-center gap-3">
              <BellOff className="h-5 w-5 text-amber-600 dark:text-amber-400" />
              <div className="flex-1">
                <p className="text-sm font-medium text-amber-700 dark:text-amber-300">
                  Notifications Disabled
                </p>
                <p className="text-xs text-amber-600/80 dark:text-amber-400/80">
                  Enable to receive period & fertility reminders
                </p>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={handleEnableAll}
                disabled={requesting}
                className="border-amber-300 hover:bg-amber-100 dark:border-amber-700 dark:hover:bg-amber-900/30"
              >
                {requesting ? 'Enabling...' : 'Enable'}
              </Button>
            </div>
          </motion.div>
        )}

        {isGranted && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-200 dark:border-emerald-800"
          >
            <div className="flex items-center gap-2">
              <BellRing className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <p className="text-xs text-emerald-700 dark:text-emerald-300">
                Notifications enabled - you'll receive reminders
              </p>
            </div>
          </motion.div>
        )}

        {/* Period Reminder */}
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-rose-500/20 flex items-center justify-center">
              <Calendar className="h-4 w-4 text-rose-500" />
            </div>
            <div>
              <Label className="text-sm font-medium">Period reminder</Label>
              <p className="text-xs text-muted-foreground">Notify before period starts</p>
            </div>
          </div>
          <Switch
            checked={reminders.periodReminder}
            onCheckedChange={(checked) => updateReminders({ periodReminder: checked })}
            disabled={requesting}
          />
        </motion.div>

        {reminders.periodReminder && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="pl-11"
          >
            <Select
              value={reminders.periodReminderDays.toString()}
              onValueChange={(value) => updateReminders({ periodReminderDays: parseInt(value) })}
            >
              <SelectTrigger className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">1 day before</SelectItem>
                <SelectItem value="2">2 days before</SelectItem>
                <SelectItem value="3">3 days before</SelectItem>
                <SelectItem value="5">5 days before</SelectItem>
                <SelectItem value="7">1 week before</SelectItem>
              </SelectContent>
            </Select>
          </motion.div>
        )}

        {/* Fertile Window Reminder */}
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
              <Sparkles className="h-4 w-4 text-emerald-500" />
            </div>
            <div>
              <Label className="text-sm font-medium">Fertile window</Label>
              <p className="text-xs text-muted-foreground">
                {mode === 'trying_to_conceive' ? 'Best days to conceive' : 'Track fertility window'}
              </p>
            </div>
          </div>
          <Switch
            checked={reminders.fertileReminder}
            onCheckedChange={(checked) => updateReminders({ fertileReminder: checked })}
            disabled={requesting}
          />
        </motion.div>

        {/* Ovulation Reminder */}
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="flex items-center justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-amber-500/20 flex items-center justify-center">
              <Heart className="h-4 w-4 text-amber-500" />
            </div>
            <div>
              <Label className="text-sm font-medium">Ovulation day</Label>
              <p className="text-xs text-muted-foreground">Notify on predicted ovulation</p>
            </div>
          </div>
          <Switch
            checked={reminders.ovulationReminder}
            onCheckedChange={(checked) => updateReminders({ ovulationReminder: checked })}
            disabled={requesting}
          />
        </motion.div>

        {/* Info for TTC mode */}
        {mode === 'trying_to_conceive' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-200 dark:border-emerald-800"
          >
            <p className="text-xs text-emerald-700 dark:text-emerald-300">
              💡 TTC mode enabled: You'll receive enhanced fertility tracking and tips for the best days to conceive.
            </p>
          </motion.div>
        )}

        {!isSupported && (
          <p className="text-xs text-muted-foreground text-center">
            Push notifications are not supported in this browser.
          </p>
        )}
      </CardContent>
    </Card>
  );
}
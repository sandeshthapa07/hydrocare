import { useState, useEffect, useCallback } from 'react';
import { toast } from '@/hooks/use-toast';

export function useNotifications() {
  const [permission, setPermission] = useState<NotificationPermission>('default');
  const [isSupported, setIsSupported] = useState(false);

  useEffect(() => {
    setIsSupported('Notification' in window);
    if ('Notification' in window) {
      setPermission(Notification.permission);
    }
  }, []);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (!isSupported) {
      toast({
        title: 'Not Supported',
        description: 'Push notifications are not supported in this browser.',
        variant: 'destructive',
      });
      return false;
    }

    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      
      if (result === 'granted') {
        toast({
          title: 'Notifications Enabled',
          description: 'You will receive reminders for your cycle events.',
        });
        return true;
      } else if (result === 'denied') {
        toast({
          title: 'Notifications Blocked',
          description: 'Please enable notifications in your browser settings.',
          variant: 'destructive',
        });
        return false;
      }
      return false;
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return false;
    }
  }, [isSupported]);

  const sendNotification = useCallback((title: string, options?: NotificationOptions) => {
    if (!isSupported || permission !== 'granted') {
      return null;
    }

    try {
      const notification = new Notification(title, {
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-192.png',
        ...options,
      });
      return notification;
    } catch (error) {
      console.error('Error sending notification:', error);
      return null;
    }
  }, [isSupported, permission]);

  const scheduleReminder = useCallback((
    title: string,
    body: string,
    triggerDate: Date,
    tag: string
  ) => {
    if (!isSupported || permission !== 'granted') return;

    const now = new Date();
    const delay = triggerDate.getTime() - now.getTime();

    if (delay <= 0) return;

    // Store scheduled reminder in localStorage for persistence
    const reminders = JSON.parse(localStorage.getItem('scheduled-reminders') || '[]');
    reminders.push({ title, body, triggerDate: triggerDate.toISOString(), tag });
    localStorage.setItem('scheduled-reminders', JSON.stringify(reminders));

    // Schedule the notification (will only work while app is open)
    setTimeout(() => {
      sendNotification(title, { body, tag });
    }, delay);
  }, [isSupported, permission, sendNotification]);

  return {
    permission,
    isSupported,
    requestPermission,
    sendNotification,
    scheduleReminder,
    isGranted: permission === 'granted',
  };
}
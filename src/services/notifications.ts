// src/services/notifications.ts
import * as Notifications from "expo-notifications";

/**
 * Allow notifications to show while app is in foreground
 * (helps with testing)
 */
Notifications.setNotificationHandler({
  handleNotification: (async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  })) as any,
});

/**
 * Ensure the user has granted notification permissions
 */
export async function ensureNotificationPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();

  const iosStatus = current.ios?.status;
  const isProvisional =
    iosStatus === Notifications.IosAuthorizationStatus.PROVISIONAL;

  if (current.granted || isProvisional) {
    return true;
  }

  const requested = await Notifications.requestPermissionsAsync();
  const requestedIosStatus = requested.ios?.status;
  const requestedIsProvisional =
    requestedIosStatus === Notifications.IosAuthorizationStatus.PROVISIONAL;

  return requested.granted || requestedIsProvisional;
}

/**
 * Schedule a local reminder for a task
 */
export async function scheduleTaskReminder(args: {
  title: string;
  reminderAt: Date;
}): Promise<string> {
  const secondsFromNow = Math.max(
    1,
    Math.floor((args.reminderAt.getTime() - Date.now()) / 1000)
  );

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: "Reminder",
      body: args.title,
      sound: true,
    },
    trigger: {
      type: "timeInterval",
      seconds: secondsFromNow,
      repeats: false,
    } as any,
  });

  return id;
}

/**
 * Cancel a scheduled reminder
 */
export async function cancelReminder(notificationId?: string): Promise<void> {
  if (!notificationId) return;

  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch {
    // ignore if already delivered or missing
  }
}

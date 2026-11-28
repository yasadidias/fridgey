import * as Notifications from "expo-notifications"
import { Platform } from "react-native"
import { PantryItem } from "../types/pantry"
import { parseISODate } from "../utils/expiry"

const CHANNEL_ID = "expiry-reminders"
let channelReady = false

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false
  })
})

// Android needs a notification channel. If creating it fails we continue
// without it so that the app never crashes because of notifications.
const ensureChannel = async () => {
  if (Platform.OS !== "android" || channelReady) return
  try {
    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: "Expiry reminders",
      importance: Notifications.AndroidImportance.HIGH
    })
    channelReady = true
  } catch (e) {
    console.warn("Could not create notification channel", e)
  }
}

const channelTrigger = () => (channelReady ? { channelId: CHANNEL_ID } : {})

export const requestNotificationPermission = async (): Promise<boolean> => {
  await ensureChannel()

  const existing = await Notifications.getPermissionsAsync()
  let status = existing.status
  if (status !== "granted") {
    const requested = await Notifications.requestPermissionsAsync()
    status = requested.status
  }
  return status === "granted"
}

// 9:00 AM, some days before the expiry date
const reminderTime = (expiry: Date, daysBefore: number) =>
  new Date(
    expiry.getFullYear(),
    expiry.getMonth(),
    expiry.getDate() - daysBefore,
    9,
    0,
    0
  )

// Cancel everything and schedule fresh reminders for all items
export const rescheduleExpiryReminders = async (items: PantryItem[]) => {
  const granted = await requestNotificationPermission()
  if (!granted) return

  await Notifications.cancelAllScheduledNotificationsAsync()

  const now = Date.now()

  for (const item of items) {
    const expiry = parseISODate(item.expiryDate)
    const reminders = [
      {
        daysBefore: 1,
        title: "⏰ Expiring tomorrow",
        body: `${item.name} expires tomorrow. Use it soon!`
      },
      {
        daysBefore: 0,
        title: "⚠️ Expires today",
        body: `${item.name} expires today.`
      }
    ]

    for (const reminder of reminders) {
      const when = reminderTime(expiry, reminder.daysBefore)
      if (when.getTime() <= now) continue

      await Notifications.scheduleNotificationAsync({
        content: { title: reminder.title, body: reminder.body },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.DATE,
          date: when,
          ...channelTrigger()
        }
      })
    }
  }
}

// For testing: shows a notification after 5 seconds
export const sendTestNotification = async (): Promise<boolean> => {
  const granted = await requestNotificationPermission()
  if (!granted) return false

  await Notifications.scheduleNotificationAsync({
    content: { title: "🥬 Fridgey", body: "Notifications are working!" },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 5,
      ...channelTrigger()
    }
  })
  return true
}
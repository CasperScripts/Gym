// Reminder notifications.
// ----------------------
// What works now: while Forge is open (or running in the background on
// Android), it checks once a minute and shows due reminders through the
// service worker.
//
// Limitation: a web app can't wake itself up when fully closed. Reliable
// "app closed" reminders need Web Push from a server, for example
// Firebase Cloud Messaging. The service worker already handles notification
// clicks, so that can be added later without changing the reminder setup.
//
// iPhone: notifications only work after "Add to Home Screen" (iOS 16.4+).

import { useEffect, useRef } from 'react'
import { useStore } from '../store/StoreContext'
import { isHabitDone } from '../store/habitLogic'
import { todayKey } from './dates'
import { storage } from './storage'

export const REMINDERS = {
  morning: { label: 'Morning (gym days)', title: 'Gym today', body: 'Gym today. Pack your bag.' },
  night: { label: 'Night creatine check', title: 'Creatine', body: 'Did you take your creatine?' },
  sunday: { label: 'Sunday meal prep', title: 'Meal prep day', body: 'Meal prep day. Future you will thank you.' },
}

// A reminder only fires within this many minutes after its time, so opening
// the app at night doesn't show the morning reminder.
const WINDOW_MINUTES = 180

export const notificationsSupported = () => typeof window !== 'undefined' && 'Notification' in window

export function notificationPermission() {
  return notificationsSupported() ? Notification.permission : 'unsupported'
}

export async function requestNotificationPermission() {
  if (!notificationsSupported()) return 'unsupported'
  return Notification.requestPermission()
}

export async function showNotification(title, body) {
  if (notificationPermission() !== 'granted') return false
  const options = { body, icon: './icons/icon-192.png', badge: './icons/icon-192.png', tag: title }
  const registration = await navigator.serviceWorker?.getRegistration()
  if (registration) await registration.showNotification(title, options)
  else new Notification(title, options)
  return true
}

const toMinutes = (hhmm) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h * 60 + m
}

/** Which reminders should show right now. */
function dueReminders(state, now) {
  const { reminders, gymDays } = state.settings
  const minutesNow = now.getHours() * 60 + now.getMinutes()
  const inWindow = (time) => minutesNow >= toMinutes(time) && minutesNow < toMinutes(time) + WINDOW_MINUTES

  const due = []
  if (reminders.morning.on && gymDays.includes(now.getDay()) && inWindow(reminders.morning.time)) due.push('morning')
  if (reminders.night.on && inWindow(reminders.night.time) && !isHabitDone(state, 'creatine')) due.push('night')
  if (reminders.sunday.on && now.getDay() === 0 && inWindow(reminders.sunday.time)) due.push('sunday')
  return due
}

/** Hook used once in App.jsx: checks reminders every minute. */
export function useReminders() {
  const { state } = useStore()
  const stateRef = useRef(state)
  stateRef.current = state
  const enabled = state.settings.reminders.enabled

  useEffect(() => {
    if (!enabled) return

    const check = () => {
      if (notificationPermission() !== 'granted') return
      const today = todayKey()
      const sent = storage.load('sentReminders', { date: today, ids: [] })
      const sentToday = sent.date === today ? sent.ids : []

      for (const id of dueReminders(stateRef.current, new Date())) {
        if (sentToday.includes(id)) continue
        showNotification(REMINDERS[id].title, REMINDERS[id].body)
        sentToday.push(id)
      }
      storage.save('sentReminders', { date: today, ids: sentToday })
    }

    check()
    const timer = setInterval(check, 60_000)
    return () => clearInterval(timer)
  }, [enabled])
}

// src/notificationData.js
export const initialNotifications = [
  {
    id: 1,
    type: 'task',
    title: 'New Task Assigned',
    message: 'You have been assigned the "Event Poster Design" task.',
    isRead: false,
    createdAt: '2026-12-08T10:30:00',
    link: '/tasks',
    targetRole: 'user'
  },
  {
    id: 2,
    type: 'event',
    title: 'Event Reminder',
    message: 'ClubPilot Annual Meetup is starting tomorrow.',
    isRead: false,
    createdAt: '2026-12-08T08:00:00',
    link: '/events',
    targetRole: 'all'
  }
];
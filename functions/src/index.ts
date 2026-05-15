import { initializeApp } from 'firebase-admin/app'

initializeApp()

export { processScheduledMessages } from './jobs/processScheduled'

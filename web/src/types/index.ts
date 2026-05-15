import { Timestamp } from 'firebase/firestore'

export type Connection = {
  id: string
  clientId: string
  name: string
  createdAt: Timestamp
}

export type Contact = {
  id: string
  clientId: string
  connectionId: string
  name: string
  phone: string
  createdAt: Timestamp
}

export type MessageStatus = 'scheduled' | 'sent'

export type Message = {
  id: string
  clientId: string
  connectionId: string
  text: string
  status: MessageStatus
  scheduledAt: Timestamp
  targetContactIds: string[]
  createdAt: Timestamp
}

export type MessageFilter = 'all' | 'scheduled' | 'sent'

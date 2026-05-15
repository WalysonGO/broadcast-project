import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  Timestamp,
  serverTimestamp,
  onSnapshot,
} from 'firebase/firestore'
import { db } from '../firebase'
import { Message, MessageStatus } from '../types'

const COL = 'messages'

export const subscribeToMessages = (
  clientId: string,
  connectionId: string,
  callback: (messages: Message[]) => void
) => {
  const q = query(
    collection(db, COL),
    where('clientId', '==', clientId),
    where('connectionId', '==', connectionId),
    orderBy('scheduledAt', 'desc')
  )
  return onSnapshot(q, (snap) =>
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Message)))
  )
}

export const createMessage = (
  clientId: string,
  connectionId: string,
  text: string,
  scheduledAt: Date,
  targetContactIds: string[]
) =>
  addDoc(collection(db, COL), {
    clientId,
    connectionId,
    text,
    status: 'scheduled' as MessageStatus,
    scheduledAt: Timestamp.fromDate(scheduledAt),
    targetContactIds,
    createdAt: serverTimestamp(),
  })

export const updateMessage = (
  id: string,
  text: string,
  scheduledAt: Date,
  targetContactIds: string[]
) =>
  updateDoc(doc(db, COL, id), {
    text,
    scheduledAt: Timestamp.fromDate(scheduledAt),
    targetContactIds,
  })

export const deleteMessage = (id: string) =>
  deleteDoc(doc(db, COL, id))

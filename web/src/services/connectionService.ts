import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  serverTimestamp,
  onSnapshot,
} from 'firebase/firestore'
import { db } from '../firebase'
import { Connection } from '../types'

const COL = 'connections'

export const subscribeToConnections = (
  clientId: string,
  callback: (connections: Connection[]) => void
) => {
  const q = query(
    collection(db, COL),
    where('clientId', '==', clientId),
    orderBy('createdAt', 'desc')
  )
  return onSnapshot(q, (snap) =>
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Connection)))
  )
}

export const createConnection = (clientId: string, name: string) =>
  addDoc(collection(db, COL), { clientId, name, createdAt: serverTimestamp() })

export const updateConnection = (id: string, name: string) =>
  updateDoc(doc(db, COL, id), { name })

export const deleteConnection = (id: string) =>
  deleteDoc(doc(db, COL, id))

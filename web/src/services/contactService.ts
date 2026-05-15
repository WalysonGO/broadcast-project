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
import { Contact } from '../types'

const COL = 'contacts'

export const subscribeToContacts = (
  clientId: string,
  connectionId: string,
  callback: (contacts: Contact[]) => void
) => {
  const q = query(
    collection(db, COL),
    where('clientId', '==', clientId),
    where('connectionId', '==', connectionId),
    orderBy('createdAt', 'desc')
  )
  return onSnapshot(q, (snap) =>
    callback(snap.docs.map((d) => ({ id: d.id, ...d.data() } as Contact)))
  )
}

export const createContact = (
  clientId: string,
  connectionId: string,
  name: string,
  phone: string
) =>
  addDoc(collection(db, COL), {
    clientId,
    connectionId,
    name,
    phone,
    createdAt: serverTimestamp(),
  })

export const updateContact = (id: string, name: string, phone: string) =>
  updateDoc(doc(db, COL, id), { name, phone })

export const deleteContact = (id: string) =>
  deleteDoc(doc(db, COL, id))

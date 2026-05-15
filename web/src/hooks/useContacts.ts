import { useState, useEffect } from 'react'
import { Contact } from '../types'
import { subscribeToContacts } from '../services/contactService'

export const useContacts = (
  clientId: string | undefined,
  connectionId: string | undefined
) => {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!clientId || !connectionId) return
    setLoading(true)
    const unsubscribe = subscribeToContacts(clientId, connectionId, (data) => {
      setContacts(data)
      setLoading(false)
    })
    return unsubscribe
  }, [clientId, connectionId])

  return { contacts, loading }
}

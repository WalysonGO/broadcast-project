import { useState, useEffect } from 'react'
import { Message } from '../types'
import { subscribeToMessages } from '../services/messageService'

export const useMessages = (
  clientId: string | undefined,
  connectionId: string | undefined
) => {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!clientId || !connectionId) return
    setLoading(true)
    const unsubscribe = subscribeToMessages(clientId, connectionId, (data) => {
      setMessages(data)
      setLoading(false)
    })
    return unsubscribe
  }, [clientId, connectionId])

  return { messages, loading }
}

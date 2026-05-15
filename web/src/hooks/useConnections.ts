import { useState, useEffect } from 'react'
import { Connection } from '../types'
import { subscribeToConnections } from '../services/connectionService'

export const useConnections = (clientId: string | undefined) => {
  const [connections, setConnections] = useState<Connection[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!clientId) return
    setLoading(true)
    const unsubscribe = subscribeToConnections(clientId, (data) => {
      setConnections(data)
      setLoading(false)
    })
    return unsubscribe
  }, [clientId])

  return { connections, loading }
}

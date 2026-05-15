import { onSchedule } from 'firebase-functions/v2/scheduler'
import { getFirestore, Timestamp, WriteBatch } from 'firebase-admin/firestore'

export const processScheduledMessages = onSchedule(
  { schedule: 'every 1 minutes', timeZone: 'America/Recife' },
  async () => {
    const db = getFirestore()
    const now = Timestamp.now()

    const snapshot = await db
      .collection('messages')
      .where('status', '==', 'scheduled')
      .where('scheduledAt', '<=', now)
      .get()

    if (snapshot.empty) return

    // Executar em batches de 500 (limite do Firestore)
    const batchSize = 500
    const docs = snapshot.docs

    for (let i = 0; i < docs.length; i += batchSize) {
      const batch: WriteBatch = db.batch()
      docs.slice(i, i + batchSize).forEach((doc) => {
        batch.update(doc.ref, { status: 'sent' })
      })
      await batch.commit()
    }

    console.log(`✅ ${docs.length} mensagens marcadas como enviadas.`)
  }
)

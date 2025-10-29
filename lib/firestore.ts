import {
  collection,
  doc,
  addDoc,
  getDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  query,
  where,
  orderBy,
  limit,
  onSnapshot,
  Timestamp,
  serverTimestamp
} from 'firebase/firestore'
import { db } from '@/lib/firebase'
import { JournalEntry } from '@/types/firebase'

const COLLECTION_NAME = 'journal-entries'

// Convert Firestore document to JournalEntry
function docToEntry(doc: any): JournalEntry {
  const data = doc.data()
  return {
    id: doc.id,
    userId: data.userId,
    date: data.date,
    notes: data.notes || '',
    mediaURLs: data.mediaURLs || [],
    createdAt: data.createdAt?.toMillis() || Date.now(),
    updatedAt: data.updatedAt?.toMillis() || Date.now()
  }
}

// Create a new journal entry
export async function createEntry(entry: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>): Promise<JournalEntry> {
  try {
    const docRef = await addDoc(collection(db, COLLECTION_NAME), {
      ...entry,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp()
    })

    const newDoc = await getDoc(docRef)
    if (!newDoc.exists()) {
      throw new Error('Failed to create entry')
    }

    return docToEntry(newDoc)
  } catch (error) {
    console.error('Error creating entry:', error)
    throw new Error('Failed to create journal entry')
  }
}

// Get a single journal entry by ID
export async function getEntry(entryId: string): Promise<JournalEntry | null> {
  try {
    const docRef = doc(db, COLLECTION_NAME, entryId)
    const docSnap = await getDoc(docRef)

    if (!docSnap.exists()) {
      return null
    }

    return docToEntry(docSnap)
  } catch (error) {
    console.error('Error getting entry:', error)
    throw new Error('Failed to get journal entry')
  }
}

// Get all entries for a user, ordered by date (newest first)
export async function getUserEntries(userId: string, limitCount?: number): Promise<JournalEntry[]> {
  try {
    let q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId),
      orderBy('date', 'desc'),
      orderBy('createdAt', 'desc')
    )

    if (limitCount) {
      q = query(q, limit(limitCount))
    }

    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map(docToEntry)
  } catch (error) {
    console.error('Error getting user entries:', error)
    throw new Error('Failed to get journal entries')
  }
}

// Get entries for a specific date range
export async function getEntriesByDateRange(
  userId: string,
  startDate: string,
  endDate: string
): Promise<JournalEntry[]> {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId),
      where('date', '>=', startDate),
      where('date', '<=', endDate),
      orderBy('date', 'desc')
    )

    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map(docToEntry)
  } catch (error) {
    console.error('Error getting entries by date range:', error)
    throw new Error('Failed to get entries for date range')
  }
}

// Update a journal entry
export async function updateEntry(
  entryId: string,
  updates: Partial<Pick<JournalEntry, 'date' | 'notes' | 'mediaURLs'>>
): Promise<JournalEntry> {
  try {
    const docRef = doc(db, COLLECTION_NAME, entryId)

    await updateDoc(docRef, {
      ...updates,
      updatedAt: serverTimestamp()
    })

    const updatedDoc = await getDoc(docRef)
    if (!updatedDoc.exists()) {
      throw new Error('Entry not found after update')
    }

    return docToEntry(updatedDoc)
  } catch (error) {
    console.error('Error updating entry:', error)
    throw new Error('Failed to update journal entry')
  }
}

// Delete a journal entry
export async function deleteEntry(entryId: string): Promise<void> {
  try {
    const docRef = doc(db, COLLECTION_NAME, entryId)
    await deleteDoc(docRef)
  } catch (error) {
    console.error('Error deleting entry:', error)
    throw new Error('Failed to delete journal entry')
  }
}

// Real-time listener for user entries
export function subscribeToUserEntries(
  userId: string,
  callback: (entries: JournalEntry[]) => void,
  limitCount?: number
): () => void {
  let q = query(
    collection(db, COLLECTION_NAME),
    where('userId', '==', userId),
    orderBy('date', 'desc'),
    orderBy('createdAt', 'desc')
  )

  if (limitCount) {
    q = query(q, limit(limitCount))
  }

  const unsubscribe = onSnapshot(
    q,
    (querySnapshot) => {
      const entries = querySnapshot.docs.map(docToEntry)
      callback(entries)
    },
    (error) => {
      console.error('Error in entries subscription:', error)
      throw new Error('Failed to subscribe to journal entries')
    }
  )

  return unsubscribe
}

// Real-time listener for a single entry
export function subscribeToEntry(
  entryId: string,
  callback: (entry: JournalEntry | null) => void
): () => void {
  const docRef = doc(db, COLLECTION_NAME, entryId)

  const unsubscribe = onSnapshot(
    docRef,
    (docSnap) => {
      if (!docSnap.exists()) {
        callback(null)
      } else {
        callback(docToEntry(docSnap))
      }
    },
    (error) => {
      console.error('Error in entry subscription:', error)
      throw new Error('Failed to subscribe to journal entry')
    }
  )

  return unsubscribe
}

// Get entry count for a user
export async function getUserEntryCount(userId: string): Promise<number> {
  try {
    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId)
    )

    const querySnapshot = await getDocs(q)
    return querySnapshot.size
  } catch (error) {
    console.error('Error getting entry count:', error)
    throw new Error('Failed to get entry count')
  }
}

// Search entries by notes content
export async function searchEntries(
  userId: string,
  searchTerm: string
): Promise<JournalEntry[]> {
  try {
    // Note: Firestore doesn't have full-text search, so this is a basic implementation
    // For production, consider using Algolia or another search service
    const allEntries = await getUserEntries(userId)

    return allEntries.filter(entry =>
      entry.notes.toLowerCase().includes(searchTerm.toLowerCase())
    )
  } catch (error) {
    console.error('Error searching entries:', error)
    throw new Error('Failed to search journal entries')
  }
}

// Get recent entries (last N days)
export async function getRecentEntries(
  userId: string,
  days: number = 7
): Promise<JournalEntry[]> {
  try {
    const dateNDaysAgo = new Date()
    dateNDaysAgo.setDate(dateNDaysAgo.getDate() - days)
    const dateString = dateNDaysAgo.toISOString().split('T')[0]

    const q = query(
      collection(db, COLLECTION_NAME),
      where('userId', '==', userId),
      where('date', '>=', dateString),
      orderBy('date', 'desc')
    )

    const querySnapshot = await getDocs(q)
    return querySnapshot.docs.map(docToEntry)
  } catch (error) {
    console.error('Error getting recent entries:', error)
    throw new Error('Failed to get recent journal entries')
  }
}
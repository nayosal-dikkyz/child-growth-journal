'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { JournalEntryCard } from '@/components/journal-entry-card'
import { JournalEntryForm } from '@/components/journal-entry-form'
import { useAuth } from '@/components/firebase-auth-provider'
import { createEntry, updateEntry, deleteEntry, subscribeToUserEntries } from '@/lib/firestore'
import { JournalEntry } from '@/types/firebase'
import { Plus, BookOpen, Loader2 } from 'lucide-react'

type View = 'entries' | 'new-entry' | 'edit-entry'

export default function Page() {
  const { user } = useAuth()
  const router = useRouter()
  const [view, setView] = useState<View>('entries')
  const [entries, setEntries] = useState<JournalEntry[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [editingEntry, setEditingEntry] = useState<JournalEntry | null>(null)
  const [error, setError] = useState<string | null>(null)

  // Redirect if not authenticated
  useEffect(() => {
    if (!user) {
      router.push('/sign-in')
    }
  }, [user, router])

  // Subscribe to entries
  useEffect(() => {
    if (!user) return

    setLoading(true)
    setError(null)

    try {
      const unsubscribe = subscribeToUserEntries(
        user.uid,
        (userEntries) => {
          setEntries(userEntries)
          setLoading(false)
        },
        50 // Limit to 50 most recent entries
      )

      return unsubscribe
    } catch (err) {
      console.error('Error loading entries:', err)
      setError('Failed to load journal entries')
      setLoading(false)
    }
  }, [user])

  const handleCreateEntry = () => {
    setEditingEntry(null)
    setView('new-entry')
  }

  const handleEditEntry = (entry: JournalEntry) => {
    setEditingEntry(entry)
    setView('edit-entry')
  }

  const handleSaveEntry = async (entryData: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>) => {
    if (!user) throw new Error('User not authenticated')

    setSaving(true)
    setError(null)

    try {
      if (editingEntry) {
        await updateEntry(editingEntry.id, entryData)
      } else {
        await createEntry(entryData)
      }
      setView('entries')
    } catch (err) {
      console.error('Save failed:', err)
      setError(err instanceof Error ? err.message : 'Failed to save entry')
    } finally {
      setSaving(false)
    }
  }

  const handleDeleteEntry = async (entryId: string) => {
    try {
      await deleteEntry(entryId)
    } catch (err) {
      console.error('Delete failed:', err)
      setError(err instanceof Error ? err.message : 'Failed to delete entry')
    }
  }

  const handleCancel = () => {
    setView('entries')
    setEditingEntry(null)
  }

  if (!user) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    )
  }

  if (view === 'new-entry' || view === 'edit-entry') {
    return (
      <div className="flex-1 p-4 md:p-6 overflow-auto">
        <div className="max-w-4xl mx-auto">
          <JournalEntryForm
            userId={user.uid}
            entry={editingEntry}
            onSave={handleSaveEntry}
            onCancel={handleCancel}
            isSaving={saving}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="flex-1 overflow-auto">
      <div className="container mx-auto p-4 md:p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Child Growth Journal</h1>
            <p className="text-muted-foreground">
              Document your child's precious moments and milestones
            </p>
          </div>
          <Button onClick={handleCreateEntry} className="flex items-center gap-2">
            <Plus className="h-4 w-4" />
            New Entry
          </Button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="bg-destructive/15 border border-destructive/50 text-destructive p-4 rounded-lg">
            {error}
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <BookOpen className="h-8 w-8 text-primary" />
                <div>
                  <p className="text-2xl font-bold">{entries.length}</p>
                  <p className="text-sm text-muted-foreground">Total Entries</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <Plus className="h-8 w-8 text-green-600" />
                <div>
                  <p className="text-2xl font-bold">
                    {entries.filter(e => new Date(e.date) > new Date(Date.now() - 7 * 24 * 60 * 60 * 1000)).length}
                  </p>
                  <p className="text-sm text-muted-foreground">This Week</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center space-x-2">
                <div className="h-8 w-8 bg-blue-100 rounded-full flex items-center justify-center">
                  <span className="text-blue-600 font-semibold text-sm">📸</span>
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {entries.reduce((total, entry) => total + entry.mediaURLs.length, 0)}
                  </p>
                  <p className="text-sm text-muted-foreground">Photos & Videos</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Journal Entries */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold">Journal Entries</h2>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin" />
            </div>
          ) : entries.length === 0 ? (
            <Card>
              <CardContent className="p-12 text-center">
                <BookOpen className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No entries yet</h3>
                <p className="text-muted-foreground mb-6">
                  Start documenting your child's journey by creating your first journal entry.
                </p>
                <Button onClick={handleCreateEntry}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create First Entry
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {entries.map((entry) => (
                <JournalEntryCard
                  key={entry.id}
                  entry={entry}
                  onEdit={handleEditEntry}
                  onDelete={handleDeleteEntry}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
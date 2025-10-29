'use client'

import React, { useState, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Calendar } from '@/components/ui/calendar'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { CalendarIcon, Save, X } from 'lucide-react'
import { format } from 'date-fns'
import { JournalEntry } from '@/types/firebase'
import { FileUpload } from '@/components/ui/file-upload'
import { deleteFile } from '@/lib/firebase-storage'
import { cn } from '@/lib/utils'

const journalEntrySchema = z.object({
  date: z.string().min(1, 'Date is required'),
  notes: z.string().min(1, 'Notes are required').max(1000, 'Notes must be less than 1000 characters'),
  mediaURLs: z.array(z.string()).default([])
})

type JournalEntryForm = z.infer<typeof journalEntrySchema>

interface JournalEntryFormProps {
  userId: string
  entry?: JournalEntry | null
  onSave: (entry: Omit<JournalEntry, 'id' | 'createdAt' | 'updatedAt'>) => Promise<void>
  onCancel: () => void
  isSaving?: boolean
}

export function JournalEntryForm({ userId, entry, onSave, onCancel, isSaving = false }: JournalEntryFormProps) {
  const [uploadedFiles, setUploadedFiles] = useState<Array<{ url: string; fileName: string }>>([])
  const [error, setError] = useState<string | null>(null)
  const [date, setDate] = useState<Date | undefined>(entry ? new Date(entry.date) : new Date())

  const form = useForm<JournalEntryForm>({
    resolver: zodResolver(journalEntrySchema),
    defaultValues: {
      date: entry?.date || format(new Date(), 'yyyy-MM-dd'),
      notes: entry?.notes || '',
      mediaURLs: entry?.mediaURLs || []
    }
  })

  useEffect(() => {
    if (entry) {
      form.reset({
        date: entry.date,
        notes: entry.notes,
        mediaURLs: entry.mediaURLs
      })
      setDate(new Date(entry.date))
    }
  }, [entry, form])

  const handleFilesUploaded = (files: Array<{ url: string; fileName: string }>) => {
    setUploadedFiles(prev => [...prev, ...files])
    const allUrls = [...form.getValues('mediaURLs'), ...files.map(f => f.url)]
    form.setValue('mediaURLs', allUrls)
    setError(null)
  }

  const handleRemoveMedia = async (index: number) => {
    const mediaURLs = form.getValues('mediaURLs')
    const urlToRemove = mediaURLs[index]

    // Try to delete from Firebase Storage if it was uploaded
    const uploadedFile = uploadedFiles.find(f => f.url === urlToRemove)
    if (uploadedFile) {
      try {
        await deleteFile(uploadedFile.fileName)
      } catch (error) {
        console.error('Failed to delete file from storage:', error)
      }
    }

    // Remove from form
    const newURLs = mediaURLs.filter((_, i) => i !== index)
    form.setValue('mediaURLs', newURLs)

    // Remove from uploaded files state
    setUploadedFiles(prev => prev.filter(f => f.url !== urlToRemove))
  }

  const onSubmit = async (data: JournalEntryForm) => {
    setError(null)

    try {
      await onSave({
        userId,
        date: data.date,
        notes: data.notes,
        mediaURLs: data.mediaURLs
      })
    } catch (error) {
      console.error('Save failed:', error)
      setError(error instanceof Error ? error.message : 'Failed to save entry')
    }
  }

  const selectedDate = date ? format(date, 'yyyy-MM-dd') : ''

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>{entry ? 'Edit Entry' : 'New Entry'}</CardTitle>
          <Button variant="ghost" size="sm" onClick={onCancel}>
            <X className="h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            <FormField
              control={form.control}
              name="date"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Date</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant="outline"
                          className={cn(
                            'w-full pl-3 text-left font-normal',
                            !field.value && 'text-muted-foreground'
                          )}
                        >
                          {field.value ? (
                            format(new Date(field.value), 'PPP')
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={date}
                        onSelect={(newDate) => {
                          setDate(newDate)
                          if (newDate) {
                            field.onChange(format(newDate, 'yyyy-MM-dd'))
                          }
                        }}
                        disabled={(date) =>
                          date > new Date() || date < new Date('1900-01-01')
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="notes"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Notes</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Write about your child's day, milestones, special moments..."
                      className="min-h-[120px] resize-none"
                      {...field}
                    />
                  </FormControl>
                  <p className="text-xs text-muted-foreground">
                    {field.value.length}/1000 characters
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-4">
              <Label>Photos & Videos</Label>
              <FileUpload
                userId={userId}
                onFilesUploaded={handleFilesUploaded}
                disabled={isSaving}
                maxFiles={5}
              />

              {form.watch('mediaURLs').length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {form.watch('mediaURLs').map((url, index) => (
                    <div key={index} className="relative group">
                      {url.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                        <img
                          src={url}
                          alt={`Upload ${index + 1}`}
                          className="w-full h-24 object-cover rounded-lg"
                        />
                      ) : (
                        <div className="w-full h-24 bg-muted rounded-lg flex items-center justify-center">
                          <span className="text-xs text-muted-foreground">Video</span>
                        </div>
                      )}
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="absolute top-1 right-1 h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => handleRemoveMedia(index)}
                        disabled={isSaving}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex space-x-2 pt-4">
              <Button
                type="submit"
                disabled={isSaving}
                className="flex-1"
              >
                {isSaving ? (
                  <>
                    <Save className="mr-2 h-4 w-4 animate-pulse" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="mr-2 h-4 w-4" />
                    {entry ? 'Update Entry' : 'Save Entry'}
                  </>
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={onCancel}
                disabled={isSaving}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Form>
      </CardContent>
    </Card>
  )
}
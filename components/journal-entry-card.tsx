'use client'

import React, { useState } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from '@/components/ui/alert-dialog'
import { Calendar, Edit, Trash2, PlayCircle, Image as ImageIcon, X } from 'lucide-react'
import { JournalEntry } from '@/types/firebase'
import { format } from 'date-fns'

interface JournalEntryCardProps {
  entry: JournalEntry
  onEdit?: (entry: JournalEntry) => void
  onDelete?: (entryId: string) => void
  showActions?: boolean
}

export function JournalEntryCard({ entry, onEdit, onDelete, showActions = true }: JournalEntryCardProps) {
  const [selectedMedia, setSelectedMedia] = useState<{ url: string; type: string } | null>(null)

  const formatDate = (dateString: string) => {
    try {
      const date = new Date(dateString)
      return format(date, 'MMMM d, yyyy')
    } catch {
      return dateString
    }
  }

  const formatDateForInput = (dateString: string) => {
    return new Date(dateString).toISOString().split('T')[0]
  }

  const getMediaType = (url: string): 'image' | 'video' => {
    const videoExtensions = ['mp4', 'webm', 'mov', 'ogg']
    const extension = url.split('.').pop()?.toLowerCase()
    return videoExtensions.includes(extension || '') ? 'video' : 'image'
  }

  const handleDelete = () => {
    if (onDelete) {
      onDelete(entry.id)
    }
  }

  const handleEdit = () => {
    if (onEdit) {
      onEdit(entry)
    }
  }

  return (
    <>
      <Card className="w-full">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="space-y-1">
              <CardTitle className="text-lg flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                {formatDate(entry.date)}
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                {format(new Date(entry.createdAt), 'h:mm a')}
              </p>
            </div>
            {showActions && (
              <div className="flex space-x-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleEdit}
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Entry</AlertDialogTitle>
                      <AlertDialogDescription>
                        Are you sure you want to delete this journal entry? This action cannot be undone.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Cancel</AlertDialogCancel>
                      <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                        Delete
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {entry.notes && (
              <div>
                <p className="text-sm whitespace-pre-wrap">{entry.notes}</p>
              </div>
            )}

            {entry.mediaURLs.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium">
                  Media ({entry.mediaURLs.length})
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {entry.mediaURLs.map((url, index) => {
                    const mediaType = getMediaType(url)
                    return (
                      <div
                        key={index}
                        className="relative group cursor-pointer aspect-square bg-muted rounded-lg overflow-hidden"
                        onClick={() => setSelectedMedia({ url, type: mediaType })}
                      >
                        {mediaType === 'image' ? (
                          <img
                            src={url}
                            alt={`Journal media ${index + 1}`}
                            className="w-full h-full object-cover transition-transform group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-muted">
                            <PlayCircle className="h-8 w-8 text-muted-foreground" />
                            <div className="absolute bottom-1 right-1">
                              <Badge variant="secondary" className="text-xs">
                                Video
                              </Badge>
                            </div>
                          </div>
                        )}
                        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                      </div>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Media Modal */}
      {selectedMedia && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedMedia(null)}
        >
          <div className="relative max-w-4xl max-h-full">
            <Button
              variant="ghost"
              size="icon"
              className="absolute -top-12 right-0 text-white hover:bg-white/20"
              onClick={() => setSelectedMedia(null)}
            >
              <X className="h-6 w-6" />
            </Button>

            {selectedMedia.type === 'image' ? (
              <img
                src={selectedMedia.url}
                alt="Full size media"
                className="max-w-full max-h-[80vh] object-contain rounded-lg"
              />
            ) : (
              <video
                src={selectedMedia.url}
                controls
                className="max-w-full max-h-[80vh] rounded-lg"
              />
            )}
          </div>
        </div>
      )}
    </>
  )
}
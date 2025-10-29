'use client'

import React, { useState, useRef, useCallback } from 'react'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Card, CardContent } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Upload, X, FileImage, FileVideo, Loader2 } from 'lucide-react'
import { uploadFile, validateFile, formatFileSize, getFileType } from '@/lib/firebase-storage'
import { MediaUploadProgress } from '@/types/firebase'

interface FileUploadProps {
  userId: string
  onFilesUploaded: (files: Array<{ url: string; fileName: string }>) => void
  maxFiles?: number
  disabled?: boolean
}

interface FileWithPreview extends File {
  preview?: string
  id: string
  uploadProgress?: MediaUploadProgress
}

export function FileUpload({ userId, onFilesUploaded, maxFiles = 10, disabled = false }: FileUploadProps) {
  const [selectedFiles, setSelectedFiles] = useState<FileWithPreview[]>([])
  const [isUploading, setIsUploading] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])

    if (selectedFiles.length + files.length > maxFiles) {
      setUploadError(`You can only upload up to ${maxFiles} files at once`)
      return
    }

    const validFiles: FileWithPreview[] = []
    const errors: string[] = []

    files.forEach(file => {
      const validation = validateFile(file)
      if (validation.isValid) {
        const fileWithPreview: FileWithPreview = {
          ...file,
          id: Math.random().toString(36).substring(7),
          preview: getFileType(file) === 'photo' ? URL.createObjectURL(file) : undefined
        }
        validFiles.push(fileWithPreview)
      } else {
        errors.push(`${file.name}: ${validation.error}`)
      }
    })

    if (errors.length > 0) {
      setUploadError(errors.join('; '))
    }

    setSelectedFiles(prev => [...prev, ...validFiles])
    setUploadError(null)
  }, [selectedFiles.length, maxFiles])

  const handleRemoveFile = useCallback((fileId: string) => {
    setSelectedFiles(prev => {
      const file = prev.find(f => f.id === fileId)
      if (file?.preview) {
        URL.revokeObjectURL(file.preview)
      }
      return prev.filter(f => f.id !== fileId)
    })
  }, [])

  const handleUpload = useCallback(async () => {
    if (selectedFiles.length === 0 || !userId) return

    setIsUploading(true)
    setUploadError(null)

    try {
      const uploadPromises = selectedFiles.map(async (file) => {
        const result = await uploadFile(
          file,
          userId,
          (progress) => {
            setSelectedFiles(prev =>
              prev.map(f =>
                f.id === file.id
                  ? { ...f, uploadProgress: progress }
                  : f
              )
            )
          }
        )
        return result
      })

      const results = await Promise.all(uploadPromises)

      // Clean up previews
      selectedFiles.forEach(file => {
        if (file.preview) {
          URL.revokeObjectURL(file.preview)
        }
      })

      setSelectedFiles([])
      onFilesUploaded(results)
    } catch (error) {
      console.error('Upload failed:', error)
      setUploadError(error instanceof Error ? error.message : 'Upload failed')
    } finally {
      setIsUploading(false)
    }
  }, [selectedFiles, userId, onFilesUploaded])

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
  }, [])

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    const files = Array.from(e.dataTransfer.files)

    if (selectedFiles.length + files.length > maxFiles) {
      setUploadError(`You can only upload up to ${maxFiles} files at once`)
      return
    }

    const validFiles: FileWithPreview[] = []
    const errors: string[] = []

    files.forEach(file => {
      const validation = validateFile(file)
      if (validation.isValid) {
        const fileWithPreview: FileWithPreview = {
          ...file,
          id: Math.random().toString(36).substring(7),
          preview: getFileType(file) === 'photo' ? URL.createObjectURL(file) : undefined
        }
        validFiles.push(fileWithPreview)
      } else {
        errors.push(`${file.name}: ${validation.error}`)
      }
    })

    if (errors.length > 0) {
      setUploadError(errors.join('; '))
    }

    setSelectedFiles(prev => [...prev, ...validFiles])
    setUploadError(null)
  }, [selectedFiles.length, maxFiles])

  return (
    <div className="space-y-4">
      <div
        className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center hover:border-muted-foreground/50 transition-colors"
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <div className="flex flex-col items-center space-y-2">
          <Upload className="h-10 w-10 text-muted-foreground" />
          <div className="text-sm text-muted-foreground">
            <p>Drag and drop files here, or click to select files</p>
            <p className="text-xs mt-1">
              Photos up to 10MB, Videos up to 50MB
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled || isUploading}
          >
            Select Files
          </Button>
        </div>
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept="image/*,video/*"
          onChange={handleFileSelect}
          className="hidden"
          disabled={disabled || isUploading}
        />
      </div>

      {uploadError && (
        <Alert variant="destructive">
          <AlertDescription>{uploadError}</AlertDescription>
        </Alert>
      )}

      {selectedFiles.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <div className="space-y-3">
              <Label className="text-sm font-medium">
                Selected Files ({selectedFiles.length}/{maxFiles})
              </Label>

              {selectedFiles.map((file) => (
                <div key={file.id} className="flex items-center space-x-3 p-2 bg-muted rounded-lg">
                  {file.preview ? (
                    <img
                      src={file.preview}
                      alt={file.name}
                      className="h-12 w-12 object-cover rounded"
                    />
                  ) : (
                    <div className="h-12 w-12 bg-muted-foreground/10 rounded flex items-center justify-center">
                      {getFileType(file) === 'video' ? (
                        <FileVideo className="h-6 w-6 text-muted-foreground" />
                      ) : (
                        <FileImage className="h-6 w-6 text-muted-foreground" />
                      )}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{file.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatFileSize(file.size)}
                    </p>

                    {file.uploadProgress && (
                      <div className="mt-2 space-y-1">
                        <Progress value={file.uploadProgress.progress} className="h-1" />
                        {file.uploadProgress.state === 'error' && (
                          <p className="text-xs text-destructive">
                            {file.uploadProgress.error}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveFile(file.id)}
                    disabled={isUploading}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ))}

              <div className="flex space-x-2 pt-2">
                <Button
                  onClick={handleUpload}
                  disabled={isUploading || selectedFiles.length === 0}
                  className="flex-1"
                >
                  {isUploading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Uploading...
                    </>
                  ) : (
                    <>
                      <Upload className="mr-2 h-4 w-4" />
                      Upload {selectedFiles.length} file{selectedFiles.length !== 1 ? 's' : ''}
                    </>
                  )}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    selectedFiles.forEach(file => {
                      if (file.preview) {
                        URL.revokeObjectURL(file.preview)
                      }
                    })
                    setSelectedFiles([])
                  }}
                  disabled={isUploading}
                >
                  Clear
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
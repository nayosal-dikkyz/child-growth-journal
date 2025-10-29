import { ref, uploadBytesResumable, getDownloadURL, deleteObject } from 'firebase/storage'
import { storage } from '@/lib/firebase'
import { MediaUploadProgress, FileUploadOptions } from '@/types/firebase'

const FILE_SIZE_LIMITS = {
  photo: 10 * 1024 * 1024, // 10MB
  video: 50 * 1024 * 1024  // 50MB
}

const ACCEPTED_TYPES = {
  photo: ['image/jpeg', 'image/png', 'image/gif', 'image/webp'],
  video: ['video/mp4', 'video/webm', 'video/quicktime']
}

export function validateFile(file: File): { isValid: boolean; error?: string } {
  const isPhoto = ACCEPTED_TYPES.photo.includes(file.type)
  const isVideo = ACCEPTED_TYPES.video.includes(file.type)

  if (!isPhoto && !isVideo) {
    return {
      isValid: false,
      error: 'Invalid file type. Please upload photos (JPG, PNG, GIF, WebP) or videos (MP4, WebM, MOV)'
    }
  }

  const maxSize = isPhoto ? FILE_SIZE_LIMITS.photo : FILE_SIZE_LIMITS.video

  if (file.size > maxSize) {
    const maxSizeMB = maxSize / (1024 * 1024)
    return {
      isValid: false,
      error: `File size too large. Maximum size for ${isPhoto ? 'photos' : 'videos'} is ${maxSizeMB}MB`
    }
  }

  return { isValid: true }
}

export function generateFileName(userId: string, file: File): string {
  const timestamp = new Date().getTime()
  const randomString = Math.random().toString(36).substring(2, 8)
  const extension = file.name.split('.').pop() || ''
  const baseName = file.name.replace(`.${extension}`, '').replace(/[^a-zA-Z0-9]/g, '_')

  return `${userId}/${timestamp}_${randomString}_${baseName}.${extension}`
}

export async function uploadFile(
  file: File,
  userId: string,
  onProgress?: (progress: MediaUploadProgress) => void
): Promise<{ url: string; fileName: string }> {
  return new Promise((resolve, reject) => {
    // Validate file
    const validation = validateFile(file)
    if (!validation.isValid) {
      reject(new Error(validation.error))
      return
    }

    // Generate unique filename
    const fileName = generateFileName(userId, file)
    const storageRef = ref(storage, fileName)

    // Start upload
    const uploadTask = uploadBytesResumable(storageRef, file)

    uploadTask.on('state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100

        if (onProgress) {
          onProgress({
            progress: Math.round(progress),
            bytesTransferred: snapshot.bytesTransferred,
            totalBytes: snapshot.totalBytes,
            state: 'running'
          })
        }
      },
      (error) => {
        console.error('Upload error:', error)

        let errorMessage = 'Upload failed'
        switch (error.code) {
          case 'storage/unauthorized':
            errorMessage = 'You are not authorized to upload files'
            break
          case 'storage/canceled':
            errorMessage = 'Upload was canceled'
            break
          case 'storage/network-error':
            errorMessage = 'Network error occurred during upload'
            break
          case 'storage/quota-exceeded':
            errorMessage = 'Storage quota exceeded'
            break
          default:
            errorMessage = error.message || 'Upload failed'
        }

        if (onProgress) {
          onProgress({
            progress: 0,
            bytesTransferred: 0,
            totalBytes: file.size,
            state: 'error',
            error: errorMessage
          })
        }

        reject(new Error(errorMessage))
      },
      async () => {
        try {
          const downloadURL = await getDownloadURL(uploadTask.snapshot.ref)

          if (onProgress) {
            onProgress({
              progress: 100,
              bytesTransferred: file.size,
              totalBytes: file.size,
              state: 'success'
            })
          }

          resolve({
            url: downloadURL,
            fileName: fileName
          })
        } catch (error) {
          console.error('Error getting download URL:', error)
          reject(new Error('Failed to get file URL'))
        }
      }
    )
  })
}

export async function deleteFile(fileName: string): Promise<void> {
  try {
    const storageRef = ref(storage, fileName)
    await deleteObject(storageRef)
  } catch (error) {
    console.error('Error deleting file:', error)
    throw new Error('Failed to delete file')
  }
}

export async function uploadMultipleFiles(
  files: File[],
  userId: string,
  onProgress?: (fileIndex: number, progress: MediaUploadProgress) => void
): Promise<Array<{ url: string; fileName: string }>> {
  const uploadPromises = files.map((file, index) =>
    uploadFile(file, userId, (progress) => {
      if (onProgress) {
        onProgress(index, progress)
      }
    })
  )

  try {
    const results = await Promise.all(uploadPromises)
    return results
  } catch (error) {
    console.error('Error uploading multiple files:', error)
    throw error
  }
}

export function getFileType(file: File): 'photo' | 'video' {
  const isPhoto = ACCEPTED_TYPES.photo.includes(file.type)
  return isPhoto ? 'photo' : 'video'
}

export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'

  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}
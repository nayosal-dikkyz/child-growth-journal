import { User } from 'firebase/auth'

export interface AuthUser {
  uid: string
  email: string | null
  displayName: string | null
  photoURL: string | null
  emailVerified: boolean
}

export interface AuthState {
  user: AuthUser | null
  loading: boolean
  error: string | null
}

export interface JournalEntry {
  id: string
  userId: string
  date: string
  notes: string
  mediaURLs: string[]
  createdAt: string
  updatedAt: string
}

export interface MediaUploadProgress {
  progress: number
  bytesTransferred: number
  totalBytes: number
  state: 'running' | 'paused' | 'success' | 'error'
  error?: string
}

export interface FileUploadOptions {
  maxSize: number // in bytes
  acceptedTypes: string[]
}
# Project Requirements Document (PRD)

## 1. Project Overview

**Child Growth Journal** is a simple, private web application that lets parents track their child’s milestones, memories, and growth over time. By combining secure user authentication, a clean timeline interface, and the ability to upload photos and videos, it solves the common problem of scattered or hard-to-find family memories. Instead of juggling folders on your phone or mixing up social media posts, you get one centralized, private space to record every giggle, first step, and birthday.

We’re building this because busy parents deserve an easy, secure way to document and revisit cherished moments without worrying about privacy or complicated setups. Our key objectives are: 1) seamless user signup and login, 2) reliable media upload and storage, 3) an intuitive dashboard that displays entries in chronological order, and 4) a fast, responsive experience on any device. Success means parents can make an entry in under 30 seconds, view past moments instantly, and trust that their data remains private.

## 2. In-Scope vs. Out-of-Scope

### In-Scope (Version 1)
- User authentication with email/password via Firebase Authentication.  
- Personal dashboard showing a chronological or grid timeline of journal entries.  
- Creating, editing, and deleting text-based journal entries.  
- Photo and video uploads attached to each entry, stored in Firebase Storage.  
- Metadata saved in Firestore (date, notes, media URLs).  
- Responsive UI built with Next.js, Tailwind CSS, and shadcn/ui components.  
- Light and dark mode support following system preferences.  
- Real-time updates using Firestore listeners or SWR for fresh data without page reloads.

### Out-of-Scope (Later Phases)
- Social login (Google, Facebook, etc.).  
- Sharing or exporting entries (PDF, social media).  
- Advanced search, tagging, or filtering of entries.  
- In-app video editing, cropping, or thumbnail generation.  
- Offline mode or mobile-native app.  
- Analytics or usage reporting dashboards.

## 3. User Flow

When a new user visits the app, they land on a sign-up page where they enter their email and password. After verifying their email, they’re taken to the main dashboard. The dashboard displays existing entries in chronological order, with small photo or video thumbnails and brief notes. A prominent “New Entry” button invites users to add a memory.

Clicking “New Entry” opens a form (either a modal or separate page) where the user picks a date, writes notes, and selects photo(s) or video(s). Upon hitting “Save,” the client uploads media via a Next.js API route to Firebase Storage, then writes an entry document in Firestore. Success redirects the user back to the dashboard, where the new entry instantly appears thanks to real-time listeners. Users can click an entry to view full details, edit text, replace media, or delete it.

## 4. Core Features

- **Authentication**: Sign up, sign in, password reset using Firebase Auth.  
- **Dashboard & Timeline**: Chronological or grid view of entries, built with `Card` components.  
- **Journal Entry Form**: Date picker, text notes, file inputs for photos/videos.  
- **Media Upload**: Next.js API route using Firebase Admin SDK to store files in Firebase Storage.  
- **Data Storage**: Firestore documents for each entry (`date`, `notes`, `mediaURLs`).  
- **Real-Time Sync**: Firestore listeners or SWR for live UI updates.  
- **Responsive & Theming**: Tailwind CSS + shadcn/ui, light/dark mode.  
- **Error Handling**: User-friendly messages for upload failures, invalid files, or network issues.

## 5. Tech Stack & Tools

- **Frontend**: Next.js (App Router) with TypeScript  
- **UI Library**: `shadcn/ui` components + Tailwind CSS v4  
- **Backend (Server-Side)**: Next.js API Routes written in TypeScript  
- **Authentication**: Firebase Authentication (email/password)  
- **Database**: Firestore (Firebase) for entry metadata  
- **Storage**: Firebase Storage for photos and videos  
- **Data Fetching**: SWR or React Query for client-side caching and real-time updates  
- **Deployment**: Vercel for hosting, Docker for local development environment  
- **IDE & Plugins**: VS Code with ESLint, Prettier, Tailwind CSS IntelliSense

## 6. Non-Functional Requirements

- **Performance**: Initial dashboard load under 1 second on a 4G connection.  
- **Security**: Firebase Security Rules to restrict reads/writes to authenticated user’s own data only. All API routes must validate user tokens.  
- **Reliability**: 99.9% uptime on Vercel. Retry logic for transient upload failures.  
- **Usability**: Entry creation flow in under 30 seconds. Clear error messages and form validations.  
- **Accessibility**: WCAG 2.1 AA compliance (keyboard navigation, proper contrast, ARIA labels).

## 7. Constraints & Assumptions

- **Firebase Availability**: Requires active Firebase project with Auth, Firestore, and Storage enabled.  
- **Modern Browser**: Assumes Chrome, Firefox, Safari, or Edge with ES6 support.  
- **User Internet**: Users need an internet connection for real-time features and media uploads.  
- **File Size Limits**: Browser-level checks to restrict file uploads to 10 MB per photo and 50 MB per video.

## 8. Known Issues & Potential Pitfalls

- **Large Media Uploads**: Uploading big video files may time out. Mitigation: enforce client-side file size limits, show progress bars, and consider resumable uploads using Firebase SDK.  
- **API Rate Limits**: Firestore and Storage have quotas. Mitigation: batch writes where possible and monitor usage.  
- **CORS Errors**: Ensure Next.js API and Firebase Storage are correctly configured for CORS.  
- **Security Rule Misconfigurations**: Overly permissive rules could expose data. Mitigation: write thorough tests for Firestore Security Rules.  
- **Responsive Edge Cases**: Complex layouts might break on very small screens. Mitigation: test on multiple viewport sizes, use fluid CSS utilities.

---

This PRD lays out all functional and technical details for **Child Growth Journal**’s first release. It provides a clear blueprint so an AI model can generate subsequent technical specs—frontend guidelines, backend structure, file organization, and testing plans—without any missing information or ambiguity.
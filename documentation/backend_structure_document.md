# Backend Structure Document

This document outlines the backend architecture, hosting choices, and infrastructure components for the **Child Growth Journal** application. It uses everyday language to ensure clarity for all readers.

## 1. Backend Architecture

Overall, the backend is built on the **Next.js** framework’s full-stack capabilities. Key points:

- **Design Pattern**: Modular, feature-based file structure
  - Separates concerns into folders like `/app`, `/components`, `/lib`, and `/api` routes.
- **Frameworks and Languages**:
  - Next.js (App Router) for both server-rendered pages and API routes.
  - TypeScript for type safety across client and server code.
- **Serverless Functions**:
  - Each API route runs as a serverless function (via Vercel), scaling automatically based on demand.
- **Scalability**:
  - Firestore (NoSQL) scales horizontally to handle growing data.
  - Vercel auto-scales functions without manual intervention.
- **Maintainability**:
  - Clear module boundaries and reusable UI components (`shadcn/ui`).
  - TypeScript interfaces enforce data consistency.
- **Performance**:
  - Server-Side Rendering (SSR) for fast initial page loads.
  - Built-in image optimization and edge caching via Vercel’s CDN.

## 2. Database Management

The project uses **Firebase** services for data and file storage:

- **Firestore (NoSQL Document Database)**
  - Stores journal entry metadata (dates, notes, media URLs).
  - Organizes data into collections and documents.
  - Supports real-time listeners for instant UI updates.
- **Firebase Storage**
  - Manages binary files (photos, videos).
  - Each upload generates a secure URL stored in Firestore.
- **Data Access**:
  - Client libraries (Firebase SDK) handle authentication and data operations.
  - Next.js API routes use the Firebase Admin SDK to keep credentials safe.
- **Data Practices**:
  - TypeScript interfaces define document shapes.
  - Offline caching and retry logic supplied by Firebase.

## 3. Database Schema

Because we use Firestore (a NoSQL database), here is our human-readable schema:

1. **Collection: users**
   - Document ID: `userId` (from Firebase Authentication)
   - Fields:
     - `email` (string)
     - `displayName` (string)
     - `photoURL` (string, optional)
     - `createdAt` (timestamp)

2. **Collection: journalEntries**
   - Document ID: auto-generated or a UUID
   - Fields:
     - `userId` (string) — reference to the owning user
     - `entryDate` (timestamp) — date of the milestone
     - `notes` (string) — parent’s description
     - `media` (array of objects) — each object has:
       - `url` (string) — public URL in Firebase Storage
       - `type` (string) — e.g., "photo" or "video"
       - `thumbnailUrl` (string, optional) — optimized image
     - `createdAt` (timestamp)
     - `updatedAt` (timestamp)

## 4. API Design and Endpoints

We build RESTful endpoints using Next.js API routes under `/app/api`:

- **Authentication Middleware**
  - Validates Firebase ID tokens on protected routes.

- **POST `/api/journal/upload`**
  - Purpose: Upload a photo or video file.
  - Workflow:
    1. Receives file buffer and metadata.
    2. Uses Firebase Admin SDK to push to Storage.
    3. Returns the file’s public URL and thumbnail URL (if generated).

- **POST `/api/journal`**
  - Purpose: Create a new journal entry document.
  - Expects: `entryDate`, `notes`, `media` array, `userId`.
  - Saves metadata in Firestore.

- **GET `/api/journal`**
  - Purpose: Fetch all entries for the authenticated user.
  - Supports query parameters (e.g., `limit`, `orderBy`).

- **GET `/api/journal/[id]`**
  - Purpose: Fetch a single entry by its ID.

- **PUT `/api/journal/[id]`**
  - Purpose: Update notes or media of an existing entry.

- **DELETE `/api/journal/[id]`**
  - Purpose: Remove an entry and its associated media.

## 5. Hosting Solutions

- **Next.js App on Vercel**
  - Global edge network for fast page loads.
  - Automatic SSL/TLS, zero-config deployments.
  - Pay-as-you-use serverless functions.
- **Firebase Services on Google Cloud**
  - Firestore and Storage handle scaling and backups.
  - Integrates seamlessly with Firebase Authentication.
- **Cost-Effectiveness**
  - Free tiers available for all critical services.
  - Auto-scaling avoids over-provisioning resources.

## 6. Infrastructure Components

- **Load Balancing & CDN**
  - Vercel’s edge network routes user requests to the nearest server.
- **Caching**
  - HTTP caching headers on static assets.
  - In-browser caching and revalidation via SWR or React Query.
- **Image Optimization**
  - Next.js `<Image>` component serves resized, WebP images.
- **Background Tasks** (optional)
  - Firebase Cloud Functions or scheduled triggers for tasks like thumbnail generation.

## 7. Security Measures

- **Authentication & Authorization**
  - Firebase Authentication issues JWTs for users.
  - API routes verify tokens before granting access.
- **Data Protection**
  - HTTPS for all traffic.
  - Firestore and Storage Security Rules ensure users only access their own data.
- **Environment Variables**
  - Stored securely in Vercel (e.g., Firebase service account keys).
- **Encryption**
  - Data encrypted at rest and in transit by Google Cloud.
- **Regulatory Compliance**
  - Built on GDPR- and HIPAA-capable platforms; you can configure retention, auditing, and data deletion policies as needed.

## 8. Monitoring and Maintenance

- **Logging**
  - Vercel’s built-in logs for API invocations.
  - Firebase Console logs for Firestore and Storage operations.
- **Error Tracking**
  - Integrate Sentry or Vercel Error Analytics for runtime exceptions.
- **Performance Monitoring**
  - Vercel Analytics for real user metrics (TTFB, LCP).
  - Firebase Performance Monitoring if deeper insights are needed.
- **Maintenance Strategies**
  - Scheduled dependency updates via Dependabot.
  - Regular review of Firebase Security Rules.
  - Automated backups of Firestore data.

## 9. Conclusion and Overall Backend Summary

This backend setup combines the power of Next.js’s serverless API routes with Firebase’s managed data services to create a **scalable**, **secure**, and **maintainable** foundation for the Child Growth Journal. Key takeaways:

- Serverless functions on Vercel allow seamless scaling and minimal ops overhead.
- Firestore and Firebase Storage deliver flexible, real-time data handling and file management.
- Security is enforced at every layer—authentication, SSL, and strict access rules.
- Monitoring and automated maintenance keep the system reliable over time.

Altogether, this backend architecture meets the goals of privacy, performance, and developer productivity, ensuring that parents can focus on capturing precious moments without worrying about infrastructure complexity.
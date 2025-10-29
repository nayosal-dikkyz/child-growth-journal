# Security Guidelines for Child Growth Journal

This document outlines the security-by-design principles and practical controls you must implement when building and deploying the Child Growth Journal application. It aligns with industry best practices to ensure confidentiality, integrity, and availability of user data (especially sensitive media and PII).

---

## 1. Security Principles

• Security by Design: Integrate security into every phase—from architecture to deployment.
• Least Privilege: Grant only the minimal permissions required.
• Defense in Depth: Layer controls so that a single failure does not compromise the system.
• Fail Securely: On errors, deny access and avoid exposing internal details.
• Secure Defaults: Ship with the most restrictive settings and require explicit opt-in for relaxed behavior.

---

## 2. Authentication & Access Control

### 2.1 Firebase Authentication
• Use Firebase Auth (email/password, social logins) to handle sign-up, sign-in, password resets, and session management.  
• Enforce strong password policies: minimum length 8+, uppercase, lowercase, number, symbol.  
• Enable MFA (e.g., SMS or TOTP) for increased account security.  

### 2.2 Session & Token Security
• All tokens (ID tokens, refresh tokens) must be stored in HttpOnly, Secure, SameSite=strict cookies.  
• Implement short-lived ID tokens and handle token refresh on the server-side.  
• Revoke tokens on sign-out and on sensitive profile changes.  

### 2.3 Role-Based Access Control (RBAC)
• Define at least two roles: `user` (standard parent) and `admin` (system administrator).  
• Enforce RBAC on every Cloud Function and API Route—verify the user’s role in the request context before proceeding.  

---

## 3. Input Handling & File Uploads

### 3.1 Client-Side Validation
• Restrict selectable file types to approved MIME types (`image/jpeg`, `image/png`, `video/mp4`).  
• Enforce size limits (e.g., max 5 MB for images, 50 MB for videos).  

### 3.2 Server-Side Validation
• In Next.js API Route `/api/journal/upload`, re-validate file type, extension, and size.  
• Reject any request that fails validation with a generic error message (avoid detailed stack traces).  

### 3.3 Secure Storage
• Use Firebase Storage with bucket-level security rules:
  - Users can only upload under `/users/{uid}/…` and read their own files.  
  - Deny all public writes or reads by default.  
• Sanitize file names (e.g., UUID-based naming) to prevent path traversal or collisions.  

---

## 4. Data Protection & Privacy

### 4.1 Data in Transit
• Enforce HTTPS/TLS 1.2+ for all client–server and server–storage communications.  
• Redirect HTTP requests to HTTPS at the CDN or load-balancer level.  

### 4.2 Data at Rest
• Rely on Firebase’s built-in encryption-at-rest for Firestore and Storage.  
• For additional PII fields in Firestore (e.g., email), consider application-level encryption before persistence.  

### 4.3 Secrets Management
• Do not commit Firebase service account JSON, API keys, or other credentials to source control.  
• Use environment variables managed by Vercel or a secrets manager (e.g., AWS Secrets Manager) for server-side config.  

---

## 5. API & Service Security

### 5.1 Next.js API Routes
• Authenticate every request via Firebase Admin SDK (`verifyIdToken`).  
• Implement rate limiting (e.g., 100 requests/min per IP) using middleware to mitigate brute-force or DoS.  
• Validate all JSON payloads with a schema (e.g., `zod`) to guard against injection attacks.  

### 5.2 CORS & CSRF
• Configure CORS to allow only your production and staging domains.  
• Protect state-changing POST/PUT/DELETE endpoints with CSRF tokens stored in cookies and verified per request.  

---

## 6. Web Application Security Hygiene

### 6.1 Content Security Policy (CSP)
• Enforce a strict CSP header:
  ```
  Content-Security-Policy:
    default-src 'self';
    script-src 'self' https://www.gstatic.com;
    style-src 'self' 'unsafe-inline' https://fonts.googleapis.com;
    img-src 'self' https://firebasestorage.googleapis.com;
    frame-ancestors 'none';
  ```

### 6.2 Additional Security Headers
• Strict-Transport-Security: `max-age=63072000; includeSubDomains; preload`  
• X-Content-Type-Options: `nosniff`  
• X-Frame-Options: `DENY`  
• Referrer-Policy: `no-referrer-when-downgrade`  

### 6.3 Secure Cookies
• Set `HttpOnly`, `Secure`, and `SameSite=Strict` on all session cookies.  

---

## 7. Infrastructure & Deployment

• Disable source-map and debug flags in production builds.  
• Host on Vercel with automatic TLS provisioning and CDN distribution.  
• Enable Vercel Environment Protection: separate variables for `development`, `preview`, and `production`.  
• Perform regular dependency scans (e.g., GitHub Dependabot or Snyk) and apply critical patches immediately.  

---

## 8. Firebase Security Rules

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId}/entries/{entryId} {
      allow read, write: if request.auth.uid == userId;
    }
  }
}

service firebase.storage {
  match /b/{bucket}/o {
    match /users/{userId}/{allPaths=**} {
      allow read, write: if request.auth.uid == userId;
    }
  }
}
```

Review and test these rules thoroughly in the Firebase console’s emulator before deploying to production.

---

## 9. Continuous Testing & Monitoring

• Implement end-to-end tests (Playwright / Cypress) to cover login, file uploads, and permission enforcement.  
• Monitor errors and performance with a SaaS like Sentry or Datadog; redact PII in logs.  
• Schedule periodic security reviews and penetration tests, focusing on file upload endpoints and Firebase rules.

---

By following these guidelines, the Child Growth Journal will maintain a robust security posture—protecting both parent and child data throughout the entire application lifecycle.
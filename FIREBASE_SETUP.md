# Firebase Setup Instructions

This guide will help you set up Firebase for your Child Growth Journal application.

## 1. Create a Firebase Project

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" or "Create a project"
3. Enter a project name (e.g., "child-growth-journal")
4. Enable Google Analytics (optional)
5. Click "Create project"

## 2. Add Firebase to Your Web App

1. In your Firebase project dashboard, click the Web icon (`</>`) to add a web app
2. Enter an app name (e.g., "Child Growth Journal Web App")
3. Click "Register app"
4. Copy the Firebase configuration object

## 3. Configure Environment Variables

1. Create a new file called `.env.local` in the root directory of your project
2. Add your Firebase configuration to the file:

```env
# Firebase Configuration
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key_here
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your-project-id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id_here
```

**Replace the values with your actual Firebase configuration from step 2.**

## 4. Enable Authentication

1. In Firebase Console, go to "Authentication" in the left sidebar
2. Click "Get started" if it's your first time
3. Go to "Sign-in method" tab
4. Enable "Email/Password" provider
5. Click "Save"

## 5. Configure Firestore Database

1. In Firebase Console, go to "Firestore Database" in the left sidebar
2. Click "Create database"
3. Choose "Start in test mode" for now (we'll add security rules later)
4. Select a location for your database
5. Click "Enable"

## 6. Set Up Firebase Storage

1. In Firebase Console, go to "Storage" in the left sidebar
2. Click "Get started"
3. Choose "Start in test mode" for now
4. Select a location (same as your Firestore)
5. Click "Done"

## 7. Update Security Rules

### Firestore Security Rules

1. Go to Firestore Database → Rules tab
2. Replace the default rules with:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can only access their own journal entries
    match /journal-entries/{entryId} {
      allow read, write, delete: if request.auth != null && request.auth.uid == resource.data.userId;
      allow create: if request.auth != null && request.auth.uid == request.resource.data.userId;
    }
  }
}
```

### Storage Security Rules

1. Go to Storage → Rules tab
2. Replace the default rules with:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    // Users can only access their own files
    match /{userId}/{allPaths=**} {
      allow read, write, delete: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

## 8. Run the Application

After completing all the steps above:

1. Make sure your `.env.local` file is properly configured
2. Run the development server:
   ```bash
   npm run dev
   ```
3. Open [http://localhost:3000](http://localhost:3000) in your browser

## 9. Test the Application

1. **Sign Up**: Create a new account
2. **Email Verification**: Check your email for the verification link
3. **Sign In**: Log in with your verified account
4. **Create Journal Entry**: Add photos, videos, and notes
5. **Manage Entries**: Edit or delete entries as needed

## Troubleshooting

### Common Issues

1. **"Firebase configuration not found"**
   - Make sure your `.env.local` file is in the correct location
   - Verify all environment variables are set correctly
   - Restart your development server after updating the file

2. **"Permission denied" errors**
   - Check your security rules
   - Make sure you're logged in with the correct account

3. **"Email not verified" error**
   - Check your spam folder for the verification email
   - You can also test without email verification by removing the check in the sign-in code

4. **Storage upload failures**
   - Verify your storage bucket name is correct
   - Check storage security rules
   - Make sure file size limits are respected (10MB for photos, 50MB for videos)

### Environment Variables Reference

- `NEXT_PUBLIC_FIREBASE_API_KEY`: Your Firebase API key
- `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`: Your project's auth domain (usually `project-id.firebaseapp.com`)
- `NEXT_PUBLIC_FIREBASE_PROJECT_ID`: Your Firebase project ID
- `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`: Your storage bucket name (usually `project-id.appspot.com`)
- `NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID`: Your messaging sender ID
- `NEXT_PUBLIC_FIREBASE_APP_ID`: Your Firebase app ID

## Production Deployment

When deploying to production:

1. Make sure to add your environment variables to your hosting platform
2. Update your security rules to be more restrictive if needed
3. Consider enabling Firebase Analytics and monitoring
4. Set up proper error logging and monitoring

## Support

If you encounter any issues:

1. Check the Firebase documentation: https://firebase.google.com/docs
2. Review the browser console for specific error messages
3. Verify all configuration steps have been completed correctly
4. Make sure your Firebase project is in the correct pricing tier (Spark Plan is free)

Happy journaling! 🎉
flowchart TD
    A[Start] --> B{User Logged In?}
    B -->|Yes| C[Dashboard]
    B -->|No| D[Sign In or Sign Up]
    D --> E[Sign In]
    D --> F[Sign Up]
    E --> B
    F --> B
    C --> G[Add Journal Entry]
    G --> H[Entry Form]
    H --> I[Select Photo or Video]
    I --> J[Submit Entry]
    J --> K[API Upload Route]
    K --> L[Upload to Firebase Storage]
    K --> M[Save Metadata to Firestore]
    L --> C
    M --> C
    C --> N[View Entries]
    N --> C
    C --> O[Sign Out]
    O --> B
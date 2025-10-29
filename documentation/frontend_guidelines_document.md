# Frontend Guideline Document

This document outlines the frontend setup, architecture, and best practices for the Child Growth Journal project. It’s written in everyday language so that anyone—whether you’re a developer or not—can get a clear picture of how the frontend works and why.

## 1. Frontend Architecture

**Frameworks and Libraries**
- **Next.js (App Router)**: Our main framework. It handles routing, server-side rendering (SSR), static site generation (SSG), and API routes all in one.  
- **TypeScript**: Gives us type safety, so we catch errors early and keep our data structures consistent (for example, every journal entry always has a `date`, `notes`, and `mediaURL`).  
- **shadcn/ui**: A lightweight UI component library built on top of Tailwind CSS. It provides ready-made components (cards, dialogs, buttons) that we can customize.  
- **Tailwind CSS (v4)**: A utility-first CSS framework. It keeps our styles consistent and eliminates the need to write custom CSS for every small thing.

**How This Supports Scalability, Maintainability, and Performance**
- **Scalability**: Next.js lets us break the app into pages and API routes, so we can add new features (like a `journal/new` page) without touching existing code.  
- **Maintainability**: Component-based design (via React and shadcn/ui) means each piece of UI lives in its own file. If you need to tweak the photo uploader, you only touch `PhotoUploader.tsx`.  
- **Performance**: Next.js’s SSR, static generation, and the built-in `<Image>` component optimize page load speed. Tailwind CSS’s small final bundle and on-demand style generation keep CSS payloads minimal.

## 2. Design Principles

- **Simplicity & Usability**: The UI is clean and distraction-free. Parents can focus on adding notes and images without wading through menus.  
- **Accessibility**: We follow WCAG guidelines—semantic HTML, proper ARIA labels on dialogs and inputs, and high-contrast text colors.  
- **Responsiveness**: The design adapts to phones, tablets, and desktops. Cards stack vertically on mobile and form elements resize gracefully.  
- **Consistency**: With a shared Tailwind configuration and theme tokens, every button, input, and heading looks and feels the same throughout the app.

### Applying These Principles
- All form fields include labels and error messages.  
- Interactive elements (buttons, links) have visible focus states.  
- Layouts use Flexbox and Grid utilities from Tailwind to adjust seamlessly across screen sizes.

## 3. Styling and Theming

**Styling Approach**
- **Methodology**: We use Tailwind CSS classes directly in markup—no custom BEM naming is needed.  
- **Pre-processor**: None—Tailwind handles everything.  

**Theming**
- We support **light** and **dark** modes by leveraging Tailwind’s `dark:` variants. The app follows the user’s system preference by default, but users can toggle modes in settings (to be built).  

**Visual Style**
- **Modern Flat Design**: Simple shapes, minimal shadows, smooth rounded corners.  
- **Subtle Glassmorphism on Cards** (optional enhancement): A very light backdrop blur behind cards for a soft, layered look.  

**Color Palette**  
```txt
Primary:    #5A67D8  (Indigo 600)
Secondary:  #F6E05E  (Yellow 300)
Accent:     #68D391  (Green 400)
Background Light: #F7FAFC  (Gray 50)
Background Dark:  #1A202C  (Gray 900)
Text Dark:        #2D3748  (Gray 800)
Text Light:       #EDF2F7  (Gray 100)
Error:            #E53E3E  (Red 600)
```  

**Fonts**
- **Headings**: Poppins (Google Fonts), weight 600–700 for a friendly, readable look.  
- **Body**: Inter (Google Fonts), weight 400–500 for clear text at small sizes.

## 4. Component Structure

**Organization**
- **`/components/ui`**: Reusable building blocks from shadcn/ui (Buttons, Cards, Dialogs).  
- **`/components/journal`**: App-specific components like `JournalEntryCard.tsx`, `PhotoUploader.tsx`, and `EntryForm.tsx`.  

**Reusability and Maintainability**
- Each component has its own folder and an accompanying CSS module or Tailwind utilities.  
- Shared logic (e.g., common props, types) lives in `/components/ui` or a `types.ts` file.  
- Props interfaces are defined with TypeScript to ensure each component gets what it expects.

## 5. State Management

**Authentication State**
- Managed by a React Context called `AuthContext`. It wraps the app in `_app.tsx` (or the top-level layout) and provides `user`, `signIn`, `signOut` methods.  

**Data Fetching & Cache**
- We use **SWR** (Stale-While-Revalidate) to fetch journal entries from Firestore. SWR handles caching, revalidation, and real-time updates when paired with Firestore listeners.  

**Local UI State**
- Controlled inside components using React’s `useState` and `useReducer` (for complex forms).  

## 6. Routing and Navigation

**Routing**
- Powered by **Next.js App Router** (`/app` directory).  
- Pages and layouts are file-based:  
  - `/app/layout.tsx` holds the global layout (header, footer).  
  - `/app/dashboard/page.tsx` shows the journal timeline.  
  - `/app/journal/new/page.tsx` contains the form for new entries.  

**Navigation**
- A top navigation bar with links to Dashboard, New Entry, and Settings (future).  
- Protected routes: The Dashboard and Journal pages are wrapped in an `AuthGuard` component to redirect unauthenticated users to `/login`.

## 7. Performance Optimization

- **Lazy Loading**: Use dynamic `import()` for heavy components (e.g., media viewers).  
- **Code Splitting**: Next.js automatically splits code by route.  
- **Image Optimization**: Use Next.js’s `<Image>` component with `loading="lazy"`.  
- **Asset Optimization**: Tailwind CSS purges unused styles in production.  
- **Memoization**: Use `React.memo` and `useMemo` for expensive calculations or large lists.

## 8. Testing and Quality Assurance

**Unit Testing**
- **Jest** + **React Testing Library** for component tests.  
- Write tests for critical components like `PhotoUploader` (file validation) and `JournalEntryCard` (renders data correctly).  

**Integration Testing**
- Jest with mocks for Firebase SDK to test data fetching and form submissions.  

**End-to-End Testing**
- **Playwright** or **Cypress** to simulate the full user flow:  
  1) Sign up / sign in  
  2) Fill out and submit a new entry (including photo or video upload)  
  3) See the new entry appear on the Dashboard  

**Continuous Integration**
- GitHub Actions runs linting, type checks, unit tests, and E2E tests on every pull request.

## 9. Conclusion and Overall Frontend Summary

The Child Growth Journal’s frontend is built for clarity, speed, and ease of use. By combining Next.js’s powerful App Router with TypeScript, Tailwind CSS, and shadcn/ui, we get a solid, scalable foundation. Swapping in Firebase Authentication, Firestore, and Storage ensures user data and media stay private and safe.  

Our design principles—simplicity, accessibility, and responsiveness—guide every decision, from color choices to component structure. State management with React Context and SWR keeps data flows predictable, while Next.js’s routing and performance features deliver a fast, polished experience.  

With thorough testing in place and a clear architecture, any developer can confidently extend this project: add new features, tweak the look, or integrate additional services. This guideline should leave no questions unanswered about how the frontend is set up and why it’s organized the way it is. Enjoy building the memory-keeping tool parents will love!  

---  
*Last updated: [Date]*
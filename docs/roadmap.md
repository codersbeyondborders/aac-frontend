# Smart AAC Frontend Development Roadmap

This document outlines the implementation plan and tasks for building the Smart AAC frontend application, a platform for creating personalized AI-powered augmentative and alternative communication (AAC) boards.

## Phase 1: Core Foundation (Weeks 1-2)

This phase focuses on setting up the project, implementing user authentication, and establishing the basic application structure.

### Tasks

- [x] **Project Setup & Configuration**
  - [x] Initialize React application using `create-react-app` with the TypeScript template.
  - [x] Install core dependencies: `firebase`, `react-router-dom`, `@mui/material` (or another UI library), `react-dnd`, `react-dnd-html5-backend`.
  - [x] Define and implement the project's directory structure (`components`, `pages`, `services`, `hooks`, `contexts`, etc.).
  - [x] Set up global styling, theme, and responsive design breakpoints.

- [x] **Firebase Authentication**
  - [x] Configure a new Firebase project and integrate the SDK into the React app.
  - [x] Implement an `AuthService` to handle sign-up, sign-in, sign-out, and password reset logic.
  - [x] Create an `AuthContext` to manage and provide global authentication state.
  - [x] Build UI components for Login, Registration, and Forgot Password forms.
  - [x] Implement protected routes to restrict access to authenticated users.

- [x] **Application Layout & Navigation**
  - [x] Configure `react-router-dom` for client-side routing.
  - [x] Build main layout components (e.g., `Header`, `Sidebar`, `MainContent`, `Footer`).
  - [x] Create the basic page structure for all main app sections.

- [x] **Backend API Integration**
  - [x] Create a reusable `ApiService` base class for making HTTP requests to the backend.
  - [x] Implement logic to automatically attach the Firebase ID token (`Authorization: Bearer ...`) to authenticated requests.
  - [x] Establish a consistent error handling and response parsing mechanism for API calls.

## Phase 2: Icon Generation (Weeks 3-4)

This phase focuses on the core feature of the application: generating custom AAC icons using AI.

### Tasks

- [x] **Text-to-Icon Generation**
  - [x] Develop the `IconGenerator` component with a tabbed interface for different generation methods.
  - [x] Implement the text input form for users to describe the desired icon.
  - [x] Create an `IconService` to handle API calls to the `/icons/generate-from-text` endpoint.
  - [x] Integrate with a `UserProfileService` to fetch the user's cultural context to enhance icon generation.
  - [x] Display the generated icon with options to save or discard.

- [x] **Image-to-Icon Generation**
  - [x] Add an image upload feature to the `IconGenerator` component, including file type validation and a preview of the uploaded image.
  - [x] Extend the `IconService` to support multipart/form-data uploads to the `/icons/generate-from-image` endpoint.

- [x] **User Icon Library**
  - [x] Create a new page to display the user's saved icons.
  - [x] Build a responsive `IconGrid` component to display icons.
  - [x] Implement pagination or infinite scrolling for the icon library using the `IconService`.
  - [x] Add functionality to delete icons from the library.

## Phase 3: Board Management (Weeks 5-6)

This phase involves building the interface for users to create, customize, and manage their communication boards.

### Tasks

- [x] **Board Builder Interface**
  - [x] Set up `react-dnd` to enable drag-and-drop functionality.
  - [x] Create a `BoardBuilder` page with a sidebar for the user's icon library and a main canvas area for the board.
  - [x] Implement the drag-and-drop interaction, allowing users to move icons from the library onto the board.

- [x] **Board Customization**
  - [x] Allow users to position icons on the board grid.
  - [x] Implement functionality to remove icons from the board.
  - [x] Add form fields for setting the board's title, description, and other metadata.

- [x] **API Integration & Persistence**
  - [x] Create a `BoardService` to manage all board-related API calls (create, read, update, delete).
  - [x] Implement the logic to save the board layout and its associated icons to the backend.
  - [x] Develop functionality to load existing boards into the builder for editing.

- [x] **Board Templates**
  - [x] Design a system for users to start from pre-defined board templates.
  - [x] Create a gallery or selection screen for available templates.

## Phase 4: Community & Sharing (Weeks 7-8)

This phase focuses on building social features, allowing users to share their creations and benefit from the community.

### Tasks

- [x] **Public Board Gallery**
  - [x] Create a "Community" page to display publicly shared boards.
  - [x] Implement search and filtering options (e.g., by category, keywords).
  - [x] Build a preview mode to view public boards without editing.

- [x] **Board Sharing & Copying**
  - [x] Add a "Make Public" option in the `BoardBuilder`.
  - [x] Implement a "Copy to My Boards" feature, allowing users to duplicate a public board for their own use and customization.

## Phase 5: Advanced Features & Polish (Weeks 9-12)

This final phase is dedicated to improving the user experience through advanced features, optimization, and thorough testing before launch.

### Tasks

- [x] **Enhance the UI**
  - [x] Make the UI more engaging and fun while keeping it simple and easy to use.

- [x] **Progressive Web App (PWA)**
  - [x] Add a service worker and manifest file to make the app installable.
  - [x] Implement caching strategies for offline access to essential assets and user data (like saved boards).

- [x] **Performance Optimization**
  - [x] Audit the application's performance using tools like Lighthouse.
  - [x] Implement code-splitting and lazy loading for routes and heavy components.
  - [x] Optimize image assets to reduce load times.

- [x] **Accessibility (a11y)**
  - [x] Conduct a full accessibility audit to ensure compliance with WCAG 2.1 AA standards.
  - [x] Ensure all interactive elements are keyboard-navigable and have proper ARIA attributes for screen readers.

- [x] **Testing & Deployment**
  - [x] Write comprehensive unit and integration tests, aiming for >80% code coverage.
  - [ ] Develop end-to-end (E2E) tests for critical user flows using a framework like Cypress.
  - [x] Set up a CI/CD pipeline for automated testing and deployment.
  - [x] Deploy the final application to CloudRun.
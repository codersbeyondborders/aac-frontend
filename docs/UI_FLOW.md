# Smart AAC Board — App Flow Document

## 1. Overview

**App Name:** Smart AAC Board  
**Purpose:**  
Smart AAC Board is a playful and accessible communication web app designed for individuals with speech or language difficulties. It allows anyone to use public AAC boards without logging in, while creators (therapists, parents, educators) can sign up to design and manage personalized boards with AI-powered icon generation.

### Core Principles
- **Zero-Friction Access:** Anyone can explore and use boards without authentication.  
- **Playful UI:** Simple, visual, and game-like interaction.  
- **AI-Powered Creation:** Culturally-aware icon generation from text or images.
- **Inclusive by Default:** All boards created can be shared publicly for community use.  

---

## 2. Information Architecture

1. **Home Page** (`/`)
2. **Explore Boards** (Public Boards Directory) (`/boards`)
3. **Board View** (Public Board Page) (`/boards/:boardId`)
4. **Authentication**  
   - Register & Sign In (`/auth`)
5. **Onboarding** (Profile Creation) (`/onboarding`)
   - Step 1: Location
   - Step 2: Languages
   - Step 3: Demographics
6. **Dashboard** (`/dashboard`)
   - My Boards List
   - Create Board Button
   - Navigation to Explore & Profile
7. **Board Management**
   - Create Board (`/dashboard/boards/new`)
   - Edit Board (`/dashboard/boards/:boardId/edit`)
   - View Board (`/board/:boardId`)
8. **Profile Settings** (`/profile`)
   - Edit profile information
   - Update cultural preferences

---

## 3. User Types

### 3.1 Guest User
- Can browse and open all public boards.
- Can build sentences and play audio using public boards.
- No login required.

### 3.2 Creator (Registered User)
- Can create and manage boards.
- Must complete onboarding profile after sign up.
- All created boards are automatically public.

---

## 4. User Flows

### 4.1 Home Page

**URL:** `/`  
**Sections:**
- **Hero Section:** Introduction to Smart AAC Board.  
- **Primary Buttons:**
  - `Register`
  - `Sign In`
  - `Explore Boards`

**Flow:**
1. User lands on the home page.
2. Can either:
   - Explore public boards.
   - Register for a new account.
   - Sign in to manage existing boards.

---

### 4.2 Explore Boards (Public Boards Directory)

**URL:** `/boards`  
**Purpose:** Allow anyone to discover and open boards created by users.  

**Layout:**
- Optional search and filters (e.g., language, tags).  
- **Board Cards**:
  - Board name  
  - Creator name (optional)  
  - Optional language/demographic tags  

**Flow:**
1. User clicks **Explore Boards**.
2. Public grid of all boards is displayed.
3. Clicking a board tile → opens the **Board View**.
4. No authentication required.

---

### 4.3 Board View (Public Board Page)

**URL:** `/boards/:boardId`

**Purpose:** Enable sentence building and communication using tiles.

**UI Elements:**
1. **Sentence Bar**
   - Shows constructed sentence.
   - Actions:
     - `Speak` (plays all selected tile audios sequentially)
     - `Delete Last Word`
     - `Clear Sentence`
2. **Tile Grid**
   - Each tile displays:
     - **Icon**
     - **Label** (e.g. “Yes”, “Water”, “I want”)
   - Tap on a tile:
     - Adds word to sentence bar.
     - Plays tile audio.

**Design Notes:**
- Fun, visual, large-tile layout (3–5 columns).  
- Simple colors and motion.  
- Always visible sentence bar at top or bottom.

---

### 4.4 Authentication

**URL:** `/auth`  
**Method:** Firebase Email + Password  

**Tabs:**
- Sign In
- Register

**Fields:**
- Email  
- Password  
- Confirm Password (Register only)

**Flow:**

**Register:**
1. User creates account with email and password.
2. Firebase creates user account.
3. On success → redirect to **Onboarding** (`/onboarding`).

**Sign In:**
1. User signs in with existing credentials.
2. System checks profile status via `GET /api/v1/profile/status`.
3. If profile incomplete → redirect to **Onboarding** (`/onboarding`).
4. If profile complete → redirect to **Dashboard** (`/dashboard`).

---

### 4.5 Onboarding (Profile Creation)

**URL:** `/onboarding`  
**Purpose:** Gather cultural profile data to personalize AI icon generation for the user's needs.  

**API Integration:**
- Check status: `GET /api/v1/profile/status`
- Save step: `PUT /api/v1/profile/step/{step}`
- Create complete profile: `POST /api/v1/profile`

**Steps:**

#### Step 1 — Location
**Fields:**
- Country (required, max 100 chars)
- Region / State / Province (required, max 100 chars)

**API Call:** `PUT /api/v1/profile/step/location`
```json
{
  "country": "United States",
  "region": "California"
}
```

#### Step 2 — Languages
**Fields:**
- Primary Language (required)
- Primary Dialect (required)
- Secondary Language (optional)
- Secondary Dialect (optional)

**API Call:** `PUT /api/v1/profile/step/languages`
```json
{
  "primary": {
    "language": "English",
    "dialect": "American English"
  },
  "secondary": {
    "language": "Spanish",
    "dialect": "Mexican Spanish"
  }
}
```

#### Step 3 — Demographics
**Fields:**
- Age (optional, 1-120)
- Gender (optional, max 50 chars)
- Religion (optional, max 100 chars)
- Ethnicity (optional, max 100 chars)

**API Call:** `PUT /api/v1/profile/step/demographics`
```json
{
  "age": 25,
  "gender": "Female",
  "religion": "Christianity",
  "ethnicity": "Hispanic/Latino"
}
```

**Flow:**
1. User completes each step sequentially.
2. Each step saves to backend via API.
3. Progress tracked via `profileStatus.currentStep`.
4. After completing all steps → redirect to **Dashboard** (`/dashboard`).

---

### 4.6 Dashboard

**URL:** `/dashboard`  
**Purpose:** Creator’s control panel for managing boards.  

**Sections:**
- **Header:**
  - App logo/name  
  - Buttons: `Create Board`, `Sign Out`
- **My Boards Section:**
  - List or grid of user-created boards
  - Each board tile includes:
    - Board name  
    - `Edit`, `Delete`, and `View Public` buttons  

**Actions:**
- Create a new board  
- Edit existing boards  
- Delete boards  
- Sign out  

---

### 4.7 Create Board

**URL:** `/dashboard/boards/new`

**Process:**
1. Enter **Board Name**.
2. Click **Add Tile** to start creating communication tiles.

#### Add Tile Dialog / Prompt
- **Label:** Text (e.g. “Hello”, “Yes”)  
- **Icon Options:**
  - Generate via AI from text prompt  
  - Upload image → AI converts to icon  
- **Audio Options:**
  - Record own voice  
  - Let AI generate TTS audio  
- **Save Tile** to the board.

**Tile Management:**
- Add multiple tiles.
- Edit or delete any tile.
- Reorder tiles (drag-and-drop).
- Save Board → publishes to both:
  - User’s Dashboard
  - Public Boards Directory

---

### 4.8 Edit Board

**URL:** `/dashboard/boards/:boardId/edit`

**API Integration:**
- Get board: `GET /api/v1/boards/{id}`
- Update board: `PUT /api/v1/boards/{id}`
- Icon generation: Same as Create Board

**Features:**
- Edit board name (max 100 chars).
- Edit board description (max 500 chars).
- Toggle public/private status.
- Add new tiles (same process as Create Board).
- Edit existing tiles (label, icon, audio, category).
- Delete tiles.
- Reorder tiles (drag-and-drop).

**Save Changes:**
- API: `PUT /api/v1/boards/{id}`
- Request body: Complete board data (same format as create)
- On success → redirect to **Dashboard** (`/dashboard`)

---

## 5. Public Boards Behavior

**API Integration:**
- Get public boards: `GET /api/v1/boards/public`
- Get specific board: `GET /api/v1/boards/{id}`

**Features:**
- Boards can be marked as public or private (isPublic flag).
- Public boards appear in `/boards` directory.
- Anyone can view and use public boards (no authentication required).
- Search and filter public boards by name/description.
- Pagination support (20 boards per page by default).
- Only the original creator can edit or delete their boards.

**Public Board View:**
- URL: `/boards/:boardId`
- No authentication required
- Full board functionality (sentence building, audio playback)
- Shows board name, description, creator name
- Back button to return to Explore Boards  

---

## 6. UX & Accessibility Guidelines

- **Large, Tap-Friendly Tiles:** Designed for all age groups and abilities.  
- **Clear Audio Feedback:** Tile plays sound immediately when selected.  
- **High Contrast:** Ensure visibility and readability.  
- **Simple Layout:** Sentence bar + tile grid only.  
- **Playful Motion:** Smooth animations for taps and transitions.  
- **Responsive:** Optimized for touch screens, tablets, and desktops.  

---

## 7. Summary of App Pages

| Page | Path | Access | Description |
|------|------|--------|--------------|
| Home | `/` | Public | Hero + Register/Sign In/Explore Buttons |
| Explore Boards | `/boards` | Public | Browse all public boards |
| Board View | `/boards/:boardId` | Public | Playful AAC board UI |
| Register | `/auth/register` | Public | Sign up with email & password |
| Sign In | `/auth/login` | Public | Log in for dashboard access |
| Portfolio | `/onboarding/portfolio` | Authenticated | User onboarding profile |
| Dashboard | `/dashboard` | Authenticated | Creator’s board management area |
| Create Board | `/dashboard/boards/new` | Authenticated | Build new AAC boards |
| Edit Board | `/dashboard/boards/:boardId/edit` | Authenticated | Edit existing board |

---

## 8. API Integration Summary

### Authentication Flow
1. User registers/signs in via Firebase
2. Firebase returns JWT token
3. Token stored in browser (localStorage/sessionStorage)
4. Token sent in Authorization header: `Bearer <token>`
5. Backend validates token for protected endpoints

### Profile Flow
1. After registration → Check `GET /api/v1/profile/status`
2. If incomplete → Show onboarding steps
3. Save each step → `PUT /api/v1/profile/step/{step}`
4. After all steps → Profile marked complete
5. Cultural context used for AI icon generation

### Board Creation Flow
1. User enters board details
2. For each tile:
   - Generate icon from text/image OR select from library
   - Icon stored in Google Cloud Storage
   - Icon metadata saved to Firestore
3. Save board with icon references
4. Board appears in user's dashboard
5. If public → appears in Explore Boards

### Icon Generation Flow
1. User provides text or image
2. System fetches cultural context from profile
3. AI generates culturally-appropriate icon
4. Icon uploaded to Cloud Storage
5. Public URL returned to frontend
6. Icon metadata saved for future reuse

## 9. Error Handling

### API Error Responses
All API errors follow this format:
```json
{
  "error": "Error message",
  "code": "ERROR_CODE",
  "details": "Additional details",
  "timestamp": "2024-01-01T12:00:00.000Z"
}
```

### Common Error Scenarios
- **Authentication Errors:** Redirect to `/auth`
- **Profile Incomplete:** Redirect to `/onboarding`
- **Board Not Found:** Show 404 message
- **AI Service Error:** Show retry option
- **Network Error:** Show offline message with local storage fallback

## 10. Offline Support

### Local Storage Strategy
- Cache user profile data
- Store boards locally when API unavailable
- Sync when connection restored
- Show "(Local)" indicator for offline boards

## 11. Future Enhancements

- Board categorization by age group or language
- Private board sharing with specific users
- Voice command support for hands-free operation
- Board analytics (usage frequency, favorite tiles)
- Community board rating or feedback
- TTS audio generation for tiles
- Multi-language board support
- Board templates and presets
- Collaborative board editing
- Export boards as PDF/images

---

**End of Document**

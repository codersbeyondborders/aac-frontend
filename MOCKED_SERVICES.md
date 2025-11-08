# Mocked Services Inventory

This document tracks services that originally used mock data and their migration to real API implementations.

## 1. Board Service (`services/boardService.ts`) — ✅ Real API Implemented

### Implemented Functions:
- `getBoards(options)` - Fetch user's boards (`GET /api/v1/boards`)
- `getPublicBoards(options)` - Fetch public boards with optional search (`GET /api/v1/boards/public`)
- `getBoard(boardId)` - Fetch specific board (`GET /api/v1/boards/{id}`)
- `createBoard(boardData)` - Create new board (`POST /api/v1/boards`)
- `updateBoard(boardId, boardData)` - Update existing board (`PUT /api/v1/boards/{id}`)
- `deleteBoard(boardId)` - Delete board (`DELETE /api/v1/boards/{id}`)
- `copyBoard(boardId)` - Copy a public board (fetch + create)

### Data Mapping Highlights:
- Frontend `title` ↔ API `name`
- Frontend `description` ↔ API `description`
- Frontend `grid` ↔ API `icons` (with `{ position: { x, y } }` mapping)
- Frontend `isPublic` ↔ API `isPublic`
- Icon assets use API `publicUrl` when available

---

## 2. User Profile Service (`services/userProfileService.ts`) — ✅ Real API Implemented

### Implemented Functions:
- `getProfileStatus()` - Profile completion status (`GET /api/v1/profile/status`)
- `getUserProfile()` - Full user profile (`GET /api/v1/profile`)
- `updateUserProfile(data)` - Update onboarding/profile data (`PUT /api/v1/profile`)

### Data Mapping Highlights:
- Frontend location/language/demographics ↔ API nested objects
- Frontend `hasCompletedOnboarding` ↔ API `profileComplete`
- Graceful handling for missing profiles (returns defaults)

---

## 3. Icon Service (`services/iconService.ts`) — ✅ Real API Implemented

### Implemented Functions:
- `createIconFromText()` - Generates and stores icons via `POST /api/v1/icons/generate-from-text`
- `createIconFromImage()` - Generates icons from uploaded images via `POST /api/v1/icons/generate-from-image`
- `getUserIcons(page, limit)` - Fetches saved icons via `GET /api/v1/icons`
- `deleteIcon(iconId)` - Removes icons via `DELETE /api/v1/icons/{iconId}`

### Data Mapping Highlights:
- Frontend `Tile` interface now uses Cloud Storage `publicUrl` for images
- Audio values are passed through when API returns base64/data URIs; otherwise the field is empty by default
- Cultural context payload leverages existing onboarding data when available

---

## Summary

- ✅ Board Service — migrated to real API
- ✅ User Profile Service — migrated to real API
- ✅ Icon Service — migrated to real API

### Remaining Work
- Monitor API responses (especially audio metadata) and adjust playback logic if the backend returns streaming URLs instead of base64 strings
- Add pagination/filters to the UI as backend capabilities evolve


<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://github.com/user-attachments/assets/0aa67016-6eaf-458a-adb2-6e31a0763ed6" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/drive/1gWx05QneKuBXc7Di4A7Iw77hwNXFJBUo

## Run Locally

**Prerequisites:**  Node.js

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up environment variables:
   - Copy `.env.example` to `.env`:
     ```bash
     cp .env.example .env
     ```
   - Edit `.env` and fill in the following values:
     
     **Firebase Configuration** (Required for authentication):
     - Get these values from your [Firebase Console](https://console.firebase.google.com/)
     - `FIREBASE_API_KEY` - Your Firebase API key
     - `FIREBASE_AUTH_DOMAIN` - Your project's auth domain (e.g., `your-project-id.firebaseapp.com`)
     - `FIREBASE_PROJECT_ID` - Your Firebase project ID
     - `FIREBASE_STORAGE_BUCKET` - Your storage bucket (e.g., `your-project-id.appspot.com`)
     - `FIREBASE_MESSAGING_SENDER_ID` - Your messaging sender ID
     - `FIREBASE_APP_ID` - Your Firebase app ID
     
     **Gemini API Key** (Required for AI icon generation):
     - Get your API key from [Google AI Studio](https://aistudio.google.com/apikey)
     - `GEMINI_API_KEY` - Your Gemini API key
     
     **API Base URL** (Optional, defaults to `/api/v1`):
     - `VITE_API_BASE_URL` - Backend API base URL
     - For development: `/api/v1` (relative path)
     - For production: `https://your-api-domain.com/api/v1` (full URL)

3. Run the app:
   ```bash
   npm run dev
   ```

## Environment Variables

All environment variables are loaded from the `.env` file. The following variables are required:

| Variable | Description | Required | Default |
|----------|-------------|----------|---------|
| `FIREBASE_API_KEY` | Firebase API key | Yes | - |
| `FIREBASE_AUTH_DOMAIN` | Firebase auth domain | Yes | - |
| `FIREBASE_PROJECT_ID` | Firebase project ID | Yes | - |
| `FIREBASE_STORAGE_BUCKET` | Firebase storage bucket | Yes | - |
| `FIREBASE_MESSAGING_SENDER_ID` | Firebase messaging sender ID | Yes | - |
| `FIREBASE_APP_ID` | Firebase app ID | Yes | - |
| `GEMINI_API_KEY` | Google Gemini API key for AI icon generation | Yes | - |
| `VITE_API_BASE_URL` | Backend API base URL | No | `/api/v1` |

**Note:** The `.env` file is git-ignored. Make sure to create your own `.env` file from `.env.example` and never commit sensitive credentials.

# VidyaSetuAI - Authentication Flow Guide

## Updated UI Flow

The application now has a proper authentication flow where users must login before accessing the chat dashboard.

### 📱 User Journey

1. **Entry Point: `/index.html`**
   - Acts as an authentication router
   - Checks if user is logged in
   - Shows a loading screen while checking auth status

2. **Not Authenticated → `/pages/login.html`**
   - Login page with email and password fields
   - Two options:
     - **Login**: Enter email and password
     - **Sign Up**: Go to signup page to create new account
   - Features:
     - Form validation
     - Error handling
     - Beautiful UI with branding info

3. **Sign Up Flow → `/pages/signup.html`**
   - Create new account with username, email, password
   - Password confirmation validation
   - Auto-redirect to login page after successful signup
   - Features:
     - Password strength requirements (min 8 characters)
     - Form validation
     - Error handling

4. **Authenticated → `/dashboard.html`**
   - Main chat interface
   - Features:
     - Chat conversations
     - Document upload (PDF)
     - Model selection
     - Theme toggle
     - Logout button

### 🔄 File Structure Changes

```
frontend/
├── index.html              (NEW - Auth Router)
├── dashboard.html          (MOVED from old index.html)
├── pages/
│   ├── login.html          (Updated - Better form handling)
│   └── signup.html         (Updated - Better form handling)
└── js/
    ├── api.js              (API calls)
    ├── auth.js             (Auth logic)
    ├── login.js            (NEW - Login form handler)
    ├── signup.js           (NEW - Signup form handler)
    ├── app.js              (Dashboard app)
    └── chat.js             (Chat logic)
```

### 🔐 Session Management

- **Access Tokens**: Stored in `localStorage['access_token']`
- **Refresh Tokens**: Stored in `localStorage['refresh_token']`
- **User ID**: Stored in `localStorage['user_id']`

### 🔗 URL Routing

| URL | Purpose | Auth Required |
|-----|---------|---------------|
| `/` or `/index.html` | Auth Router | No |
| `/dashboard.html` | Chat Interface | Yes |
| `/pages/login.html` | Login Page | No |
| `/pages/signup.html` | Signup Page | No |

### ✨ Features

- ✅ **Proper Auth Flow**: Login/Signup before accessing chat
- ✅ **Form Validation**: Email, password, username validation
- ✅ **Error Handling**: User-friendly error messages
- ✅ **Auto Redirect**: Seamless navigation based on auth status
- ✅ **Token Management**: Secure token storage and refresh
- ✅ **Session Persistence**: User stays logged in across page refreshes

### 🚀 How to Test

1. **First Time User**:
   ```
   Open: http://localhost:8000/
   ↓
   Redirects to: /pages/login.html
   ↓
   Click "Sign up here" → /pages/signup.html
   ↓
   Create account → Auto-redirect to /pages/login.html
   ↓
   Login → Auto-redirect to /dashboard.html
   ```

2. **Returning User**:
   ```
   Open: http://localhost:8000/
   ↓
   Checks localStorage for token
   ↓
   Auto-redirect to /dashboard.html
   ↓
   See chat interface immediately
   ```

3. **Logout**:
   ```
   Click "Logout" button in dashboard
   ↓
   Clears tokens from localStorage
   ↓
   Redirects to /pages/login.html
   ```

### 📝 Database Requirements

Ensure your backend has the following endpoints:

| Endpoint | Method | Purpose |
|----------|--------|---------|
| `/signup` | POST | Create new user account |
| `/login` | POST | Authenticate user & return tokens |
| `/refresh` | POST | Refresh access token |
| `/logout` | POST | Logout user |

### 🛠️ Backend Response Format (Expected)

**Login/Signup Response:**
```json
{
    "data": {
        "access_token": "...",
        "refresh_token": "...",
        "user_id": "...",
        "username": "...",
        "email": "..."
    }
}
```

### 🎨 UI Improvements

- Clean, modern login/signup pages
- Loading spinner on auth check
- Beautiful branding section
- Feature highlights
- Responsive design
- Error notifications

---

**Last Updated**: March 7, 2026

# 📚 Anuvat - Classroom Management App

A modern React Native classroom management application built with Expo, featuring clean architecture and modular API integration.

## 🗂️ Project Structure

```
anuvat/
├── api/                      # Backend API integration
│   ├── client.js            # Axios instance with interceptors
│   ├── auth.js              # Authentication APIs
│   ├── classroom.js         # Classroom APIs
│   ├── assignment.js        # Assignment APIs
│   └── index.js             # Export all APIs
│
├── screens/                  # UI Screens
│   ├── Login.jsx            # Login screen
│   ├── Home.jsx             # Home dashboard (existing)
│   ├── JoinClassroom.jsx    # Join classroom modal
│   └── ClassroomDetail.jsx  # Classroom detail view
│
├── components/               # Reusable UI components
│   ├── ButtonPrimary.jsx    # Primary button component
│   ├── InputField.jsx       # Text input with label
│   └── ModalPopup.jsx       # Success/Error modal
│
├── constants/                # App-wide constants
│   ├── colors.js            # Color palette (#0068F0 primary)
│   └── styles.js            # Global styles
│
├── contexts/                 # React Context providers
│   └── AuthContext.js       # Authentication context
│
└── assets/                   # Images and icons
```

## 🎨 Brand Color

Primary Color: **#0068F0** (Blue)

- Used for buttons, highlights, and active states
- Consistent across all screens

## 📡 API Integration

### Import APIs in any screen:

```javascript
import { login, joinClassroom, getClassroomDetails } from "../api";
```

### Available APIs:

**Authentication:**

- `login(email, password)` - Login user
- `logout()` - Logout user
- `getToken()` - Get stored token
- `isAuthenticated()` - Check auth status

**Classroom:**

- `joinClassroom(classCode)` - Join classroom
- `getClassroomDetails(classroomId)` - Get details
- `getClassroomMaterials(classroomId)` - Get materials

**Assignments:**

- `getClassroomAssignments(classroomId, type)` - Get assignments
- `getPracticeAssignments(classroomId)` - Get practice
- `getSubmissionAssignments(classroomId)` - Get submissions

## 🔐 Authentication Flow

1. **Login Screen** → User logs in with credentials
2. Token is automatically saved to AsyncStorage
3. All API calls automatically include Bearer token
4. **Navigate to Home** → Show classrooms

## 🚀 Getting Started

### Install Dependencies:

```bash
npm install
```

### Run the App:

```bash
npx expo start
```

## 📱 Screen Navigation Flow

```
Login → Home → Join Classroom (Modal) → Classroom Detail → Assignments
```

## 🔑 Test Credentials

- **Email:** testapi@gmail.com
- **Password:** test9099api9099
- **Test Class Code:** 3V6P6N
- **Test Classroom ID:** SNFMC37EflogtvFyX8wj

## 🛠️ Tech Stack

- **React Native** - Mobile framework
- **Expo** - Development platform
- **Axios** - HTTP client
- **AsyncStorage** - Local storage
- **React Navigation** - Navigation library (if used)

## 📋 Features

✅ Clean modular API structure
✅ Automatic token management
✅ Beautiful UI with consistent branding
✅ Loading and error states
✅ Success modals
✅ Pull-to-refresh
✅ Empty states

## 🎯 Next Steps

- [ ] Add more screens (AssignmentDetail, Profile, etc.)
- [ ] Implement offline support
- [ ] Add push notifications
- [ ] Create assignment submission flow

---

Built with ❤️ using React Native + Expo

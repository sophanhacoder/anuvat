# 🎯 IMPLEMENTATION GUIDE

## ✅ What's Been Created

### 📁 API Folder (Fully Organized with Axios)

**api/client.js** - Axios instance with:

- Base URL: `https://anouvot.web.app/api/v1`
- Automatic Bearer token injection from AsyncStorage
- Global error handling (401 → auto logout)
- Request/response interceptors

**api/auth.js** - Authentication:

- `login(email, password)` - Login & save token
- `logout()` - Clear token
- `getToken()` - Get stored token
- `isAuthenticated()` - Check if logged in

**api/classroom.js** - Classroom operations:

- `joinClassroom(classCode)` - Join classroom
- `getClassroomDetails(classroomId)` - Get details
- `getClassroomMaterials(classroomId)` - Get materials

**api/assignment.js** - Assignment operations:

- `getClassroomAssignments(classroomId, type)` - Get assignments
- `getPracticeAssignments(classroomId)` - Practice only
- `getSubmissionAssignments(classroomId)` - Submissions only

**api/index.js** - Central export:

```javascript
import { login, joinClassroom, getClassroomDetails } from "../api";
```

---

### 🎨 Components (Reusable UI)

**components/ButtonPrimary.jsx**

- Props: `title`, `onPress`, `loading`, `disabled`, `style`
- Brand color #0068F0
- Loading spinner support

**components/InputField.jsx**

- Props: `label`, `value`, `onChangeText`, `placeholder`, `secureTextEntry`, `error`
- Built-in error display
- Labeled inputs

**components/ModalPopup.jsx**

- Props: `visible`, `onClose`, `title`, `message`, `type`
- Types: success, error, info
- Smooth fade animation

---

### 📱 Screens (Pre-built & Connected)

**screens/Login.jsx**
✅ Pre-filled test credentials
✅ Email validation
✅ Connected to `login()` API
✅ Navigates to Home on success
✅ Beautiful UI with logo

**screens/JoinClassroom.jsx**
✅ Modal-style screen
✅ Connected to `joinClassroom()` API
✅ Success popup after joining
✅ Clean close/cancel handling

**screens/ClassroomDetail.jsx**
✅ Header banner with back button
✅ 3 tabs: Stream, Classwork, People
✅ Connected to `getClassroomDetails()`, `getClassroomAssignments()`, `getClassroomMaterials()`
✅ Pull-to-refresh
✅ Empty states
✅ Assignment cards with points

---

### 🎨 Constants

**constants/colors.js**

- `COLORS.primary = '#0068F0'`
- Full color palette
- Gray scale 50-900

**constants/styles.js**

- Global styles (container, card, button, input, title)
- Consistent spacing & shadows

---

### 🔐 Auth Context

**contexts/AuthContext.js**

- `useAuth()` hook
- Global user state
- `login(userData)`, `logout()`

---

## 🚀 How to Use in Your Existing Home.jsx

### Update your Home.jsx to use the new API:

```javascript
import React, { useState } from "react";
import { View, Text, TouchableOpacity, FlatList } from "react-native";
import { joinClassroom } from "../api"; // ← New import
import JoinClassroom from "../screens/JoinClassroom"; // ← New modal
import { COLORS } from "../constants/colors"; // ← Brand color

export default function Home({ navigation }) {
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [classrooms, setClassrooms] = useState([]);

  const handleJoinSuccess = (classroom) => {
    setClassrooms([...classrooms, classroom]);
    // Optional: Navigate to classroom detail
    navigation.navigate("ClassroomDetail", { classroomId: classroom.id });
  };

  return (
    <View style={{ flex: 1, backgroundColor: COLORS.background }}>
      {/* Your existing Home UI */}

      <TouchableOpacity onPress={() => setShowJoinModal(true)}>
        <Text>Join Classroom</Text>
      </TouchableOpacity>

      <FlatList
        data={classrooms}
        renderItem={({ item }) => (
          <TouchableOpacity
            onPress={() =>
              navigation.navigate("ClassroomDetail", {
                classroomId: item.id || item.classroomId,
              })
            }
          >
            <Text>{item.name || item.className}</Text>
          </TouchableOpacity>
        )}
      />

      <JoinClassroom
        visible={showJoinModal}
        onClose={() => setShowJoinModal(false)}
        onSuccess={handleJoinSuccess}
      />
    </View>
  );
}
```

---

## 📋 Setup Navigation (React Navigation)

### Install React Navigation:

```bash
npm install @react-navigation/native @react-navigation/stack
npm install react-native-screens react-native-safe-area-context
```

### Create App.js or index.js:

```javascript
import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createStackNavigator } from "@react-navigation/stack";
import { AuthProvider } from "./contexts/AuthContext";

import Login from "./screens/Login";
import Home from "./screens/Home"; // Your existing Home.jsx
import ClassroomDetail from "./screens/ClassroomDetail";

const Stack = createStackNavigator();

export default function App() {
  return (
    <AuthProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Login" component={Login} />
          <Stack.Screen name="Home" component={Home} />
          <Stack.Screen name="ClassroomDetail" component={ClassroomDetail} />
        </Stack.Navigator>
      </NavigationContainer>
    </AuthProvider>
  );
}
```

---

## 🎯 Integration Checklist

### ✅ Step 1: Test API

```javascript
import { login } from "./api";

// Test login
const result = await login("testapi@gmail.com", "test9099api9099");
console.log(result); // Should have token
```

### ✅ Step 2: Use Components

```javascript
import ButtonPrimary from './components/ButtonPrimary';
import InputField from './components/InputField';

<InputField
  label="Email"
  value={email}
  onChangeText={setEmail}
/>

<ButtonPrimary
  title="Login"
  onPress={handleLogin}
  loading={loading}
/>
```

### ✅ Step 3: Update Home.jsx

- Import `JoinClassroom` modal
- Import API functions
- Use brand color `COLORS.primary`

### ✅ Step 4: Setup Navigation

- Install React Navigation
- Create stack navigator
- Add all screens

---

## 🎨 Brand Color Usage

Replace all blue colors with:

```javascript
import { COLORS } from "./constants/colors";

// Use in styles:
backgroundColor: COLORS.primary; // #0068F0
```

---

## 📡 API Quick Reference

```javascript
// Login
const response = await login("email@test.com", "password");
// → Auto saves token to AsyncStorage

// Join Classroom
const classroom = await joinClassroom("3V6P6N");

// Get Classroom Details
const details = await getClassroomDetails("SNFMC37EflogtvFyX8wj");

// Get Assignments
const assignments = await getClassroomAssignments("SNFMC37EflogtvFyX8wj");

// Get Submission Assignments Only
const submissions = await getSubmissionAssignments("SNFMC37EflogtvFyX8wj");

// Logout (clears token)
await logout();
```

---

## 🔥 Key Features

✅ **Auto Token Management** - No manual Bearer token handling
✅ **Clean Imports** - Import from `'../api'` anywhere
✅ **Reusable Components** - ButtonPrimary, InputField, ModalPopup
✅ **Brand Consistency** - #0068F0 everywhere
✅ **Error Handling** - Try/catch with user-friendly messages
✅ **Loading States** - Built into buttons and screens
✅ **Success Modals** - Smooth UX feedback

---

## 🚀 Next Steps

1. **Run the app**: `npx expo start`
2. **Test Login screen** with pre-filled credentials
3. **Update your Home.jsx** to use JoinClassroom modal
4. **Test joining a classroom** with code `3V6P6N`
5. **View classroom details** by tapping a classroom card

---

## 📞 Need Help?

- Check `PROJECT_STRUCTURE.md` for full structure
- All screens have comments explaining code
- All API functions have JSDoc documentation
- Components are beginner-friendly with clear props

---

**Built with ❤️ - Ready to use!**

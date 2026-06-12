# Firebase Integration Guide - Step by Step

## ✅ What You Now Have

Your chat app now includes:
- ✅ **Delete Individual Messages** - Hover over your messages and click the trash icon
- ✅ **Clear Chat History** - Click the three dots menu → "Clear chat history"
- ✅ **Smooth Animations** - All deletions animate beautifully
- ✅ **Confirmation Dialog** - Prevent accidental chat clears

---

## 🚀 Firebase Setup (5 minutes)

### Step 1: Create Firebase Project

1. Go to [firebase.google.com](https://firebase.google.com)
2. Click **"Get Started"** or **"Go to console"**
3. Click **"Create a project"**
4. Enter project name: `chat-app`
5. Click **"Create project"** → wait for setup

### Step 2: Enable Firestore Database

1. In Firebase console, click **"Firestore Database"** (left menu)
2. Click **"Create database"**
3. Choose **"Start in test mode"** (development)
4. Select location closest to you
5. Click **"Create"**

### Step 3: Enable Authentication

1. Click **"Authentication"** (left menu)
2. Click **"Get started"**
3. Click **"Email/Password"** provider
4. Toggle **"Enable"** on
5. Click **"Save"**

### Step 4: Copy Config

1. Click **"Project settings"** (⚙️ icon)
2. Scroll to **"Your apps"** section
3. Click **"Web"** icon
4. Copy your config (looks like below)

```javascript
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "chat-app-xxx.firebaseapp.com",
  projectId: "chat-app-xxx",
  storageBucket: "chat-app-xxx.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123def456"
};
```

---

## 💻 React Integration

### Step 1: Install Firebase

```bash
npm install firebase
```

### Step 2: Create Firebase Service File

Create `src/firebase.ts`:

```typescript
import { initializeApp } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFirestore, connectFirestoreEmulator } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "chat-app-xxx.firebaseapp.com",
  projectId: "chat-app-xxx",
  storageBucket: "chat-app-xxx.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123def456"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);

// Optional: Use emulator for development
if (import.meta.env.DEV) {
  // Uncomment to use Firebase emulator
  // connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
  // connectFirestoreEmulator(db, 'localhost', 8080);
}
```

### Step 3: Create Login Component

Create `src/components/Login.tsx`:

```typescript
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, LogIn } from 'lucide-react';
import { createUserWithEmailAndPassword, signInWithEmailAndPassword } from 'firebase/auth';
import { auth } from '../firebase';

interface LoginProps {
  onLoginSuccess: () => void;
}

export const Login: React.FC<LoginProps> = ({ onLoginSuccess }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      onLoginSuccess();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-dark-900 flex items-center justify-center px-4"
    >
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="w-full max-w-md"
      >
        <div className="bg-dark-800 rounded-2xl p-8 border border-dark-700">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', delay: 0.1 }}
            className="text-center mb-8"
          >
            <div className="text-5xl mb-4">💬</div>
            <h1 className="text-3xl font-bold text-white mb-2">ChatApp</h1>
            <p className="text-gray-400">Connect with friends instantly</p>
          </motion.div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email Input */}
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.2 }}
            >
              <label className="block text-sm text-gray-300 mb-2">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 text-gray-500" size={20} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-10 pr-4 py-2 bg-dark-700 border border-dark-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600"
                  required
                />
              </div>
            </motion.div>

            {/* Password Input */}
            <motion.div
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              <label className="block text-sm text-gray-300 mb-2">Password</label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 text-gray-500" size={20} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-4 py-2 bg-dark-700 border border-dark-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600"
                  required
                />
              </div>
            </motion.div>

            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-red-600/20 border border-red-600/50 rounded-lg p-3 text-red-400 text-sm"
              >
                {error}
              </motion.div>
            )}

            {/* Submit Button */}
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading}
              className="w-full py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-semibold transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
            >
              <LogIn size={20} />
              {loading ? 'Processing...' : isSignUp ? 'Sign Up' : 'Sign In'}
            </motion.button>
          </form>

          {/* Toggle Sign Up */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="text-center mt-6"
          >
            <button
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-gray-400 hover:text-primary-400 text-sm"
            >
              {isSignUp ? 'Already have an account? Sign In' : 'Don\'t have an account? Sign Up'}
            </button>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
};
```

### Step 4: Update App.tsx

```typescript
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './firebase';
import { UserList, ChatWindow } from './components';
import { Login } from './components/Login';
import { mockConversations } from './mockData';

function App() {
  const [user, setUser] = useState<any>(null);
  const [conversations] = useState(mockConversations);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(
    mockConversations[0]?.id || null
  );
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Check if user is logged in
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    setUser(null);
  };

  const activeConversation = conversations.find(
    (conv) => conv.id === activeConversationId
  );

  // Show login screen if not logged in
  if (!user) {
    return <Login onLoginSuccess={() => {}} />;
  }

  // Rest of your app...
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="flex h-screen bg-dark-900 overflow-hidden"
    >
      {/* ... sidebar and chat components ... */}
    </motion.div>
  );
}

export default App;
```

---

## 💾 Firestore Database Schema

### Collections to Create

#### 1. `users` Collection
```json
{
  "uid": "user123",
  "email": "user@example.com",
  "displayName": "John Doe",
  "avatar": "https://api.dicebear.com/...",
  "status": "online",
  "lastSeen": "2024-06-12T10:30:00Z"
}
```

#### 2. `conversations` Collection
```json
{
  "id": "conv123",
  "participants": ["user1", "user2"],
  "createdAt": "2024-06-12T10:00:00Z",
  "lastMessage": "How are you?",
  "lastMessageTime": "2024-06-12T10:30:00Z"
}
```

#### 3. `messages` Subcollection (under conversations)
```json
{
  "id": "msg123",
  "senderId": "user1",
  "content": "Hello!",
  "timestamp": "2024-06-12T10:30:00Z",
  "isDeleted": false
}
```

---

## 📝 Send Message Function

```typescript
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from './firebase';

export const sendMessage = async (conversationId: string, content: string) => {
  const user = auth.currentUser;
  if (!user) return;

  await addDoc(
    collection(db, 'conversations', conversationId, 'messages'),
    {
      senderId: user.uid,
      content,
      timestamp: serverTimestamp(),
      isDeleted: false
    }
  );
};
```

---

## 🗑️ Delete Message Function

```typescript
import { deleteDoc, doc } from 'firebase/firestore';
import { db } from './firebase';

export const deleteMessage = async (conversationId: string, messageId: string) => {
  await deleteDoc(
    doc(db, 'conversations', conversationId, 'messages', messageId)
  );
};
```

---

## 🧹 Clear Chat History Function

```typescript
import { collection, query, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { db } from './firebase';

export const clearChatHistory = async (conversationId: string) => {
  const messagesRef = collection(db, 'conversations', conversationId, 'messages');
  const snapshot = await getDocs(messagesRef);
  
  snapshot.forEach(async (docSnapshot) => {
    await deleteDoc(doc(messagesRef, docSnapshot.id));
  });
};
```

---

## 📨 Get Messages in Real-time

```typescript
import { collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from './firebase';

export const subscribeToMessages = (conversationId: string, callback: any) => {
  const messagesRef = collection(db, 'conversations', conversationId, 'messages');
  const q = query(messagesRef, orderBy('timestamp', 'asc'));

  const unsubscribe = onSnapshot(q, (snapshot) => {
    const messages = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    callback(messages);
  });

  return unsubscribe;
};
```

---

## 🔒 Firestore Security Rules

Replace default rules with these:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Users can read/write their own data
    match /users/{userId} {
      allow read, write: if request.auth.uid == userId;
    }

    // Conversations - read/write only for participants
    match /conversations/{conversationId} {
      allow read: if request.auth.uid in resource.data.participants;
      allow create: if request.auth.uid in request.resource.data.participants;
      
      // Messages subcollection
      match /messages/{messageId} {
        allow read: if request.auth.uid in get(/databases/$(database)/documents/conversations/$(conversationId)).data.participants;
        allow create: if request.auth.uid == request.resource.data.senderId;
        allow delete: if request.auth.uid == resource.data.senderId;
      }
    }
  }
}
```

---

## ✅ Checklist

- [ ] Firebase project created
- [ ] Firestore enabled
- [ ] Authentication enabled
- [ ] Config copied
- [ ] `npm install firebase` done
- [ ] `src/firebase.ts` created
- [ ] `src/components/Login.tsx` created
- [ ] `App.tsx` updated with authentication
- [ ] Firestore rules set
- [ ] Test with real login

---

## 🚀 Test Your App

```bash
npm run dev
```

1. Sign up with email/password
2. See mock conversations (replace with Firebase data next)
3. Send messages
4. Delete individual messages (hover and click trash)
5. Clear chat history (click menu → "Clear chat history")
6. Log out and log back in

---

## 💡 Next Steps

1. Connect message sending to Firebase
2. Load messages from Firestore in real-time
3. Implement user search
4. Add file sharing
5. Add video/audio calls

---

**Your chat app is now ready for Firebase integration! 🚀**

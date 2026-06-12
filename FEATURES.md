# FEATURES & CUSTOMIZATION GUIDE

## 🎯 App Features

### User Interface
- **Dark Theme**: Modern dark interface with primary blue accents
- **Responsive Design**: Works on mobile, tablet, and desktop
- **Real-time Status**: Online/Away/Offline status indicators
- **Conversation List**: Search and filter conversations
- **Message Timestamps**: Each message shows when it was sent
- **Unread Badges**: Shows count of unread messages
- **User Avatars**: Profile pictures for all users

### Animations & Effects
- ✨ Message fade-in animation
- 🎯 Smooth slide-up transitions
- 🔄 Hover effects on interactive elements
- 🎨 Color transitions on state changes
- 📱 Mobile menu animations
- ✅ Message bubble hover effects

### Chat Functionality
- 💬 Send and receive messages
- 📝 Multi-line message input
- 😊 Emoji button (hook for emoji picker)
- 📎 Attachment button (hook for file uploads)
- ⏰ Message timestamps
- 👤 User mentions and sender info
- 🔄 Auto-scroll to latest messages

---

## 🎨 Customization Guide

### 1. Colors & Styling

Edit `tailwind.config.js` to change colors:

```javascript
theme: {
  extend: {
    colors: {
      primary: {
        500: '#your-color-code',
        600: '#your-color-code',
        700: '#your-color-code',
      },
      dark: {
        700: '#your-dark-color',
        800: '#your-darker-color',
        900: '#your-darkest-color',
      }
    }
  }
}
```

**Predefined Colors**:
- Primary Blue: `#0ea5e9` (sky-500)
- Dark BG: `#111827` (slate-900)

### 2. Animations

All animations are in `tailwind.config.js`:

```javascript
animation: {
  'fade-in': 'fadeIn 0.5s ease-in-out',
  'slide-up': 'slideUp 0.5s ease-out',
}

keyframes: {
  fadeIn: {
    '0%': { opacity: '0' },
    '100%': { opacity: '1' },
  },
}
```

Modify timing (0.5s) or easing functions (ease-in-out, ease-out, linear, etc.)

### 3. Component Styling

Each component uses Tailwind classes. Edit directly in component files:

```typescript
// Example: Change message bubble color
<div className="bg-primary-600 text-white">
  {/* Change bg-primary-600 to any other color class */}
</div>
```

### 4. Theme Variants

Create multiple themes by switching Tailwind config:

**Dark Mode** (default):
```javascript
// tailwind.config.js
darkMode: 'class', // or 'media'
```

**Light Mode**:
Create a new config and toggle dynamically.

---

## 🔧 Integration Guide

### Connect to Real Backend API

Replace mock data in `App.tsx`:

```typescript
import { useEffect, useState } from 'react';
import type { Conversation } from './types';

export default function App() {
  const [conversations, setConversations] = useState<Conversation[]>([]);

  useEffect(() => {
    // Fetch conversations from API
    fetch('/api/conversations')
      .then(res => res.json())
      .then(data => setConversations(data))
      .catch(error => console.error('Error:', error));
  }, []);

  return (
    // ... rest of component
  );
}
```

### WebSocket Integration

Add real-time messaging:

```typescript
useEffect(() => {
  const socket = new WebSocket(import.meta.env.VITE_WS_URL);

  socket.onmessage = (event) => {
    const newMessage = JSON.parse(event.data);
    setMessages(prev => [...prev, newMessage]);
  };

  return () => socket.close();
}, []);
```

### Authentication

Add login screen:

```typescript
// Create src/pages/Login.tsx
import { useState } from 'react';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async () => {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });

    if (response.ok) {
      const { token } = await response.json();
      localStorage.setItem('authToken', token);
      // Redirect to chat
    }
  };

  return (
    <div className="flex items-center justify-center h-screen">
      {/* Login form UI */}
    </div>
  );
}
```

### File Uploads

Add file upload to `ChatInput.tsx`:

```typescript
const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
  const file = e.target.files?.[0];
  if (file) {
    const formData = new FormData();
    formData.append('file', file);

    fetch('/api/upload', { method: 'POST', body: formData })
      .then(res => res.json())
      .then(data => onSendMessage(data.fileUrl));
  }
};

return (
  <input 
    type="file" 
    onChange={handleFileUpload}
    className="hidden"
    id="file-input"
  />
);
```

### Emoji Picker

Add emoji support:

```bash
npm install emoji-picker-react
```

Update `ChatInput.tsx`:
```typescript
import EmojiPicker from 'emoji-picker-react';

const [showEmojiPicker, setShowEmojiPicker] = useState(false);

const handleEmojiClick = (emoji: string) => {
  setMessage(message + emoji);
  setShowEmojiPicker(false);
};

return (
  <>
    {showEmojiPicker && (
      <EmojiPicker onEmojiClick={(e) => handleEmojiClick(e.emoji)} />
    )}
    <button onClick={() => setShowEmojiPicker(!showEmojiPicker)}>
      <Smile size={24} />
    </button>
  </>
);
```

---

## 📱 Mobile Optimizations

### Responsive Breakpoints

Tailwind CSS default breakpoints:
- `sm`: 640px
- `md`: 768px
- `lg`: 1024px
- `xl`: 1280px

Used in app:
```typescript
// Sidebar only visible on md and up
className="md:hidden" // Hidden on mobile

// Mobile menu button
className="md:hidden fixed..."
```

### Touch Interactions

Add touch-friendly spacing:
```typescript
// Increase button sizes for mobile
<button className="p-4 md:p-2"> {/* Larger on mobile */}
  Click me
</button>
```

### Performance

- Lazy load images
- Optimize bundle size
- Minimize re-renders with React.memo
- Use code splitting

---

## 🔐 Security Features

### Input Sanitization

```bash
npm install dompurify
```

Sanitize user inputs:
```typescript
import DOMPurify from 'dompurify';

const sanitizedMessage = DOMPurify.sanitize(userMessage);
```

### CORS Configuration

Backend should allow ChatApp origin:
```javascript
// Express backend example
app.use(cors({
  origin: ['https://chatapp.vercel.app', 'http://localhost:5173'],
  credentials: true
}));
```

### HTTPS Enforcement

All deployments to Vercel/Netlify use HTTPS by default.

For custom domains:
```bash
# Use Let's Encrypt (free SSL)
sudo certbot --nginx -d your-domain.com
```

---

## 🚀 Performance Optimization

### Code Splitting

Vite automatically splits code. To add more chunks:

```typescript
// Lazy load routes
import { lazy, Suspense } from 'react';

const ChatApp = lazy(() => import('./ChatApp'));

export default function App() {
  return (
    <Suspense fallback={<Loading />}>
      <ChatApp />
    </Suspense>
  );
}
```

### Image Optimization

```bash
npm install vite-plugin-image-optimization
```

Update `vite.config.ts`:
```typescript
import ViteImageOptimizer from 'vite-plugin-image-optimization';

plugins: [ViteImageOptimizer()]
```

### Bundle Analysis

```bash
npm run build -- --report
```

View `dist/stats.html` for bundle breakdown.

---

## 📊 Analytics Integration

### Add Google Analytics

```bash
npm install @react-google-analytics/core
```

In `main.tsx`:
```typescript
import GoogleAnalytics from '@react-google-analytics/core';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <GoogleAnalytics trackingId="G-XXXXXXXXXX">
    <App />
  </GoogleAnalytics>
);
```

### Add Mixpanel

```bash
npm install mixpanel-browser
```

Track events:
```typescript
import mixpanel from 'mixpanel-browser';

mixpanel.init('YOUR-TOKEN');
mixpanel.track('Message Sent', { length: message.length });
```

---

## 🧪 Testing

### Unit Tests

```bash
npm install --save-dev vitest
```

Example test:
```typescript
// __tests__/MessageBubble.test.tsx
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MessageBubble } from '../components/MessageBubble';

describe('MessageBubble', () => {
  it('renders message content', () => {
    const message = {
      id: '1',
      content: 'Hello',
      // ... other props
    };

    render(<MessageBubble message={message} index={0} />);
    expect(screen.getByText('Hello')).toBeInTheDocument();
  });
});
```

### E2E Tests

```bash
npm install --save-dev cypress
npx cypress open
```

---

## 🌐 Internationalization (i18n)

Add multi-language support:

```bash
npm install i18next react-i18next
```

Create `src/i18n/en.json`:
```json
{
  "messages": "Messages",
  "sendMessage": "Send a message...",
  "online": "Active now"
}
```

Usage:
```typescript
import { useTranslation } from 'react-i18next';

export function UserList() {
  const { t } = useTranslation();
  return <h1>{t('messages')}</h1>;
}
```

---

## 📝 Component Documentation

### Component Props

Example: `MessageBubble.tsx`
```typescript
interface MessageBubbleProps {
  message: Message;      // Message data
  index: number;         // Animation sequence index
}
```

### Usage Examples

```typescript
import { MessageBubble } from './components';

<MessageBubble 
  message={{
    id: '1',
    senderId: 'user-1',
    senderName: 'John',
    senderAvatar: 'https://...',
    content: 'Hello!',
    timestamp: new Date(),
    isOwn: false,
  }}
  index={0}
/>
```

---

## 🐛 Debugging Tips

### Enable React DevTools
```bash
# Install React Developer Tools browser extension
# Then open DevTools (F12) and go to Components tab
```

### Debug Animations
```typescript
// Add motion.div debug prop
<motion.div debug>
  {/* Will log animation details to console */}
</motion.div>
```

### Check Network Requests
In DevTools → Network tab, monitor API calls to backend.

### Performance Profiling
```typescript
import React, { Profiler } from 'react';

<Profiler id="App" onRender={onRenderCallback}>
  <App />
</Profiler>
```

---

## 📚 Additional Resources

- [React Documentation](https://react.dev)
- [Framer Motion Examples](https://www.framer.com/motion/introduction/)
- [Tailwind CSS Classes](https://tailwindcss.com/docs)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Vite Guide](https://vitejs.dev/guide/)

---

**Happy Coding! 🚀**

# Modern React Chat App

A beautiful, fully-animated real-time chat application built with React, TypeScript, Tailwind CSS, and Framer Motion.

## 🎯 Features

- **Modern UI** - Dark theme with smooth animations and transitions
- **Responsive Design** - Works seamlessly on desktop, tablet, and mobile devices
- **Real-time Messaging** - Instant message delivery with beautiful animations
- **User Presence** - Online status indicators (online, away, offline)
- **Message History** - View conversation history with timestamps
- **Search Functionality** - Find conversations quickly
- **Animation Effects** - Smooth Framer Motion animations throughout the app
- **TypeScript Support** - Full type safety for better development experience
- **Production Ready** - Optimized build configuration for deployment

## 🚀 Getting Started

### Prerequisites

- Node.js 16+ and npm/yarn

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd chatApp
```

2. Install dependencies:
```bash
npm install
```

3. Start the development server:
```bash
npm run dev
```

4. Open your browser and navigate to `http://localhost:5173`

## 📦 Build for Production

```bash
npm run build
```

This creates an optimized production build in the `dist` folder.

### Preview Production Build

```bash
npm run preview
```

## 🏗️ Project Structure

```
src/
├── components/          # Reusable React components
│   ├── MessageBubble.tsx    # Individual message display
│   ├── MessageList.tsx      # Message container
│   ├── ChatInput.tsx        # Message input area
│   ├── UserListItem.tsx     # User list item
│   ├── UserList.tsx         # Sidebar with conversations
│   ├── ChatWindow.tsx       # Main chat interface
│   └── index.ts            # Component exports
├── App.tsx              # Main app component
├── main.tsx             # App entry point
├── types.ts             # TypeScript type definitions
├── mockData.ts          # Sample data for demo
└── index.css            # Global styles with Tailwind
```

## 🎨 Customization

### Colors

Edit `tailwind.config.js` to customize the color scheme:

```javascript
theme: {
  extend: {
    colors: {
      primary: {
        500: '#0ea5e9',
        600: '#0284c7',
      }
    }
  }
}
```

### Animations

Modify animation configurations in `tailwind.config.js` or individual components using Framer Motion.

## 🚀 Deployment

### Deploy to Vercel

```bash
npm install -g vercel
vercel
```

### Deploy to Netlify

```bash
npm run build
# Upload the 'dist' folder to Netlify
```

### Deploy to GitHub Pages

Update `vite.config.ts` with:
```javascript
base: '/repository-name/',
```

Then:
```bash
npm run build
```

### Deploy with Docker

Create a `Dockerfile`:
```dockerfile
FROM node:18-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
RUN npm run build

FROM node:18-alpine
WORKDIR /app
RUN npm install -g serve
COPY --from=build /app/dist ./dist
EXPOSE 3000
CMD ["serve", "-s", "dist", "-l", "3000"]
```

Build and run:
```bash
docker build -t chatapp .
docker run -p 3000:3000 chatapp
```

## 🔧 Technologies Used

- **React 18** - UI library
- **TypeScript** - Type safety
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **Framer Motion** - Animation library
- **Lucide React** - Icon library

## 📝 Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build

## 🤝 Integration with Backend

### Example: Connect to WebSocket for Real-time Chat

Replace the mock data in `App.tsx`:

```typescript
import { useEffect } from 'react';

useEffect(() => {
  const socket = new WebSocket('ws://your-backend.com');
  
  socket.onmessage = (event) => {
    const message = JSON.parse(event.data);
    // Update messages state
  };
  
  return () => socket.close();
}, []);
```

### Example: API Integration

Replace `mockConversations` with API calls:

```typescript
useEffect(() => {
  fetch('/api/conversations')
    .then(res => res.json())
    .then(data => setConversations(data));
}, []);
```

## 📄 Environment Variables

Create a `.env` file in the root directory:

```env
VITE_API_URL=http://localhost:3001/api
VITE_WS_URL=ws://localhost:3001
```

Access in components:
```typescript
const apiUrl = import.meta.env.VITE_API_URL;
```

## 🐛 Troubleshooting

### Port 5173 already in use
```bash
npm run dev -- --port 3000
```

### TypeScript errors
```bash
npx tsc --noEmit
```

### Build size optimization
The vite config includes code splitting for better performance.

## 📱 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 📄 License

MIT License - feel free to use this project for personal or commercial use.

## 🎓 Learning Resources

- [React Documentation](https://react.dev)
- [Framer Motion Docs](https://www.framer.com/motion/)
- [Tailwind CSS Docs](https://tailwindcss.com)
- [Vite Documentation](https://vitejs.dev)

## 📞 Support

For issues and questions, please open an issue on GitHub or contact the maintainers.

---

**Happy Chatting! 🎉**

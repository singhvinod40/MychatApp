import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { UserList, ChatWindow } from './components';
import { mockConversations } from './mockData';

function App() {
  const [conversations] = useState(mockConversations);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(
    mockConversations[0]?.id || null
  );
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const activeConversation = conversations.find(
    (conv) => conv.id === activeConversationId
  );

  const handleSelectConversation = (id: string) => {
    setActiveConversationId(id);
    setIsMobileMenuOpen(false);
  };

  const handleSendMessage = (message: string) => {
    console.log('Message sent:', message);
    // Here you would typically send the message to a backend
  };

  const handleLogout = () => {
    console.log('User logged out');
    // Handle logout logic
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="flex h-screen bg-dark-900 overflow-hidden"
    >
      {/* Mobile Menu Button */}
      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        className="md:hidden fixed top-4 left-4 z-50 p-2 bg-primary-600 rounded-lg text-white"
      >
        <svg
          className="w-6 h-6"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 6h16M4 12h16M4 18h16"
          />
        </svg>
      </motion.button>

      {/* Sidebar */}
      <AnimatePresence>
        {(isMobileMenuOpen || window.innerWidth >= 768) && (
          <UserList
            conversations={conversations}
            activeConversationId={activeConversationId}
            onSelectConversation={handleSelectConversation}
            onLogout={handleLogout}
          />
        )}
      </AnimatePresence>

      {/* Chat Area */}
      <ChatWindow
        conversation={activeConversation || null}
        onSendMessage={handleSendMessage}
        onClose={() => setIsMobileMenuOpen(false)}
      />
    </motion.div>
  );
}

export default App;

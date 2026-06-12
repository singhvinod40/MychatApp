import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import { auth } from './firebase';
import {
  subscribeToConversations,
  subscribeToMessages,
  sendMessage,
  deleteMessage,
  clearChatHistory,
  getCurrentUserProfile,
  updateUserStatus,
  type ChatMessage,
  type Conversation,
  type UserProfile,
} from './firebaseUtils';
import { Login } from './components/Login';
import { UserListNew } from './components/UserListFirebase';
import { ChatWindow } from './components/ChatWindow';
import { UserSearch } from './components/UserSearch';

function App() {
  const [user, setUser] = useState<any>(null);
  const [currentUserProfile, setCurrentUserProfile] = useState<UserProfile | null>(null);
  const [conversations, setConversations] = useState<
    (Conversation & { otherUser: UserProfile | null })[]
  >([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [loading, setLoading] = useState(true);

  // Monitor auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);

      if (firebaseUser) {
        // Get user profile
        const profile = await getCurrentUserProfile();
        setCurrentUserProfile(profile);

        // Update user status to online
        await updateUserStatus(firebaseUser.uid, 'online');

        // Subscribe to conversations
        const unsubConvs = subscribeToConversations(
          firebaseUser.uid,
          (convs) => {
            setConversations(convs);
            if (convs.length > 0 && !activeConversationId) {
              setActiveConversationId(convs[0].id);
            }
          }
        );

        setLoading(false);

        // Cleanup on logout
        return () => {
          unsubConvs();
          updateUserStatus(firebaseUser.uid, 'offline');
        };
      } else {
        setCurrentUserProfile(null);
        setConversations([]);
        setMessages([]);
        setActiveConversationId(null);
        setLoading(false);
      }
    });

    return unsubscribe;
  }, []);

  // Subscribe to messages for active conversation
  useEffect(() => {
    if (!activeConversationId || !user) {
      setMessages([]);
      return;
    }

    const unsubscribe = subscribeToMessages(activeConversationId, (msgs) => {
      setMessages(msgs);
    });

    return unsubscribe;
  }, [activeConversationId, user]);

  const handleLogout = async () => {
    await signOut(auth);
    setUser(null);
    setCurrentUserProfile(null);
  };

  const handleSendMessage = async (content: string) => {
    if (!user || !activeConversationId) return;

    try {
      await sendMessage(
        activeConversationId,
        user.uid,
        currentUserProfile?.displayName || 'User',
        currentUserProfile?.avatar || '',
        content
      );
    } catch (error) {
      console.error('Error sending message:', error);
    }
  };

  const handleDeleteMessage = async (messageId: string) => {
    if (!activeConversationId) return;

    try {
      await deleteMessage(activeConversationId, messageId);
    } catch (error) {
      console.error('Error deleting message:', error);
    }
  };

  const handleClearChat = async () => {
    if (!activeConversationId) return;

    try {
      await clearChatHistory(activeConversationId);
    } catch (error) {
      console.error('Error clearing chat:', error);
    }
  };

  const handleSelectConversation = (conversationId: string) => {
    setActiveConversationId(conversationId);
    setIsMobileMenuOpen(false);
  };

  const handleSelectUser = (conversationId: string, otherUser: UserProfile) => {
    setActiveConversationId(conversationId);
    setIsMobileMenuOpen(false);
  };

  const activeConversation = conversations.find(
    (conv) => conv.id === activeConversationId
  );

  // Show login screen if not logged in
  if (!user) {
    return <Login onLoginSuccess={() => {}} />;
  }

  // Show loading
  if (loading) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen bg-dark-900 flex items-center justify-center"
      >
        <div className="text-center">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 1, repeat: Infinity }}
            className="w-12 h-12 border-4 border-primary-600 border-t-transparent rounded-full mx-auto mb-4"
          />
          <p className="text-white">Loading your chats...</p>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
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
          <UserListNew
            conversations={conversations}
            activeConversationId={activeConversationId}
            onSelectConversation={handleSelectConversation}
            onLogout={handleLogout}
            onAddFriend={() => setIsSearchOpen(true)}
            currentUser={currentUserProfile}
          />
        )}
      </AnimatePresence>

      {/* Chat Area */}
      <ChatWindowWithFirebase
        conversation={activeConversation || null}
        messages={messages}
        onSendMessage={handleSendMessage}
        onDeleteMessage={handleDeleteMessage}
        onClearChat={handleClearChat}
        onClose={() => setIsMobileMenuOpen(false)}
      />

      {/* User Search Modal */}
      <UserSearch
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectUser={handleSelectUser}
        currentUserId={user.uid}
      />
    </motion.div>
  );
}

// Chat Window Component with Firebase Integration
const ChatWindowWithFirebase: React.FC<{
  conversation: (Conversation & { otherUser: UserProfile | null }) | null;
  messages: ChatMessage[];
  onSendMessage: (message: string) => void;
  onDeleteMessage: (messageId: string) => void;
  onClearChat: () => void;
  onClose?: () => void;
}> = ({
  conversation,
  messages,
  onSendMessage,
  onDeleteMessage,
  onClearChat,
  onClose,
}) => {
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  if (!conversation || !conversation.otherUser) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="flex-1 flex items-center justify-center bg-dark-900"
      >
        <div className="text-center">
          <div className="text-6xl mb-4">👋</div>
          <h2 className="text-2xl font-bold text-white mb-2">Select a conversation</h2>
          <p className="text-gray-400">Choose a chat to start messaging</p>
        </div>
      </motion.div>
    );
  }

  const otherUser = conversation.otherUser;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className="flex-1 flex flex-col bg-dark-900 h-full"
    >
      {/* Chat Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.2 }}
        className="border-b border-dark-700 px-6 py-4 flex items-center justify-between"
      >
        <div className="flex items-center gap-4">
          <motion.img
            src={otherUser.avatar}
            alt={otherUser.displayName}
            className="w-12 h-12 rounded-full object-cover"
            whileHover={{ scale: 1.05 }}
          />
          <div>
            <h2 className="text-lg font-semibold text-white">
              {otherUser.displayName}
            </h2>
            <p className="text-sm text-gray-400">
              {otherUser.status === 'online'
                ? 'Active now'
                : `Last seen ${Math.floor(Math.random() * 12) + 1}m ago`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 relative">
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className="p-2 hover:bg-dark-800 rounded-lg transition-colors text-gray-400 hover:text-white"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M15.5 1h-8C6.12 1 5 2.12 5 3.5v17C5 21.88 6.12 23 7.5 23h8c1.38 0 2.5-1.12 2.5-2.5v-17C18 2.12 16.88 1 15.5 1zm-4 21c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zm4.5-4H7V4h9v14z" />
            </svg>
          </motion.button>

          <div className="relative">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowMoreMenu(!showMoreMenu)}
              className="p-2 hover:bg-dark-800 rounded-lg transition-colors text-gray-400 hover:text-white"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 8c1.1 0 2-.9 2-2s-.9-2-2-2-2 .9-2 2 .9 2 2 2zm0 2c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2zm0 6c-1.1 0-2 .9-2 2s.9 2 2 2 2-.9 2-2-.9-2-2-2z" />
              </svg>
            </motion.button>

            {showMoreMenu && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute right-0 top-12 bg-dark-800 border border-dark-700 rounded-lg shadow-lg z-50 min-w-[200px]"
              >
                <motion.button
                  whileHover={{ backgroundColor: 'rgba(59, 130, 246, 0.1)' }}
                  onClick={() => {
                    setShowClearConfirm(true);
                    setShowMoreMenu(false);
                  }}
                  className="w-full px-4 py-2 text-left text-red-400 hover:text-red-300 flex items-center gap-2 rounded-lg transition-colors"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-9l-1 1H5v2h14V4z" />
                  </svg>
                  Clear chat history
                </motion.button>
              </motion.div>
            )}
          </div>

          {onClose && (
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={onClose}
              className="p-2 hover:bg-dark-800 rounded-lg transition-colors text-gray-400 hover:text-white md:hidden"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z" />
              </svg>
            </motion.button>
          )}
        </div>
      </motion.div>

      {/* Messages */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="flex-1 overflow-y-auto px-4 py-6 space-y-2 custom-scrollbar"
      >
        {messages.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-center justify-center h-full text-center"
          >
            <div className="text-6xl mb-4">💬</div>
            <h3 className="text-xl font-semibold text-gray-300 mb-2">Start a conversation</h3>
            <p className="text-gray-500">Send a message to begin chatting</p>
          </motion.div>
        ) : (
          <>
            {messages.map((message, index) => (
              <MessageBubbleFirebase
                key={message.id}
                message={message}
                index={index}
                onDelete={() => onDeleteMessage(message.id)}
              />
            ))}
          </>
        )}
      </motion.div>

      {/* Input */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="border-t border-dark-700 bg-dark-800 px-4 py-4"
      >
        <ChatInputFirebase onSendMessage={onSendMessage} />
      </motion.div>

      {/* Clear Confirmation Modal */}
      {showClearConfirm && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 flex items-center justify-center z-50"
          onClick={() => setShowClearConfirm(false)}
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            onClick={(e) => e.stopPropagation()}
            className="bg-dark-800 border border-dark-700 rounded-lg p-6 max-w-sm mx-4"
          >
            <h3 className="text-lg font-semibold text-white mb-2">
              Clear chat history?
            </h3>
            <p className="text-gray-400 mb-6">
              This action cannot be undone. All messages in this conversation will be permanently deleted.
            </p>

            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 px-4 py-2 bg-dark-700 hover:bg-dark-600 text-white rounded-lg transition-colors"
              >
                Cancel
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  onClearChat();
                  setShowClearConfirm(false);
                }}
                className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
              >
                Clear
              </motion.button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </motion.div>
  );
};

// Message Bubble Component for Firebase
const MessageBubbleFirebase: React.FC<{
  message: ChatMessage;
  index: number;
  onDelete: () => void;
}> = ({ message, index, onDelete }) => {
  const [showDelete, setShowDelete] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -100 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
      className={`flex gap-3 mb-4 group ${message.isOwn ? 'justify-end' : 'justify-start'}`}
      onMouseEnter={() => message.isOwn && setShowDelete(true)}
      onMouseLeave={() => setShowDelete(false)}
    >
      {!message.isOwn && (
        <motion.img
          src={message.senderAvatar}
          alt={message.senderName}
          className="w-8 h-8 rounded-full"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        />
      )}

      <div className={`flex flex-col ${message.isOwn ? 'items-end' : 'items-start'}`}>
        {!message.isOwn && (
          <span className="text-xs text-gray-400 mb-1">{message.senderName}</span>
        )}

        <div className="relative flex items-center gap-2">
          <motion.div
            whileHover={{ scale: 1.02 }}
            className={`max-w-xs md:max-w-md px-4 py-2 rounded-2xl ${
              message.isOwn
                ? 'bg-primary-600 text-white rounded-br-none'
                : 'bg-dark-700 text-gray-100 rounded-bl-none'
            }`}
          >
            <p className="text-sm leading-relaxed">{message.content}</p>
          </motion.div>

          {message.isOwn && showDelete && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={onDelete}
              className="p-1 hover:bg-red-600/20 rounded-lg text-red-400 hover:text-red-300 transition-colors"
              title="Delete message"
            >
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                <path d="M6 19c0 1.1.9 2 2 2h8c1.1 0 2-.9 2-2V7H6v12zM19 4h-3.5l-1-1h-9l-1 1H5v2h14V4z" />
              </svg>
            </motion.button>
          )}
        </div>

        <span className="text-xs text-gray-500 mt-1">
          {message.timestamp.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </span>
      </div>

      {message.isOwn && (
        <motion.img
          src={message.senderAvatar}
          alt={message.senderName}
          className="w-8 h-8 rounded-full"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
        />
      )}
    </motion.div>
  );
};

// Chat Input Component for Firebase
const ChatInputFirebase: React.FC<{
  onSendMessage: (message: string) => void;
}> = ({ onSendMessage }) => {
  const [message, setMessage] = useState('');
  const [isFocused, setIsFocused] = useState(false);

  const handleSend = () => {
    if (message.trim()) {
      onSendMessage(message);
      setMessage('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div
      className={`flex items-end gap-3 transition-all duration-300 ${
        isFocused ? 'ring-2 ring-primary-600 rounded-2xl px-3 py-2' : 'rounded-2xl px-3 py-2'
      }`}
    >
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        className="text-primary-500 hover:text-primary-400 transition-colors"
      >
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M19 13h-6v6h-2v-6H5v-2h6V5h2v6h6v2z" />
        </svg>
      </motion.button>

      <div className="flex-1 flex items-center">
        <textarea
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onKeyPress={handleKeyPress}
          placeholder="Type a message..."
          className="flex-1 bg-transparent outline-none text-white placeholder-gray-500 resize-none max-h-24"
          rows={1}
        />
      </div>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        className="text-primary-500 hover:text-primary-400 transition-colors"
      >
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M3 8h8a1 1 0 011 1v6a1 1 0 01-1 1H3a1 1 0 01-1-1V9a1 1 0 011-1z" />
        </svg>
      </motion.button>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleSend}
        disabled={!message.trim()}
        className="text-primary-600 hover:text-primary-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 24 24">
          <path d="M16.6915026,12.4744748 L3.50612381,13.2599618 C3.19218622,13.2599618 3.03521743,13.4170592 3.03521743,13.5741566 L1.15159189,20.0151496 C0.8376543,20.8006365 0.99,21.89 1.77946707,22.52 C2.41,22.99 3.50612381,23.1 4.13399899,22.9429026 L21.714504,14.0454487 C22.6563168,13.5741566 23.1272231,12.6315722 22.9702544,11.6889879 L4.13399899,1.10231724 C3.34915502,0.9452198 2.40734225,1.05633047 1.77946707,1.52399605 C0.994623095,2.13399605 0.837654326,3.22286221 1.15159189,3.99844912 L3.03521743,10.4394421 C3.03521743,10.5965395 3.19218622,10.7536369 3.50612381,10.7536369 L16.6915026,11.5391238 C16.6915026,11.5391238 17.1624089,11.5391238 17.1624089,12.0104159 C17.1624089,12.4817081 16.6915026,12.4744748 16.6915026,12.4744748 Z" />
        </svg>
      </motion.button>
    </div>
  );
};

export default App;

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Phone, Video, MoreVertical, X, Trash2 } from 'lucide-react';
import type { Message, Conversation } from '../types';
import { MessageList } from './MessageList';
import { ChatInput } from './ChatInput';

interface ChatWindowProps {
  conversation: Conversation | null;
  onClose?: () => void;
  onSendMessage: (message: string) => void;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({
  conversation,
  onClose,
  onSendMessage,
}) => {
  const [messages, setMessages] = useState<Message[]>(conversation?.messages || []);
  const [showClearConfirm, setShowClearConfirm] = useState(false);
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const handleSendMessage = (content: string) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      senderId: 'current-user',
      senderName: 'You',
      senderAvatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=current',
      content,
      timestamp: new Date(),
      isOwn: true,
    };

    setMessages([...messages, newMessage]);
    onSendMessage(content);
  };

  const handleDeleteMessage = (messageId: string) => {
    setMessages(messages.filter(msg => msg.id !== messageId));
  };

  const handleClearChat = () => {
    setMessages([]);
    setShowClearConfirm(false);
    setShowMoreMenu(false);
  };

  if (!conversation) {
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
            src={conversation.participant.avatar}
            alt={conversation.participant.name}
            className="w-12 h-12 rounded-full object-cover"
            whileHover={{ scale: 1.05 }}
          />
          <div>
            <h2 className="text-lg font-semibold text-white">
              {conversation.participant.name}
            </h2>
            <p className="text-sm text-gray-400">
              {conversation.participant.status === 'online'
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
            <Phone size={20} />
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.95 }}
            className="p-2 hover:bg-dark-800 rounded-lg transition-colors text-gray-400 hover:text-white"
          >
            <Video size={20} />
          </motion.button>
          
          <div className="relative">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setShowMoreMenu(!showMoreMenu)}
              className="p-2 hover:bg-dark-800 rounded-lg transition-colors text-gray-400 hover:text-white"
            >
              <MoreVertical size={20} />
            </motion.button>

            {/* More Menu */}
            {showMoreMenu && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="absolute right-0 top-12 bg-dark-800 border border-dark-700 rounded-lg shadow-lg z-50 min-w-[200px]"
              >
                <motion.button
                  whileHover={{ backgroundColor: 'rgba(59, 130, 246, 0.1)' }}
                  onClick={() => setShowClearConfirm(true)}
                  className="w-full px-4 py-2 text-left text-red-400 hover:text-red-300 flex items-center gap-2 rounded-lg transition-colors"
                >
                  <Trash2 size={18} />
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
              <X size={20} />
            </motion.button>
          )}
        </div>
      </motion.div>

      {/* Messages */}
      <MessageList messages={messages} onDeleteMessage={handleDeleteMessage} />

      {/* Input */}
      <ChatInput onSendMessage={handleSendMessage} />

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
                onClick={handleClearChat}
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

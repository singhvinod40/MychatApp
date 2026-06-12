import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Settings, LogOut } from 'lucide-react';
import type { Conversation } from '../types';
import { UserListItem } from './UserListItem';

interface UserListProps {
  conversations: Conversation[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onLogout?: () => void;
}

export const UserList: React.FC<UserListProps> = ({
  conversations,
  activeConversationId,
  onSelectConversation,
  onLogout,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredConversations = conversations.filter((conv) =>
    conv.participant.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <motion.div
      initial={{ x: -100, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="w-80 bg-dark-800 border-r border-dark-700 flex flex-col h-full"
    >
      {/* Header */}
      <div className="p-4 border-b border-dark-700">
        <motion.div
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="flex items-center justify-between mb-4"
        >
          <h1 className="text-2xl font-bold text-white">Messages</h1>
          <div className="flex gap-2">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              className="p-2 hover:bg-dark-700 rounded-lg transition-colors"
            >
              <Settings size={20} className="text-gray-400" />
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={onLogout}
              className="p-2 hover:bg-dark-700 rounded-lg transition-colors"
            >
              <LogOut size={20} className="text-gray-400" />
            </motion.button>
          </div>
        </motion.div>

        {/* Search Bar */}
        <motion.div
          initial={{ y: -10, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="relative"
        >
          <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" />
          <input
            type="text"
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-dark-700 border border-dark-600 rounded-lg pl-10 pr-4 py-2 text-white placeholder-gray-500 focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600"
          />
        </motion.div>
      </div>

      {/* Conversations List */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.3, duration: 0.5 }}
        className="flex-1 overflow-y-auto px-3 py-4 space-y-2 custom-scrollbar"
      >
        {filteredConversations.length > 0 ? (
          filteredConversations.map((conversation, index) => (
            <motion.div
              key={conversation.id}
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.1 + index * 0.05 }}
            >
              <UserListItem
                conversation={conversation}
                isActive={activeConversationId === conversation.id}
                onClick={() => onSelectConversation(conversation.id)}
              />
            </motion.div>
          ))
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex flex-col items-center justify-center py-8 text-center"
          >
            <p className="text-gray-500">No conversations found</p>
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
};

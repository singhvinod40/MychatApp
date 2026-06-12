import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Settings, LogOut, Plus } from 'lucide-react';
import { UserListItem } from './UserListItem';
import type { Conversation, UserProfile } from '../firebaseUtils';

interface UserListProps {
  conversations: (Conversation & { otherUser: UserProfile | null })[];
  activeConversationId: string | null;
  onSelectConversation: (id: string) => void;
  onLogout?: () => void;
  onAddFriend?: () => void;
  currentUser?: UserProfile | null;
}

export const UserListNew: React.FC<UserListProps> = ({
  conversations,
  activeConversationId,
  onSelectConversation,
  onLogout,
  onAddFriend,
  currentUser,
}) => {
  const [searchQuery, setSearchQuery] = useState('');

  const filteredConversations = conversations.filter((conv) =>
    conv.otherUser?.displayName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.otherUser?.username.toLowerCase().includes(searchQuery.toLowerCase())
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
          <div>
            <h1 className="text-2xl font-bold text-white">Messages</h1>
            {currentUser && (
              <p className="text-xs text-gray-400 mt-1">@{currentUser.username}</p>
            )}
          </div>
          <div className="flex gap-2">
            <motion.button
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={onAddFriend}
              className="p-2 hover:bg-primary-600/20 rounded-lg transition-colors text-primary-400 hover:text-primary-300"
              title="Add friend"
            >
              <Plus size={20} />
            </motion.button>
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
              <UserListItemNew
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
            <p className="text-gray-500 text-sm">
              {conversations.length === 0 ? 'No conversations yet' : 'No conversations found'}
            </p>
            {conversations.length === 0 && (
              <p className="text-gray-600 text-xs mt-2">
                Click the + button to find and add friends
              </p>
            )}
          </motion.div>
        )}
      </motion.div>
    </motion.div>
  );
};

// User List Item component for Firebase conversations
const UserListItemNew: React.FC<{
  conversation: Conversation & { otherUser: UserProfile | null };
  isActive: boolean;
  onClick: () => void;
}> = ({ conversation, isActive, onClick }) => {
  const user = conversation.otherUser;
  if (!user) return null;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online':
        return 'bg-green-500';
      case 'away':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-500';
    }
  };

  return (
    <motion.div
      whileHover={{ x: 4 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`p-3 rounded-lg cursor-pointer transition-all duration-200 ${
        isActive
          ? 'bg-primary-600 shadow-lg shadow-primary-600/20'
          : 'hover:bg-dark-700 bg-dark-800'
      }`}
    >
      <div className="flex items-center gap-3">
        <div className="relative">
          <motion.img
            src={user.avatar}
            alt={user.displayName}
            className="w-12 h-12 rounded-full object-cover"
            whileHover={{ scale: 1.05 }}
          />
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className={`absolute bottom-0 right-0 w-3 h-3 ${getStatusColor(
              user.status
            )} rounded-full border-2 border-dark-800`}
          />
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-white truncate">
            {user.displayName}
          </h3>
          <p className="text-sm text-gray-400 truncate">
            {conversation.lastMessage || 'No messages yet'}
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default UserListNew;

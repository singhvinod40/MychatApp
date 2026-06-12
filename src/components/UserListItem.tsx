import React from 'react';
import { motion } from 'framer-motion';
import type { User, Conversation } from '../types';

interface UserListItemProps {
  conversation: Conversation;
  isActive: boolean;
  onClick: () => void;
}

export const UserListItem: React.FC<UserListItemProps> = ({
  conversation,
  isActive,
  onClick,
}) => {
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
            src={conversation.participant.avatar}
            alt={conversation.participant.name}
            className="w-12 h-12 rounded-full object-cover"
            whileHover={{ scale: 1.05 }}
          />
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className={`absolute bottom-0 right-0 w-3 h-3 ${getStatusColor(
              conversation.participant.status
            )} rounded-full border-2 border-dark-800`}
          />
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-semibold text-white truncate">
            {conversation.participant.name}
          </h3>
          <p className="text-sm text-gray-400 truncate">
            {conversation.lastMessage?.content || 'No messages yet'}
          </p>
        </div>

        {conversation.unreadCount > 0 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="bg-primary-600 text-white text-xs font-bold rounded-full w-6 h-6 flex items-center justify-center"
          >
            {conversation.unreadCount > 9 ? '9+' : conversation.unreadCount}
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

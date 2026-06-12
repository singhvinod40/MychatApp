import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Trash2 } from 'lucide-react';
import type { Message } from '../types';

interface MessageBubbleProps {
  message: Message;
  index: number;
  onDelete?: (messageId: string) => void;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message, index, onDelete }) => {
  const [showDelete, setShowDelete] = useState(false);

  const handleDelete = () => {
    if (onDelete) {
      onDelete(message.id);
    }
  };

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
              onClick={handleDelete}
              className="p-1 hover:bg-red-600/20 rounded-lg text-red-400 hover:text-red-300 transition-colors"
              title="Delete message"
            >
              <Trash2 size={16} />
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

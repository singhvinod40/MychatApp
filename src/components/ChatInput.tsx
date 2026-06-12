import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Smile, Plus } from 'lucide-react';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  isLoading?: boolean;
}

export const ChatInput: React.FC<ChatInputProps> = ({ onSendMessage, isLoading = false }) => {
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
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="border-t border-dark-700 bg-dark-800 px-4 py-4"
    >
      <div className={`flex items-end gap-3 transition-all duration-300 ${isFocused ? 'ring-2 ring-primary-600 rounded-2xl px-3 py-2' : 'rounded-2xl px-3 py-2'}`}>
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          className="text-primary-500 hover:text-primary-400 transition-colors"
        >
          <Plus size={24} />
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
          <Smile size={24} />
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleSend}
          disabled={isLoading || !message.trim()}
          className="text-primary-600 hover:text-primary-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Send size={24} />
        </motion.button>
      </div>
    </motion.div>
  );
};

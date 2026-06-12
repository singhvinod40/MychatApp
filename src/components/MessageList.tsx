import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import type { Message } from '../types';
import { MessageBubble } from './MessageBubble';

interface MessageListProps {
  messages: Message[];
  onDeleteMessage?: (messageId: string) => void;
}

export const MessageList: React.FC<MessageListProps> = ({ messages, onDeleteMessage }) => {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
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
            <MessageBubble 
              key={message.id} 
              message={message} 
              index={index}
              onDelete={onDeleteMessage}
            />
          ))}
          <div ref={messagesEndRef} />
        </>
      )}
    </motion.div>
  );
};

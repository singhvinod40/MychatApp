import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, MessageCircle, X } from 'lucide-react';
import { searchUsersByUsername, getOrCreateConversation, addFriend } from '../firebaseUtils';
import type { UserProfile } from '../firebaseUtils';
import { auth } from '../firebase';

interface UserSearchProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectUser: (conversationId: string, otherUser: UserProfile) => void;
  currentUserId: string;
}

export const UserSearch: React.FC<UserSearchProps> = ({
  isOpen,
  onClose,
  onSelectUser,
  currentUserId,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [startingChat, setStartingChat] = useState<string | null>(null);

  useEffect(() => {
    const searchUsers = async () => {
      if (!searchQuery.trim()) {
        setSearchResults([]);
        return;
      }

      setLoading(true);
      try {
        const results = await searchUsersByUsername(searchQuery);
        // Filter out current user
        setSearchResults(results.filter((user) => user.uid !== currentUserId));
      } catch (error) {
        console.error('Search error:', error);
      } finally {
        setLoading(false);
      }
    };

    const debounceTimer = setTimeout(searchUsers, 300);
    return () => clearTimeout(debounceTimer);
  }, [searchQuery, currentUserId]);

  const handleStartChat = async (user: UserProfile) => {
    setStartingChat(user.uid);
    try {
      // Create conversation
      const conversationId = await getOrCreateConversation(currentUserId, user.uid);

      // Add as friend if not already
      await addFriend(currentUserId, user.uid);

      onSelectUser(conversationId, user);
      onClose();
      setSearchQuery('');
    } catch (error) {
      console.error('Error starting chat:', error);
    } finally {
      setStartingChat(null);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-black/50 flex items-start justify-center pt-20 z-50"
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.95, y: -20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.95, y: -20, opacity: 0 }}
            className="bg-dark-800 rounded-2xl w-full max-w-md mx-4 border border-dark-700 shadow-2xl max-h-96 flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-6 border-b border-dark-700 flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">Find Friends</h2>
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={onClose}
                className="p-2 hover:bg-dark-700 rounded-lg transition-colors text-gray-400 hover:text-white"
              >
                <X size={20} />
              </motion.button>
            </div>

            {/* Search Input */}
            <div className="p-4 border-b border-dark-700">
              <div className="relative">
                <Search className="absolute left-3 top-3 text-gray-500" size={20} />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by username..."
                  className="w-full pl-10 pr-4 py-2.5 bg-dark-700 border border-dark-600 rounded-lg text-white placeholder-gray-500 focus:outline-none focus:border-primary-600 focus:ring-1 focus:ring-primary-600"
                  autoFocus
                />
              </div>
              <p className="text-gray-400 text-xs mt-2">
                Try searching: "john", "alice", or "bob"
              </p>
            </div>

            {/* Results */}
            <div className="flex-1 overflow-y-auto custom-scrollbar">
              {loading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center justify-center py-8"
                >
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity }}
                    className="w-5 h-5 border-2 border-primary-600 border-t-transparent rounded-full"
                  />
                </motion.div>
              )}

              {!loading && searchResults.length === 0 && searchQuery && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-8 text-center text-gray-400"
                >
                  <p className="text-sm">No users found</p>
                  <p className="text-xs mt-2">Try a different search term</p>
                </motion.div>
              )}

              {!loading && searchQuery === '' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-8 text-center text-gray-400"
                >
                  <Search size={32} className="mx-auto mb-2 opacity-50" />
                  <p className="text-sm">Start typing to search for users</p>
                </motion.div>
              )}

              <AnimatePresence>
                {searchResults.map((user, index) => (
                  <motion.div
                    key={user.uid}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ delay: index * 0.05 }}
                    className="px-4 py-3 border-b border-dark-700 last:border-b-0 hover:bg-dark-700/50 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3 flex-1">
                        <motion.img
                          src={user.avatar}
                          alt={user.displayName}
                          className="w-10 h-10 rounded-full"
                          whileHover={{ scale: 1.1 }}
                        />
                        <div className="flex-1">
                          <p className="text-white font-medium text-sm">
                            {user.displayName}
                          </p>
                          <p className="text-gray-400 text-xs">@{user.username}</p>
                        </div>
                      </div>

                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => handleStartChat(user)}
                        disabled={startingChat === user.uid}
                        className="p-2 hover:bg-primary-600/20 rounded-lg transition-colors text-primary-400 hover:text-primary-300 disabled:opacity-50"
                        title="Start chat"
                      >
                        {startingChat === user.uid ? (
                          <motion.div
                            animate={{ rotate: 360 }}
                            transition={{ duration: 1, repeat: Infinity }}
                            className="w-5 h-5 border-2 border-primary-600 border-t-transparent rounded-full"
                          />
                        ) : (
                          <MessageCircle size={20} />
                        )}
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

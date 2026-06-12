import {
  collection,
  doc,
  setDoc,
  getDoc,
  query,
  where,
  getDocs,
  updateDoc,
  addDoc,
  serverTimestamp,
  arrayUnion,
  orderBy,
  onSnapshot,
  deleteDoc,
} from 'firebase/firestore';
import { db, auth } from './firebase';
import type { User as FirebaseUser } from 'firebase/auth';

export interface UserProfile {
  uid: string;
  email: string;
  username: string;
  displayName: string;
  avatar: string;
  status: 'online' | 'away' | 'offline';
  lastSeen: Date;
  friends: string[];
  createdAt: Date;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  senderAvatar: string;
  content: string;
  timestamp: Date;
  isOwn: boolean;
  isDeleted?: boolean;
}

export interface Conversation {
  id: string;
  participants: string[];
  participantNames: string[];
  lastMessage?: string;
  lastMessageTime?: Date;
  createdAt: Date;
}

// Create or update user profile
export const createUserProfile = async (
  firebaseUser: FirebaseUser,
  username: string,
  displayName: string
) => {
  const userRef = doc(db, 'users', firebaseUser.uid);

  const userData: UserProfile = {
    uid: firebaseUser.uid,
    email: firebaseUser.email || '',
    username: username.toLowerCase(),
    displayName,
    avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${username}`,
    status: 'online',
    lastSeen: new Date(),
    friends: [],
    createdAt: new Date(),
  };

  await setDoc(userRef, userData);
  return userData;
};

// Get user profile by UID
export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  const userRef = doc(db, 'users', uid);
  const userDoc = await getDoc(userRef);

  if (userDoc.exists()) {
    return userDoc.data() as UserProfile;
  }
  return null;
};

// Search users by username
export const searchUsersByUsername = async (username: string): Promise<UserProfile[]> => {
  if (!username.trim()) return [];

  const usersRef = collection(db, 'users');
  const q = query(
    usersRef,
    where('username', '>=', username.toLowerCase()),
    where('username', '<=', username.toLowerCase() + '\uf8ff')
  );

  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map((doc) => doc.data() as UserProfile);
};

// Get current user profile
export const getCurrentUserProfile = async (): Promise<UserProfile | null> => {
  if (!auth.currentUser) return null;
  return getUserProfile(auth.currentUser.uid);
};

// Check if username exists
export const usernameExists = async (username: string): Promise<boolean> => {
  const usersRef = collection(db, 'users');
  const q = query(usersRef, where('username', '==', username.toLowerCase()));
  const querySnapshot = await getDocs(q);
  return !querySnapshot.empty;
};

// Get or create conversation between two users
export const getOrCreateConversation = async (
  userId1: string,
  userId2: string
): Promise<string> => {
  const conversationsRef = collection(db, 'conversations');

  // Check if conversation already exists
  const q = query(
    conversationsRef,
    where('participants', 'array-contains', userId1)
  );

  const querySnapshot = await getDocs(q);
  let conversationId = '';

  for (const doc of querySnapshot.docs) {
    const participants = doc.data().participants as string[];
    if (participants.includes(userId2)) {
      conversationId = doc.id;
      break;
    }
  }

  // Create new conversation if it doesn't exist
  if (!conversationId) {
    const user1 = await getUserProfile(userId1);
    const user2 = await getUserProfile(userId2);

    const docRef = await addDoc(conversationsRef, {
      participants: [userId1, userId2],
      participantNames: [user1?.displayName || '', user2?.displayName || ''],
      createdAt: serverTimestamp(),
      lastMessage: '',
      lastMessageTime: serverTimestamp(),
    });

    conversationId = docRef.id;
  }

  return conversationId;
};

// Send message
export const sendMessage = async (
  conversationId: string,
  senderId: string,
  senderName: string,
  senderAvatar: string,
  content: string
) => {
  const messagesRef = collection(db, 'conversations', conversationId, 'messages');

  const messageDoc = await addDoc(messagesRef, {
    senderId,
    senderName,
    senderAvatar,
    content,
    timestamp: serverTimestamp(),
    isDeleted: false,
  });

  // Update last message in conversation
  const conversationRef = doc(db, 'conversations', conversationId);
  await updateDoc(conversationRef, {
    lastMessage: content,
    lastMessageTime: serverTimestamp(),
  });

  return messageDoc.id;
};

// Delete message
export const deleteMessage = async (
  conversationId: string,
  messageId: string
) => {
  const messageRef = doc(db, 'conversations', conversationId, 'messages', messageId);
  await deleteDoc(messageRef);
};

// Clear chat history
export const clearChatHistory = async (conversationId: string) => {
  const messagesRef = collection(db, 'conversations', conversationId, 'messages');
  const querySnapshot = await getDocs(messagesRef);

  for (const docSnapshot of querySnapshot.docs) {
    await deleteDoc(docSnapshot.ref);
  }

  // Update last message
  const conversationRef = doc(db, 'conversations', conversationId);
  await updateDoc(conversationRef, {
    lastMessage: '',
    lastMessageTime: serverTimestamp(),
  });
};

// Get messages for a conversation (real-time)
export const subscribeToMessages = (
  conversationId: string,
  callback: (messages: ChatMessage[]) => void
) => {
  const messagesRef = collection(db, 'conversations', conversationId, 'messages');
  const q = query(messagesRef, orderBy('timestamp', 'asc'));

  const unsubscribe = onSnapshot(q, (querySnapshot) => {
    const messages = querySnapshot.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        conversationId,
        senderId: data.senderId,
        senderName: data.senderName,
        senderAvatar: data.senderAvatar,
        content: data.content,
        timestamp: data.timestamp?.toDate() || new Date(),
        isOwn: data.senderId === auth.currentUser?.uid,
        isDeleted: data.isDeleted || false,
      } as ChatMessage;
    });
    callback(messages);
  });

  return unsubscribe;
};

// Get user conversations (real-time)
export const subscribeToConversations = (
  userId: string,
  callback: (conversations: (Conversation & { otherUser: UserProfile | null })[] ) => void
) => {
  const conversationsRef = collection(db, 'conversations');
  const q = query(
    conversationsRef,
    where('participants', 'array-contains', userId),
    orderBy('lastMessageTime', 'desc')
  );

  const unsubscribe = onSnapshot(q, async (querySnapshot) => {
    const conversationsData: (Conversation & { otherUser: UserProfile | null })[] = [];

    for (const doc of querySnapshot.docs) {
      const data = doc.data();
      const otherUserId = data.participants.find((id: string) => id !== userId);
      const otherUser = await getUserProfile(otherUserId);

      conversationsData.push({
        id: doc.id,
        participants: data.participants,
        participantNames: data.participantNames,
        lastMessage: data.lastMessage,
        lastMessageTime: data.lastMessageTime?.toDate() || new Date(),
        createdAt: data.createdAt?.toDate() || new Date(),
        otherUser,
      });
    }

    callback(conversationsData);
  });

  return unsubscribe;
};

// Add friend
export const addFriend = async (userId: string, friendId: string) => {
  const userRef = doc(db, 'users', userId);
  const friendRef = doc(db, 'users', friendId);

  await updateDoc(userRef, {
    friends: arrayUnion(friendId),
  });

  await updateDoc(friendRef, {
    friends: arrayUnion(userId),
  });
};

// Update user status
export const updateUserStatus = async (
  userId: string,
  status: 'online' | 'away' | 'offline'
) => {
  const userRef = doc(db, 'users', userId);
  await updateDoc(userRef, {
    status,
    lastSeen: serverTimestamp(),
  });
};

// Get friend list
export const getFriendList = async (userId: string): Promise<UserProfile[]> => {
  const userDoc = await getDoc(doc(db, 'users', userId));
  if (!userDoc.exists()) return [];

  const friendIds = userDoc.data().friends as string[];
  const friends: UserProfile[] = [];

  for (const friendId of friendIds) {
    const friend = await getUserProfile(friendId);
    if (friend) friends.push(friend);
  }

  return friends;
};

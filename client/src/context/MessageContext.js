import React, { createContext, useState, useContext, useEffect } from 'react';
import { useAuth } from './AuthContext';
import api from '../services/api';

const MessageContext = createContext();

export const useMessages = () => useContext(MessageContext);

export const MessageProvider = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Fetch conversations when user is authenticated
  useEffect(() => {
    const fetchConversations = async () => {
      if (!isAuthenticated) {
        setConversations([]);
        setUnreadCount(0);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        
        // In a real app, this would be an API call to fetch conversations
        if (process.env.USE_MOCK_DB === 'true') {
          // Mock conversations for demo
          const mockConversations = [
            {
              id: '1',
              userId: '2',
              name: 'Coach David',
              avatar: null,
              lastMessage: 'How was your workout today?',
              lastMessageTime: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
              unreadCount: 1,
            },
            {
              id: '2',
              userId: '3',
              name: 'Nutritionist Sarah',
              avatar: null,
              lastMessage: 'I\'ve updated your meal plan for next week',
              lastMessageTime: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
              unreadCount: 1,
            },
            {
              id: '3',
              userId: '4',
              name: 'Admin Support',
              avatar: null,
              lastMessage: 'Your subscription has been renewed successfully',
              lastMessageTime: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(), // 1 day ago
              unreadCount: 0,
            },
          ];
          
          setConversations(mockConversations);
          setUnreadCount(mockConversations.reduce((total, conv) => total + conv.unreadCount, 0));
        } else {
          // In a real app, this would be an API call to fetch conversations
          const response = await api.get('/messages/conversations');
          setConversations(response.data.conversations);
          setUnreadCount(response.data.conversations.reduce((total, conv) => total + conv.unreadCount, 0));
        }
      } catch (err) {
        console.error('Failed to fetch conversations:', err);
        setError('Failed to load conversations. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchConversations();
    
    // Set up polling for new messages (in a real app)
    const intervalId = setInterval(fetchConversations, 60000); // Poll every minute
    
    return () => clearInterval(intervalId);
  }, [isAuthenticated, user]);

  // Fetch messages for a conversation
  const fetchMessages = async (conversationId) => {
    if (!isAuthenticated || !conversationId) {
      setMessages([]);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      // Set active conversation
      const conversation = conversations.find(c => c.id === conversationId);
      setActiveConversation(conversation || null);
      
      // In a real app, this would be an API call to fetch messages
      if (process.env.USE_MOCK_DB === 'true') {
        // Mock messages for demo
        const mockMessages = [
          {
            id: '1',
            conversationId,
            senderId: conversation?.userId || '2',
            text: 'Hi there! How are you doing with your fitness program?',
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), // 2 hours ago
            read: true,
          },
          {
            id: '2',
            conversationId,
            senderId: user?.id || '1',
            text: 'I\'m doing great! I\'ve been following the workout plan consistently.',
            timestamp: new Date(Date.now() - 1.5 * 60 * 60 * 1000).toISOString(), // 1.5 hours ago
            read: true,
          },
          {
            id: '3',
            conversationId,
            senderId: conversation?.userId || '2',
            text: 'That\'s excellent! Have you noticed any improvements?',
            timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago
            read: true,
          },
          {
            id: '4',
            conversationId,
            senderId: user?.id || '1',
            text: 'Yes, I\'ve been feeling stronger and have more energy throughout the day.',
            timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(), // 45 minutes ago
            read: true,
          },
          {
            id: '5',
            conversationId,
            senderId: conversation?.userId || '2',
            text: 'How was your workout today?',
            timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
            read: false,
          },
        ];
        
        setMessages(mockMessages);
        
        // Mark conversation as read
        if (conversation && conversation.unreadCount > 0) {
          setConversations(prevConversations =>
            prevConversations.map(c =>
              c.id === conversationId ? { ...c, unreadCount: 0 } : c
            )
          );
          setUnreadCount(prevCount => Math.max(0, prevCount - conversation.unreadCount));
        }
      } else {
        // In a real app, this would be an API call to fetch messages
        const response = await api.get(`/messages/conversations/${conversationId}`);
        setMessages(response.data.messages);
        
        // Mark conversation as read
        if (conversation && conversation.unreadCount > 0) {
          await api.put(`/messages/conversations/${conversationId}/read`);
          
          setConversations(prevConversations =>
            prevConversations.map(c =>
              c.id === conversationId ? { ...c, unreadCount: 0 } : c
            )
          );
          setUnreadCount(prevCount => Math.max(0, prevCount - conversation.unreadCount));
        }
      }
    } catch (err) {
      console.error('Failed to fetch messages:', err);
      setError('Failed to load messages. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  // Send a message
  const sendMessage = async (conversationId, text) => {
    if (!isAuthenticated || !conversationId || !text.trim()) {
      return null;
    }

    try {
      setLoading(true);
      setError(null);
      
      // In a real app, this would be an API call to send a message
      if (process.env.USE_MOCK_DB === 'true') {
        // Create a mock message
        const newMessage = {
          id: Date.now().toString(),
          conversationId,
          senderId: user?.id || '1',
          text,
          timestamp: new Date().toISOString(),
          read: false,
        };
        
        // Add to messages
        setMessages(prevMessages => [...prevMessages, newMessage]);
        
        // Update conversation
        setConversations(prevConversations =>
          prevConversations.map(c =>
            c.id === conversationId
              ? {
                  ...c,
                  lastMessage: text,
                  lastMessageTime: new Date().toISOString(),
                }
              : c
          )
        );
        
        return newMessage;
      } else {
        // In a real app, this would be an API call to send a message
        const response = await api.post(`/messages/conversations/${conversationId}`, { text });
        const newMessage = response.data.message;
        
        // Add to messages
        setMessages(prevMessages => [...prevMessages, newMessage]);
        
        // Update conversation
        setConversations(prevConversations =>
          prevConversations.map(c =>
            c.id === conversationId
              ? {
                  ...c,
                  lastMessage: text,
                  lastMessageTime: new Date().toISOString(),
                }
              : c
          )
        );
        
        return newMessage;
      }
    } catch (err) {
      console.error('Failed to send message:', err);
      setError('Failed to send message. Please try again later.');
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Start a new conversation
  const startConversation = async (userId, initialMessage) => {
    if (!isAuthenticated || !userId || !initialMessage.trim()) {
      return null;
    }

    try {
      setLoading(true);
      setError(null);
      
      // In a real app, this would be an API call to start a conversation
      if (process.env.USE_MOCK_DB === 'true') {
        // Check if conversation already exists
        const existingConversation = conversations.find(c => c.userId === userId);
        if (existingConversation) {
          // Send message to existing conversation
          const message = await sendMessage(existingConversation.id, initialMessage);
          return { conversation: existingConversation, message };
        }
        
        // Create a mock conversation
        const newConversation = {
          id: Date.now().toString(),
          userId,
          name: 'New Contact',
          avatar: null,
          lastMessage: initialMessage,
          lastMessageTime: new Date().toISOString(),
          unreadCount: 0,
        };
        
        // Add to conversations
        setConversations(prevConversations => [...prevConversations, newConversation]);
        
        // Create a mock message
        const newMessage = {
          id: Date.now().toString(),
          conversationId: newConversation.id,
          senderId: user?.id || '1',
          text: initialMessage,
          timestamp: new Date().toISOString(),
          read: false,
        };
        
        return { conversation: newConversation, message: newMessage };
      } else {
        // In a real app, this would be an API call to start a conversation
        const response = await api.post('/messages/conversations', { userId, initialMessage });
        const { conversation, message } = response.data;
        
        // Add to conversations
        setConversations(prevConversations => [...prevConversations, conversation]);
        
        return { conversation, message };
      }
    } catch (err) {
      console.error('Failed to start conversation:', err);
      setError('Failed to start conversation. Please try again later.');
      return null;
    } finally {
      setLoading(false);
    }
  };

  const value = {
    conversations,
    activeConversation,
    messages,
    unreadCount,
    loading,
    error,
    fetchMessages,
    sendMessage,
    startConversation,
  };

  return (
    <MessageContext.Provider value={value}>
      {children}
    </MessageContext.Provider>
  );
};

import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import AnimatedAvatar from './AnimatedAvatar';
import { useAvatarMood } from '../hooks/useAvatarMood';

const Message = ({ message, avatarMood, isTyping, isThinking }) => {
  const isUser = message.sender === 'user';
  
  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.4, ease: "easeOut" }}
      className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-4`}
    >
      <div className={`flex items-start gap-3 max-w-xs lg:max-w-md ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
        {/* Avatar */}
        {isUser ? (
          <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 bg-gradient-to-r from-blue-500 to-blue-600">
            <User className="w-4 h-4 text-white" />
          </div>
        ) : (
          <AnimatedAvatar 
            mood={avatarMood}
            isTyping={isTyping}
            isThinking={isThinking}
            size="small"
          />
        )}
        
        {/* Message Bubble */}
        <div className={`relative px-4 py-3 rounded-2xl shadow-sm max-w-full ${
          isUser 
            ? 'bg-blue-500 text-white rounded-br-md' 
            : 'bg-gray-100 text-gray-800 rounded-bl-md'
        }`}>
          <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.text}</p>
        </div>
      </div>
    </motion.div>
  );
};

const ChatInput = ({ onSendMessage, loading }) => {
  const [message, setMessage] = useState('');
  const inputRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim() && !loading) {
      onSendMessage(message.trim());
      setMessage('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  return (
    <div className="bg-white border border-gray-300 rounded-2xl shadow-sm">
      <form onSubmit={handleSubmit} className="flex items-center p-3">
        <div className="flex-1 relative">
          <input
            ref={inputRef}
            type="text"
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder="Escribe un mensaje..."
            className="w-full bg-transparent text-gray-800 placeholder-gray-500 px-3 py-2 focus:outline-none resize-none"
            disabled={loading}
            maxLength={500}
          />
        </div>
        <motion.button
          type="submit"
          disabled={!message.trim() || loading}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-xl disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center min-w-[40px] ml-2"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Send className="w-4 h-4" />
          )}
        </motion.button>
      </form>
    </div>
  );
};

const QuickActions = ({ onQuickMessage }) => {
  const quickActions = [
    { text: 'Ver catálogo', icon: '📋', color: 'bg-blue-500 hover:bg-blue-600' },
    { text: 'Productos populares', icon: '🛍️', color: 'bg-green-500 hover:bg-green-600' },
    { text: 'Hola', icon: '👋', color: 'bg-purple-500 hover:bg-purple-600' },
  ];

  return (
    <div className="flex gap-3 mb-6 justify-center flex-wrap">
      {quickActions.map((action, index) => (
        <motion.button
          key={index}
          onClick={() => onQuickMessage(action.text)}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className={`${action.color} text-white px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 flex items-center gap-2 shadow-sm`}
        >
          <span>{action.icon}</span>
          {action.text}
        </motion.button>
      ))}
    </div>
  );
};

const ConnectionStatus = ({ status, error }) => {
  if (error) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex items-center gap-2 p-3 bg-red-100 border border-red-300 rounded-xl text-red-700 mb-4"
      >
        <div className="w-2 h-2 bg-red-500 rounded-full"></div>
        <span className="text-sm">{error}</span>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="flex items-center gap-2 p-3 bg-green-100 border border-green-300 rounded-xl text-green-700 mb-4"
    >
      <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
      <span className="text-sm">Conectado al servicio</span>
    </motion.div>
  );
};

export default function ChatSection() {
  const { messages, loading, error, sendMessage } = useApp();
  const chatContainerRef = useRef(null);
  const { mood, isTyping, isThinking } = useAvatarMood(messages, loading);

  const handleSendMessage = async (message) => {
    await sendMessage(message);
  };

  const handleQuickMessage = (message) => {
    handleSendMessage(message);
  };

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);

  return (
    <div className="w-full">
      {/* Avatar Principal */}
      <div className="flex justify-center mb-6">
        <AnimatedAvatar 
          mood={mood}
          isTyping={isTyping}
          isThinking={isThinking}
          size="xlarge"
        />
      </div>

      {/* Quick Actions */}
      <QuickActions onQuickMessage={handleQuickMessage} />

      {/* Chat Messages Area */}
      <div 
        ref={chatContainerRef}
        className="bg-white rounded-2xl border border-gray-200 p-6 mb-4 min-h-[400px] max-h-[500px] overflow-y-auto"
      >
        <div className="space-y-4">
          <AnimatePresence>
            {messages.map((message) => (
              <Message 
                key={message.id} 
                message={message} 
                avatarMood={mood}
                isTyping={isTyping}
                isThinking={isThinking}
              />
            ))}
          </AnimatePresence>
        </div>
        
        {/* Typing indicator */}
        {loading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="flex justify-start mt-4"
          >
            <div className="flex items-end gap-3">
              <AnimatedAvatar 
                mood="typing"
                isTyping={true}
                isThinking={false}
                size="small"
              />
              <div className="bg-gray-100 text-gray-800 px-4 py-3 rounded-2xl rounded-bl-md">
                <div className="flex items-center gap-1">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Chat Input */}
      <ChatInput onSendMessage={handleSendMessage} loading={loading} />
    </div>
  );
}

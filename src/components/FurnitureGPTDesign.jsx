import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Bot, User, Loader2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import ProductsSection from './ProductsSection';
import PurchaseForm from './PurchaseForm';
import AnimatedAvatar from './AnimatedAvatar';
import { useAvatarMood } from '../hooks/useAvatarMood';
import AudioControls from './AudioControls';

export default function FurnitureGPTDesign() {
  const { messages, loading, error, sendMessage, audio, products, loadProducts } = useApp();
  const [inputMessage, setInputMessage] = useState('');
  const chatContainerRef = useRef(null);
  const { mood, isTyping, isThinking } = useAvatarMood(messages, loading);

  // Catálogo ahora se inserta como mensaje; no usar estado aparte

  const handleSendMessage = async (message) => {
    const text = (message || '').toLowerCase().trim();
    const wantsCatalog = (
      text === 'ver catálogo' ||
      text === 'ver catalogo' ||
      text === 'catalogo' ||
      text === 'catálogo'
    );
    if (wantsCatalog) {
      // Solo cargar productos; la inserción del catálogo ocurre desde AppContext como mensaje
      loadProducts();
    }
    await sendMessage(message);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (inputMessage.trim() && !loading) {
      handleSendMessage(inputMessage.trim());
      setInputMessage('');
    }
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
    <div className="furniture-gpt-container">
      <div className="container">
        <header className="header">
          <h1 className="title">ServicioAgente - Consulta con IA</h1>
          <div className="logo-placeholder">
            <AnimatedAvatar 
              mood={mood}
              isTyping={isTyping}
              isThinking={isThinking}
              size="large"
            />
          </div>
        </header>
        
        {/* Audio Controls */}
        <div className="audio-controls-container">
          <AudioControls
            isEnabled={audio.isEnabled}
            isSpeaking={audio.isSpeaking}
            volume={audio.volume}
            onToggle={audio.toggleAudio}
            onStop={audio.stopSpeaking}
            onChangeVolume={audio.changeVolume}
          />
        </div>
        
        <main className="content">
          <p className="welcome-text">¡Bienvenido! Consulta productos y obtén respuestas inteligentes.</p>
          <p className="slogan">Revoluciona tu experiencia de compra con IA</p>
          
          <div className="options-container">
            <button 
              className="option-button"
              onClick={() => handleQuickMessage('Ver catálogo')}
            >
              Ver catálogo de productos
            </button>
            <button 
              className="option-button"
              onClick={() => handleQuickMessage('Productos populares')}
            >
              Productos más populares
            </button>
            <button 
              className="option-button"
              onClick={() => handleQuickMessage('Hola')}
            >
              Saluda al agente
            </button>

            {/* Chips rápidos de precio y categoría */}
            <div className="options-container" style={{ gap: '8px', marginTop: '8px' }}>
              <button 
                className="option-button"
                onClick={() => handleQuickMessage('menores a 200')}
              >
                Precio ≤ $200
              </button>
              <button 
                className="option-button"
                onClick={() => handleQuickMessage('menores a 500')}
              >
                Precio ≤ $500
              </button>
              <button 
                className="option-button"
                onClick={() => handleQuickMessage('mayores a 1000')}
              >
                Precio ≥ $1000
              </button>
              <button 
                className="option-button"
                onClick={() => handleQuickMessage('armarios menores a 600')}
              >
                Armarios ≤ $600
              </button>
            </div>
          </div>

          {/* Catálogo visual eliminado de fuera del chat */}

          {/* Chat Messages Area */}
          {messages.length > 1 && (
            <div 
              ref={chatContainerRef}
              className="chat-messages"
            >
              <AnimatePresence>
                {messages.slice(1).map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`message ${message.sender === 'user' ? 'user-message' : 'agent-message'}`}
                  >
                    <div className="message-avatar">
                      {message.sender === 'user' ? (
                        <User className="w-4 h-4" />
                      ) : (
                        <AnimatedAvatar 
                          mood={mood}
                          isTyping={isTyping}
                          isThinking={isThinking}
                          size="small"
                        />
                      )}
                    </div>
                    <div className="message-content">
                      {(() => {
                        if (message.type === 'catalog' || message.renderCatalog) {
                          return <ProductsSection filterTerm={message.filter || null} priceRange={message.priceRange || null} />;
                        }
                        if (message.type === 'purchase' || message.renderPurchase) {
                          return <PurchaseForm productName={message.purchaseItem || ''} />;
                        }
                        return message.text;
                      })()}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {/* Typing indicator */}
              {loading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="agent-message"
                >
                  <div className="message-avatar">
                    <AnimatedAvatar 
                      mood="typing"
                      isTyping={true}
                      isThinking={false}
                      size="small"
                    />
                  </div>
                  <div className="message-content typing">
                    <div className="typing-dots">
                      <span></span>
                      <span></span>
                      <span></span>
                    </div>
                  </div>
                </motion.div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="input-container">
            <input 
              type="text" 
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="Pregúntame cualquier cosa..." 
              className="input-field" 
            />
            <button type="submit" className="upload-button" disabled={loading}>
              {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : <Send className="w-5 h-5" />}
            </button>
          </form>
        </main>
      </div>
      
      <style jsx>{`
        .furniture-gpt-container {
          font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
          background-color: #f7f9fc;
          margin: 0;
          padding: 0;
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 100vh;
        }

        .container {
          width: 90%;
          max-width: 800px;
          background-color: #ffffff;
          border-radius: 12px;
          box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
          padding: 40px;
          text-align: center;
          box-sizing: border-box;
        }

        .header {
          margin-bottom: 1rem;
        }

        .audio-controls-container {
          margin-bottom: 1.5rem;
          display: flex;
          justify-content: center;
        }

        .title {
          font-size: 2rem;
          font-weight: 600;
          color: #333;
        }

        .logo-placeholder {
          width: 80px;
          height: 80px;
          border-radius: 50%;
          margin: 1.5rem auto;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
          background: #003B66;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .logo-icon {
          width: 40px;
          height: 40px;
          color: white;
        }

        .welcome-text {
          font-size: 1.2rem;
          color: #555;
          margin-bottom: 0.5rem;
        }

        .slogan {
          font-size: 1rem;
          color: #888;
          margin-top: 0;
        }

        .options-container {
          display: flex;
          justify-content: center;
          gap: 1rem;
          flex-wrap: wrap;
          margin-top: 2rem;
        }

        .option-button {
          background-color: #ffffff;
          border: 1px solid #e0e0e0;
          border-radius: 20px;
          padding: 10px 20px;
          font-size: 0.9rem;
          color: #444;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
        }

        .option-button:hover {
          background-color: #f0f4f8;
          border-color: #c9d8e5;
          box-shadow: 0 2px 5px rgba(0, 0, 0, 0.1);
        }

        .chat-messages {
          max-height: 400px;
          overflow-y: auto;
          margin: 2rem 0;
          text-align: left;
          border: 1px solid #e0e0e0;
          border-radius: 12px;
          padding: 1rem;
          background-color: #fafafa;
        }

        .message {
          display: flex;
          align-items: flex-start;
          gap: 10px;
          margin-bottom: 15px;
        }

        .user-message {
          flex-direction: row-reverse;
        }

        .message-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .user-message .message-avatar {
          background: #003B66;
          color: white;
        }

        .agent-message .message-avatar {
          background: #003B66;
          color: white;
        }

        .message-content {
          background: white;
          padding: 12px 16px;
          border-radius: 18px;
          max-width: 70%;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
          font-size: 0.9rem;
          line-height: 1.4;
        }

        .user-message .message-content {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
          color: white;
        }

        .typing {
          display: flex;
          align-items: center;
        }

        .typing-dots {
          display: flex;
          gap: 4px;
        }

        .typing-dots span {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background-color: #999;
          animation: typing 1.4s infinite ease-in-out;
        }

        .typing-dots span:nth-child(1) { animation-delay: -0.32s; }
        .typing-dots span:nth-child(2) { animation-delay: -0.16s; }

        @keyframes typing {
          0%, 80%, 100% { transform: scale(0.8); opacity: 0.5; }
          40% { transform: scale(1); opacity: 1; }
        }

        .input-container {
          display: flex;
          align-items: center;
          border: 1px solid #e0e0e0;
          border-radius: 25px;
          padding: 8px 15px;
          margin-top: 3rem;
          box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
          background-color: #fff;
        }

        .input-field {
          flex-grow: 1;
          border: none;
          font-size: 1rem;
          padding: 5px;
          outline: none;
          background: none;
        }

        .upload-button {
          background: none;
          border: none;
          cursor: pointer;
          padding: 8px;
          margin-right: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 1.5rem;
          color: #003B66;
          border-radius: 50%;
          transition: background-color 0.3s ease;
        }

        .upload-button:hover {
          background-color: #f0f4f8;
        }

        .upload-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
}

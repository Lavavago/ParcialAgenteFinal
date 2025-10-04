import { useState, useEffect } from 'react';

export const useAvatarMood = (messages, loading) => {
  const [mood, setMood] = useState('neutral'); // Empezar neutral
  const [isTyping, setIsTyping] = useState(false);
  const [isThinking, setIsThinking] = useState(false);

  // Analizar el último mensaje para determinar el estado de ánimo
  useEffect(() => {
    if (messages.length === 0) return;

    const lastMessage = messages[messages.length - 1];
    
    if (lastMessage.sender === 'agent') {
      const text = lastMessage.text.toLowerCase();
      
      // Detectar emociones específicas - más simple
      if (text.includes('excelente') || text.includes('genial') || text.includes('fantástico')) {
        setMood('excited');
      } else if (text.includes('gracias')) {
        setMood('love');
      } else if (text.includes('lo siento') || text.includes('disculpa')) {
        setMood('sad');
      } else if (text.includes('cómo') || text.includes('qué') || text.includes('por qué')) {
        setMood('thinking');
      } else if (text.includes('hola') || text.includes('bueno') || text.includes('perfecto')) {
        setMood('happy');
      } else {
        setMood('neutral');
      }
      
      // Mostrar el estado por un tiempo y luego volver a neutral
      const timer = setTimeout(() => {
        setMood('neutral');
      }, 3000);
      
      return () => clearTimeout(timer);
    }
  }, [messages]);

  // Manejar estados de carga
  useEffect(() => {
    if (loading) {
      setIsTyping(true);
      setIsThinking(false);
    } else {
      setIsTyping(false);
      setIsThinking(false);
    }
  }, [loading]);

  return { mood, isTyping, isThinking };
};

import { useState, useEffect, useRef } from 'react';

export const useAudio = () => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [volume, setVolume] = useState(0.7);
  const [isEnabled, setIsEnabled] = useState(true);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const synthRef = useRef(null);
  const audioContextRef = useRef(null);

  // Inicializar Web Speech API y Audio Context
  useEffect(() => {
    if (typeof window !== 'undefined') {
      synthRef.current = window.speechSynthesis;
      
      // Crear Audio Context para efectos de sonido
      try {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      } catch (error) {
        console.log('Audio Context no soportado');
      }
    }
  }, []);

  // Reproducir efecto de sonido
  const playSound = (type = 'message') => {
    if (!audioContextRef.current || !isEnabled) return;

    const audioContext = audioContextRef.current;
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    // Diferentes sonidos según el tipo
    switch (type) {
      case 'message':
        oscillator.frequency.setValueAtTime(800, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(400, audioContext.currentTime + 0.1);
        break;
      case 'typing':
        oscillator.frequency.setValueAtTime(600, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(300, audioContext.currentTime + 0.05);
        break;
      case 'success':
        oscillator.frequency.setValueAtTime(523, audioContext.currentTime);
        oscillator.frequency.setValueAtTime(659, audioContext.currentTime + 0.1);
        oscillator.frequency.setValueAtTime(784, audioContext.currentTime + 0.2);
        break;
      case 'error':
        oscillator.frequency.setValueAtTime(200, audioContext.currentTime);
        oscillator.frequency.exponentialRampToValueAtTime(100, audioContext.currentTime + 0.3);
        break;
    }

    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(volume * 0.1, audioContext.currentTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.001, audioContext.currentTime + 0.2);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.2);
  };

  // Hablar texto usando síntesis de voz
  const speak = (text, options = {}) => {
    if (!synthRef.current || !isEnabled || isSpeaking) return;

    // Cancelar cualquier síntesis en curso
    synthRef.current.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    
    // Configuración de voz
    utterance.volume = volume;
    utterance.rate = options.rate || 0.9;
    utterance.pitch = options.pitch || 1;
    utterance.lang = options.lang || 'es-ES';

    // Intentar usar una voz en español
    const voices = synthRef.current.getVoices();
    const spanishVoice = voices.find(voice => 
      voice.lang.startsWith('es') && voice.name.includes('Google')
    ) || voices.find(voice => voice.lang.startsWith('es'));
    
    if (spanishVoice) {
      utterance.voice = spanishVoice;
    }

    // Eventos
    utterance.onstart = () => {
      setIsSpeaking(true);
      setIsPlaying(true);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPlaying(false);
    };

    utterance.onerror = (event) => {
      console.error('Error en síntesis de voz:', event);
      setIsSpeaking(false);
      setIsPlaying(false);
    };

    // Reproducir
    synthRef.current.speak(utterance);
  };

  // Parar síntesis de voz
  const stopSpeaking = () => {
    if (synthRef.current) {
      synthRef.current.cancel();
      setIsSpeaking(false);
      setIsPlaying(false);
    }
  };

  // Cambiar volumen
  const changeVolume = (newVolume) => {
    setVolume(Math.max(0, Math.min(1, newVolume)));
  };

  // Alternar audio
  const toggleAudio = () => {
    setIsEnabled(!isEnabled);
    if (isSpeaking) {
      stopSpeaking();
    }
  };

  return {
    isPlaying,
    isSpeaking,
    volume,
    isEnabled,
    playSound,
    speak,
    stopSpeaking,
    changeVolume,
    toggleAudio
  };
};

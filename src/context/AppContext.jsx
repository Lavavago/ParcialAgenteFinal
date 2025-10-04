import React, { createContext, useContext, useReducer, useEffect } from 'react';
import axios from 'axios';
import { useAudio } from '../hooks/useAudio';

// API Configuration
const API_BASE_URL = 'http://localhost:8000';

// Types
const ActionTypes = {
  SET_LOADING: 'SET_LOADING',
  ADD_MESSAGE: 'ADD_MESSAGE',
  SET_PRODUCTS: 'SET_PRODUCTS',
  SET_ERROR: 'SET_ERROR',
  CLEAR_ERROR: 'CLEAR_ERROR',
};

// Initial State
const initialState = {
  messages: [
    {
      id: 1,
      text: '¡Hola! Soy tu agente IA. Puedo ayudarte a buscar productos en el catálogo o responder cualquier pregunta. ¿En qué puedo ayudarte?',
      sender: 'agent',
      timestamp: new Date(),
    }
  ],
  products: [],
  loading: false,
  error: null,
  connectionStatus: 'checking',
};

// Reducer
function appReducer(state, action) {
  switch (action.type) {
    case ActionTypes.SET_LOADING:
      return { ...state, loading: action.payload };
    
    case ActionTypes.ADD_MESSAGE:
      return {
        ...state,
        messages: [...state.messages, {
          id: Date.now(),
          text: action.payload.text,
          sender: action.payload.sender,
          renderCatalog: action.payload.renderCatalog || false,
          type: action.payload.type || 'text',
          filter: action.payload.filter || null,
          priceRange: action.payload.priceRange || null,
          timestamp: new Date(),
        }]
      };
    
    case ActionTypes.SET_PRODUCTS:
      return { ...state, products: action.payload };
    
    case ActionTypes.SET_ERROR:
      return { ...state, error: action.payload };
    
    case ActionTypes.CLEAR_ERROR:
      return { ...state, error: null };
    
    default:
      return state;
  }
}

// Context
const AppContext = createContext();

// Provider
export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const audio = useAudio();

  // API Functions
  const sendMessage = async (message) => {
    // Registrar el mensaje del usuario
    dispatch({
      type: ActionTypes.ADD_MESSAGE,
      payload: { text: message, sender: 'user' }
    });

    // Estado de escritura
    audio.playSound('typing');
    dispatch({ type: ActionTypes.SET_LOADING, payload: true });
    dispatch({ type: ActionTypes.CLEAR_ERROR });

    // Responder únicamente al comando de catálogo; para otros textos, guiar
    const normalized = (message || '').trim().toLowerCase();
    const isCatalogCommand = (
      normalized === 'ver catalogo' ||
      normalized === 'ver catálogo' ||
      normalized === 'catalogo' ||
      normalized === 'catálogo'
    );

    // Detectar si el usuario pidió una categoría específica (filtro)
    const detectCatalogFilter = (text) => {
      const s = (text || '').toLowerCase();
      const categories = [
        { canonical: 'silla', variants: ['silla', 'sillas'] },
        { canonical: 'sofá', variants: ['sofá', 'sofa', 'sofás', 'sofas'] },
        { canonical: 'lámpara', variants: ['lámpara', 'lampara', 'lámparas', 'lamparas', 'lamparita', 'lamparitas'] },
        { canonical: 'escritorio', variants: ['escritorio', 'escritorios'] },
        { canonical: 'estantería', variants: ['estantería', 'estanteria', 'estanterías', 'estanterias', 'estante', 'estantes', 'estant', 'est'] },
        { canonical: 'cama', variants: ['cama', 'camas'] },
        { canonical: 'mesa', variants: ['mesa', 'mesas', 'mesita', 'mesitas', 'mesa de noche'] },
        { canonical: 'armario', variants: ['armario', 'armarios', 'ropero', 'roperos', 'closet', 'closets', 'guardarropa', 'guardarropas'] },
      ];
      for (const cat of categories) {
        for (const v of cat.variants) {
          if (s.includes(v)) return cat.canonical;
        }
      }
      return null;
    };

    // Detectar rango de precio en el mensaje
    const detectPriceRange = (text) => {
      const s = (text || '').toLowerCase();
      const nums = (s.match(/\d+[.,]?\d*/g) || []).map((n) => parseFloat(n.replace(',', '.')));
      // "entre X y Y"
      if (s.includes('entre') && nums.length >= 2) {
        const a = Math.min(nums[0], nums[1]);
        const b = Math.max(nums[0], nums[1]);
        return { min: a, max: b };
      }
      // "menores/menos/hasta X"
      if ((s.includes('menos') || s.includes('menor') || s.includes('menores') || s.includes('hasta')) && nums.length >= 1) {
        return { min: null, max: nums[0] };
      }
      // "mayores/más/desde/superior a X"
      if ((s.includes('mayor') || s.includes('mayores') || s.includes('más') || s.includes('mas') || s.includes('desde') || s.includes('superior')) && nums.length >= 1) {
        return { min: nums[0], max: null };
      }
      // heurísticas
      if (s.includes('barato') || s.includes('baratos')) return { min: null, max: 200 };
      if (s.includes('caro') || s.includes('caros')) return { min: 500, max: null };
      return null;
    };

    // Detectar intención de compra: "(quiero|deseo) comprar X" o "compra X"
    const detectPurchaseIntent = (text) => {
      const s = (text || '').toLowerCase().trim();
      const hasBuyVerb = s.includes('comprar') || s.startsWith('compra ');
      if (!hasBuyVerb) return null;
      let term = '';
      const m1 = s.match(/comprar\s+(.+)/);
      const m2 = s.match(/compra\s+(.+)/);
      term = (m1?.[1] || m2?.[1] || '').trim();
      term = term.replace(/^(una|un|la|el|las|los)\s+/,'');
      term = term.replace(/[?.!]/g,'');
      if (!term) return null;
      return term;
    };

    const filterTerm = detectCatalogFilter(message);
    const priceRange = detectPriceRange(message);
    const purchaseItem = detectPurchaseIntent(message);

    // Si hay intención de compra, insertar formulario y salir
    if (purchaseItem) {
      dispatch({
        type: ActionTypes.ADD_MESSAGE,
        payload: { text: `Perfecto, abrimos formulario de compra para ${purchaseItem}.`, sender: 'agent' }
      });
      dispatch({
        type: ActionTypes.ADD_MESSAGE,
        payload: { text: '', sender: 'agent', renderPurchase: true, type: 'purchase', purchaseItem }
      });
      audio.playSound('success');
      dispatch({ type: ActionTypes.SET_LOADING, payload: false });
      return;
    }

    if (!isCatalogCommand && !filterTerm && !priceRange) {
      // Respuesta corta de ayuda sin consultar backend
      dispatch({
        type: ActionTypes.ADD_MESSAGE,
        payload: { text: 'Te puedo ayudar viendo el catálogo. Escribe "catalogo" para verlo.', sender: 'agent' }
      });
      audio.playSound('success');
      dispatch({ type: ActionTypes.SET_LOADING, payload: false });
      return;
    }

    // Cargar productos para el catálogo (con o sin filtro)
    try {
      await loadProducts();
      const formatPriceRange = (pr) => {
        if (!pr) return '';
        const fmt = (v) => `$${Number(v).toFixed(0)}`;
        if (pr.min != null && pr.max != null) return `${fmt(pr.min)}–${fmt(pr.max)}`;
        if (pr.max != null) return `≤ ${fmt(pr.max)}`;
        if (pr.min != null) return `≥ ${fmt(pr.min)}`;
        return '';
      };

      const infoText = (
        filterTerm && priceRange ? `Mostrando ${filterTerm} por precio ${formatPriceRange(priceRange)}.` :
        filterTerm ? `Mostrando ${filterTerm} del catálogo.` :
        priceRange ? `Mostrando catálogo por precio ${formatPriceRange(priceRange)}.` :
        'Mostrando catálogo de productos.'
      );

      dispatch({
        type: ActionTypes.ADD_MESSAGE,
        payload: { text: infoText, sender: 'agent' }
      });
      // Insertar el catálogo como parte del flujo de mensajes, pasando el filtro si existe
      dispatch({
        type: ActionTypes.ADD_MESSAGE,
        payload: { text: '', sender: 'agent', renderCatalog: true, type: 'catalog', filter: filterTerm || null, priceRange: priceRange || null }
      });
      audio.playSound('success');
    } catch (error) {
      dispatch({
        type: ActionTypes.SET_ERROR,
        payload: 'No se pudo cargar el catálogo.'
      });
      audio.playSound('error');
    } finally {
      dispatch({ type: ActionTypes.SET_LOADING, payload: false });
    }
  };

  const loadProducts = async () => {
    try {
      // Obtener directamente del microservicio de catálogo para datos completos
      let products = [];
      try {
        const response = await axios.get('http://localhost:8084/catalogo');
        products = Array.isArray(response.data) ? response.data : [];
      } catch (err) {
        // Si falla (p.ej. CORS/servicio), intentar sembrar catálogo y reintentar
        try {
          await axios.post('http://localhost:8084/catalogo/seed');
          const response2 = await axios.get('http://localhost:8084/catalogo');
          products = Array.isArray(response2.data) ? response2.data : [];
        } catch (e) {
          console.error('Error loading products:', e);
        }
      }

      // Si está vacío, intentar seed y reintentar
      if (!products || products.length === 0) {
        try {
          await axios.post('http://localhost:8084/catalogo/seed');
          const response3 = await axios.get('http://localhost:8084/catalogo');
          products = Array.isArray(response3.data) ? response3.data : [];
        } catch (err) {
          console.error('Error seeding products:', err);
        }
      }

      dispatch({ type: ActionTypes.SET_PRODUCTS, payload: products });
    } catch (error) {
      console.error('Error loading products:', error);
    }
  };

  const parseProductsFromResponse = (response) => {
    const products = [];
    const lines = response.split('\n');
    
    for (const line of lines) {
      const match = line.match(/(.+?)\s*-\s*\$\s*(\d+(?:\.\d+)?)\s*\(\s*-(\d+(?:\.\d+)?)%\s*\)/);
      if (match) {
        products.push({
          id: Date.now() + Math.random(),
          nombre: match[1].trim(),
          precio: parseFloat(match[2]),
          descuento: parseFloat(match[3]),
          disponible: true
        });
      }
    }
    
    return products;
  };

  const testConnection = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/docs`);
      return response.status === 200;
    } catch (error) {
      return false;
    }
  };

  // Effects
  useEffect(() => {
    // Solo verificar conexión, no cargar productos automáticamente
    testConnection().then(isConnected => {
      if (!isConnected) {
        dispatch({
          type: ActionTypes.SET_ERROR,
          payload: 'Servicio no disponible - Verifica que FastAPI esté ejecutándose'
        });
      }
    });
  }, []);

  const value = {
    ...state,
    sendMessage,
    loadProducts,
    testConnection,
    audio,
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

// Hook
export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
}

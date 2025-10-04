import React from 'react';
import { motion } from 'framer-motion';
import { AppProvider } from './context/AppContext';
import FurnitureGPTDesign from './components/FurnitureGPTDesign';

function App() {
  return (
    <AppProvider>
      <FurnitureGPTDesign />
    </AppProvider>
  );
}

export default App;
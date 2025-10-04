import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CreditCard, CheckCircle } from 'lucide-react';
import { useApp } from '../context/AppContext';
import '../assets/purchase-form.css';

export default function PurchaseForm({ productName = '' }) {
  const { audio } = useApp();
  const [form, setForm] = useState({
    nombre: '',
    email: '',
    telefono: '',
    cantidad: 1,
    direccion: '',
    notas: '',
  });
  const [submitted, setSubmitted] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((f) => ({ ...f, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    audio?.playSound?.('success');
  };

  if (submitted) {
    return (
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-4 border rounded-xl bg-green-50 text-green-700">
        <div className="flex items-center gap-2 mb-2">
          <CheckCircle className="w-5 h-5" />
          <span className="font-medium">Pedido registrado</span>
        </div>
        <p className="text-sm">Gracias, confirmaremos tu compra de <strong>{String(productName).toUpperCase()}</strong> por correo.</p>
      </motion.div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="p-4">
      <div className="flex items-center gap-2 mb-3">
        <CreditCard className="w-5 h-5 text-blue-600" />
        <span className="text-sm font-semibold">Compra</span>
      </div>
      <form onSubmit={handleSubmit}>
        <h2>Formulario de compra</h2>
        <p style={{ fontSize: '12px', color: '#666', marginBottom: '10px' }}>Producto: <strong>{String(productName).toUpperCase()}</strong></p>

        <div className="input-row">
          <div style={{ flex: 1 }}>
            <label htmlFor="nombre">Nombre</label>
            <input id="nombre" name="nombre" value={form.nombre} onChange={handleChange} placeholder="Nombre completo" required />
          </div>
          <div style={{ flex: 1 }}>
            <label htmlFor="email">Email</label>
            <input id="email" name="email" type="email" value={form.email} onChange={handleChange} placeholder="Email" required />
          </div>
          <div style={{ flex: 1 }}>
            <label htmlFor="telefono">Teléfono</label>
            <input id="telefono" name="telefono" value={form.telefono} onChange={handleChange} placeholder="Teléfono" />
          </div>
        </div>

        <label htmlFor="cantidad">Cantidad</label>
        <input id="cantidad" name="cantidad" type="number" min={1} value={form.cantidad} onChange={handleChange} placeholder="Cantidad" />

        <label htmlFor="direccion">Dirección</label>
        <input id="direccion" name="direccion" value={form.direccion} onChange={handleChange} placeholder="Dirección de envío" />

        <label htmlFor="notas">Notas adicionales</label>
        <textarea id="notas" name="notas" value={form.notas} onChange={handleChange} placeholder="Notas adicionales" rows={3} />

        <button type="submit">Confirmar compra</button>
      </form>
    </motion.div>
  );
}
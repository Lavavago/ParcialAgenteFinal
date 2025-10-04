import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Package } from 'lucide-react';
import { useApp } from '../context/AppContext';
import '../assets/catalog.css';

// Determinar clase de categoría basada en el nombre del producto
const getCategoryClass = (name = '') => {
  const s = String(name).toLowerCase();
  // Soporte términos en español
  if (s.includes('lámpara') || s.includes('lampara') || s.includes('lamp')) return 'lamp';
  if (s.includes('estant') || s.includes('estantería') || s.includes('estanteria') || s.includes('est')) return 'est';
  if (s.includes('escritorio') || s.includes('esc')) return 'esc';
  return 'gen';
};

const ProductCard = ({ product, onClick }) => {
  const titleFull = String(product?.nombre || '').toUpperCase();
  const descuento = Number(product?.descuento || 0);
  const precio = Number(product?.precio || 0);
  const precioFinal = Number(product?.precio_final || precio * (1 - descuento / 100));
  const available = Boolean(product?.disponible);
  const category = getCategoryClass(product?.nombre);

  const cardClass = `card ${available ? 'disponible' : 'agotado'} ${category}`;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={() => onClick(product.nombre)}
      className={cardClass}
    >
      <div className="tag">{titleFull}</div>
      <div className="info">
        <h4>{product.nombre}</h4>
        <div className="precio">
          <span className="old">${precio.toFixed(2)}</span>
          ${precioFinal.toFixed(2)}
        </div>
        <div className="estado">
          {available ? 'Disponible' : 'Agotado'} · -{descuento}%
        </div>
      </div>
    </motion.div>
  );
};

// Tarjeta placeholder cuando no hay productos
const PlaceholderCard = ({ index }) => {
  const abbr = ['CAT','PROD','ITEM','SHOP'][index % 4];
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card disponible gen"
    >
      <div className="tag">{abbr}</div>
      <div className="info">
        <div className="precio">
          <span className="old">$0.00</span>
          $0.00
        </div>
        <div className="estado">-10%</div>
      </div>
    </motion.div>
  );
};

const EmptyState = () => (
  <motion.div
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    className="text-center py-12"
  >
    <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
      <Package className="w-8 h-8 text-gray-400" />
    </div>
    <h3 className="text-lg font-medium text-gray-600 mb-2">No hay productos disponibles</h3>
    <p className="text-sm text-gray-500">
      Los productos aparecerán aquí cuando estén disponibles en el catálogo
    </p>
  </motion.div>
);

// Estado vacío cuando un filtro (categoría/precio) no arroja resultados
const NoResultsState = ({ filterTerm = null, priceRange = null }) => {
  const fmt = (v) => `$${Number(v).toFixed(0)}`;
  let priceText = '';
  if (priceRange) {
    const { min, max } = priceRange || {};
    if (min != null && max != null) priceText = `${fmt(min)}–${fmt(max)}`;
    else if (max != null) priceText = `≤ ${fmt(max)}`;
    else if (min != null) priceText = `≥ ${fmt(min)}`;
  }

  const termText = filterTerm ? String(filterTerm).toUpperCase() : 'PRODUCTOS';
  const mainText = `No tenemos ${termText} de ese precio.`;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="text-center py-12"
    >
      <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
        <Package className="w-8 h-8 text-gray-400" />
      </div>
      <h3 className="text-lg font-medium text-gray-700 mb-2">{mainText}</h3>
      {priceRange && (
        <p className="text-sm text-gray-500">
          Rango aplicado: {priceText}. Prueba con otro rango u otra categoría.
        </p>
      )}
    </motion.div>
  );
};

const LoadingState = () => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ opacity: 1 }}
    className="text-center py-12"
  >
    <div className="w-8 h-8 border-4 border-primary-200 border-t-primary-500 rounded-full animate-spin mx-auto mb-4"></div>
    <p className="text-sm text-gray-600">Cargando productos...</p>
  </motion.div>
);

export default function ProductsSection({ discountOnly = false, limit = null, filterTerm = null, priceRange = null }) {
  const { products, loading, sendMessage, loadProducts } = useApp();

  // Cargar productos del catálogo al montar si aún no están
  useEffect(() => {
    if (!loading && (!products || products.length === 0)) {
      loadProducts();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleProductClick = (productName) => {
    sendMessage(`¿Qué me puedes decir sobre ${productName}?`);
  };

  // Preparar lista filtrada y limitada según props
  const base = discountOnly
    ? (products || []).filter((p) => Number(p?.descuento || 0) > 0)
    : (products || []);

  const normalize = (s) => String(s || '').toLowerCase();
  const matchesFilter = (name, term) => {
    const n = normalize(name);
    const t = normalize(term);
    if (!t) return true;
    const dict = {
      'silla': ['silla', 'sillas'],
      'sofá': ['sofá', 'sofa', 'sofás', 'sofas'],
      'sofa': ['sofa', 'sofá', 'sofás', 'sofas'],
      'lampara': ['lampara', 'lámpara', 'lámparas', 'lamparas', 'lamparita', 'lamparitas', 'lamp'],
      'lámpara': ['lámpara', 'lampara', 'lámparas', 'lamparas', 'lamparita', 'lamparitas', 'lamp'],
      'escritorio': ['escritorio', 'escritorios', 'esc'],
      'estanteria': ['estanteria', 'estantería', 'estanterías', 'estanterias', 'estante', 'estantes', 'estant', 'est'],
      'estantería': ['estantería', 'estanteria', 'estanterías', 'estanterias', 'estante', 'estantes', 'estant', 'est'],
      'cama': ['cama', 'camas', 'bed'],
      'mesa': ['mesa', 'mesas', 'mesita', 'mesitas', 'mesa de noche', 'table'],
      'armario': ['armario', 'armarios', 'ropero', 'roperos', 'closet', 'closets', 'guardarropa', 'guardarropas', 'wardrobe'],
    };
    const keys = dict[t] || [t];
    return keys.some((k) => n.includes(k));
  };

  const filteredByCategory = filterTerm
    ? base.filter((p) => matchesFilter(p?.nombre, filterTerm))
    : base;

  const matchesPrice = (product, range) => {
    if (!range) return true;
    const precio = Number(product?.precio || 0);
    const descuento = Number(product?.descuento || 0);
    const final = Number(product?.precio_final || precio * (1 - descuento / 100));
    const minOk = range.min == null ? true : final >= Number(range.min);
    const maxOk = range.max == null ? true : final <= Number(range.max);
    return minOk && maxOk;
  };

  const filtered = priceRange
    ? filteredByCategory.filter((p) => matchesPrice(p, priceRange))
    : filteredByCategory;

  const limited = typeof limit === 'number' && limit > 0
    ? filtered.slice(0, limit)
    : filtered;

  return (
    <div>
      <div className="flex items-center gap-3 mb-2">
        <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
          <Package className="w-4 h-4 text-white" />
        </div>
        <h2 className="text-lg font-semibold text-gray-800">
          {(() => {
            if (discountOnly) return 'Productos en descuento';
            const baseTitle = filterTerm ? `Catálogo: ${String(filterTerm).toUpperCase()}` : 'Catálogo';
            if (!priceRange) return baseTitle;
            const fmt = (v) => `$${Number(v).toFixed(0)}`;
            let priceText = '';
            if (priceRange.min != null && priceRange.max != null) priceText = `${fmt(priceRange.min)}–${fmt(priceRange.max)}`;
            else if (priceRange.max != null) priceText = `≤ ${fmt(priceRange.max)}`;
            else if (priceRange.min != null) priceText = `≥ ${fmt(priceRange.min)}`;
            return `${baseTitle} · Precio: ${priceText}`;
          })()}
        </h2>
      </div>

      {loading ? (
        <LoadingState />
      ) : (
        <div className="catalogo">
          {limited.length > 0 ? (
            limited.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onClick={handleProductClick}
              />
            ))
          ) : (
            <NoResultsState filterTerm={filterTerm} priceRange={priceRange} />
          )}
        </div>
      )}
    </div>
  );
}

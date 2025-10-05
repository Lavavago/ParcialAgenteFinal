import React from 'react';
import '../assets/catalog.css';

export default function CatalogMessage({ products = [] }) {
  if (!products || products.length === 0) {
    return <div>No hay productos disponibles</div>;
  }

  const getTagText = (nombre = '') => {
    // Mostrar el nombre completo en la franja superior (se estiliza en mayúsculas vía CSS)
    return (nombre || '').toString().trim();
  };

  const getCategoryClass = (nombre = '') => {
    const n = nombre.toLowerCase();
    if (n.includes('lamp') || n.includes('lámpara')) return 'lamp';
    if (n.includes('est')) return 'est';
    if (n.includes('esc')) return 'esc';
    return '';
  };

  return (
    <div className="catalogo">
      {products.map((product) => {
        const tag = getTagText(product.nombre);
        const catClass = getCategoryClass(product.nombre);
        const disponible = !!product.disponible;
        const descuento = Number(product.descuento || 0);
        const precio = Number(product.precio || 0);
        const nuevoPrecio = descuento > 0 ? (precio * (1 - descuento / 100)) : precio;

        return (
          <div
            key={product.id}
            className={`card ${disponible ? 'disponible' : 'agotado'} ${catClass}`}
          >
            <div className="tag">{tag}</div>
            <div className="info">
              <h4>{product.nombre}</h4>
              {descuento > 0 ? (
                <p className="precio">
                  <span className="old">${precio.toFixed(2)}</span>
                  <span className="new">${nuevoPrecio.toFixed(2)}</span>
                </p>
              ) : (
                <p className="precio">${precio.toFixed(2)}</p>
              )}
              <p className="estado">{disponible ? 'Disponible' : 'Agotado'}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
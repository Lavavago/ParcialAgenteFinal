from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional

app = FastAPI(title="Microservicio de Catálogo")

# CORS para permitir peticiones desde el frontend (Vite 5173/5174)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Base de datos simulada
productos_db = [
    {"id": 1, "nombre": "silla", "precio": 100, "descuento": 10, "precio_final": 90, "disponible": True},
    {"id": 2, "nombre": "mesa", "precio": 200, "descuento": 15, "precio_final": 170, "disponible": True},
    {"id": 3, "nombre": "sofá", "precio": 500, "descuento": 20, "precio_final": 400, "disponible": False},
    {"id": 4, "nombre": "escritorio", "precio": 300, "descuento": 5, "precio_final": 285, "disponible": True},
    {"id": 5, "nombre": "cama", "precio": 400, "descuento": 25, "precio_final": 300, "disponible": True},
    {"id": 6, "nombre": "lámpara", "precio": 80, "descuento": 12, "precio_final": 70.4, "disponible": True},
    {"id": 7, "nombre": "estantería", "precio": 150, "descuento": 8, "precio_final": 138, "disponible": True},
    {"id": 8, "nombre": "armario", "precio": 600, "descuento": 18, "precio_final": 492, "disponible": True},
    {"id": 9, "nombre": "mesita", "precio": 120, "descuento": 15, "precio_final": 102, "disponible": False},
]

# Semilla de catálogo para inicializar si está vacío
default_seed = [
    {"id": 101, "nombre": "silla", "precio": 100, "descuento": 10, "precio_final": 90, "disponible": True},
    {"id": 102, "nombre": "mesa", "precio": 200, "descuento": 15, "precio_final": 170, "disponible": True},
    {"id": 103, "nombre": "sofá", "precio": 500, "descuento": 20, "precio_final": 400, "disponible": False},
    {"id": 104, "nombre": "escritorio", "precio": 300, "descuento": 5, "precio_final": 285, "disponible": True},
    {"id": 105, "nombre": "cama", "precio": 400, "descuento": 25, "precio_final": 300, "disponible": True},
    {"id": 106, "nombre": "lámpara", "precio": 80, "descuento": 12, "precio_final": 70.4, "disponible": True},
    {"id": 107, "nombre": "estantería", "precio": 150, "descuento": 8, "precio_final": 138, "disponible": True},
    {"id": 108, "nombre": "armario", "precio": 600, "descuento": 18, "precio_final": 492, "disponible": True},
]

class Producto(BaseModel):
    id: int
    nombre: str
    precio: float
    descuento: int
    precio_final: float
    disponible: bool

@app.get("/catalogo")
async def listar_productos():
    """Obtener todos los productos del catálogo"""
    return productos_db

@app.post("/catalogo/seed")
async def seed_catalogo():
    """Inicializa el catálogo si está vacío con una semilla por defecto"""
    global productos_db
    if not productos_db:
        productos_db = default_seed.copy()
    return productos_db

@app.get("/catalogo/{nombre}")
async def buscar_producto(nombre: str):
    """Buscar un producto por nombre"""
    for producto in productos_db:
        if producto["nombre"].lower() == nombre.lower():
            return producto
    return {"error": "Producto no encontrado"}

@app.get("/catalogo/id/{producto_id}")
async def obtener_producto_por_id(producto_id: int):
    """Buscar producto por ID"""
    for producto in productos_db:
        if producto["id"] == producto_id:
            return producto
    return {"error": "Producto no encontrado"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8084)

import os
import httpx
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import google.generativeai as genai
from dotenv import load_dotenv

# Cargar variables de entorno
load_dotenv()
genai.configure(api_key=os.getenv("GEMINI_API_KEY"))

# URL del microservicio de catálogo
CATALOGO_URL = "http://localhost:8084/catalogo"

app = FastAPI(title="Microservicio IA con Gemini")

# Configurar CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ==== MODELOS DE REQUEST ====
class PromptRequest(BaseModel):
    prompt: str

class ImageRequest(BaseModel):
    prompt: str

# ==== FUNCIONES AUXILIARES ====

def consultar_producto(nombre: str):
    try:
        resp = httpx.get(f"{CATALOGO_URL}/{nombre}", timeout=5.0)
        if resp.status_code == 200:
            data = resp.json()
            # Si el microservicio retorna un objeto de error o faltan campos, no considerar como producto válido
            if not isinstance(data, dict):
                return None
            if data.get("error"):
                return None
            if "nombre" in data and "precio_final" in data and "disponible" in data:
                return data
            return None
        return None
    except Exception:
        return None

def listar_productos():
    try:
        resp = httpx.get(CATALOGO_URL, timeout=5.0)
        if resp.status_code == 200:
            return resp.json()
        return []
    except Exception:
        return []

# ==== ENDPOINTS ====

@app.post("/chat")
async def chat_with_ai(request: PromptRequest):
    try:
        prompt = request.prompt.lower()

        # --- Intento de buscar producto ---
        producto = consultar_producto(prompt)
        if isinstance(producto, dict) and "nombre" in producto:
            return {"response": f"Producto: {producto.get('nombre')} - Precio final: ${producto.get('precio_final')} - Disponible: {producto.get('disponible')}"}

        # --- Pregunta por catálogo ---
        if "catálogo" in prompt or "productos" in prompt:
            productos = listar_productos()
            if not productos:
                return {"response": "No hay productos en el catálogo."}
            
            # Crear listado de productos de forma segura
            listado_productos = []
            for p in productos:
                try:
                    nombre = p.get('nombre', 'Sin nombre')
                    precio = p.get('precio', 0)
                    descuento = p.get('descuento', 0)
                    listado_productos.append(f"{nombre} - ${precio} (-{descuento}%)")
                except Exception as e:
                    listado_productos.append(f"Error en producto: {str(e)}")
            
            listado = "\n".join(listado_productos)
            return {"response": f"Estos son los productos disponibles:\n{listado}"}

        # --- Si no encuentra nada, Gemini responde ---
        model = genai.GenerativeModel("gemini-2.5-flash")
        response = model.generate_content(request.prompt)
        return {"response": response.text}
    except Exception as e:
        return {"response": f"Error: {str(e)}"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

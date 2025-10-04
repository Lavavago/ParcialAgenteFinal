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

app = FastAPI(title="Microservicio IA con Gemini")

# Configurar CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class PromptRequest(BaseModel):
    prompt: str

@app.post("/chat")
async def chat_with_ai(request: PromptRequest):
    try:
        prompt = request.prompt.lower()

        # --- Intento de buscar producto individual ---
        try:
            resp = httpx.get(f"http://localhost:8084/catalogo/{prompt}", timeout=5.0)
            if resp.status_code == 200:
                producto = resp.json()
                return {"response": f"Producto: {producto['nombre']} - Precio final: ${producto['precio_final']} - Disponible: {producto['disponible']}"}
        except:
            pass

        # --- Pregunta por catálogo completo ---
        if "catálogo" in prompt or "productos" in prompt:
            try:
                resp = httpx.get("http://localhost:8084/catalogo", timeout=5.0)
                if resp.status_code == 200:
                    productos = resp.json()
                    if not productos:
                        return {"response": "No hay productos en el catálogo."}
                    
                    listado_productos = []
                    for p in productos:
                        nombre = p.get('nombre', 'Sin nombre')
                        precio = p.get('precio', 0)
                        descuento = p.get('descuento', 0)
                        listado_productos.append(f"{nombre} - ${precio} (-{descuento}%)")
                    
                    listado = "\n".join(listado_productos)
                    return {"response": f"Estos son los productos disponibles:\n{listado}"}
            except Exception as e:
                return {"response": f"Error al obtener catálogo: {str(e)}"}

        # --- Si no encuentra nada, Gemini responde ---
        model = genai.GenerativeModel("gemini-2.5-flash")
        response = model.generate_content(request.prompt)
        return {"response": response.text}
    except Exception as e:
        return {"response": f"Error: {str(e)}"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)

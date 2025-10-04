# 🏠 ServicioAgente - Sistema de IA para Muebles

Un sistema completo con IA que incluye backend, frontend y microservicio de catálogo para consultas sobre muebles.

## 🚀 Instalación Rápida

### 1. Instalar dependencias del sistema

```bash
# Instalar herramientas de desarrollo de Xcode
xcode-select --install

# Instalar Homebrew
/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"

# Instalar Python y Node.js
brew install python node
```

### 2. Instalar dependencias del proyecto

```bash
# Ejecutar script de instalación automática
./install.sh
```

### 3. Configurar API Key de Gemini

1. Edita el archivo `.env`
2. Reemplaza `tu_api_key_aqui` con tu API key real de Google Gemini
3. Puedes obtener una API key en: https://makersuite.google.com/app/apikey

### 4. Ejecutar todos los servicios

```bash
./start_services.sh
```

## 🌐 URLs de los Servicios

- **Frontend**: http://localhost:5173
- **Backend**: http://localhost:8000
- **Catálogo**: http://localhost:8084

## 📁 Estructura del Proyecto

```
ServicioAgente/
├── main.py                 # Backend principal (FastAPI)
├── catalogo_service.py     # Microservicio de catálogo
├── src/                    # Frontend React
├── requirements.txt        # Dependencias Python
├── package.json           # Dependencias Node.js
├── install.sh             # Script de instalación
├── start_services.sh      # Script para ejecutar servicios
└── .env                   # Variables de entorno
```

## 🔧 Servicios

### Backend (Puerto 8000)
- API principal con IA usando Gemini
- Endpoint `/chat` para consultas
- Integración con microservicio de catálogo

### Microservicio Catálogo (Puerto 8084)
- Base de datos de productos
- Endpoints:
  - `GET /catalogo` - Listar todos los productos
  - `GET /catalogo/{nombre}` - Buscar producto por nombre

### Frontend (Puerto 5173)
- Interfaz React con Vite
- Chat con IA
- Visualización de productos
- Avatar animado

## 🛠️ Comandos Útiles

```bash
# Instalar dependencias
./install.sh

# Ejecutar todos los servicios
./start_services.sh

# Solo backend
python3 main.py

# Solo catálogo
python3 catalogo_service.py

# Solo frontend
npm run dev
```

## 🐛 Solución de Problemas

### Puerto en uso
```bash
# Verificar qué proceso usa el puerto
lsof -i :8000
lsof -i :8084
lsof -i :5173

# Matar proceso
kill -9 <PID>
```

### Error de permisos
```bash
chmod +x install.sh start_services.sh
```

### Python no encontrado
```bash
# Verificar instalación
python3 --version
which python3

# Si no está instalado
brew install python
```

### Node.js no encontrado
```bash
# Verificar instalación
node --version
which node

# Si no está instalado
brew install node
```

## 📝 Notas

- Asegúrate de tener una API key válida de Google Gemini
- Los servicios deben ejecutarse en el orden correcto (catálogo → backend → frontend)
- El frontend se conecta automáticamente al backend en el puerto 8000

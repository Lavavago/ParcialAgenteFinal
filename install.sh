#!/bin/bash

echo "🔧 Instalando dependencias para ServicioAgente..."

# Verificar si Python está instalado
if ! command -v python3 &> /dev/null; then
    echo "❌ Python3 no está instalado"
    echo "📋 Instrucciones para instalar Python:"
    echo "1. Ejecuta: xcode-select --install"
    echo "2. Después ejecuta: /bin/bash -c \"\$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)\""
    echo "3. Luego ejecuta: brew install python node"
    echo ""
    echo "Después de instalar Python y Node.js, ejecuta este script nuevamente."
    exit 1
fi

# Verificar si Node.js está instalado
if ! command -v node &> /dev/null; then
    echo "❌ Node.js no está instalado"
    echo "📋 Instrucciones para instalar Node.js:"
    echo "1. Ejecuta: xcode-select --install"
    echo "2. Después ejecuta: /bin/bash -c \"\$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)\""
    echo "3. Luego ejecuta: brew install python node"
    echo ""
    echo "Después de instalar Node.js, ejecuta este script nuevamente."
    exit 1
fi

echo "✅ Python3 encontrado: $(python3 --version)"
echo "✅ Node.js encontrado: $(node --version)"

# Instalar dependencias de Python
echo "🐍 Instalando dependencias de Python..."
pip3 install -r requirements.txt

# Instalar dependencias de Node.js
echo "📦 Instalando dependencias de Node.js..."
npm install

# Crear archivo .env si no existe
if [ ! -f .env ]; then
    echo "📝 Creando archivo .env..."
    cp env_template.txt .env
    echo "⚠️  IMPORTANTE: Edita el archivo .env y agrega tu API key de Gemini"
fi

echo ""
echo "🎉 ¡Instalación completada!"
echo ""
echo "📋 Próximos pasos:"
echo "1. Edita el archivo .env y agrega tu API key de Gemini"
echo "2. Ejecuta: ./start_services.sh"
echo ""
echo "🔗 URLs de los servicios:"
echo "📱 Frontend: http://localhost:5173"
echo "🔧 Backend: http://localhost:8000"
echo "🏪 Catálogo: http://localhost:8084"

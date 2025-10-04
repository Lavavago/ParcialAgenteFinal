#!/bin/bash

# Script para iniciar todos los servicios
echo "🚀 Iniciando servicios del proyecto ServicioAgente..."

# Función para verificar si un puerto está en uso
check_port() {
    if lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null ; then
        echo "⚠️  Puerto $1 ya está en uso"
        return 1
    else
        return 0
    fi
}

# Verificar puertos
echo "🔍 Verificando puertos..."
check_port 8000 && echo "✅ Puerto 8000 (Backend) disponible"
check_port 8084 && echo "✅ Puerto 8084 (Catálogo) disponible" 
check_port 5173 && echo "✅ Puerto 5173 (Frontend) disponible"

# Crear archivo .env si no existe
if [ ! -f .env ]; then
    echo "📝 Creando archivo .env..."
    cp env_template.txt .env
    echo "⚠️  IMPORTANTE: Edita el archivo .env y agrega tu API key de Gemini"
fi

# Iniciar microservicio de catálogo
echo "🏪 Iniciando microservicio de catálogo en puerto 8084..."
python3 catalogo_service.py &
CATALOGO_PID=$!

# Esperar un momento para que el catálogo inicie
sleep 2

# Iniciar backend principal
echo "🔧 Iniciando backend principal en puerto 8000..."
python3 main.py &
BACKEND_PID=$!

# Esperar un momento para que el backend inicie
sleep 2

# Iniciar frontend
echo "🎨 Iniciando frontend en puerto 5173..."
npm run dev &
FRONTEND_PID=$!

echo ""
echo "🎉 Todos los servicios están iniciando..."
echo "📱 Frontend: http://localhost:5173"
echo "🔧 Backend: http://localhost:8000"
echo "🏪 Catálogo: http://localhost:8084"
echo ""
echo "Para detener todos los servicios, presiona Ctrl+C"

# Función para limpiar procesos al salir
cleanup() {
    echo ""
    echo "🛑 Deteniendo servicios..."
    kill $CATALOGO_PID $BACKEND_PID $FRONTEND_PID 2>/dev/null
    exit 0
}

# Capturar Ctrl+C
trap cleanup SIGINT

# Esperar a que el usuario presione Ctrl+C
wait

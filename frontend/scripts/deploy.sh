#!/bin/bash

echo "🚀 Déploiement de l'application Atelier Productivité"
echo "====================================================="

# Vérifier Docker
if ! command -v docker &> /dev/null; then
    echo "❌ Docker n'est pas installé"
    exit 1
fi

# Nettoyer les anciens conteneurs
echo "🧹 Nettoyage..."
docker-compose down -v

# Build des images
echo "📦 Build des images Docker..."
docker-compose build --no-cache

# Démarrer les services
echo "▶️  Démarrage des services..."
docker-compose up -d

# Attendre que le backend soit prêt
echo "⏳ Attente du backend..."
sleep 5

# Tester l'API
echo "🧪 Test de l'API..."
curl -f http://localhost:8000/health || echo "⚠️  API non disponible"

echo ""
echo "✅ Déploiement terminé !"
echo "📱 Frontend: http://localhost"
echo "🔧 API: http://localhost:8000"
echo "📚 Documentation API: http://localhost:8000/docs"
#!/bin/bash

# Script de setup do Ponto Eletrônico

echo "=== Ponto Eletrônico - Setup ==="

# Verificar se o Node.js está instalado
if ! command -v node &> /dev/null
then
    echo "Node.js não encontrado. Por favor, instale o Node.js primeiro."
    exit 1
fi

echo "Node.js encontrado: $(node --version)"

# Verificar se o Firebase CLI está instalado
if ! command -v firebase &> /dev/null
then
    echo "Firebase CLI não encontrado. Instalando..."
    npm install -g firebase-tools
fi

echo "Firebase CLI encontrado: $(firebase --version)"

# Instalar dependências do projeto principal
echo "Instalando dependências do projeto principal..."
npm install

# Instalar dependências do frontend
echo "Instalando dependências do frontend..."
cd apps/web
npm install

# Voltar para o diretório raiz
cd ../..

# Instalar dependências das functions
echo "Instalando dependências das functions..."
cd functions
npm install

# Voltar para o diretório raiz
cd ..

# Build das functions
echo "Compilando functions..."
cd functions
npm run build

# Voltar para o diretório raiz
cd ..

# Build do frontend
echo "Compilando frontend..."
cd apps/web
npm run build

# Voltar para o diretório raiz
cd ..

echo "=== Setup concluído ==="
echo ""
echo "Próximos passos:"
echo "1. Crie um projeto no Firebase Console (https://console.firebase.google.com/)"
echo "2. Ative os serviços: Authentication, Firestore, Storage, Hosting"
echo "3. Configure as credenciais no arquivo apps/web/.env.local"
echo "4. Execute 'firebase login' para autenticar no Firebase"
echo "5. Execute 'firebase use --add' para vincular ao seu projeto"
echo "6. Execute 'npm run dev' para iniciar em modo desenvolvimento"
echo "7. Execute 'npm run deploy' para fazer deploy em produção"
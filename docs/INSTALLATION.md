# 🚀 Guia de Instalação - Ponto Eletrônico

Este guia fornece instruções detalhadas para configurar o projeto Ponto Eletrônico em diferentes ambientes.

## 📋 Pré-requisitos

### Sistema Operacional
- ✅ Windows 10/11
- ✅ macOS 10.15+
- ✅ Linux (Ubuntu 18.04+, CentOS 7+)

### Software Necessário
- **Node.js**: v18.0.0 ou superior
- **npm**: v8.0.0 ou superior (ou yarn v1.22.0+)
- **Git**: v2.20.0 ou superior

### Verificar Instalações
```bash
node --version    # v18.0.0+
npm --version     # v8.0.0+
git --version     # v2.20.0+
```

## 🔧 Instalação Local

### 1. Clone o Repositório
```bash
git clone https://github.com/TozatoRodrigo/PontoEletronico.git
cd PontoEletronico
```

### 2. Instale as Dependências
```bash
# Navegue para a pasta da aplicação web
cd apps/web

# Instale as dependências
npm install

# Ou usando yarn
yarn install
```

### 3. Configure as Variáveis de Ambiente
```bash
# Copie o arquivo de exemplo
cp .env.local.example .env.local

# Edite o arquivo com suas configurações
nano .env.local  # ou code .env.local
```

### 4. Configure o Firebase

#### 4.1. Crie um Projeto Firebase
1. Acesse [Firebase Console](https://console.firebase.google.com/)
2. Clique em "Adicionar projeto"
3. Siga o assistente de criação

#### 4.2. Configure Authentication
1. No console Firebase, vá em "Authentication"
2. Clique em "Começar"
3. Na aba "Sign-in method", habilite:
   - Email/Password
   - Google (opcional)

#### 4.3. Configure Firestore
1. Vá em "Firestore Database"
2. Clique em "Criar banco de dados"
3. Escolha "Começar no modo de teste"
4. Selecione uma localização

#### 4.4. Configure Storage
1. Vá em "Storage"
2. Clique em "Começar"
3. Aceite as regras padrão

#### 4.5. Obtenha as Credenciais
1. Vá em "Configurações do projeto" (ícone de engrenagem)
2. Na seção "Seus aplicativos", clique em "Aplicativo da Web"
3. Registre o aplicativo
4. Copie as credenciais

### 5. Configure o .env.local
```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=AIzaSyBMoql...
VITE_FIREBASE_AUTH_DOMAIN=seu-projeto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=seu-projeto-id
VITE_FIREBASE_STORAGE_BUCKET=seu-projeto.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abcdef123456

# Application Settings (opcional)
VITE_APP_VERSION=1.0.0
VITE_APP_NAME="Ponto Eletrônico"
VITE_APP_DESCRIPTION="Sistema de controle de ponto eletrônico"
```

### 6. Inicie o Servidor de Desenvolvimento
```bash
npm run dev

# Ou usando yarn
yarn dev
```

### 7. Acesse a Aplicação
Abra seu navegador e acesse: `http://localhost:5173`

## 🏗️ Build para Produção

### Build Local
```bash
# Gerar build de produção
npm run build

# Visualizar build localmente
npm run preview
```

### Otimizações de Build
O build de produção inclui:
- ✅ Minificação de código
- ✅ Tree shaking
- ✅ Code splitting
- ✅ Asset optimization
- ✅ Gzip compression

## 🚀 Deploy

### Vercel (Recomendado)
```bash
# Instalar Vercel CLI
npm install -g vercel

# Deploy
vercel

# Deploy de produção
vercel --prod
```

### Netlify
```bash
# Build local
npm run build

# Upload manual da pasta dist/ no Netlify
# Ou conecte o repositório GitHub
```

### Firebase Hosting
```bash
# Instalar Firebase CLI
npm install -g firebase-tools

# Login no Firebase
firebase login

# Inicializar hosting
firebase init hosting

# Deploy
firebase deploy
```

### Configurações de Deploy
Para cada plataforma, configure as variáveis de ambiente:

**Vercel:**
- Dashboard → Settings → Environment Variables

**Netlify:**
- Site settings → Environment variables

**Firebase:**
- Firebase Console → Hosting → Environment Configuration

## 🐳 Docker (Opcional)

### Dockerfile
```dockerfile
FROM node:18-alpine

WORKDIR /app

COPY package*.json ./
RUN npm install

COPY . .

EXPOSE 5173

CMD ["npm", "run", "dev"]
```

### Docker Compose
```yaml
version: '3.8'
services:
  ponto-eletronico:
    build: .
    ports:
      - "5173:5173"
    volumes:
      - .:/app
      - /app/node_modules
    environment:
      - NODE_ENV=development
```

### Comandos Docker
```bash
# Build da imagem
docker build -t ponto-eletronico .

# Executar container
docker run -p 5173:5173 ponto-eletronico

# Usando Docker Compose
docker-compose up
```

## 🔧 Configurações Avançadas

### Configuração do Vite
```typescript
// vite.config.ts
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    port: 5173,
    host: true, // Para acesso externo
  },
  build: {
    outDir: 'dist',
    sourcemap: true,
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom'],
          firebase: ['firebase/app', 'firebase/auth', 'firebase/firestore'],
        },
      },
    },
  },
})
```

### Configuração do Tailwind
```javascript
// tailwind.config.js
module.exports = {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Customizações
    },
  },
  plugins: [
    require('tailwindcss-animate'),
  ],
}
```

### Configuração do TypeScript
```json
// tsconfig.json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["./src/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

## 🛠️ Troubleshooting

### Problemas Comuns

#### 1. Erro de Dependências
```bash
# Limpar cache npm
npm cache clean --force

# Deletar node_modules e reinstalar
rm -rf node_modules package-lock.json
npm install
```

#### 2. Erro de Porta em Uso
```bash
# Verificar processos na porta 5173
lsof -ti:5173 | xargs kill -9

# Ou usar porta diferente
npm run dev -- --port 3000
```

#### 3. Erro de Permissões (Linux/Mac)
```bash
# Corrigir permissões npm
sudo chown -R $(whoami) ~/.npm
```

#### 4. Erro de Firebase
- Verifique se as credenciais estão corretas
- Confirme se os serviços estão habilitados no console
- Verifique as regras de segurança

#### 5. Erro de Build
```bash
# Verificar tipos TypeScript
npm run type-check

# Verificar linting
npm run lint

# Build com debug
npm run build -- --debug
```

### Logs de Debug
```bash
# Habilitar logs detalhados
DEBUG=vite:* npm run dev

# Logs do Firebase
export FIREBASE_DEBUG=true
```

## 📚 Próximos Passos

Após a instalação bem-sucedida:

1. 📖 Leia o [README.md](../README.md)
2. 🤝 Consulte [CONTRIBUTING.md](../CONTRIBUTING.md)
3. 🎯 Explore a [documentação da API](./API.md)
4. 🎨 Veja o [guia de componentes](./COMPONENTS.md)
5. 🚀 Faça seu primeiro deploy

## 💬 Suporte

Se encontrar problemas:

1. 🔍 Consulte este guia
2. 📋 Verifique as [Issues](https://github.com/TozatoRodrigo/PontoEletronico/issues)
3. 💌 Entre em contato: rodrigo.tozato@email.com

---

**✨ Instalação concluída com sucesso? Hora de começar a desenvolver!**

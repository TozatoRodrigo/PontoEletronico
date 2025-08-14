# 🕐 Ponto Eletrônico - Sistema Moderno

<div align="center">

![Logo](./docs/assets/logo.png)

**Sistema de controle de ponto eletrônico moderno e profissional**

[![React](https://img.shields.io/badge/React-18.3.1-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6.2-blue.svg)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5.4.19-646CFF.svg)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4.17-38B2AC.svg)](https://tailwindcss.com/)
[![Firebase](https://img.shields.io/badge/Firebase-10.14.1-FFCA28.svg)](https://firebase.google.com/)
[![Magic UI](https://img.shields.io/badge/Magic%20UI-Latest-FF6B6B.svg)](https://magicui.design/)
[![Framer Motion](https://img.shields.io/badge/Framer%20Motion-11.15.0-0055FF.svg)](https://www.framer.com/motion/)

[🚀 Demo](#demo) •
[📖 Documentação](#documentação) •
[🛠️ Instalação](#instalação) •
[🎨 Features](#features) •
[🤝 Contribuir](#contribuindo)

</div>

---

## 📋 Sobre o Projeto

O **Ponto Eletrônico** é um sistema moderno e profissional para controle de ponto eletrônico, desenvolvido com as mais recentes tecnologias web. Oferece uma interface elegante, animações fluidas e uma experiência de usuário excepcional.

### 🎯 Objetivos

- ✅ Interface moderna e responsiva
- ✅ Animações e efeitos visuais impressionantes
- ✅ Sistema de autenticação seguro
- ✅ Controle de ponto em tempo real
- ✅ Histórico completo de registros
- ✅ Dashboard com estatísticas
- ✅ PWA (Progressive Web App)

## 🎨 Features

### 🌟 Interface & Design
- **Magic UI Components**: Componentes visuais avançados com efeitos especiais
- **Framer Motion**: Animações fluidas e transições suaves  
- **Tailwind CSS**: Design system moderno e responsivo
- **Dark/Light Mode**: Suporte a temas claro e escuro
- **Mobile First**: Otimizado para dispositivos móveis

### 🔐 Autenticação & Segurança
- **Firebase Auth**: Sistema de autenticação robusto
- **Login Seguro**: Validação de formulários com Zod
- **Sessão Persistente**: Manutenção de login entre sessões
- **Logout Automático**: Controle de sessão por inatividade

### ⏰ Funcionalidades de Ponto
- **Registro Rápido**: Marcação de ponto com um clique
- **Localização GPS**: Registro de localização (opcional)
- **Histórico Completo**: Visualização de todos os registros
- **Relatórios**: Exportação de dados em PDF/Excel
- **Dashboard**: Estatísticas e métricas em tempo real

### 🎭 Componentes Magic UI
- **MagicCard**: Cards com efeitos de hover interativos
- **BorderBeam**: Bordas animadas com feixes de luz
- **Meteors**: Efeito de meteoros no background
- **SparklesText**: Texto com efeitos de brilho
- **NumberTicker**: Contadores animados
- **GridPattern**: Padrões de grid animados
- **ShimmerButton**: Botões com efeito shimmer
- **AnimatedGradientText**: Texto com gradientes animados

## 🛠️ Tecnologias Utilizadas

### Frontend
- **React 18.3.1** - Biblioteca JavaScript para interfaces
- **TypeScript 5.6.2** - Superset do JavaScript com tipagem
- **Vite 5.4.19** - Build tool moderna e rápida
- **Tailwind CSS 3.4.17** - Framework CSS utility-first

### UI & Animações
- **Magic UI** - Componentes visuais avançados
- **Framer Motion 11.15.0** - Biblioteca de animações
- **Radix UI** - Componentes primitivos acessíveis
- **Lucide React** - Ícones modernos

### Backend & Dados
- **Firebase 10.14.1** - Backend as a Service
- **Firestore** - Banco de dados NoSQL
- **Firebase Auth** - Autenticação
- **Firebase Storage** - Armazenamento de arquivos

### Validação & Forms
- **React Hook Form** - Gerenciamento de formulários
- **Zod** - Validação de esquemas TypeScript
- **Hookform Resolvers** - Integração Zod + React Hook Form

## 📖 Documentação

### 🚀 Instalação

1. **Clone o repositório**
```bash
git clone https://github.com/TozatoRodrigo/PontoEletronico.git
cd PontoEletronico
```

2. **Instale as dependências**
```bash
cd apps/web
npm install
```

3. **Configure as variáveis de ambiente**
```bash
cp .env.local.example .env.local
# Edite .env.local com suas credenciais do Firebase
```

4. **Inicie o servidor de desenvolvimento**
```bash
npm run dev
```

5. **Acesse a aplicação**
```
http://localhost:5173
```

### ⚙️ Configuração do Firebase

1. Crie um projeto no [Firebase Console](https://console.firebase.google.com/)
2. Ative Authentication, Firestore e Storage
3. Copie as credenciais para `.env.local`:

```env
VITE_FIREBASE_API_KEY=sua_api_key
VITE_FIREBASE_AUTH_DOMAIN=seu_projeto.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=seu_projeto_id
VITE_FIREBASE_STORAGE_BUCKET=seu_projeto.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
VITE_FIREBASE_APP_ID=1:123456789:web:abc123
```

### 📱 Build para Produção

```bash
npm run build
npm run preview
```

## 🎬 Screenshots

<div align="center">

### 🔐 Tela de Login
![Login](./docs/screenshots/login.png)
*Interface moderna de login com animações Magic UI*

### 📊 Dashboard Principal  
![Dashboard](./docs/screenshots/dashboard.png)
*Dashboard com métricas e controles de ponto*

### 📱 Versão Mobile
![Mobile](./docs/screenshots/mobile.png)
*Interface responsiva otimizada para mobile*

</div>

## 🏗️ Estrutura do Projeto

```
PontoEletronico/
├── apps/web/                    # Aplicação principal
│   ├── src/
│   │   ├── components/          # Componentes React
│   │   │   ├── ui/             # Componentes base (Radix UI)
│   │   │   ├── magicui/        # Componentes Magic UI
│   │   │   └── layout/         # Layout components
│   │   ├── routes/             # Páginas da aplicação
│   │   ├── hooks/              # Custom hooks
│   │   ├── lib/                # Utilitários e configurações
│   │   ├── styles/             # Estilos globais
│   │   └── types/              # Tipos TypeScript
│   ├── public/                 # Arquivos públicos
│   └── docs/                   # Documentação
├── docs/                       # Documentação geral
└── README.md                   # Este arquivo
```

## 🎯 Como Usar

### 1. **Login**
- Acesse a aplicação
- Faça login com suas credenciais
- Ou use o login de demonstração

### 2. **Registrar Ponto**
- Clique no botão "Registrar Ponto"
- Confirme a localização (se habilitada)
- O registro será salvo automaticamente

### 3. **Visualizar Histórico**
- Acesse a aba "Histórico"
- Filtre por data ou período
- Exporte relatórios se necessário

### 4. **Dashboard**
- Visualize estatísticas do mês
- Acompanhe horas trabalhadas
- Monitore frequência e pontualidade

## 🚀 Deploy

### Vercel (Recomendado)
```bash
npm install -g vercel
vercel
```

### Netlify
```bash
npm run build
# Upload da pasta dist/
```

### Firebase Hosting
```bash
npm install -g firebase-tools
firebase init hosting
firebase deploy
```

## 🤝 Contribuindo

Contribuições são sempre bem-vindas! Veja nosso [guia de contribuição](CONTRIBUTING.md) para mais detalhes.

### 🐛 Reportar Bugs
- Use as [Issues do GitHub](https://github.com/TozatoRodrigo/PontoEletronico/issues)
- Descreva o problema detalhadamente
- Inclua screenshots se possível

### 💡 Sugerir Features
- Abra uma [Issue](https://github.com/TozatoRodrigo/PontoEletronico/issues)
- Use o template de Feature Request
- Explique o caso de uso

### 🔧 Pull Requests
1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

## 👨‍💻 Autor

**Rodrigo Tozato**
- GitHub: [@TozatoRodrigo](https://github.com/TozatoRodrigo)
- LinkedIn: [Rodrigo Tozato](https://linkedin.com/in/rodrigotozato)
- Email: rodrigo.tozato@email.com

## 🙏 Agradecimentos

- [Magic UI](https://magicui.design/) - Componentes visuais incríveis
- [Framer Motion](https://www.framer.com/motion/) - Animações fluidas
- [Tailwind CSS](https://tailwindcss.com/) - Framework CSS
- [Firebase](https://firebase.google.com/) - Backend as a Service
- [React](https://reactjs.org/) - Biblioteca JavaScript

---

<div align="center">

**⭐ Se este projeto foi útil para você, considere dar uma estrela!**

[![GitHub stars](https://img.shields.io/github/stars/TozatoRodrigo/PontoEletronico.svg?style=social&label=Star)](https://github.com/TozatoRodrigo/PontoEletronico)

</div>
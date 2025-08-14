# 🤝 Guia de Contribuição

Obrigado por considerar contribuir com o **Ponto Eletrônico**! Este documento fornece diretrizes para contribuir com o projeto.

## 📋 Índice

- [Como Contribuir](#como-contribuir)
- [Reportar Bugs](#reportar-bugs)
- [Sugerir Features](#sugerir-features)
- [Pull Requests](#pull-requests)
- [Padrões de Código](#padrões-de-código)
- [Configuração do Ambiente](#configuração-do-ambiente)

## 🚀 Como Contribuir

### 1. **Fork o Repositório**
```bash
# Clone seu fork
git clone https://github.com/SEU_USUARIO/PontoEletronico.git
cd PontoEletronico
```

### 2. **Configure o Ambiente**
```bash
cd apps/web
npm install
cp .env.local.example .env.local
# Configure suas variáveis de ambiente
```

### 3. **Crie uma Branch**
```bash
git checkout -b feature/nome-da-feature
# ou
git checkout -b fix/nome-do-bug
# ou
git checkout -b docs/melhoria-documentacao
```

### 4. **Faça suas Alterações**
- Siga os [padrões de código](#padrões-de-código)
- Adicione testes se necessário
- Atualize a documentação

### 5. **Teste suas Alterações**
```bash
npm run dev      # Teste em desenvolvimento
npm run build    # Teste o build
npm run lint     # Verifique linting
npm run type-check # Verifique tipos TypeScript
```

### 6. **Commit suas Alterações**
```bash
git add .
git commit -m "feat: adiciona nova funcionalidade X"
```

### 7. **Push e Pull Request**
```bash
git push origin feature/nome-da-feature
# Abra um Pull Request no GitHub
```

## 🐛 Reportar Bugs

### Antes de Reportar
- ✅ Verifique se o bug já foi reportado
- ✅ Teste na versão mais recente
- ✅ Verifique se é realmente um bug

### Template de Bug Report
```markdown
**Descrição do Bug**
Uma descrição clara e concisa do que é o bug.

**Para Reproduzir**
Passos para reproduzir o comportamento:
1. Vá para '...'
2. Clique em '....'
3. Role para baixo até '....'
4. Veja o erro

**Comportamento Esperado**
Uma descrição clara do que você esperava que acontecesse.

**Screenshots**
Se aplicável, adicione screenshots para ajudar a explicar o problema.

**Ambiente:**
- OS: [ex: iOS, Windows, Linux]
- Browser: [ex: Chrome, Safari]
- Versão: [ex: 22]

**Contexto Adicional**
Adicione qualquer outro contexto sobre o problema aqui.
```

## 💡 Sugerir Features

### Template de Feature Request
```markdown
**Sua feature request está relacionada a um problema?**
Uma descrição clara do problema. Ex: Eu fico frustrado quando [...]

**Descreva a solução que você gostaria**
Uma descrição clara do que você quer que aconteça.

**Descreva alternativas consideradas**
Uma descrição clara de quaisquer soluções ou features alternativas.

**Contexto Adicional**
Adicione qualquer outro contexto ou screenshots sobre a feature request aqui.
```

## 🔧 Pull Requests

### Checklist
- [ ] Meu código segue os padrões do projeto
- [ ] Eu revisei meu próprio código
- [ ] Eu comentei meu código, especialmente em áreas difíceis
- [ ] Eu fiz mudanças correspondentes na documentação
- [ ] Minhas mudanças não geram novos warnings
- [ ] Eu adicionei testes que provam que minha correção é efetiva
- [ ] Testes novos e existentes passam localmente

### Padrões de Commit
Usamos [Conventional Commits](https://www.conventionalcommits.org/):

```
type(scope): description

[optional body]

[optional footer]
```

**Tipos:**
- `feat`: Nova feature
- `fix`: Correção de bug
- `docs`: Mudanças na documentação
- `style`: Mudanças que não afetam o significado do código
- `refactor`: Mudança de código que não corrige bug nem adiciona feature
- `perf`: Mudança que melhora performance
- `test`: Adição ou correção de testes
- `chore`: Mudanças no processo de build ou ferramentas auxiliares

**Exemplos:**
```bash
git commit -m "feat(auth): adiciona login com Google"
git commit -m "fix(ponto): corrige cálculo de horas trabalhadas"
git commit -m "docs(readme): atualiza instruções de instalação"
```

## 📝 Padrões de Código

### TypeScript
- Use TypeScript para todos os arquivos
- Defina tipos explícitos quando necessário
- Use interfaces para objetos complexos

```typescript
// ✅ Bom
interface User {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
}

// ❌ Evite
const user: any = {};
```

### React Components
- Use componentes funcionais com hooks
- Nomeie componentes em PascalCase
- Use props tipadas

```typescript
// ✅ Bom
interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
  onClick?: () => void;
}

export const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary',
  onClick 
}) => {
  return (
    <button 
      className={`btn btn-${variant}`}
      onClick={onClick}
    >
      {children}
    </button>
  );
};
```

### CSS/Tailwind
- Use Tailwind CSS classes
- Prefira utility classes
- Use componentes para padrões repetidos

```typescript
// ✅ Bom
<div className="flex items-center justify-between p-4 bg-white rounded-lg shadow-md">

// ❌ Evite CSS customizado desnecessário
<div className="custom-card">
```

### Estrutura de Arquivos
```
src/
├── components/
│   ├── ui/           # Componentes base
│   ├── magicui/      # Componentes Magic UI
│   └── layout/       # Componentes de layout
├── routes/           # Páginas
├── hooks/            # Custom hooks
├── lib/              # Utilitários
├── types/            # Tipos TypeScript
└── styles/           # Estilos globais
```

### Naming Conventions
- **Arquivos**: kebab-case (`user-profile.tsx`)
- **Componentes**: PascalCase (`UserProfile`)
- **Variáveis**: camelCase (`userName`)
- **Constantes**: UPPER_SNAKE_CASE (`API_BASE_URL`)
- **Hooks**: camelCase com prefixo `use` (`useUserData`)

## 🛠️ Configuração do Ambiente

### Requisitos
- Node.js 18+ 
- npm ou yarn
- Git

### Variáveis de Ambiente
```env
# Firebase
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_STORAGE_BUCKET=
VITE_FIREBASE_MESSAGING_SENDER_ID=
VITE_FIREBASE_APP_ID=

# Opcional
VITE_APP_VERSION=1.0.0
VITE_APP_NAME="Ponto Eletrônico"
```

### Scripts Úteis
```bash
npm run dev          # Desenvolvimento
npm run build        # Build para produção
npm run preview      # Preview do build
npm run lint         # ESLint
npm run lint:fix     # Fix automático ESLint
npm run type-check   # Verificação TypeScript
```

### Ferramentas Recomendadas
- **VS Code** com extensões:
  - TypeScript and JavaScript Language Features
  - Tailwind CSS IntelliSense
  - ESLint
  - Prettier
  - Auto Rename Tag
  - Bracket Pair Colorizer

## 🎨 Design System

### Cores
```css
/* Principais */
--primary: 220 14% 96%;
--primary-foreground: 220.9 39.3% 11%;

/* Secundárias */
--secondary: 220 14.3% 95.9%;
--secondary-foreground: 220.9 39.3% 11%;

/* Estados */
--destructive: 0 84.2% 60.2%;
--success: 142.1 76.2% 36.3%;
--warning: 47.9 95.8% 53.1%;
```

### Componentes
- Use componentes do `/components/ui/`
- Siga padrões do Radix UI
- Implemente acessibilidade (ARIA)

## 📚 Recursos Adicionais

- [React Documentation](https://reactjs.org/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [Firebase Docs](https://firebase.google.com/docs)
- [Magic UI Components](https://magicui.design/)
- [Framer Motion](https://www.framer.com/motion/)

## ❓ Dúvidas?

Se você tiver dúvidas sobre como contribuir:

1. Abra uma [Issue](https://github.com/TozatoRodrigo/PontoEletronico/issues) com a tag `question`
2. Entre em contato: rodrigo.tozato@email.com
3. Consulte a [documentação](./docs/)

---

**Obrigado por contribuir! 🚀**

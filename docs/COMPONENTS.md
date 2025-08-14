# 🎨 Guia de Componentes - Magic UI

Este documento descreve todos os componentes disponíveis no sistema Ponto Eletrônico, incluindo os componentes Magic UI implementados.

## 📋 Índice

- [Componentes Base (UI)](#componentes-base-ui)
- [Componentes Magic UI](#componentes-magic-ui)
- [Componentes de Layout](#componentes-de-layout)
- [Como Usar](#como-usar)
- [Customização](#customização)

## 🧱 Componentes Base (UI)

### Button
Componente de botão com variantes e estados.

```typescript
interface ButtonProps {
  variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'
  size?: 'default' | 'sm' | 'lg' | 'icon'
  children: React.ReactNode
}
```

**Uso:**
```tsx
<Button variant="default" size="lg">
  Clique aqui
</Button>
```

**Variantes:**
- `default` - Botão primário azul
- `destructive` - Botão vermelho para ações destrutivas
- `outline` - Botão com borda
- `secondary` - Botão secundário cinza
- `ghost` - Botão transparente
- `link` - Botão estilo link

### Card
Container para agrupar conteúdo relacionado.

```typescript
interface CardProps {
  children: React.ReactNode
  className?: string
}
```

**Uso:**
```tsx
<Card>
  <CardHeader>
    <CardTitle>Título</CardTitle>
  </CardHeader>
  <CardContent>
    Conteúdo do card
  </CardContent>
</Card>
```

### Input
Campo de entrada de texto com validação.

```typescript
interface InputProps {
  type?: string
  placeholder?: string
  value?: string
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void
  error?: string
}
```

**Uso:**
```tsx
<Input
  type="email"
  placeholder="seu@email.com"
  value={email}
  onChange={(e) => setEmail(e.target.value)}
/>
```

### Badge
Elemento para exibir status ou categorias.

```typescript
interface BadgeProps {
  variant?: 'default' | 'secondary' | 'destructive' | 'outline'
  children: React.ReactNode
}
```

**Uso:**
```tsx
<Badge variant="default">Ativo</Badge>
<Badge variant="destructive">Inativo</Badge>
```

### Avatar
Componente para exibir foto de perfil do usuário.

```typescript
interface AvatarProps {
  src?: string
  alt?: string
  fallback?: string
}
```

**Uso:**
```tsx
<Avatar>
  <AvatarImage src="/avatar.jpg" alt="User" />
  <AvatarFallback>RD</AvatarFallback>
</Avatar>
```

## ✨ Componentes Magic UI

### MagicCard
Card com efeitos visuais interativos e gradientes animados.

```typescript
interface MagicCardProps {
  children: React.ReactNode
  className?: string
  gradientSize?: number
  gradientColor?: string
  gradientOpacity?: number
}
```

**Uso:**
```tsx
<MagicCard
  className="cursor-pointer border-2 border-blue-200 shadow-2xl"
  gradientColor="#262626"
>
  <div className="p-6">
    <h3>Card Mágico</h3>
    <p>Conteúdo com efeitos visuais</p>
  </div>
</MagicCard>
```

**Features:**
- ✨ Efeito de hover com gradiente
- 🎨 Cores customizáveis
- 📱 Responsivo
- ⚡ Performance otimizada

### BorderBeam
Efeito de borda animada com feixes de luz.

```typescript
interface BorderBeamProps {
  className?: string
  size?: number
  duration?: number
  anchor?: number
  borderWidth?: number
  colorFrom?: string
  colorTo?: string
  delay?: number
}
```

**Uso:**
```tsx
<div className="relative rounded-lg border bg-background p-8">
  <BorderBeam size={200} duration={12} anchor={90} />
  <h2>Conteúdo com borda animada</h2>
</div>
```

**Customizações:**
- `size` - Tamanho do feixe de luz
- `duration` - Duração da animação
- `anchor` - Posição inicial (em graus)
- `borderWidth` - Largura da borda
- `colorFrom/colorTo` - Cores do gradiente

### Meteors
Efeito de meteoros no background.

```typescript
interface MeteorsProps {
  number?: number
}
```

**Uso:**
```tsx
<div className="relative h-screen overflow-hidden bg-gradient-to-b from-slate-900 to-slate-800">
  <Meteors number={30} />
  <div className="relative z-10">
    <h1>Conteúdo sobre meteoros</h1>
  </div>
</div>
```

**Features:**
- 🌟 Múltiplos meteoros animados
- 🎨 Cores customizáveis
- 📐 Trajetórias aleatórias
- ♻️ Loop infinito

### SparklesText
Texto com efeito de brilho e partículas.

```typescript
interface SparklesTextProps {
  text: string
  className?: string
  sparklesCount?: number
  colors?: {
    first: string
    second: string
  }
}
```

**Uso:**
```tsx
<SparklesText
  text="Texto Brilhante"
  className="text-4xl font-bold"
  sparklesCount={10}
  colors={{
    first: "#9E7AFF",
    second: "#FE8BBB"
  }}
/>
```

**Features:**
- ✨ Partículas animadas
- 🌈 Cores customizáveis
- 📱 Responsivo
- ⚡ Performance otimizada

### NumberTicker
Contador animado para números.

```typescript
interface NumberTickerProps {
  value: number
  direction?: "up" | "down"
  delay?: number
  className?: string
}
```

**Uso:**
```tsx
<NumberTicker
  value={1234}
  direction="up"
  delay={0}
  className="text-6xl font-bold text-black dark:text-white"
/>
```

**Features:**
- 🔢 Animação suave de números
- ⬆️⬇️ Direção configurável
- ⏱️ Delay customizável
- 🎨 Estilos flexíveis

### GridPattern
Padrão de grid animado para backgrounds.

```typescript
interface GridPatternProps {
  width?: number
  height?: number
  x?: number
  y?: number
  strokeDasharray?: string | number
  numSquares?: number
  className?: string
  maxOpacity?: number
}
```

**Uso:**
```tsx
<div className="relative h-screen overflow-hidden">
  <GridPattern
    width={60}
    height={60}
    x={-1}
    y={-1}
    strokeDasharray="0"
    numSquares={50}
    className="[mask-image:radial-gradient(300px_circle_at_center,white,transparent)]"
    maxOpacity={0.1}
  />
  <div className="relative z-10">Conteúdo</div>
</div>
```

### ShimmerButton
Botão com efeito shimmer animado.

```typescript
interface ShimmerButtonProps {
  shimmerColor?: string
  shimmerSize?: string
  borderRadius?: string
  shimmerDuration?: string
  background?: string
  children: React.ReactNode
}
```

**Uso:**
```tsx
<ShimmerButton
  shimmerColor="#ffffff"
  shimmerSize="0.05em"
  shimmerDuration="3s"
  borderRadius="100px"
  background="rgba(0, 0, 0, 1)"
  className="text-white px-6 py-3"
>
  Botão Shimmer
</ShimmerButton>
```

### AnimatedGradientText
Texto com gradiente animado.

```typescript
interface AnimatedGradientTextProps {
  children: React.ReactNode
  className?: string
}
```

**Uso:**
```tsx
<AnimatedGradientText className="text-4xl font-bold">
  🎉 Texto Animado
</AnimatedGradientText>
```

## 🏗️ Componentes de Layout

### Navigation
Barra de navegação principal.

```typescript
interface NavigationProps {
  user?: User | null
  onLogout?: () => void
}
```

**Uso:**
```tsx
<Navigation user={currentUser} onLogout={handleLogout} />
```

### Toaster
Sistema de notificações toast.

```typescript
// Uso automático - já incluído no App.tsx
import { Toaster } from "@/components/ui/toaster"

<Toaster />
```

## 🎯 Como Usar

### 1. Importação
```tsx
// Componentes base
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"

// Componentes Magic UI
import { MagicCard } from "@/components/magicui/magic-card"
import { BorderBeam } from "@/components/magicui/border-beam"
import { SparklesText } from "@/components/magicui/sparkles-text"
```

### 2. Composição
```tsx
export function ExampleComponent() {
  return (
    <div className="p-6">
      <MagicCard className="max-w-md mx-auto">
        <BorderBeam size={200} duration={12} />
        <CardHeader>
          <CardTitle>
            <SparklesText text="Título Mágico" />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p>Conteúdo do card</p>
          <ShimmerButton className="mt-4">
            Ação
          </ShimmerButton>
        </CardContent>
      </MagicCard>
    </div>
  )
}
```

## 🎨 Customização

### Temas e Cores
```css
/* globals.css */
:root {
  /* Cores principais */
  --primary: 220 14% 96%;
  --primary-foreground: 220.9 39.3% 11%;
  
  /* Magic UI colors */
  --magic-gradient-from: #9E7AFF;
  --magic-gradient-to: #FE8BBB;
  --magic-shimmer: #ffffff;
}
```

### Tailwind Customization
```javascript
// tailwind.config.ts
export default {
  theme: {
    extend: {
      animation: {
        'gradient': 'gradient 8s linear infinite',
        'shimmer': 'shimmer 2s linear infinite',
        'sparkles': 'sparkles 1.5s ease-in-out infinite',
      },
      keyframes: {
        gradient: {
          to: { backgroundPosition: 'var(--bg-size) 0' },
        },
        shimmer: {
          from: { backgroundPosition: '0 0' },
          to: { backgroundPosition: '-200% 0' },
        },
      }
    }
  }
}
```

### Variantes Customizadas
```tsx
// Exemplo: MagicCard customizado
const CustomMagicCard = ({ children, ...props }) => (
  <MagicCard
    className="bg-gradient-to-r from-purple-500 to-pink-500"
    gradientColor="#FF6B6B"
    gradientOpacity={0.8}
    {...props}
  >
    {children}
  </MagicCard>
)
```

## 🚀 Performance

### Otimizações Implementadas
- **Lazy Loading**: Componentes carregados sob demanda
- **Memoization**: React.memo em componentes pesados
- **CSS-in-JS**: Estilos otimizados com Tailwind
- **Animation Performance**: GPU acceleration habilitado

### Best Practices
```tsx
// ✅ Bom - Memoização
const ExpensiveComponent = React.memo(({ data }) => {
  return <MagicCard>{data}</MagicCard>
})

// ✅ Bom - Lazy loading
const LazyMagicCard = lazy(() => import('@/components/magicui/magic-card'))

// ❌ Evite - Muitas animações simultâneas
const TooManyAnimations = () => (
  <div>
    {Array(100).fill(0).map((_, i) => (
      <Meteors key={i} number={50} />
    ))}
  </div>
)
```

## 🧪 Testes

### Testando Componentes
```tsx
// MagicCard.test.tsx
import { render, screen } from '@testing-library/react'
import { MagicCard } from './magic-card'

test('renders magic card with content', () => {
  render(
    <MagicCard>
      <div>Test content</div>
    </MagicCard>
  )
  
  expect(screen.getByText('Test content')).toBeInTheDocument()
})
```

## 📚 Recursos Adicionais

- [Magic UI Documentation](https://magicui.design/)
- [Framer Motion Docs](https://www.framer.com/motion/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Radix UI](https://www.radix-ui.com/)

---

**🎨 Crie interfaces incríveis com estes componentes!**

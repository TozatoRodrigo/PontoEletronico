# Ponto Eletrônico - Resumo do Desenvolvimento

## Estrutura do Projeto

Criamos uma aplicação completa de controle de ponto eletrônico com as seguintes características:

### Frontend (apps/web)
- Aplicação React + Vite com TypeScript
- PWA (Progressive Web App) com service worker
- TailwindCSS para estilização
- Rotas para diferentes perfis de usuário:
  - Funcionário: bater ponto, ver histórico
  - Administrador: dashboard, gerenciamento de usuários, políticas, pendências e relatórios

### Backend (functions)
- Firebase Functions em TypeScript (Node.js 20)
- API REST para operações de ponto, aprovação e relatórios
- Funções agendadas para fechamento automático de turnos longos
- Validação de geolocalização com geofencing

### Banco de Dados
- Firestore com estrutura de dados completa:
  - Tenants (empresas)
  - Policies (políticas de ponto)
  - Users (usuários)
  - Events (eventos de ponto)
  - Shifts (turnos)
  - Reports (relatórios)
  - Audit (auditoria)

### Segurança
- Regras do Firestore restritivas
- App Check com reCAPTCHA
- Autenticação por telefone e email

## Funcionalidades Implementadas

### Para Funcionários
1. **Bater Ponto**: Com validação de localização
2. **Histórico de Pontos**: Visualização de eventos passados
3. **Offline Support**: Fila local para eventos quando offline

### Para Administradores
1. **Dashboard**: Visão geral do sistema
2. **Gerenciamento de Usuários**: CRUD de funcionários
3. **Políticas**: Configuração de regras de ponto
4. **Pendências**: Aprovação de pontos fora do local
5. **Relatórios**: Geração e exportação de relatórios em CSV

## Tecnologias Utilizadas

- **Frontend**: React, Vite, TypeScript, TailwindCSS
- **Backend**: Firebase Functions, Node.js
- **Banco de Dados**: Firestore
- **Autenticação**: Firebase Authentication
- **Armazenamento**: Firebase Storage
- **Hospedagem**: Firebase Hosting
- **PWA**: Workbox para service worker

## Próximos Passos para Execução

1. **Instalar Java** (necessário para os emuladores do Firebase):
   - Visite http://www.java.com para instalar o Java

2. **Configurar Firebase**:
   - Criar um projeto no Firebase Console
   - Ativar os serviços: Authentication, Firestore, Storage, Hosting
   - Configurar as credenciais no arquivo `.env.local` do frontend

3. **Instalar dependências**:
   ```bash
   npm install
   cd apps/web && npm install
   cd ../functions && npm install
   ```

4. **Rodar em modo desenvolvimento**:
   ```bash
   npm run dev
   ```

5. **Build para produção**:
   ```bash
   npm run build
   ```

6. **Deploy para Firebase**:
   ```bash
   npm run deploy
   ```

## Estrutura de Dados Detalhada

### Tenants
```
/tenants/{tenantId}
  name, timezone, address, geofence { center:{lat,lon}, radiusM }
```

### Policies
```
/tenants/{tenantId}/policies/{policyId}
  geofenceRadiusM, gpsAccuracyMaxM, allowOffsite, requireJustification,
  rounding { enabled, toMinutes }, minBreakPerShiftM,
  maxShiftHours, lateToleranceM
```

### Users
```
/tenants/{tenantId}/users/{userId}
  role: 'admin'|'employee'|'manager'
  personal { name, email, phone }
  employment { active, policyId }
  consents { location: boolean, date: TS }
  deviceBinding? { deviceId, boundAt: TS }
```

### Events
```
/tenants/{tenantId}/events/{eventId}
  userId, type: 'CHECK_IN'|'BREAK_START'|'BREAK_END'|'CHECK_OUT'
  serverTime: TS
  client { lat, lon, accuracyM, capturedAt: TS, deviceId }
  locationStatus: 'ONSITE'|'OFFSITE'|'UNKNOWN'
  status: 'OK'|'PENDING'|'REJECTED'
  reason?
  anomalies? { longShift:boolean, lowAccuracy:boolean }
  shiftId?
```

### Shifts
```
/tenants/{tenantId}/shifts/{shiftId}
  userId, startEventId, endEventId?, totalMinutes?, breaksMinutes?, status:'OPEN'|'CLOSED'
```

### Reports
```
/tenants/{tenantId}/reports/{reportId}
  period { from: TS, to: TS }
  aggregates [{ userId, totalMinutes, breaksMinutes, overtimeMinutes, offsiteCount }]
```

### Audit
```
/tenants/{tenantId}/audit/{auditId}
  actorUserId, action, target { collection, id }, before?, after?, ts: TS
```

## Regras de Negócio

1. **Sequência de Eventos**:
   - CHECK_IN → BREAK_START → BREAK_END → CHECK_OUT
   - CHECK_IN → CHECK_OUT (sem pausa)

2. **Validação de Localização**:
   - Se precisão do GPS > política configurada → PENDENTE
   - Se fora do geofence e política não permite → PENDENTE
   - Caso contrário → OK

3. **Turnos Longos**:
   - Turnos abertos por mais de X horas (definido na política) são fechados automaticamente
   - Evento de saída automático é criado com status PENDENTE

## Segurança

- **Firestore Rules**: Escrita direta bloqueada para events/shifts/reports/audit
- **App Check**: Proteção contra abuso com reCAPTCHA v3
- **Autenticação**: Apenas usuários autenticados podem acessar dados
- **Autorização**: Funções (admin, manager, employee) com permissões específicas

## Offline Support

- Eventos são enfileirados quando offline
- Fila é processada automaticamente quando conexão é restabelecida
- Service Worker gerencia cache e sincronização
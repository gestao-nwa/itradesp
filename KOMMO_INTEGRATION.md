## 🔗 Integração Kommo CRM - iTrade SP

Integração completa com Kommo para capturar leads e rastrear conversões automaticamente.

### 📋 Informações da Integração

- **ID da Integração**: `bba7a597-4dc7-48c3-b554-526afe3572b7`
- **URL do Webhook**: Configurada internamente
- **Escopo**: CRM, Notificações, Arquivos

### 🎯 O que é Integrado?

#### 1️⃣ **Captura de Leads (Versão B - Formulário)**
Quando um usuário preenche e submete o formulário:
- ✅ Nome
- ✅ WhatsApp
- ✅ Email
- ✅ Produto de Interesse
- ✅ Data/Hora de Submissão

Os dados são:
1. Armazenados localmente (localStorage)
2. **Enviados automaticamente para Kommo** como novo contato + negócio

#### 2️⃣ **Rastreamento de Conversão (Versão A - Botão WhatsApp)**
Quando um usuário clica em qualquer botão de WhatsApp:
- ✅ Registra a origem do clique (hero, header, footer, etc)
- ✅ Armazena variante (A ou B)
- ✅ Marca timestamp
- ✅ **Envia para Kommo** como evento de conversão

#### 3️⃣ **Sincronização Manual**
Você pode sincronizar leads capturados offline com:
```javascript
// No console do navegador
KommoIntegration.syncLeadsWithKommo()
```

### 🔐 Credenciais Armazenadas

```javascript
// Token de Longa Duração
Token: eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsImp0aSI6Ij...

// Chave Secreta
Secret: RLDWNnxElcl2PNSfefaPG9cWEdnXtWWKOruK1AbQTTA124AfWs3UGkTQdq47MO6p

// Account ID
ID: 30916327

// API Base
URL: https://api-g.kommo.com
```

### 📊 Dados Enviados para Kommo

#### Ao submeter formulário:
```json
{
  "contact": {
    "name": "João Silva",
    "phone": "(11) 98785-7470",
    "email": "joao@email.com"
  },
  "lead": {
    "name": "Lead - João Silva (iphone)",
    "source": "iTrade Website - Versão B (Formulário)",
    "product": "iphone"
  }
}
```

#### Ao clicar em botão WhatsApp:
```json
{
  "event": {
    "action": "conversion",
    "source": "Botão WhatsApp - hero-btn-a",
    "timestamp": "2026-03-31T10:30:00Z",
    "variant": "A"
  }
}
```

### 🛠️ Funções Disponíveis

#### No Console do Navegador:

```javascript
// Ver estatísticas de conversão rastreadas
KommoIntegration.getConversionStats()

// Exemplo de retorno:
{
  total: 15,
  bySource: { "Botão WhatsApp - hero-btn-a": 5, "Botão WhatsApp - footer-btn-a": 10 },
  byVariant: { "A": 15, "B": 0 }
}

// Sincronizar leads com Kommo
await KommoIntegration.syncLeadsWithKommo()

// Limpar dados locais Kommo
KommoIntegration.clearLocalData()

// Criar um lead manualmente
await kommoIntegration.sendLead({
  nome: "João Silva",
  whatsapp: "(11) 98785-7470",
  email: "joao@email.com",
  produto: "iphone",
  timestamp: "2026-03-31"
})
```

### 📱 LocalStorage - Dados Kommo

```javascript
// Rastreamento de conversões
localStorage.getItem('kommo_conversions')
// [
//   { action, source, timestamp, variant },
//   ...
// ]
```

### 🔄 Fluxo de dados

```
┌─────────────────────────────────────────────────────────────┐
│                      PÁGINA ITRADE                           │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  VERSÃO A (Botão WhatsApp)     │    VERSÃO B (Formulário)    │
│  ├─ Usuário clica WhatsApp     │    ├─ Usuário preenche      │
│  ├─ Rastreia conversão          │    ├─ Submete formulário    │
│  ├─ Envia para Kommo            │    ├─ Envia dados para      │
│  └─ Abre WhatsApp               │    │  Kommo (contato+lead)  │
│                                 │    └─ Cria lead            │
│                                                               │
└─────────────────────────────────────────────────────────────┘
                              ↓
                         ┌──────────┐
                         │ KOMMO    │
                         │ CRM      │
                         └──────────┘
                              ↓
                    ┌──────────────────────┐
                    │ Contatos & Negócios  │
                    │ Armazenados          │
                    └──────────────────────┘
```

### ⚠️ Observações Importantes

1. **Credenciais Sensíveis**: O token está armazenado no código cliente (não recomendado em produção)
   - Em produção: armazene em servidor backend com autenticação

2. **CORS**: Pode haver bloqueio CORS ao fazer requisições diretas ao Kommo
   - Solução: use proxy backend ou webhook reverso

3. **Sincronização**: Dados são enviados em tempo real quando disponível
   - Se offline: armazenados localmente e podem ser sincronizados depois

4. **Campos Customizados**: IDs dos campos (100, 101, 102, 103) precisam ser verificados
   - Acesse CRM Kommo para confirmar IDs dos campos no seu conta

### 🔧 Próximos Passos em Produção

1. **Mover Credenciais para Backend**
   ```javascript
   // Frontend
   fetch('https://seu-backend.com/api/send-to-kommo', {
       method: 'POST',
       body: JSON.stringify(leadData)
   })
   
   // Backend (Node.js/Python)
   // Mantém token seguro
   ```

2. **Implementar Webhook Reverso**
   - Kommo envia atualizações para seu servidor
   - Você sincroniza com seu banco de dados

3. **Adicionar Pipeline de Confirmação**
   - Lead chega no Kommo
   - Sistema envia notificação ao vendedor
   - Vendedor pode rastrear status da conversão

4. **Integrar Analytics**
   - Use dados do A/B test com Kommo
   - Análise histórica de conversões
   - ROI por source

### 📞 Suporte

Para dúvidas ou problemas:
1. Verifique o console do navegador (F12 > Console)
2. Busque por mensagens "✓" ou "✗" de status
3. Verifique estrutura do JSON enviado vs esperado

### 📝 Histórico de Versões

- **v1.0** (31/03/2026): Integração inicial, captura de leads e rastreamento de conversão

---

**Última Atualização**: Março 2026  
**Versão Kommo API**: v4  
**Status**: ✅ Ativa

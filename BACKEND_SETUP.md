# 🔗 Backend Proxy Kommo - Guia de Instalação

## ❌ Problema Resolvido

O navegador tinha **erro de CORS** ao tentar fazer requisições diretas para Kommo:
```
Access to fetch at 'https://api-g.kommo.com/api/v4/contacts' has been blocked by CORS policy
```

## ✅ Solução: Backend Proxy

Agora há um servidor **Node.js/Express** que funciona como intermediário:
- Frontend (navegador) faz requisição para http://localhost:3001 ✅
- Backend recebe e retransmite para Kommo com token seguro 🔐
- Backend retorna resposta ao frontend 🔄

---

## 📋 Instalação

### 1️⃣ **Instalar Node.js** (se não tiver)
Baixe em: https://nodejs.org/

Verifique a instalação:
```powershell
node --version
npm --version
```

### 2️⃣ **Instalar dependências do backend**

Abra PowerShell na pasta do iTrade:
```powershell
cd C:\Users\idkme\Downloads\itrade
npm install
```

Isso instala:
- `express` - servidor web
- `cors` - permite requisições do navegador
- `node-fetch` - faz requisições para Kommo API

### 3️⃣ **Iniciar o backend**

```powershell
npm start
```

Você deve ver:
```
🚀 Backend Kommo proxy rodando em http://localhost:3001
📡 Pipeline ID: 6430931
📊 Stage ID: 61843056
✅ Health check: https://api-g.kommo.com/api/v4
```

---

## 🧪 Testando

### Testar Conexão Backend

No console do navegador (F12 > Console):
```javascript
KommoIntegration.testBackendConnection()
```

Resposta esperada:
```
✓ Backend está online: {status: 'ok', message: '🟢 Backend Kommo proxy está ativo'}
```

### Testar Envio de Lead

1. Abra a página: `file:///C:/Users/idkme/Downloads/itrade/index.html`
2. Aguarde sair da variante A
3. Preencha e envie o formulário
4. No console (F12), veja:
   ```
   📤 Enviando lead para backend proxy...
   ✓ Contato criado: {success: true, contactId: ...}
   ✓ Lead/Deal criado no Kommo: {success: true, leadId: ...}
   ```

### Ver Estatísticas

```javascript
// No console
KommoIntegration.getConversionStats()
ABTestManager.getStats()
```

---

## 🔧 Configuração

### Alterar Pipeline ou Stage ID

Se precisar usar outro pipeline/stage no Kommo, edite `backend.js`:

```javascript
KOMMO_CONFIG = {
  PIPELINE_ID: '6430931',  // ← Seu pipeline
  STAGE_ID: '61843056'     // ← Seu stage
}
```

---

## 🚀 Deployment em Produção

### Opção 1: Heroku (Recomendado)

1. Crie conta em https://heroku.com
2. Instale Heroku CLI
3. Faça deploy:
   ```powershell
   heroku create seu-app-name
   git push heroku main
   ```
4. Atualize no `kommo-integration.js`:
   ```javascript
   return 'https://seu-app-name.herokuapp.com';
   ```

### Opção 2: Seu Próprio Servidor

1. Instale Node.js no servidor
2. Faça upload dos arquivos: `backend.js`, `package.json`
3. Instale dependências:
   ```bash
   npm install --production
   ```
4. Use **PM2** ou **systemd** para manter rodando:
   ```bash
   pm2 start backend.js
   pm2 startup
   pm2 save
   ```
5. Configure **Nginx** como reverse proxy (porta 80/443 → 3001)

---

## 🔐 Segurança em Produção

⚠️ **IMPORTANTE**: As credenciais Kommo estão em `backend.js`

Para melhor segurança, use **variáveis de ambiente**:

1. Crie arquivo `.env`:
   ```
   KOMMO_TOKEN=eyJ0eXAi...
   KOMMO_ACCOUNT_ID=30916327
   KOMMO_PIPELINE=6430931
   KOMMO_STAGE=61843056
   ```

2. Instale `dotenv`:
   ```powershell
   npm install dotenv
   ```

3. Atualize `backend.js`:
   ```javascript
   require('dotenv').config();
   
   const KOMMO_CONFIG = {
     TOKEN: process.env.KOMMO_TOKEN,
     ACCOUNT_ID: process.env.KOMMO_ACCOUNT_ID,
     PIPELINE_ID: process.env.KOMMO_PIPELINE,
     STAGE_ID: process.env.KOMMO_STAGE
   };
   ```

---

## 📊 Endpoints do Backend

| Endpoint | Método | Descrição |
|----------|--------|-----------|
| `/health` | GET | Verifica se backend está online |
| `/api/kommo/contact` | POST | Cria/atualiza contato |
| `/api/kommo/lead` | POST | Cria lead/deal |
| `/api/kommo/conversion` | POST | Registra conversão |
| `/api/kommo/sync-leads` | POST | Sincroniza leads offline |

---

## ❓ Troubleshooting

### "Backend recusou conexão"
- ✅ Backend está rodando? `npm start`
- ✅ Está em http://localhost:3001?
- ✅ Firewall bloqueando porta 3001?

### "Erro ao criar contato"
- ✅ Token Kommo expirou? (Verifique em sua conta)
- ✅ Pipeline ID correto?
- ✅ Dados de formulário válidos?

### "Conversão não aparece no Kommo"
- ✅ Check console: `KommoIntegration.getConversionStats()`
- ✅ Verifique se CRM está recebendo as requisições (logs do backend)

---

## 📞 Próximos Passos

1. Teste local completo (backend + página)
2. Verifique que leads chegam em seu Kommo
3. Configure webhook reverso (Kommo → Backend) se precisar
4. Deploy para produção (Heroku ou seu servidor)

---

**Versão**: 1.0  
**Data**: Março 2026  
**Status**: ✅ Ativa

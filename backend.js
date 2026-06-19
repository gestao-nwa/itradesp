/**
 * 🔗 Backend Proxy para Kommo CRM
 * 
 * Funciona como intermediário seguro entre frontend e Kommo API
 * Mantém credenciais fora do código cliente
 * Resolve problema de CORS
 */

const express = require('express');
const cors = require('cors');
const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

const app = express();
app.use(cors());
app.use(express.json());

// ⚙️ CONFIGURAÇÃO KOMMO
const KOMMO_CONFIG = {
  TOKEN: 'eyJ0eXAiOiJKV1QiLCJhbGciOiJSUzI1NiIsImp0aSI6IjAzNGVmMmIwMWUyNTg4YzUwOGNlMTkwMWYwODc5MjE4MDQ1MmRmYTY1ZTkxYTg1MDc5YmMzOTE1MmRmZjYxZThlYjU1NzQ0ZTdjNGU4ZmViNyJ9.eyJhdWQiOiJiYmE3YTU5Ny00ZGM3LTQ4YzMtYjU1NC01MjZhZmUzNTcyYjciLCJqdGkiOiIwMzRlZjJiMDFlMjU4OGM1MDhjZTE5MDFmMDg3OTIxODA0NTJkZmE2NWU5MWE4NTA3OWJjMzkxNTJkZmY2MWU4ZWI1NTc0ZTdjNGU4ZmViNyIsImlhdCI6MTc3NDk5MDc4MywibmJmIjoxNzc0OTkwNzgzLCJleHAiOjE5MzI2ODE2MDAsInN1YiI6Ijg2OTEzNjUiLCJncmFudF90eXBlIjoiIiwiYWNjb3VudF9pZCI6MzA5MTYzMjcsImJhc2VfZG9tYWluIjoia29tbW8uY29tIiwidmVyc2lvbiI6Miwic2NvcGVzIjpbInB1c2hfbm90aWZpY2F0aW9ucyIsImZpbGVzIiwiY3JtIiwiZmlsZXNfZGVsZXRlIiwibm90aWZpY2F0aW9ucyJdLCJoYXNoX3V1aWQiOiI0MWE1YTJmZi1jMzVhLTQ4ZmEtYjkxMC0zM2NmY2NhODkwMTUiLCJhcGlfZG9tYWluIjoiYXBpLWcua29tbW8uY29tIn0.YHTmlBAifLqgg-1LLVfv0HkFq01vNZvJ4iS_i7EbqL0sVpxyhu75j5PZX1YmmA2MNWzUiT9axZC7ob6lzCvUVbru88szXfLyHyvYS5fIfuKCeXgnRE3EqAVWnkXE7cidTzDdMOaot3J7zcjc7anT3O74Xt4PBPnzlyjsDnLZ9XPuKxOuzWTAEgQiaq7dX-dPPLN9Ca69Ra2kFarO6Mt5dA-XV0MNkiyty2Db0syfVqT_ZWeRJ4HKskMAUOoPa1jnY9AAsMfV8zZdiMFQuUCi-Aqoi-7ZQLRXLjoEZJSCQHU8eMllj5ka3TTjkqbBZ909hVqNmJSzPfWKMSMGW1Bv2w',
  ACCOUNT_ID: '30916327',
  API_URL: 'https://api-g.kommo.com/api/v4',
  PIPELINE_ID: '6430931',
  STAGE_ID: '54859163'
};

// ✅ Health Check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', message: '🟢 Backend Kommo proxy está ativo' });
});

// ✅ Criar/Atualizar Contato
app.post('/api/kommo/contact', async (req, res) => {
  try {
    const { nome, whatsapp, email } = req.body;

    const contactData = {
      name: nome,
      custom_fields_values: [
        {
          field_id: 100,
          values: [{ value: whatsapp }]
        },
        {
          field_id: 101,
          values: [{ value: email }]
        }
      ]
    };

    const response = await fetch(`${KOMMO_CONFIG.API_URL}/contacts`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${KOMMO_CONFIG.TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(contactData)
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('❌ Erro Kommo:', data);
      return res.status(response.status).json({ success: false, error: data });
    }

    console.log('✅ Contato criado:', data);
    res.json({ success: true, contactId: data._embedded?.contacts?.[0]?.id });
  } catch (error) {
    console.error('❌ Erro ao criar contato:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ✅ Criar Lead/Deal
app.post('/api/kommo/lead', async (req, res) => {
  try {
    const { contactId, product, source } = req.body;

    const leadData = {
      name: `Lead - ${product || 'Sem produto'}`,
      responsible_user_id: 0,
      pipeline_id: parseInt(KOMMO_CONFIG.PIPELINE_ID),
      status_id: parseInt(KOMMO_CONFIG.STAGE_ID),
      custom_fields_values: [
        {
          field_id: 102,
          values: [{ value: product }]
        },
        {
          field_id: 103,
          values: [{ value: source }]
        }
      ]
    };

    if (contactId) {
      leadData._embedded = {
        contacts: [{ id: contactId }]
      };
    }

    const response = await fetch(`${KOMMO_CONFIG.API_URL}/leads`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${KOMMO_CONFIG.TOKEN}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(leadData)
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('❌ Erro Kommo:', data);
      return res.status(response.status).json({ success: false, error: data });
    }

    console.log('✅ Lead criado:', data);
    res.json({ success: true, leadId: data._embedded?.leads?.[0]?.id });
  } catch (error) {
    console.error('❌ Erro ao criar lead:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ✅ Rastrear Conversão
app.post('/api/kommo/conversion', async (req, res) => {
  try {
    const { source, variant } = req.body;

    // Aqui você pode armazenar conversões em banco de dados
    // Por enquanto, apenas retorna sucesso
    console.log(`✅ Conversão rastreada: ${source} (Variante ${variant})`);

    res.json({ 
      success: true, 
      message: 'Conversão registrada',
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    console.error('❌ Erro ao rastrear conversão:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// ✅ Sincronizar Leads com Kommo
app.post('/api/kommo/sync-leads', async (req, res) => {
  try {
    const { leads } = req.body;
    const results = [];

    for (const lead of leads) {
      const contactResponse = await fetch(`${KOMMO_CONFIG.API_URL}/contacts`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${KOMMO_CONFIG.TOKEN}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          name: lead.nome,
          custom_fields_values: [
            { field_id: 100, values: [{ value: lead.whatsapp }] },
            { field_id: 101, values: [{ value: lead.email }] }
          ]
        })
      });

      const contactData = await contactResponse.json();
      const contactId = contactData._embedded?.contacts?.[0]?.id;

      if (contactId) {
        const leadResponse = await fetch(`${KOMMO_CONFIG.API_URL}/leads`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${KOMMO_CONFIG.TOKEN}`,
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            name: `Lead - ${lead.produto}`,
            responsible_user_id: 0,
            pipeline_id: parseInt(KOMMO_CONFIG.PIPELINE_ID),
            status_id: parseInt(KOMMO_CONFIG.STAGE_ID),
            _embedded: { contacts: [{ id: contactId }] },
            custom_fields_values: [
              { field_id: 102, values: [{ value: lead.produto }] },
              { field_id: 103, values: [{ value: lead.timestamp }] }
            ]
          })
        });

        results.push({
          lead: lead.nome,
          success: leadResponse.ok
        });
      }
    }

    res.json({ success: true, synced: results.length, results });
  } catch (error) {
    console.error('❌ Erro ao sincronizar leads:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 🚀 Iniciar Servidor
const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`\n🚀 Backend Kommo proxy rodando em http://localhost:${PORT}`);
  console.log(`📡 Pipeline ID: ${KOMMO_CONFIG.PIPELINE_ID}`);
  console.log(`📊 Stage ID: ${KOMMO_CONFIG.STAGE_ID}`);
  console.log(`✅ Health check: ${KOMMO_CONFIG.API_URL}\n`);
});

module.exports = app;

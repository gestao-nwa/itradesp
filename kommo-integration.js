/**
 * 🔗 Integração Kommo CRM
 * ⚠️ Agora usa Backend Proxy para EVITAR CORS
 * Credenciais seguras armazenadas no servidor, não no cliente
 */

class KommoIntegration {
    constructor() {
        // 🔄 URL do Backend Proxy
        // Em desenvolvimento: http://localhost:3001
        // Em produção: https://seu-dominio.com/api
        this.backendURL = this.getBackendURL();
        
        // IDs de configuração Kommo (seguros, sem credenciais)
        this.INTEGRATION_ID = 'bba7a597-4dc7-48c3-b554-526afe3572b7';
        this.PIPELINE_ID = '6430931';
        this.STAGE_ID = '54859163';
        
        console.log('✓ Integração Kommo inicializada');
        console.log('📡 Backend Proxy:', this.backendURL);
        console.log('🔐 Pipeline ID:', this.PIPELINE_ID);
        console.log('📊 Stage ID:', this.STAGE_ID);
    }

    /**
     * Detecta qual URL do backend usar
     */
    getBackendURL() {
        const origin = window.location.origin;
        
        // Se é arquivo local, usa localhost com Node.js
        if (origin === 'file://') {
            return 'http://localhost:3001';
        }
        
        // Em produção: usa PHP backend na mesma hospedagem
        // Backend PHP está em: /api/kommo/backend.php
        return origin + '/api/kommo';
    }

    /**
     * Envia um lead para Kommo via backend proxy
     * @param {Object} leadData - Dados do lead
     */
    async sendLead(leadData) {
        try {
            console.log('📤 Enviando lead para backend proxy...', leadData);
            
            // Backend agora faz tudo em uma chamada: cria contato + lead juntos
            const response = await fetch(`${this.backendURL}/backend.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(leadData)
            });

            const result = await response.json();
            
            if (!response.ok) {
                console.error('❌ Erro do servidor:', result);
                throw new Error(`HTTP ${response.status}: ${result.error || 'Erro desconhecido'}`);
            }

            if (result.ok || result.success) {
                console.log('✓ Lead criado com sucesso no Kommo:', result);
                this.storeLeadLocally(leadData);
                return true;
            } else {
                console.error('❌ Resposta negativa:', result);
                this.storeLeadLocally(leadData);
                return false;
            }
        } catch (error) {
            console.error('❌ Erro ao enviar lead para Kommo:', error.message);
            this.storeLeadLocally(leadData);
            return false;
        }
    }

    /**
     * Armazena lead localmente
     */
    storeLeadLocally(leadData) {
        let leads = JSON.parse(localStorage.getItem('itrade_leads') || '[]');
        leads.push({
            ...leadData,
            syncedWithKommo: false,
            timestamp: new Date().toISOString()
        });
        localStorage.setItem('itrade_leads', JSON.stringify(leads));
    }

    /**
     * Rastreia conversão via backend proxy
     * @param {string} source - Origem da conversão
     */
    async trackConversion(source = 'Botão WhatsApp') {
        try {
            const variant = localStorage.getItem('itrade_ab_test') 
                ? JSON.parse(localStorage.getItem('itrade_ab_test')).variant 
                : 'unknown';

            console.log('📊 Rastreando conversão:', source);

            // Envia para backend
            await fetch(`${this.backendURL}/backend.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                    source: source,
                    variant: variant,
                    timestamp: new Date().toISOString()
                })
            }).catch(err => console.warn('⚠️ Backend não respondeu para conversão:', err.message));

            // Armazena localmente
            let conversions = JSON.parse(localStorage.getItem('kommo_conversions') || '[]');
            conversions.push({
                action: 'conversion',
                source: source,
                variant: variant,
                timestamp: new Date().toISOString()
            });
            localStorage.setItem('kommo_conversions', JSON.stringify(conversions));

            console.log('✓ Conversão registrada');
            return true;
        } catch (error) {
            console.error('❌ Erro ao rastrear conversão:', error.message);
            return false;
        }
    }

    /**
     * Sincroniza leads com Kommo via backend
     */
    static async syncLeadsWithKommo() {
        const kommo = new KommoIntegration();
        const leads = JSON.parse(localStorage.getItem('itrade_leads') || '[]');
        
        console.log('🔄 Sincronizando leads com Kommo...', leads.length);
        
        try {
            const response = await fetch(`${kommo.backendURL}/backend.php`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ 
                    leads: leads,
                    action: 'sync'
                })
            });

            const result = await response.json();
            console.log('✓ Sincronização concluída:', result);
            return result;
        } catch (error) {
            console.error('❌ Erro ao sincronizar:', error.message);
            return null;
        }
    }

    /**
     * Obtém estatísticas de conversão
     */
    static getConversionStats() {
        const conversions = JSON.parse(localStorage.getItem('kommo_conversions') || '[]');
        return {
            total: conversions.length,
            bySource: conversions.reduce((acc, conv) => {
                acc[conv.source] = (acc[conv.source] || 0) + 1;
                return acc;
            }, {}),
            byVariant: conversions.reduce((acc, conv) => {
                acc[conv.variant] = (acc[conv.variant] || 0) + 1;
                return acc;
            }, {}),
            list: conversions
        };
    }

    /**
     * Limpa dados locais
     */
    static clearLocalData() {
        localStorage.removeItem('kommo_conversions');
        localStorage.removeItem('itrade_leads');
        console.log('✓ Dados Kommo locais foram limpos');
    }

    /**
     * Testa conexão com backend
     */
    static async testBackendConnection() {
        const kommo = new KommoIntegration();
        try {
            const response = await fetch(`${kommo.backendURL}/backend.php?action=health`);
            const data = await response.json();
            console.log('✓ Backend está online:', data);
            return true;
        } catch (error) {
            console.error('❌ Backend offline:', error.message);
            return false;
        }
    }
}

// Inicializa a integração quando o script é carregado
const kommoIntegration = new KommoIntegration();

// Exporta para uso global
window.KommoIntegration = KommoIntegration;
window.kommoIntegration = kommoIntegration;

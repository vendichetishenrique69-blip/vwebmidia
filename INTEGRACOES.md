# 🍣 Integrações: Mercado Pago + Google Maps

Este guia descreve como configurar as integrações de **Mercado Pago** para pagamentos e **Google Maps** para cálculo de entrega.

## 📋 Pré-requisitos

- Conta Mercado Pago: https://www.mercadopago.com.br/developers/
- Chave de API do Google Maps: https://developers.google.com/maps

## 🔐 Configuração de Variáveis de Ambiente

### Frontend (`.env.local`)

```env
VITE_GOOGLE_MAPS_API_KEY=sua_chave_do_google_maps_aqui
VITE_MERCADO_PAGO_PUBLIC_KEY=sua_public_key_aqui
VITE_API_URL=http://localhost:3001/api
```

### Backend (`.env`)

```env
PORT=3001
MERCADO_PAGO_ACCESS_TOKEN=seu_access_token_aqui
GOOGLE_MAPS_API_KEY=sua_chave_do_google_maps_aqui
FRONTEND_URL=http://localhost:8080
BACKEND_URL=http://localhost:3001
```

## 🛠️ Configuração do Mercado Pago

### 1. Obter Credenciais

1. Acesse https://www.mercadopago.com.br/developers/panel/app
2. Crie uma aplicação nova
3. Copie:
   - **Access Token**: para ambiente de produção
   - **Public Key**: para o frontend

### 2. Endpoints Criados

**POST `/api/payment/create`**
- Cria uma preferência de pagamento
- Redireciona para checkout do Mercado Pago
- Retorna URL de pagamento

**POST `/api/payment/webhook`**
- Recebe notificações de pagamento
- Atualiza status do pedido automaticamente

## 🗺️ Configuração do Google Maps

### 1. Obter Chave de API

1. Acesse https://console.cloud.google.com/
2. Crie um novo projeto
3. Ative as APIs:
   - **Maps JavaScript API**
   - **Distance Matrix API**
   - **Geocoding API**
   - **Places API**
4. Crie uma chave de API no menu "Credenciais"

### 2. Endpoints Criados

**GET `/api/delivery/distance?address=...`**
- Calcula distância do restaurante até o endereço
- Retorna taxa de entrega calculada
- Valida se está dentro da área de cobertura (máx 15km)

**GET `/api/delivery/autocomplete?input=...`**
- Fornece sugestões de endereço enquanto digita
- Integrado ao campo de endereço do frontend

## 🎯 Fluxo de Pagamento

1. **Hana Nori Delivery** → Menu
2. Cliente seleciona produtos
3. **Checkout**:
   - Preenche nome e telefone
   - Digite endereço (Google Maps autocomplete)
   - Taxa de entrega é calculada automaticamente
   - Seleciona "Mercado Pago" como pagamento
4. Clica em "Pagar com Mercado Pago"
5. É redirecionado para:
   - Checkout do Mercado Pago
   - Completa o pagamento
6. Após sucesso:
   - Volta para a página **Rastreamento**
   - Mostra status do pedido em tempo real

## 🚀 Executar Projeto

### Backend

```bash
cd backend
npm install
npm run dev
# Roda em http://localhost:3001
```

### Frontend

```bash
npm install
npm run dev
# Roda em http://localhost:8080
```

## 📱 Componentes Criados

### Frontend

- **GooglePlacesAutocomplete** (`src/components/GooglePlacesAutocomplete.tsx`)
  - Autocomplete de endereços
  - Cálculo automático de entrega
  - Validação de cobertura

- **MercadoPagoCheckout** (`src/components/MercadoPagoCheckout.tsx`)
  - Integração com SDK Mercado Pago
  - Botão de pagamento
  - Redirecionamento para checkout

### Backend

- **mercadopago.ts** (`src/services/mercadopago.ts`)
  - Criação de preferências
  - Consulta de status de pagamento

- **googlemaps.ts** (`src/services/googlemaps.ts`)
  - Geocoding de endereços
  - Cálculo de distância
  - Autocomplete de places

- **payment.ts** (`src/routes/payment.ts`)
  - Endpoint POST `/api/payment/create`
  - Endpoint POST `/api/payment/webhook`

- **delivery.ts** (`src/routes/delivery.ts`)
  - Endpoint GET `/api/delivery/distance`
  - Endpoint GET `/api/delivery/autocomplete`

## ⚠️ Notas Importantes

1. **Chaves de API** - Nunca commite chaves reais. Use `.env.local`
2. **Webhook** - Configure a URL de webhook no painel do Mercado Pago
3. **CORS** - Backend está configurado com CORS para localhost:8080
4. **Certificado HTTPS** - Para produção, será necessário HTTPS

## 🧪 Testando Localmente

### Cartão de Teste Mercado Pago

- **Número**: 4111 1111 1111 1111
- **Data**: 12/21 ou superior
- **CVV**: 123

## 📞 Suporte

- Mercado Pago: https://www.mercadopago.com.br/ajuda
- Google Maps: https://developers.google.com/maps/documentation

# AUDIOFIGURINHAS — loja digital

Projeto inicial de loja para venda de pacotes de figurinhas com áudio para WhatsApp.

## O que está incluído
- Landing page responsiva com identidade visual própria.
- Dois pacotes: Resenha (R$ 9,90) e Completo (R$ 17,90).
- Checkout via preferência do Mercado Pago (Pix/cartão conforme configuração da conta).
- Registro de pedidos no Supabase.
- Endpoint de webhook que consulta o pagamento diretamente na API do Mercado Pago antes de liberar o acesso.
- Envio automático de e-mail transacional com o link de convite do grupo no WhatsApp (Resend).
- Página de retorno e modelo inicial de termos/privacidade.

## Antes de publicar
Este repositório é uma base de implementação, não uma loja já conectada ou publicada. São necessárias credenciais e configurações do proprietário. Não use credenciais de teste em produção.

### 1. Preparar Supabase
1. Crie um projeto em https://supabase.com.
2. Abra SQL Editor e execute `supabase/schema.sql`.
3. Substitua os links de convite de exemplo pelos links reais dos grupos. Se já executou uma versão anterior do banco, execute também as instruções de migração incluídas no schema.
4. Copie Project URL e service_role key para `.env.local`. A service role key nunca deve ser exposta no navegador.

### 2. Preparar Mercado Pago
1. Crie/acesse a aplicação em https://www.mercadopago.com.br/developers.
2. Configure credenciais e valide o fluxo em ambiente de teste.
3. Defina `MERCADOPAGO_ACCESS_TOKEN` no ambiente do servidor.
4. Cadastre a URL pública `https://SEU-DOMINIO/api/webhook/mercadopago` como notificação de pagamentos.
5. Valide assinatura do webhook conforme a documentação vigente do Mercado Pago antes de liberar em produção. O endpoint incluído consulta o pagamento diretamente na API antes de considerar aprovado, mas a validação criptográfica do cabeçalho de assinatura ainda deve ser adicionada para endurecimento de produção.

### 3. Preparar entrega por e-mail
1. Crie uma conta em https://resend.com.
2. Verifique o domínio de envio no Resend e publique os registros DNS solicitados (SPF/DKIM).
3. Gere uma API Key e configure `RESEND_API_KEY`.
4. Configure `EMAIL_FROM` com um remetente do domínio verificado, por exemplo `AUDIOFIGURINHAS <acesso@audiofigurinhas.com.br>`.
5. Na tabela `products` do Supabase, substitua `invite_url` pelo link de convite real do grupo correspondente a cada pacote.
6. Faça testes de entrega, incluindo caixa de spam e endereços inválidos. O sistema só envia o convite após consultar e confirmar o pagamento aprovado no Mercado Pago.

### 4. Rodar localmente
Requer Node.js 20.9+.

```bash
cp .env.example .env.local
npm install
npm run dev
```

Abra http://localhost:3000.

### 5. Publicar
1. Envie o projeto para um repositório Git privado.
2. Importe o projeto na Vercel.
3. Configure todas as variáveis de ambiente na Vercel.
4. Configure `NEXT_PUBLIC_SITE_URL` com a URL HTTPS final.
5. Conecte o domínio no painel do registrador e ajuste os registros DNS indicados pela Vercel.
6. Faça compra de teste completa, incluindo Pix, cartão, webhook, envio de e-mail e prevenção de reenvio duplicado.

## Pendências técnicas importantes antes de produção
- Implementar validação de assinatura `x-signature` do webhook do Mercado Pago.
- Tornar o processamento de webhook idempotente com trava transacional/registro único por pagamento para impedir corrida entre notificações simultâneas.
- Validar valor, moeda e referência do pagamento contra o pedido antes de liberar acesso.
- Criar rotina de reenvio seguro de entrega caso o pagamento aprove e o provedor de e-mail falhe; não depender de uma única chamada síncrona.
- Configurar rate limiting e proteção contra abuso no checkout.
- Completar termos, política de privacidade, identificação do fornecedor, suporte e regras de cancelamento/reembolso.
- Confirmar direitos de uso e distribuição de todo o conteúdo do acervo.
- Confirmar que os canais são adequados para a entrega comercial e que os convites não expõem indevidamente o conteúdo.

## Estrutura
- `app/page.tsx`: loja e catálogo.
- `app/api/checkout/route.ts`: cria pedido e preferência de pagamento.
- `app/api/webhook/mercadopago/route.ts`: recebe notificação, consulta pagamento e dispara entrega.
- `lib/email.ts`: envio do e-mail de acesso pelo Resend.
- `supabase/schema.sql`: estrutura de dados.

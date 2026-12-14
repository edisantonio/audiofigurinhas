function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char] as string);
}

export async function sendAccessEmail(to: string, customerName: string, productName: string, inviteUrl: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) throw new Error('Envio de e-mail não configurado.');

  const safeName = escapeHtml(customerName);
  const safeProduct = escapeHtml(productName);
  const safeUrl = escapeHtml(inviteUrl);
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': `audiofigurinhas-${to}-${productName}-${inviteUrl}`,
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: `Seu acesso ao ${productName} chegou!`,
      html: `<!doctype html><html lang="pt-BR"><body style="margin:0;background:#f4f5f7;font-family:Arial,sans-serif;color:#17191f"><div style="max-width:600px;margin:32px auto;background:#fff;border-radius:16px;overflow:hidden"><div style="background:#111318;padding:28px;text-align:center;color:#fff;font-weight:800;font-size:22px">AUDIO<span style="color:#ff8a27">FIGURINHAS</span></div><div style="padding:32px"><h1 style="font-size:24px">Seu acesso está liberado!</h1><p>Olá, ${safeName}.</p><p>O pagamento do <strong>${safeProduct}</strong> foi confirmado. Clique no botão abaixo para entrar no seu grupo exclusivo do WhatsApp.</p><p style="text-align:center;margin:32px 0"><a href="${safeUrl}" style="display:inline-block;background:#25d366;color:#082b16;text-decoration:none;font-weight:700;padding:16px 24px;border-radius:10px">ENTRAR NO GRUPO</a></p><p style="font-size:13px;color:#666">Se o botão não funcionar, copie e cole este endereço no navegador:<br><a href="${safeUrl}">${safeUrl}</a></p><p style="font-size:13px;color:#666">Guarde este e-mail para consultar seu acesso novamente.</p></div></div></body></html>`,
      text: `Olá, ${customerName}! Seu pagamento do ${productName} foi confirmado. Acesse seu grupo exclusivo do WhatsApp: ${inviteUrl}`,
    }),
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Falha no envio do e-mail: ${detail}`);
  }
  return response.json();
}

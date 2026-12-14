import { NextResponse } from 'next/server';
import { MercadoPagoConfig, Preference } from 'mercadopago';
import { getProduct } from '@/lib/products';
import { getAdminDb } from '@/lib/supabase';
export const runtime = 'nodejs';
export async function POST(req: Request) {
  try {
    const { productId, name, email } = await req.json();
    const product = getProduct(String(productId || ''));
    if (!product || typeof name !== 'string' || name.trim().length < 2 || typeof email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return NextResponse.json({ error: 'Confira o pacote, nome e e-mail informado.' }, { status: 400 });
    const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
    const site = process.env.NEXT_PUBLIC_SITE_URL;
    if (!token || !site) return NextResponse.json({ error: 'Checkout ainda não configurado pelo administrador.' }, { status: 503 });
    const db = getAdminDb();
    const orderId = crypto.randomUUID();
    const { error: insertError } = await db.from('orders').insert({ id: orderId, customer_name: name.trim(), customer_email: email.trim().toLowerCase(), product_id: product.id, amount: product.price, status: 'pending' });
    if (insertError) throw insertError;
    const client = new MercadoPagoConfig({ accessToken: token });
    const preference = new Preference(client);
    const result = await preference.create({ body: { external_reference: orderId, items: [{ id: product.id, title: product.name, description: product.quantity, quantity: 1, unit_price: product.price, currency_id: 'BRL' }], payer: { email: email.trim().toLowerCase(), name: name.trim() }, payment_methods: { installments: 6 }, back_urls: { success: `${site}/sucesso`, pending: `${site}/sucesso?status=pending`, failure: `${site}/sucesso?status=failure` }, auto_return: 'approved', notification_url: `${site}/api/webhook/mercadopago`, metadata: { order_id: orderId } } });
    await db.from('orders').update({ preference_id: result.id }).eq('id', orderId);
    if (!result.init_point) throw new Error('O Mercado Pago não retornou o endereço de pagamento.');
    return NextResponse.json({ init_point: result.init_point });
  } catch (error) { console.error('checkout error', error); return NextResponse.json({ error: 'Não foi possível iniciar o pagamento. Tente novamente mais tarde.' }, { status: 500 }); }
}

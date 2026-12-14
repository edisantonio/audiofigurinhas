import { NextResponse } from 'next/server';
import { getAdminDb } from '@/lib/supabase';
import { sendAccessEmail } from '@/lib/email';
import { getProduct } from '@/lib/products';
export const runtime = 'nodejs';
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const paymentId = body?.data?.id || body?.id;
    if (!paymentId) return NextResponse.json({ received: true });
    const token = process.env.MERCADOPAGO_ACCESS_TOKEN;
    if (!token) return NextResponse.json({ error: 'Not configured' }, { status: 503 });
    const paymentRes = await fetch(`https://api.mercadopago.com/v1/payments/${paymentId}`, { headers: { Authorization: `Bearer ${token}` }, cache: 'no-store' });
    if (!paymentRes.ok) throw new Error('Não foi possível consultar o pagamento no Mercado Pago.');
    const payment = await paymentRes.json();
    if (payment.status !== 'approved' || !payment.external_reference) return NextResponse.json({ received: true });
    const db = getAdminDb();
    const { data: order, error } = await db.from('orders').select('*').eq('id', payment.external_reference).single();
    if (error || !order) return NextResponse.json({ error: 'Pedido não encontrado.' }, { status: 404 });
    if (payment.external_reference !== order.id || payment.currency_id !== 'BRL' || Number(payment.transaction_amount) !== Number(order.amount)) return NextResponse.json({ error: 'Dados do pagamento não correspondem ao pedido.' }, { status: 400 });
    if (order.status === 'delivered') return NextResponse.json({ received: true, duplicate: true });
    const { data: product } = await db.from('products').select('invite_url').eq('id', order.product_id).single();
    const fallbackProduct = getProduct(order.product_id);
    if (!product?.invite_url || !fallbackProduct) return NextResponse.json({ error: 'Link de acesso não cadastrado para este pacote.' }, { status: 503 });
    await db.from('orders').update({ status: 'approved', payment_id: String(paymentId), approved_at: new Date().toISOString() }).eq('id', order.id);
    await sendAccessEmail(order.customer_email, order.customer_name, fallbackProduct.name, product.invite_url);
    await db.from('orders').update({ status: 'delivered', delivered_at: new Date().toISOString() }).eq('id', order.id);
    return NextResponse.json({ received: true });
  } catch (error) { console.error('webhook error', error); return NextResponse.json({ error: 'Webhook processing failed' }, { status: 500 }); }
}

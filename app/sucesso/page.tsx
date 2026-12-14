import Link from 'next/link';
export default async function Success({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const params = await searchParams;
  const pending = params.status === 'pending';
  const failure = params.status === 'failure';
  return <main className="result-page"><div className="result-card"><div className="result-mark">{failure ? '!' : pending ? '…' : '✓'}</div><h1>{failure ? 'Pagamento não concluído' : pending ? 'Pagamento em análise' : 'Estamos confirmando seu pedido'}</h1><p>{failure ? 'Você pode voltar à loja e tentar novamente.' : pending ? 'Assim que o pagamento for aprovado, o acesso será enviado ao e-mail informado.' : 'A confirmação é feita diretamente com o Mercado Pago. Após a aprovação, você receberá o acesso por e-mail.'}</p><Link className="button primary" href="/">Voltar para a loja</Link></div></main>;
}

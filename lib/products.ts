export const products = [
  { id: 'resenha-1500', name: 'Pacote Resenha', quantity: '1.500 figurinhas', description: 'Uma seleção divertida para animar suas conversas.', price: 9.9, priceLabel: 'R$ 9,90', features: ['1.500 figurinhas com áudio', 'Acesso ao canal exclusivo', 'Atualizações do acervo', 'Pagamento único'], featured: false },
  { id: 'completo-10000', name: 'Pacote Completo', quantity: '10.000 figurinhas', description: 'O acervo completo para quem quer ter opção para toda ocasião.', price: 17.9, priceLabel: 'R$ 17,90', features: ['10.000 figurinhas com áudio', 'Todas as categorias disponíveis', 'Acesso ao canal exclusivo', 'Atualizações do acervo', 'Pagamento único'], featured: true }
] as const;
export type ProductId = typeof products[number]['id'];
export function getProduct(id: string) { return products.find(p => p.id === id); }

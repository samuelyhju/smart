import type { CartItem, Product } from '../types/store';

export function formatBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

export function extractWhatsappDigits(phoneOrWhatsapp: string): string {
  const digits = phoneOrWhatsapp.replace(/\D/g, '');
  if (!digits) return '5563991397579';
  // Handle Brazil 10-digit input like 6391397579 -> 5563991397579 if 10 digits without leading 9, or prepend 55
  if (digits.startsWith('55') && digits.length >= 12) {
    return digits;
  }
  const clean = digits.replace(/^0+/, '');
  if (clean.length === 10 && ['6', '7', '8', '9'].includes(clean[2])) {
    // Auto-insert mobile 9th digit if needed (e.g. 63 9139-7579 -> 55 63 991397579)
    return `55${clean.slice(0, 2)}9${clean.slice(2)}`;
  }
  return `55${clean}`;
}

export function buildWhatsappUrl(whatsappNumber: string, message: string): string {
  const digits = extractWhatsappDigits(whatsappNumber);
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function buildSingleProductMessage(product: Product, quantity = 1): string {
  const total = formatBRL(product.price * quantity);
  return [
    `Olá, equipe Smart! Tenho interesse no seguinte produto do catálogo:`,
    ``,
    `• Produto: ${product.name}`,
    `• Marca: ${product.brand} (${product.condition})`,
    `• Quantidade: ${quantity}`,
    `• Valor unitário: ${formatBRL(product.price)}`,
    `• Total estimado: ${total}`,
    ``,
    `Poderia confirmar disponibilidade e opções de pagamento?`,
  ].join('\n');
}

export function buildCartCheckoutMessage(items: CartItem[]): string {
  const total = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const lines = items.map(
    (item, idx) =>
      `${idx + 1}. ${item.product.name} (${item.product.condition}) — ${item.quantity}x ${formatBRL(item.product.price)} = ${formatBRL(item.product.price * item.quantity)}`,
  );

  return [
    `Olá, equipe Smart! Gostaria de finalizar meu pedido pelo catálogo online:`,
    ``,
    ...lines,
    ``,
    `Total do pedido: ${formatBRL(total)}`,
    ``,
    `Aguardo atendimento para confirmar retirada ou entrega e forma de pagamento.`,
  ].join('\n');
}

export function buildAssistanceMessage(payload: {
  customerName: string;
  deviceType: string;
  brandModel: string;
  issueDescription: string;
}): string {
  return [
    `Olá, Assistência Técnica Smart! Gostaria de solicitar um orçamento:`,
    ``,
    `• Nome do cliente: ${payload.customerName.trim()}`,
    `• Aparelho: ${payload.deviceType.trim()}`,
    `• Marca / Modelo: ${payload.brandModel.trim()}`,
    `• Descrição do defeito: ${payload.issueDescription.trim()}`,
    ``,
    `Quando posso levar o equipamento para avaliação na loja?`,
  ].join('\n');
}

export function buildGoogleMapsUrl(mapsQuery: string): string {
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`;
}

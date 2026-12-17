import React from 'react';
import { MessageCircle, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import type { CartItem, StoreSettings } from '../types/store';
import { buildCartCheckoutMessage, buildWhatsappUrl, formatBRL } from '../utils/whatsapp';
import { ProductImage } from './ProductImage';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  settings: StoreSettings;
  onClose: () => void;
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  items,
  settings,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onClearCart,
}) => {
  if (!isOpen) return null;

  const subtotal = items.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const totalCount = items.reduce((acc, item) => acc + item.quantity, 0);
  const whatsappUrl = buildWhatsappUrl(settings.whatsapp, buildCartCheckoutMessage(items));

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label="Carrinho de compras">
      <div
        className="fixed inset-0 bg-black/70 backdrop-blur-xs"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-white/10 bg-[#0D0F13]">
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-5 w-5 text-[#6CF600]" />
            <h2 className="font-display text-lg font-bold text-white">
              Seu Carrinho ({totalCount})
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-zinc-400 hover:bg-white/5 hover:text-white cursor-pointer"
            aria-label="Fechar carrinho"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {items.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-3 text-center">
              <ShoppingBag className="h-10 w-10 text-zinc-600" />
              <p className="text-base font-semibold text-white">Seu carrinho está vazio</p>
              <p className="max-w-xs text-sm text-zinc-400">
                Adicione celulares, notebooks ou acessórios do catálogo para enviar o pedido completo no WhatsApp.
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-white/10">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="flex gap-4 py-4">
                  <div className="h-20 w-24 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#111318]">
                    <ProductImage
                      src={product.imageUrl}
                      alt={product.name}
                      category={product.category}
                      className="h-full w-full object-cover"
                    />
                  </div>

                  <div className="flex flex-1 flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold leading-snug text-white">
                          {product.name}
                        </h3>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(product.id)}
                          className="shrink-0 p-1 text-zinc-500 hover:text-red-400 cursor-pointer"
                          aria-label={`Remover ${product.name}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <p className="mt-0.5 text-xs text-zinc-400">
                        {product.brand} · {product.condition}
                      </p>
                    </div>

                    <div className="mt-3 flex items-center justify-between gap-2">
                      <div className="inline-flex items-center rounded-md border border-white/15 bg-[#111318]">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, quantity - 1)}
                          className="flex h-8 w-8 items-center justify-center text-zinc-300 hover:text-white cursor-pointer"
                          aria-label="Diminuir"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="min-w-[28px] text-center font-mono text-xs font-semibold tabular-nums text-white">
                          {quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(product.id, quantity + 1)}
                          className="flex h-8 w-8 items-center justify-center text-zinc-300 hover:text-white cursor-pointer"
                          aria-label="Aumentar"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>

                      <p className="font-mono text-sm font-semibold tabular-nums text-white">
                        {formatBRL(product.price * quantity)}
                      </p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-white/10 bg-[#111318] p-5">
            <div className="flex items-center justify-between text-sm">
              <span className="text-zinc-400">Total estimado</span>
              <span className="font-mono text-xl font-bold tabular-nums text-white">
                {formatBRL(subtotal)}
              </span>
            </div>
            <p className="mt-1 text-xs text-zinc-500">
              Sem pagamento online: o fechamento e a forma de pagamento são combinados diretamente pelo WhatsApp da Smart.
            </p>

            <div className="mt-4 flex flex-col gap-2.5">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-lg bg-[#6CF600] px-4 py-3 text-sm font-bold text-[#090A0C] transition-colors hover:bg-[#7EFF1F]"
              >
                <MessageCircle className="h-4 w-4 shrink-0" />
                <span>Enviar Pedido no WhatsApp</span>
              </a>

              <button
                type="button"
                onClick={onClearCart}
                className="min-h-[38px] w-full rounded-lg border border-white/10 px-4 py-2 text-xs font-medium text-zinc-400 transition-colors hover:border-white/20 hover:text-white cursor-pointer"
              >
                Limpar Carrinho
              </button>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
};

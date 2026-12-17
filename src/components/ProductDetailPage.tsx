import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, MessageCircle, Minus, Plus, ShoppingBag } from 'lucide-react';
import type { Product, StoreSettings } from '../types/store';
import { buildSingleProductMessage, buildWhatsappUrl, formatBRL } from '../utils/whatsapp';
import { ProductImage } from './ProductImage';

interface ProductDetailPageProps {
  product: Product;
  allProducts: Product[];
  settings: StoreSettings;
  onBackToCatalog: () => void;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, quantity: number) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  product,
  allProducts,
  settings,
  onBackToCatalog,
  onSelectProduct,
  onAddToCart,
}) => {
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setQuantity(1);
    setAdded(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [product.id]);

  const relatedProducts = useMemo(() => {
    const visible = allProducts.filter((p) => p.visible && p.id !== product.id);
    const sameCategory = visible.filter((p) => p.category === product.category);
    const others = visible.filter((p) => p.category !== product.category);
    return [...sameCategory, ...others].slice(0, 4);
  }, [allProducts, product.id, product.category]);

  const whatsappHref = buildWhatsappUrl(
    settings.whatsapp,
    buildSingleProductMessage(product, quantity),
  );

  const handleAdd = () => {
    onAddToCart(product, quantity);
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  const specsRows: Array<{ label: string; value: string }> = [
    { label: 'Armazenamento', value: product.specs.storage },
    { label: 'Memória RAM', value: product.specs.ram },
    { label: 'Processador', value: product.specs.processor },
    { label: 'Tela', value: product.specs.screen },
    { label: 'Câmera / Vídeo', value: product.specs.camera },
    { label: 'Bateria / Energia', value: product.specs.battery },
    { label: 'Cor', value: product.specs.color },
    { label: 'Garantia', value: product.specs.warranty },
    { label: 'Itens Inclusos', value: product.specs.includedItems },
  ];

  return (
    <main className="min-h-screen bg-[#090A0C] pb-20 pt-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Top Back Navigation */}
        <div className="mb-8 flex items-center justify-between gap-4 border-b border-white/10 pb-5">
          <button
            type="button"
            onClick={onBackToCatalog}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-white/15 bg-[#111318] px-4 py-2 text-sm font-semibold text-white transition-colors hover:border-[#6CF600] hover:text-[#6CF600] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4 shrink-0" />
            <span>Voltar ao Catálogo</span>
          </button>

          <p className="hidden text-xs text-zinc-400 sm:block">
            Catálogo <span aria-hidden="true">/</span> {product.category}{' '}
            <span aria-hidden="true">/</span> <span className="text-zinc-200">{product.brand}</span>
          </p>
        </div>

        {/* Main Full-Page Contiguous Purchase Module */}
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
          {/* Left: Large Studio Gallery */}
          <div className="lg:col-span-6 lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-xl border border-white/10 bg-[#111318]">
              <div className="aspect-[4/3] w-full bg-[#0D0F13]">
                <ProductImage
                  src={product.imageUrl}
                  alt={product.name}
                  category={product.category}
                  className="h-full w-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Right: Purchase & Info Module */}
          <div className="space-y-7 lg:col-span-6">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                <span className="font-semibold text-zinc-200">{product.brand}</span>
                <span aria-hidden="true">·</span>
                <span>{product.category}</span>
                <span aria-hidden="true">·</span>
                <span>Condição: {product.condition}</span>
                <span aria-hidden="true">·</span>
                <span className={product.inStock ? 'font-semibold text-[#6CF600]' : 'font-semibold text-amber-400'}>
                  {product.inStock ? 'Disponível em estoque' : 'Disponível sob consulta'}
                </span>
              </div>

              <h1
                className="mt-3 font-display text-3xl font-bold tracking-tight text-white sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                {product.name}
              </h1>

              <div className="mt-5 rounded-xl border border-white/10 bg-[#111318] p-5">
                <p className="text-xs font-medium text-zinc-400">Valor na loja</p>
                <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-white sm:text-4xl">
                  {formatBRL(product.price)}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                  Até 3x sem juros no cartão (compras a partir de R$ 100) ou parcelamento em até 21x na maquininha. Descontos especiais no Pix ou dinheiro presencial.
                </p>
              </div>
            </div>

            {/* Quantity Selector & Primary Actions */}
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-zinc-300">Quantidade</span>
                <div className="inline-flex items-center rounded-lg border border-white/15 bg-[#111318]">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="flex h-11 w-11 items-center justify-center text-zinc-300 hover:text-white cursor-pointer"
                    aria-label="Diminuir quantidade"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="min-w-[44px] text-center font-mono text-sm font-semibold tabular-nums text-white">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(20, q + 1))}
                    className="flex h-11 w-11 items-center justify-center text-zinc-300 hover:text-white cursor-pointer"
                    aria-label="Aumentar quantidade"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={handleAdd}
                  className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg border px-5 py-3 text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    added
                      ? 'border-[#6CF600] bg-[#6CF600]/15 text-[#6CF600]'
                      : 'border-white/15 bg-[#111318] text-white hover:border-[#6CF600] hover:text-[#6CF600]'
                  }`}
                >
                  {added ? (
                    <>
                      <Check className="h-4 w-4 shrink-0" />
                      <span>Adicionado ao Carrinho</span>
                    </>
                  ) : (
                    <>
                      <ShoppingBag className="h-4 w-4 shrink-0" />
                      <span>+ Carrinho</span>
                    </>
                  )}
                </button>

                <a
                  href={whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-lg bg-[#6CF600] px-5 py-3 text-sm font-bold text-[#090A0C] transition-colors hover:bg-[#7EFF1F] whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  <span>Comprar no WhatsApp</span>
                </a>
              </div>
            </div>

            {/* Complete Description */}
            <div className="border-t border-white/10 pt-6">
              <h2 className="font-display text-lg font-semibold text-white">Descrição Completa</h2>
              <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-zinc-300">
                {product.description || 'Consulte nossa equipe para mais detalhes sobre este item.'}
              </p>
            </div>

            {/* Organized Technical Specifications Table */}
            <div className="border-t border-white/10 pt-6">
              <h2 className="font-display text-lg font-semibold text-white">Ficha Técnica</h2>
              <div className="mt-3 overflow-hidden rounded-xl border border-white/10 bg-[#111318]">
                <table className="w-full border-collapse text-left text-sm">
                  <tbody className="divide-y divide-white/10">
                    {specsRows.map((row) => (
                      <tr key={row.label} className="transition-colors hover:bg-white/[0.02]">
                        <th
                          scope="row"
                          className="w-2/5 px-4 py-3 text-xs font-medium text-zinc-400 sm:w-1/3"
                        >
                          {row.label}
                        </th>
                        <td className="px-4 py-3 text-sm font-medium text-zinc-100">
                          {row.value || 'Não especificado'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-16 border-t border-white/10 pt-12">
            <h2 className="font-display text-2xl font-bold text-white">Produtos Relacionados</h2>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {relatedProducts.map((item) => (
                <article
                  key={item.id}
                  className="group overflow-hidden rounded-xl border border-white/10 bg-[#111318] transition-transform duration-200 hover:-translate-y-0.5"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProduct(item)}
                    className="block w-full text-left cursor-pointer"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden bg-[#0D0F13]">
                      <ProductImage
                        src={item.imageUrl}
                        alt={item.name}
                        category={item.category}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    </div>
                    <div className="p-3 sm:p-4">
                      <p className="truncate text-[11px] text-zinc-400 sm:text-xs">
                        {item.brand} · {item.condition}
                      </p>
                      <h3 className="mt-1 line-clamp-2 font-display text-sm font-semibold text-white group-hover:text-[#6CF600] sm:text-base">
                        {item.name}
                      </h3>
                      <p className="mt-1.5 font-mono text-base font-semibold tabular-nums text-white sm:text-lg">
                        {formatBRL(item.price)}
                      </p>
                    </div>
                  </button>
                </article>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
};

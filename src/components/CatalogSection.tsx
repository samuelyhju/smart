import React, { useMemo, useState } from 'react';
import { MessageCircle, Plus, Search } from 'lucide-react';
import type { Product, ProductCategory, ProductCondition, StoreSettings } from '../types/store';
import { buildSingleProductMessage, buildWhatsappUrl, formatBRL } from '../utils/whatsapp';
import { ProductImage } from './ProductImage';

interface CatalogSectionProps {
  products: Product[];
  settings: StoreSettings;
  loading: boolean;
  onSelectProduct: (product: Product) => void;
  onAddToCart: (product: Product, quantity?: number) => void;
}

const CATEGORIES: Array<'Todos' | ProductCategory> = [
  'Todos',
  'Celulares',
  'Notebooks',
  'PCs',
  'Tablets',
  'Acessórios',
];

const CONDITIONS: Array<'Todas' | ProductCondition> = ['Todas', 'Novo', 'Seminovo'];

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  products,
  settings,
  loading,
  onSelectProduct,
  onAddToCart,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'Todos' | ProductCategory>('Todos');
  const [selectedCondition, setSelectedCondition] = useState<'Todas' | ProductCondition>('Todas');
  const [addedFeedbackId, setAddedFeedbackId] = useState<string | null>(null);

  const visibleProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return products
      .filter((p) => p.visible)
      .filter((p) => selectedCategory === 'Todos' || p.category === selectedCategory)
      .filter((p) => selectedCondition === 'Todas' || p.condition === selectedCondition)
      .filter((p) => {
        if (!query) return true;
        const searchable = [
          p.name,
          p.brand,
          p.category,
          p.condition,
          p.specs.storage,
          p.specs.ram,
          p.specs.processor,
          p.specs.screen,
        ]
          .join(' ')
          .toLowerCase();
        return searchable.includes(query);
      })
      .sort((a, b) => Number(b.featured) - Number(a.featured));
  }, [products, searchTerm, selectedCategory, selectedCondition]);

  const handleQuickAdd = (product: Product) => {
    onAddToCart(product, 1);
    setAddedFeedbackId(product.id);
    window.setTimeout(() => {
      setAddedFeedbackId((curr) => (curr === product.id ? null : curr));
    }, 1200);
  };

  return (
    <section id="catalogo" className="border-b border-white/10 bg-[#090A0C] py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <h2 className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl">
              Catálogo de Produtos
            </h2>
            <p className="max-w-2xl text-sm text-zinc-400 sm:text-base">
              Consulte aparelhos e equipamentos disponíveis na loja. Adicione vários itens ao carrinho ou fale direto com um atendente no WhatsApp.
            </p>
          </div>

          <p className="text-xs font-mono tabular-nums text-zinc-400">
            {visibleProducts.length} {visibleProducts.length === 1 ? 'produto encontrado' : 'produtos encontrados'}
          </p>
        </div>

        {/* Search & Filter Controls */}
        <div className="mt-8 flex flex-col gap-4 rounded-xl border border-white/10 bg-[#111318] p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Buscar modelo, marca ou especificação..."
              aria-label="Buscar produtos"
              className="h-11 w-full rounded-lg border border-white/10 bg-[#090A0C] pl-10 pr-4 text-sm text-white placeholder:text-zinc-500 focus:border-[#6CF600] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Category filter buttons */}
            <div className="flex flex-wrap items-center gap-1 rounded-lg bg-[#090A0C] p-1 border border-white/10">
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`min-h-[34px] rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#6CF600] text-[#090A0C]'
                        : 'text-zinc-300 hover:text-white'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            {/* Condition filter buttons */}
            <div className="flex items-center gap-1 rounded-lg bg-[#090A0C] p-1 border border-white/10">
              {CONDITIONS.map((condition) => {
                const active = selectedCondition === condition;
                return (
                  <button
                    key={condition}
                    type="button"
                    onClick={() => setSelectedCondition(condition)}
                    className={`min-h-[34px] rounded-md px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-white text-[#090A0C]'
                        : 'text-zinc-300 hover:text-white'
                    }`}
                  >
                    {condition}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Loading state */}
        {loading && products.length === 0 ? (
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="h-[380px] animate-pulse rounded-xl border border-white/10 bg-[#111318] sm:h-[420px]"
              />
            ))}
          </div>
        ) : visibleProducts.length === 0 ? (
          <div className="mt-8 rounded-xl border border-white/10 bg-[#111318] p-10 text-center">
            <p className="text-base font-semibold text-white">
              Nenhum produto corresponde aos filtros selecionados.
            </p>
            <p className="mt-1 text-sm text-zinc-400">
              Tente limpar a busca ou selecionar outra categoria.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchTerm('');
                setSelectedCategory('Todos');
                setSelectedCondition('Todas');
              }}
              className="mt-5 inline-flex min-h-[40px] items-center rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold text-white hover:border-[#6CF600] hover:text-[#6CF600] cursor-pointer"
            >
              Limpar filtros
            </button>
          </div>
        ) : (
          <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
            {visibleProducts.map((product) => {
              const directWaHref = buildWhatsappUrl(
                settings.whatsapp,
                buildSingleProductMessage(product, 1),
              );
              const isAdded = addedFeedbackId === product.id;

              return (
                <article
                  key={product.id}
                  className="group flex flex-col overflow-hidden rounded-xl border border-white/10 bg-[#111318] transition-transform duration-200 hover:-translate-y-0.5 hover:border-white/20"
                >
                  {/* Image Link to Full-Screen Product Page */}
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-[#0D0F13] text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6CF600] cursor-pointer"
                  >
                    <ProductImage
                      src={product.imageUrl}
                      alt={product.name}
                      category={product.category}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                    />
                  </button>

                  <div className="flex flex-1 flex-col justify-between p-3 sm:p-4">
                    <div>
                      {/* Clean unboxed metadata row */}
                      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-0.5 text-[11px] text-zinc-400 sm:text-xs">
                        <div className="flex items-center gap-1 truncate">
                          <span className="font-medium text-zinc-300">{product.brand}</span>
                          <span aria-hidden="true">·</span>
                          <span>{product.condition}</span>
                        </div>
                        <span
                          className={`shrink-0 font-medium ${
                            product.inStock ? 'text-[#6CF600]' : 'text-amber-400'
                          }`}
                        >
                          {product.inStock ? 'Em estoque' : 'Sob consulta'}
                        </span>
                      </div>

                      {/* Product Title */}
                      <h3 className="mt-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectProduct(product)}
                          className="line-clamp-2 text-left font-display text-sm font-semibold leading-snug text-white transition-colors hover:text-[#6CF600] focus-visible:outline-none focus-visible:underline sm:text-base cursor-pointer"
                        >
                          {product.name}
                        </button>
                      </h3>

                      {/* Price */}
                      <p className="mt-1.5 font-mono text-base font-semibold tabular-nums text-white sm:text-lg">
                        {formatBRL(product.price)}
                      </p>

                      {/* Technical Specs Summary */}
                      <dl className="mt-3 grid grid-cols-1 gap-x-2.5 gap-y-1.5 border-t border-white/10 pt-2.5 text-[11px] sm:grid-cols-2 sm:text-xs">
                        <div className="min-w-0">
                          <dt className="text-zinc-500">Armazenamento</dt>
                          <dd className="truncate font-medium text-zinc-200">{product.specs.storage || '—'}</dd>
                        </div>
                        <div className="min-w-0">
                          <dt className="text-zinc-500">Memória RAM</dt>
                          <dd className="truncate font-medium text-zinc-200">{product.specs.ram || '—'}</dd>
                        </div>
                        <div className="min-w-0">
                          <dt className="text-zinc-500">Processador</dt>
                          <dd className="truncate font-medium text-zinc-200">{product.specs.processor || '—'}</dd>
                        </div>
                        <div className="min-w-0">
                          <dt className="text-zinc-500">Tela</dt>
                          <dd className="truncate font-medium text-zinc-200">{product.specs.screen || '—'}</dd>
                        </div>
                      </dl>
                    </div>

                    {/* Two purchase paths (Add to Cart + Direct WhatsApp) */}
                    <div className="mt-3.5 grid grid-cols-1 gap-2 pt-1 sm:mt-4 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() => handleQuickAdd(product)}
                        className={`inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isAdded
                            ? 'border-[#6CF600] bg-[#6CF600]/15 text-[#6CF600]'
                            : 'border-white/15 bg-[#090A0C] text-white hover:border-[#6CF600] hover:text-[#6CF600]'
                        }`}
                      >
                        <Plus className="h-3.5 w-3.5 shrink-0" />
                        <span>{isAdded ? 'Adicionado' : '+ Carrinho'}</span>
                      </button>

                      <a
                        href={directWaHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[38px] items-center justify-center gap-1 rounded-lg bg-[#6CF600] px-2.5 py-1.5 text-xs font-bold text-[#090A0C] transition-colors hover:bg-[#7EFF1F] whitespace-nowrap shrink-0"
                      >
                        <MessageCircle className="h-3.5 w-3.5 shrink-0" />
                        <span>WhatsApp</span>
                      </a>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};

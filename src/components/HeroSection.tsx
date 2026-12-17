import React from 'react';
import { ArrowRight, MapPin, Wrench } from 'lucide-react';
import type { StoreSettings } from '../types/store';

interface HeroSectionProps {
  settings: StoreSettings;
  onGoToCatalog: () => void;
  onGoToAssistance: () => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({
  settings,
  onGoToCatalog,
  onGoToAssistance,
}) => {
  return (
    <section id="inicio" className="smart-poly-bg border-b border-white/10">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          {/* Left Column: Value Proposition & Primary CTAs */}
          <div className="flex flex-col justify-between gap-8 lg:col-span-7">
            <div className="space-y-5">
              <p className="flex items-center gap-2 text-xs font-medium tracking-wide text-zinc-400">
                <MapPin className="h-3.5 w-3.5 text-[#6CF600] shrink-0" />
                <span>{settings.address}</span>
              </p>

              <h1
                className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-[3.25rem] lg:leading-[1.08]"
                style={{ textWrap: 'balance' }}
              >
                Celulares, informática e{' '}
                <span className="text-[#6CF600]">assistência técnica</span> de confiança em Porto Nacional.
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-zinc-300 sm:text-lg">
                Líder na venda de iPhones e Xiaomi na região, além de notebooks, PCs sob medida,
                tablets e acessórios originais. Bancada especializada para reparo rápido com peças de qualidade e garantia real.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onGoToCatalog}
                className="inline-flex min-h-[46px] items-center gap-2.5 rounded-lg bg-[#6CF600] px-6 py-3 text-sm font-bold text-[#090A0C] transition-colors hover:bg-[#7EFF1F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Explorar Catálogo</span>
                <ArrowRight className="h-4 w-4 shrink-0" />
              </button>

              <button
                type="button"
                onClick={onGoToAssistance}
                className="inline-flex min-h-[46px] items-center gap-2.5 rounded-lg border border-white/15 bg-[#12141A] px-6 py-3 text-sm font-semibold text-white transition-colors hover:border-[#6CF600]/60 hover:text-[#6CF600] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#6CF600] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Wrench className="h-4 w-4 shrink-0" />
                <span>Solicitar Assistência</span>
              </button>
            </div>

            {/* Subtle inline store facts */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-white/10 pt-5 text-xs text-zinc-400">
              <span>{settings.hoursWeekdays}</span>
              <span aria-hidden="true">·</span>
              <span>{settings.hoursSaturday}</span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-zinc-200">{settings.hoursNote}</span>
            </div>
          </div>

          {/* Right Column: Real Storefront Facade Photo (Cropped directly from attached store photo) */}
          <div className="lg:col-span-5">
            <div className="relative h-full min-h-[340px] overflow-hidden rounded-xl border border-white/10 bg-[#12141A]">
              <img
                src="/src/assets/images/smart_fachada_hd_1797548299686.jpg"
                alt="Fachada oficial da loja Smart na Praça do Centenário, Porto Nacional - TO"
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover object-center lg:max-h-[480px]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090A0C]/90 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs font-medium text-[#6CF600]">Loja Física · Centro</p>
                  <p className="text-sm font-semibold text-white">
                    Praça do Centenário, nº 642 · {settings.addressComplement}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-column Highlights & Payment Bar below the Hero Split */}
        <div className="mt-10 grid grid-cols-1 gap-4 border-t border-white/10 pt-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-white/10 bg-[#111318] p-5">
            <p className="text-sm font-semibold text-white">iPhones, Xiaomi e Informática</p>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">
              Aparelhos novos lacrados e seminovos revisados em 28 pontos técnicos.
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#111318] p-5">
            <p className="text-sm font-semibold text-white">Até 3x sem juros</p>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">
              Parcelamento sem juros no crédito em compras a partir de R$ 100,00.
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#111318] p-5">
            <p className="text-sm font-semibold text-white">Parcelamos em até 21x</p>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">
              Condições flexíveis no cartão, além de Pix, débito e dinheiro.
            </p>
          </div>
          <div className="rounded-xl border border-white/10 bg-[#111318] p-5">
            <p className="text-sm font-semibold text-white">Laboratório Especializado</p>
            <p className="mt-1 text-xs leading-relaxed text-zinc-400">
              Troca de tela, bateria, placa, formatação e upgrades com garantia.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

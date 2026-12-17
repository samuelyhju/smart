import React from 'react';
import { Clock, ExternalLink, MapPin, MessageCircle, Phone } from 'lucide-react';
import type { StoreSettings } from '../types/store';
import { buildGoogleMapsUrl, buildWhatsappUrl } from '../utils/whatsapp';

interface AboutLocationSectionProps {
  settings: StoreSettings;
}

export const AboutLocationSection: React.FC<AboutLocationSectionProps> = ({ settings }) => {
  const mapsUrl = buildGoogleMapsUrl(settings.mapsQuery);
  const directWhatsapp = buildWhatsappUrl(
    settings.whatsapp,
    'Olá, equipe Smart! Gostaria de falar com um atendente.',
  );

  return (
    <section id="localizacao" className="border-b border-white/10 bg-[#090A0C] py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          {/* Left: Story & Differentiators */}
          <div className="space-y-6 lg:col-span-6">
            <div className="space-y-3">
              <h2
                className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                Sobre a {settings.companyName}
              </h2>
              <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
                Localizada no coração de Porto Nacional, a Smart nasceu para reunir em um só lugar venda de smartphones Apple e Xiaomi, computadores, acessórios selecionados e uma assistência técnica especializada em que você pode confiar.
              </p>
              <p className="text-sm leading-relaxed text-zinc-400">
                Nosso compromisso é entregar o menor preço justo da região aliado a atendimento transparente, aparelhos conferidos item por item e suporte pós-venda presencial sem fechamento para o almoço.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 border-t border-white/10 pt-6 sm:grid-cols-2">
              <div className="rounded-xl border border-white/10 bg-[#111318] p-4">
                <p className="text-sm font-semibold text-white">Procedência e Garantia</p>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  Todos os aparelhos passam por inspeção técnica antes da vitrine, com garantia clara na loja.
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-[#111318] p-4">
                <p className="text-sm font-semibold text-white">Sem Fechar no Almoço</p>
                <p className="mt-1 text-xs leading-relaxed text-zinc-400">
                  Atendimento contínuo de segunda a sexta para você resolver tudo no intervalo do trabalho.
                </p>
              </div>
            </div>
          </div>

          {/* Right: Address, Hours, Contact & Google Maps Button */}
          <div className="lg:col-span-6">
            <div className="flex h-full flex-col justify-between rounded-xl border border-white/10 bg-[#111318] p-6 sm:p-8">
              <div className="space-y-6">
                <div className="flex items-start gap-3.5">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-[#6CF600]" />
                  <div>
                    <h3 className="text-sm font-semibold text-white">Endereço da Loja</h3>
                    <p className="mt-1 text-sm leading-relaxed text-zinc-300">{settings.address}</p>
                    {settings.addressComplement && (
                      <p className="mt-0.5 text-xs font-medium text-[#6CF600]">
                        {settings.addressComplement}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3.5 border-t border-white/10 pt-5">
                  <Clock className="mt-0.5 h-5 w-5 shrink-0 text-[#6CF600]" />
                  <div>
                    <h3 className="text-sm font-semibold text-white">Horário de Funcionamento</h3>
                    <p className="mt-1 text-sm text-zinc-300">{settings.hoursWeekdays}</p>
                    <p className="text-sm text-zinc-300">{settings.hoursSaturday}</p>
                    {settings.hoursNote && (
                      <p className="mt-1 text-xs font-semibold text-[#6CF600]">
                        {settings.hoursNote}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex items-start gap-3.5 border-t border-white/10 pt-5">
                  <Phone className="mt-0.5 h-5 w-5 shrink-0 text-[#6CF600]" />
                  <div className="space-y-1">
                    <h3 className="text-sm font-semibold text-white">Canais de Atendimento</h3>
                    <p className="font-mono text-sm tabular-nums text-zinc-300">
                      WhatsApp: {settings.whatsapp}
                    </p>
                    {settings.phone && (
                      <p className="font-mono text-sm tabular-nums text-zinc-400">
                        Telefone: {settings.phone}
                      </p>
                    )}
                    {settings.instagram && (
                      <p className="text-sm text-zinc-300">Instagram: {settings.instagram}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <a
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg bg-[#6CF600] px-4 py-3 text-sm font-bold text-[#090A0C] transition-colors hover:bg-[#7EFF1F] whitespace-nowrap shrink-0"
                >
                  <ExternalLink className="h-4 w-4 shrink-0" />
                  <span>Abrir Rota no Maps</span>
                </a>

                <a
                  href={directWhatsapp}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border border-white/15 bg-[#090A0C] px-4 py-3 text-sm font-semibold text-white transition-colors hover:border-[#6CF600] hover:text-[#6CF600] whitespace-nowrap shrink-0"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  <span>Chamar no WhatsApp</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

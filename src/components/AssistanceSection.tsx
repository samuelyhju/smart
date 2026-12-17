import React, { useRef, useState } from 'react';
import { CheckCircle2, MessageCircle, Wrench } from 'lucide-react';
import type { StoreSettings } from '../types/store';
import { buildAssistanceMessage, buildWhatsappUrl } from '../utils/whatsapp';

interface AssistanceSectionProps {
  settings: StoreSettings;
}

const DEVICE_TYPES = [
  'Celular / Smartphone',
  'Notebook',
  'PC / Desktop',
  'Tablet',
  'Outro eletrônico',
];

export const AssistanceSection: React.FC<AssistanceSectionProps> = ({ settings }) => {
  const [customerName, setCustomerName] = useState('');
  const [deviceType, setDeviceType] = useState(DEVICE_TYPES[0]);
  const [brandModel, setBrandModel] = useState('');
  const [issueDescription, setIssueDescription] = useState('');
  const [submittedUrl, setSubmittedUrl] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const hiddenLinkRef = useRef<HTMLAnchorElement | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!customerName.trim() || !brandModel.trim() || !issueDescription.trim()) {
      setErrorMsg('Preencha seu nome, a marca/modelo e a descrição do defeito para continuar.');
      return;
    }

    const message = buildAssistanceMessage({
      customerName,
      deviceType,
      brandModel,
      issueDescription,
    });
    const url = buildWhatsappUrl(settings.whatsapp, message);
    setSubmittedUrl(url);

    // Programmatic anchor click avoids window.open restrictions inside iframes
    window.setTimeout(() => {
      hiddenLinkRef.current?.click();
    }, 60);
  };

  return (
    <section id="assistencia" className="border-b border-white/10 bg-[#0C0E12] py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-12">
          {/* Left Column: Real Store Interior & Service Summary */}
          <div className="flex flex-col justify-between gap-6 lg:col-span-5">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wide text-[#6CF600]">
                <Wrench className="h-4 w-4 shrink-0" />
                <span>Laboratório Técnico Especializado</span>
              </div>

              <h2
                className="font-display text-3xl font-bold tracking-tight text-white sm:text-4xl"
                style={{ textWrap: 'balance' }}
              >
                Assistência Técnica para Celulares, Notebooks e PCs
              </h2>

              <p className="text-sm leading-relaxed text-zinc-300 sm:text-base">
                Referência em diagnóstico preciso e reparos avançados em Porto Nacional. Atendemos Apple, Xiaomi, Samsung, Motorola e informática completa com transparência e garantia.
              </p>

              <ul className="space-y-2.5 border-t border-white/10 pt-4 text-sm text-zinc-300">
                <li>• Troca de tela, bateria, conector de carga e vidro traseiro</li>
                <li>• Reparo especializado em placas e recuperação de aparelhos molhados</li>
                <li>• Formatação, limpeza preventiva, SSD e upgrade de memória em notebooks e PCs</li>
              </ul>
            </div>

            <div className="overflow-hidden rounded-xl border border-white/10 bg-[#111318]">
              <img
                src="/assets/smart-interior.png"
                alt="Interior e balcão de atendimento da loja Smart em Porto Nacional"
                referrerPolicy="no-referrer"
                className="h-48 w-full object-cover sm:h-56"
              />
              <div className="px-4 py-3 text-xs text-zinc-400">
                Atendimento presencial na {settings.address} · {settings.hoursNote}
              </div>
            </div>
          </div>

          {/* Right Column: Structured Technical Assistance Form */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="flex h-full flex-col justify-between rounded-xl border border-white/10 bg-[#111318] p-6 sm:p-8"
            >
              <div className="space-y-5">
                <div>
                  <h3 className="font-display text-xl font-bold text-white">
                    Solicitar Orçamento no WhatsApp
                  </h3>
                  <p className="mt-1 text-sm text-zinc-400">
                    Informe os dados do seu aparelho para gerar o atendimento técnico direto com nossa bancada.
                  </p>
                </div>

                {errorMsg && (
                  <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-4 py-3 text-xs font-medium text-red-200">
                    {errorMsg}
                  </div>
                )}

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="assist-name" className="mb-1.5 block text-xs font-semibold text-zinc-300">
                      Seu nome
                    </label>
                    <input
                      id="assist-name"
                      type="text"
                      required
                      maxLength={100}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Ex: Maria Clara Silva"
                      className="h-11 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#6CF600] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label htmlFor="assist-type" className="mb-1.5 block text-xs font-semibold text-zinc-300">
                      Aparelho
                    </label>
                    <select
                      id="assist-type"
                      value={deviceType}
                      onChange={(e) => setDeviceType(e.target.value)}
                      className="h-11 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3.5 text-sm text-white focus:border-[#6CF600] focus:outline-none"
                    >
                      {DEVICE_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="assist-model" className="mb-1.5 block text-xs font-semibold text-zinc-300">
                    Marca e modelo
                  </label>
                  <input
                    id="assist-model"
                    type="text"
                    required
                    maxLength={120}
                    value={brandModel}
                    onChange={(e) => setBrandModel(e.target.value)}
                    placeholder="Ex: iPhone 13 Pro, Redmi Note 13, Notebook Dell i5..."
                    className="h-11 w-full rounded-lg border border-white/15 bg-[#090A0C] px-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#6CF600] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="assist-issue" className="mb-1.5 block text-xs font-semibold text-zinc-300">
                    Descrição do defeito ou serviço desejado
                  </label>
                  <textarea
                    id="assist-issue"
                    required
                    rows={4}
                    maxLength={600}
                    value={issueDescription}
                    onChange={(e) => setIssueDescription(e.target.value)}
                    placeholder="Ex: Tela trincada após queda, bateria descarregando rápido, notebook lento precisando de SSD..."
                    className="w-full rounded-lg border border-white/15 bg-[#090A0C] p-3.5 text-sm text-white placeholder:text-zinc-500 focus:border-[#6CF600] focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <button
                  type="submit"
                  className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#6CF600] px-5 py-3 text-sm font-bold text-[#090A0C] transition-colors hover:bg-[#7EFF1F] cursor-pointer"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  <span>Enviar para Assistência no WhatsApp</span>
                </button>

                {submittedUrl && (
                  <div className="flex flex-col gap-2 rounded-lg border border-[#6CF600]/40 bg-[#6CF600]/10 p-3.5 text-xs text-zinc-200 sm:flex-row sm:items-center sm:justify-between">
                    <span className="flex items-center gap-2 font-medium text-[#6CF600]">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span>Mensagem estruturada pronta para envio.</span>
                    </span>
                    <a
                      ref={hiddenLinkRef}
                      href={submittedUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 font-bold text-white underline underline-offset-4 hover:text-[#6CF600]"
                    >
                      Abrir WhatsApp agora
                    </a>
                  </div>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};

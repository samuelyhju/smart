import React from 'react';
import type { StoreSettings } from '../types/store';
import { SmartLogo } from './SmartLogo';

interface FooterProps {
  settings: StoreSettings;
  onNavigateSection: (sectionId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ settings, onNavigateSection }) => {
  const year = new Date().getFullYear();

  return (
    <footer className="bg-[#07080A] py-10 text-sm text-zinc-400">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-8 border-b border-white/10 pb-8 md:flex-row md:items-center">
          <div className="space-y-2">
            <SmartLogo size="sm" />
            <p className="max-w-md text-xs leading-relaxed text-zinc-400">
              {settings.address} · {settings.hoursWeekdays} · {settings.hoursSaturday}
            </p>
          </div>

          <nav className="flex flex-wrap items-center gap-6 text-xs font-medium text-zinc-300" aria-label="Links do rodapé">
            <a
              href="#inicio"
              onClick={(e) => {
                e.preventDefault();
                onNavigateSection('inicio');
              }}
              className="hover:text-[#6CF600]"
            >
              Início
            </a>
            <a
              href="#catalogo"
              onClick={(e) => {
                e.preventDefault();
                onNavigateSection('catalogo');
              }}
              className="hover:text-[#6CF600]"
            >
              Catálogo
            </a>
            <a
              href="#assistencia"
              onClick={(e) => {
                e.preventDefault();
                onNavigateSection('assistencia');
              }}
              className="hover:text-[#6CF600]"
            >
              Assistência Técnica
            </a>
            <a
              href="#localizacao"
              onClick={(e) => {
                e.preventDefault();
                onNavigateSection('localizacao');
              }}
              className="hover:text-[#6CF600]"
            >
              Localização
            </a>
          </nav>
        </div>

        <div className="mt-6 flex flex-col justify-between gap-3 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>
            © {year} {settings.companyName}. Celulares, Informática e Assistência Técnica Especializada.
          </p>
          <p>{settings.instagram}</p>
        </div>
      </div>
    </footer>
  );
};

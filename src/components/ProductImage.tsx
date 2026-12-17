import React, { useState } from 'react';
import { Laptop, Monitor, Smartphone, Tablet, Headphones } from 'lucide-react';
import type { ProductCategory } from '../types/store';

interface ProductImageProps {
  src: string;
  alt: string;
  category?: ProductCategory;
  className?: string;
}

export const ProductImage: React.FC<ProductImageProps> = ({
  src,
  alt,
  category = 'Celulares',
  className = 'h-full w-full object-cover',
}) => {
  const [hasError, setHasError] = useState(false);

  const renderFallbackIcon = () => {
    switch (category) {
      case 'Notebooks':
        return <Laptop className="h-10 w-10 text-[#6CF600]/80" />;
      case 'PCs':
        return <Monitor className="h-10 w-10 text-[#6CF600]/80" />;
      case 'Tablets':
        return <Tablet className="h-10 w-10 text-[#6CF600]/80" />;
      case 'Acessórios':
        return <Headphones className="h-10 w-10 text-[#6CF600]/80" />;
      default:
        return <Smartphone className="h-10 w-10 text-[#6CF600]/80" />;
    }
  };

  if (!src || hasError) {
    return (
      <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#14171D] to-[#0B0C0F] p-6 text-center">
        {renderFallbackIcon()}
        <span className="max-w-[180px] truncate text-xs font-medium text-zinc-400">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      className={className}
    />
  );
};

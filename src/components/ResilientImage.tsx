import { CSSProperties, useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
  style?: CSSProperties;
  fallbackTitle?: string;
  loading?: 'lazy' | 'eager';
  onClick?: () => void;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  style,
  fallbackTitle,
  loading = 'lazy',
  onClick,
}: ResilientImageProps) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#F0F2F6] to-[#E1E6EF] dark:from-[#11161F] dark:to-[#090C10] text-[var(--text-secondary)] p-6 text-center ${className}`}
      >
        <ImageIcon className="w-7 h-7 opacity-60" aria-hidden="true" />
        <span className="text-xs font-medium tracking-tight max-w-[18ch]">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setHasError(true)}
      onClick={onClick}
      style={style}
      className={className}
    />
  );
}

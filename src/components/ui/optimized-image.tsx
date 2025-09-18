import React, { useState } from 'react';

interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  style?: React.CSSProperties;
  loading?: 'eager' | 'lazy';
  fallbackSrc?: string;
  objectFit?: 'contain' | 'cover' | 'fill' | 'scale-down' | 'none';
  objectPosition?: string;
  onError?: (e: React.SyntheticEvent<HTMLImageElement>) => void;
}

export const OptimizedImage: React.FC<OptimizedImageProps> = ({
  src,
  alt,
  className = '',
  style = {},
  loading = 'lazy',
  fallbackSrc = '/av_logo.svg',
  objectFit = 'contain',
  objectPosition = 'center',
  onError,
  ...props
}) => {
  const [imageError, setImageError] = useState(false);

  const handleError = (e: React.SyntheticEvent<HTMLImageElement>) => {
    if (!imageError) {
      setImageError(true);
      const target = e.target as HTMLImageElement;
      target.src = fallbackSrc;
      target.className = `${className} opacity-50`;
    }
    onError?.(e);
  };

  const optimizedStyle: React.CSSProperties = {
    imageRendering: src.endsWith('.svg') ? 'crisp-edges' : 'high-quality',
    objectFit,
    objectPosition,
    maxWidth: '100%',
    maxHeight: '100%',
    ...style,
  };

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      style={optimizedStyle}
      loading={loading}
      onError={handleError}
      {...props}
    />
  );
};

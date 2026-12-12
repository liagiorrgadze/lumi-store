import { useState } from 'react';
import { ImageOff } from 'lucide-react';

interface ResilientImageProps {
  src: string;
  alt: string;
  className?: string;
}

const bundledImages = import.meta.glob('../assets/images/*', {
  eager: true,
  import: 'default',
}) as Record<string, string>;

const imageByFilename = new Map<string, string>();
for (const [path, url] of Object.entries(bundledImages)) {
  const filename = path.split('/').pop();
  if (filename && typeof url === 'string') {
    imageByFilename.set(filename, url);
  }
}

function resolveImageSrc(src: string): string {
  if (!src) return '';
  if (
    src.startsWith('http://') ||
    src.startsWith('https://') ||
    src.startsWith('data:') ||
    src.startsWith('blob:')
  ) {
    return src;
  }

  const cleanPath = src.split('?')[0].split('#')[0];
  const filename = cleanPath.split('/').pop();
  if (filename && imageByFilename.has(filename)) {
    return imageByFilename.get(filename)!;
  }

  return src;
}

export function ResilientImage({ src, alt, className = '' }: ResilientImageProps) {
  const [failed, setFailed] = useState(false);
  const resolvedSrc = resolveImageSrc(src);

  if (failed || !resolvedSrc) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[#F3F1EC] text-[#57534E] p-6 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <ImageOff className="w-6 h-6 mb-2 opacity-50" strokeWidth={1.5} />
        <span className="text-xs font-medium tracking-wide uppercase opacity-75">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={resolvedSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
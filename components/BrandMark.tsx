// Wordmark used in the header/footer. Uses the foundation's official wings logo.
import Link from 'next/link';
import Image from 'next/image';

export function BrandMark({ light = false }: { light?: boolean }) {
  return (
    <Link href="/" className="flex items-center gap-3 group">
      <Image
        src="/logo-icon.png"
        alt="Balkan Vakfı"
        width={42}
        height={35}
        className="shrink-0"
        priority
      />
      <span className="leading-tight">
        <span
          className="block font-display font-semibold text-[15px] tracking-tight"
          style={{ color: light ? '#fff' : 'var(--ink)' }}
        >
          Balkan Vakfı
        </span>
        <span
          className="block text-[11px] font-medium"
          style={{ color: light ? 'rgba(255,255,255,.7)' : 'var(--muted)' }}
        >
          Burs Başvuru Sistemi
        </span>
      </span>
    </Link>
  );
}

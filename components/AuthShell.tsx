import Link from 'next/link';
import { BrandMark } from './BrandMark';

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <main className="min-h-screen flex flex-col band-gold">
      <div className="px-5 py-5">
        <BrandMark />
      </div>
      <div className="flex-1 grid place-items-center px-5 pb-16">
        <div className="w-full max-w-md fade-up">
          <div className="card p-8 sm:p-9">
            <h1 className="font-display font-semibold text-[26px] tracking-tight" style={{ color: 'var(--ink)' }}>
              {title}
            </h1>
            <p className="mt-1.5 text-[14.5px]" style={{ color: 'var(--ink-soft)' }}>
              {subtitle}
            </p>
            <div className="mt-6">{children}</div>
          </div>
          <p className="text-center text-[13px] mt-5" style={{ color: 'var(--muted)' }}>
            <Link href="/" className="hover:underline">Ana sayfaya dön</Link>
          </p>
        </div>
      </div>
    </main>
  );
}

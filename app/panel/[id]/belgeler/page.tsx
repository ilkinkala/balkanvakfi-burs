'use client';

// Official signed documents for a submitted application — the same set the
// mobile app generates with expo-print, rebuilt on demand from the stored form
// data + drawn signature (see components/OfficialDocs.tsx). Works for every
// application, including ones submitted before this page existed. Commission
// downloads via Yazdır → "PDF olarak kaydet".

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { SiteHeader } from '@/components/SiteHeader';
import { IconPrint } from '@/components/icons';
import { OfficialDocs } from '@/components/OfficialDocs';
import {
  getMyProfile, getReviewApplicationById, signedUrl, type ReviewApplication,
} from '@/lib/scholarship';

export default function BelgelerPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [app, setApp] = useState<ReviewApplication | null>(null);
  const [sigUrl, setSigUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [denied, setDenied] = useState(false);

  useEffect(() => {
    (async () => {
      const p = await getMyProfile();
      if (!p) { router.replace(`/giris?next=/panel/${id}/belgeler`); return; }
      if (!p.isAdmin && !p.isCouncilMember) { setDenied(true); setLoading(false); return; }
      const a = await getReviewApplicationById(id);
      setApp(a);
      if (a?.signatureUrl) setSigUrl(await signedUrl(a.signatureUrl, 3600));
      setLoading(false);
    })();
  }, [id, router]);

  if (denied) {
    return (<><SiteHeader /><main className="mx-auto max-w-2xl px-5 py-24 text-center"><h1 className="font-display font-semibold text-[24px]" style={{ color: 'var(--ink)' }}>Erişim yetkiniz yok</h1><Link href="/" className="btn btn-ghost mt-6">Ana sayfaya dön</Link></main></>);
  }
  if (loading) return (<><SiteHeader /><main className="py-24 text-center" style={{ color: 'var(--muted)' }}>Yükleniyor…</main></>);
  if (!app) return (<><SiteHeader /><main className="mx-auto max-w-2xl px-5 py-24 text-center"><p style={{ color: 'var(--muted)' }}>Başvuru bulunamadı.</p><Link href="/panel" className="btn btn-ghost mt-6">Panele dön</Link></main></>);

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-5 py-8 w-full">
        <div className="no-print flex items-center justify-between gap-3 mb-6">
          <Link href={`/panel/${id}`} className="text-[14px] font-medium inline-flex items-center gap-1.5" style={{ color: 'var(--ink-soft)' }}>
            ← Başvuru detayına dön
          </Link>
          <button onClick={() => window.print()} className="btn btn-gold !py-2 !px-3.5 text-[13px]">
            <IconPrint width={15} height={15} /> Yazdır / PDF olarak indir
          </button>
        </div>
        <p className="no-print text-[13px] mb-5" style={{ color: 'var(--muted)' }}>
          {app.fullName} adlı başvuru sahibinin kabul ettiği beyan ve taahhütnameler, başvuru
          sırasında çizdiği imza ile birlikte aşağıda yer alır. Yazdır penceresinde hedef olarak
          &quot;PDF olarak kaydet&quot; seçerek dosya halinde indirebilirsiniz.
        </p>
        <div className="print-area">
          <OfficialDocs app={app} sigUrl={sigUrl} />
        </div>
      </main>
    </>
  );
}

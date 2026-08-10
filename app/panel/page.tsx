'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { SiteHeader } from '@/components/SiteHeader';
import { IconArrowRight, IconClock, IconCheck, IconAlert } from '@/components/icons';
import {
  getReviewApplications, getMyProfile,
  type ReviewApplication, type WebProfile,
} from '@/lib/scholarship';
import { STATUS_LABEL, STATUS_COLOR, type ScholarshipStatus } from '@/lib/scholarship-constants';

const TABS: { key: string; label: string; statuses?: ScholarshipStatus[] }[] = [
  { key: 'pending', label: 'Yeni Başvurular', statuses: ['pending'] },
  { key: 'under_review', label: 'İncelemede', statuses: ['under_review'] },
  { key: 'admin_review', label: 'Yönetim Onayında', statuses: ['admin_review'] },
  { key: 'revision', label: 'Düzeltmede', statuses: ['revision'] },
  { key: 'decided', label: 'Sonuçlanan', statuses: ['approved', 'rejected'] },
  { key: 'all', label: 'Tümü' },
];

export default function PanelPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<WebProfile | null>(null);
  const [tab, setTab] = useState('pending');
  const [apps, setApps] = useState<ReviewApplication[]>([]);
  const [loading, setLoading] = useState(true);
  const [denied, setDenied] = useState(false);
  const [counts, setCounts] = useState<Record<string, number>>({});

  useEffect(() => {
    (async () => {
      const p = await getMyProfile();
      if (!p) { router.replace('/giris?next=/panel'); return; }
      if (!p.isAdmin && !p.isCouncilMember) { setDenied(true); setLoading(false); return; }
      setProfile(p);
      // preload counts
      const all = await getReviewApplications();
      setCounts({
        pending: all.filter((a) => a.status === 'pending').length,
        under_review: all.filter((a) => a.status === 'under_review').length,
        admin_review: all.filter((a) => a.status === 'admin_review').length,
        revision: all.filter((a) => a.status === 'revision').length,
      });
    })();
  }, [router]);

  useEffect(() => {
    if (!profile) return;
    setLoading(true);
    const conf = TABS.find((t) => t.key === tab);
    getReviewApplications(conf?.statuses).then((r) => { setApps(r); setLoading(false); });
  }, [tab, profile]);

  if (denied) {
    return (
      <>
        <SiteHeader />
        <main className="mx-auto max-w-2xl px-5 py-24 text-center">
          <span className="grid place-items-center rounded-full mx-auto" style={{ width: 56, height: 56, background: '#FBEAE8', color: 'var(--error)' }}>
            <IconAlert width={26} height={26} />
          </span>
          <h1 className="font-display font-semibold text-[24px] mt-5" style={{ color: 'var(--ink)' }}>Erişim yetkiniz yok</h1>
          <p className="mt-2 text-[15px]" style={{ color: 'var(--ink-soft)' }}>Bu sayfa yalnızca değerlendirme kurulu ve yönetim içindir.</p>
          <Link href="/" className="btn btn-ghost mt-6">Ana sayfaya dön</Link>
        </main>
      </>
    );
  }

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-4xl px-5 py-10 w-full">
        <div className="flex items-end justify-between gap-4 flex-wrap">
          <div>
            <h1 className="font-display font-semibold text-[30px] tracking-tight" style={{ color: 'var(--ink)' }}>Değerlendirme Paneli</h1>
            <p className="mt-1.5 text-[15px]" style={{ color: 'var(--ink-soft)' }}>
              {profile?.isAdmin ? 'Yönetim' : 'Değerlendirme Kurulu'} · {profile?.name || profile?.email}
            </p>
          </div>
          {profile?.isAdmin && (
            <Link href="/panel/ayarlar" className="btn btn-ghost text-[14px]">Başvuru Dönemi Ayarları</Link>
          )}
        </div>

        {/* Tabs */}
        <div className="mt-7 flex gap-2 flex-wrap">
          {TABS.map((t) => {
            const active = tab === t.key;
            const c = counts[t.key];
            return (
              <button key={t.key} onClick={() => setTab(t.key)}
                className="text-[14px] font-semibold rounded-full px-4 py-2 transition-colors flex items-center gap-2"
                style={{ background: active ? 'var(--ink)' : '#fff', color: active ? '#fff' : 'var(--ink-soft)', border: `1px solid ${active ? 'var(--ink)' : 'var(--line)'}` }}>
                {t.label}
                {c ? <span className="chip !px-1.5 !py-0 text-[11px]" style={{ background: active ? 'rgba(255,255,255,.2)' : 'var(--gold-tint)', color: active ? '#fff' : 'var(--gold-deep)' }}>{c}</span> : null}
              </button>
            );
          })}
        </div>

        {/* List */}
        <div className="mt-6 space-y-3">
          {loading && <div className="py-20 text-center" style={{ color: 'var(--muted)' }}>Yükleniyor…</div>}
          {!loading && apps.length === 0 && (
            <div className="card p-12 text-center" style={{ color: 'var(--muted)' }}>Bu kategoride başvuru yok.</div>
          )}
          {!loading && apps.map((a) => {
            const color = STATUS_COLOR[a.status];
            return (
              <Link key={a.id} href={`/panel/${a.id}`} className="card p-5 flex items-center justify-between gap-4 hover:shadow-sm transition-shadow">
                <div className="min-w-0">
                  <div className="font-semibold text-[16px] truncate" style={{ color: 'var(--ink)' }}>{a.fullName || a.applicantName || 'İsimsiz başvuru'}</div>
                  <div className="text-[13.5px] mt-0.5 truncate" style={{ color: 'var(--ink-soft)' }}>{a.university} · {a.department}</div>
                  <div className="text-[12px] mt-1" style={{ color: 'var(--muted)' }}>{a.submittedAt ? new Date(a.submittedAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) : ''}</div>
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="chip text-[13px]" style={{ background: `${color}1A`, color }}>
                    {a.status === 'approved' ? <IconCheck width={14} height={14} /> : <IconClock width={14} height={14} />}
                    {STATUS_LABEL[a.status]}
                  </span>
                  <IconArrowRight width={18} height={18} style={{ color: 'var(--muted)' }} />
                </div>
              </Link>
            );
          })}
        </div>
      </main>
    </>
  );
}

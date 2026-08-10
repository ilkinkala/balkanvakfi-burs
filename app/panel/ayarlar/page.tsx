'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { SiteHeader } from '@/components/SiteHeader';
import { IconCheck, IconAlert } from '@/components/icons';
import {
  getMyProfile, getSettings, updateSettings, windowOpen,
  type ScholarshipSettings, type WebProfile,
} from '@/lib/scholarship';

/** datetime-local <-> ISO helpers */
function toLocalInput(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  const off = d.getTimezoneOffset();
  return new Date(d.getTime() - off * 60000).toISOString().slice(0, 16);
}
function fromLocalInput(v: string): string | null {
  return v ? new Date(v).toISOString() : null;
}

export default function AyarlarPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<WebProfile | null>(null);
  const [settings, setSettings] = useState<ScholarshipSettings>({ isOpen: false, opensAt: null, closesAt: null });
  const [opens, setOpens] = useState('');
  const [closes, setCloses] = useState('');
  const [loading, setLoading] = useState(true);
  const [denied, setDenied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    (async () => {
      const p = await getMyProfile();
      if (!p) { router.replace('/giris?next=/panel/ayarlar'); return; }
      if (!p.isAdmin) { setDenied(true); setLoading(false); return; }
      setProfile(p);
      const s = await getSettings();
      setSettings(s);
      setOpens(toLocalInput(s.opensAt));
      setCloses(toLocalInput(s.closesAt));
      setLoading(false);
    })();
  }, [router]);

  async function save() {
    if (!profile) return;
    setBusy(true);
    setSaved(false);
    const next: ScholarshipSettings = {
      isOpen: settings.isOpen,
      opensAt: fromLocalInput(opens),
      closesAt: fromLocalInput(closes),
    };
    const { error } = await updateSettings(next, profile.id);
    setBusy(false);
    if (error) { alert('Hata: ' + error); return; }
    setSettings(next);
    setSaved(true);
  }

  if (denied) return (<><SiteHeader /><main className="mx-auto max-w-2xl px-5 py-24 text-center"><h1 className="font-display font-semibold text-[24px]" style={{ color: 'var(--ink)' }}>Yalnızca yönetim erişebilir</h1><Link href="/panel" className="btn btn-ghost mt-6">Panele dön</Link></main></>);
  if (loading) return (<><SiteHeader /><main className="py-24 text-center" style={{ color: 'var(--muted)' }}>Yükleniyor…</main></>);

  const live = windowOpen(settings);

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-2xl px-5 py-10 w-full">
        <Link href="/panel" className="text-[14px] font-medium" style={{ color: 'var(--ink-soft)' }}>← Panele dön</Link>
        <h1 className="font-display font-semibold text-[28px] tracking-tight mt-4" style={{ color: 'var(--ink)' }}>Başvuru Dönemi Ayarları</h1>
        <p className="mt-1.5 text-[15px]" style={{ color: 'var(--ink-soft)' }}>Başvuruların ne zaman açık olacağını buradan yönetin.</p>

        <div className="card p-6 mt-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-semibold text-[15px]" style={{ color: 'var(--ink)' }}>Başvurular açık</div>
              <div className="text-[13px] mt-0.5" style={{ color: 'var(--muted)' }}>Kapalıyken öğrenciler yeni başvuru gönderemez.</div>
            </div>
            <button onClick={() => setSettings((s) => ({ ...s, isOpen: !s.isOpen }))}
              className="rounded-full transition-colors" style={{ width: 52, height: 30, background: settings.isOpen ? 'var(--gold)' : 'var(--line)', padding: 3 }}>
              <span className="block rounded-full bg-white transition-transform" style={{ width: 24, height: 24, transform: settings.isOpen ? 'translateX(22px)' : 'none' }} />
            </button>
          </div>

          <div className="grid sm:grid-cols-2 gap-4 mt-6">
            <div>
              <label className="label">Açılış tarihi <span style={{ color: 'var(--muted)', fontWeight: 400 }}>(opsiyonel)</span></label>
              <input type="datetime-local" className="input" value={opens} onChange={(e) => setOpens(e.target.value)} />
            </div>
            <div>
              <label className="label">Kapanış tarihi <span style={{ color: 'var(--muted)', fontWeight: 400 }}>(opsiyonel)</span></label>
              <input type="datetime-local" className="input" value={closes} onChange={(e) => setCloses(e.target.value)} />
            </div>
          </div>

          <div className="mt-5 rounded-lg px-4 py-3 text-[13.5px] flex items-center gap-2" style={{ background: live ? '#E9F4EE' : '#F1F0EC', color: live ? 'var(--success)' : 'var(--muted)' }}>
            <IconAlert width={15} height={15} />
            Şu anki durum: <b>{live ? 'Başvurular AÇIK' : 'Başvurular KAPALI'}</b>
          </div>

          <div className="flex items-center gap-3 mt-6">
            <button onClick={save} disabled={busy} className="btn btn-gold">{busy ? 'Kaydediliyor…' : 'Kaydet'}</button>
            {saved && <span className="chip text-[13px]" style={{ background: '#E9F4EE', color: 'var(--success)' }}><IconCheck width={14} height={14} /> Kaydedildi</span>}
          </div>
        </div>
      </main>
    </>
  );
}

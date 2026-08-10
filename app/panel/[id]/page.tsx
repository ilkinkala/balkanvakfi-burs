'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { SiteHeader } from '@/components/SiteHeader';
import {
  IconArrowRight, IconCheck, IconX, IconDownload, IconPrint, IconAlert, IconDoc,
} from '@/components/icons';
import {
  getMyProfile, getReviewApplicationById, signedUrl,
  takeUnderReview, councilApprove, councilRequestRevision, rejectApplication, adminApprove,
  type ReviewApplication, type WebProfile,
} from '@/lib/scholarship';
import {
  STATUS_LABEL, STATUS_COLOR, FAMILY_RESIDENCE_OPTIONS,
  type ScholarshipApplication,
} from '@/lib/scholarship-constants';
import { formatIban } from '@/lib/validation';
import { PdfPages } from '@/components/PdfPages';

const DOCS: { key: keyof ScholarshipApplication; label: string }[] = [
  { key: 'passportDocUrl', label: 'Pasaport' },
  { key: 'transcriptUrl', label: 'Transkript' },
  { key: 'ogrenciBelgesiUrl', label: 'Öğrenci Belgesi' },
  { key: 'photoUrl', label: 'Vesikalık Fotoğraf' },
  { key: 'signatureUrl', label: 'İmza' },
];

function isImagePath(path: string) {
  return /\.(jpe?g|png|webp|gif)$/i.test(path);
}

export default function DetailPage() {
  const router = useRouter();
  const { id } = useParams<{ id: string }>();
  const [profile, setProfile] = useState<WebProfile | null>(null);
  const [app, setApp] = useState<ReviewApplication | null>(null);
  const [loading, setLoading] = useState(true);
  const [denied, setDenied] = useState(false);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const [showRevise, setShowRevise] = useState(false);
  const [showReject, setShowReject] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [docUrls, setDocUrls] = useState<Record<string, string | null>>({});

  // Mint signed URLs for every uploaded document so images render inline —
  // on screen for quick review and in the print output (Yazdır / PDF).
  useEffect(() => {
    if (!app) return;
    let cancelled = false;
    (async () => {
      const entries = await Promise.all(
        DOCS.map(async (d) => {
          const path = app[d.key] as string | null;
          return [d.key as string, path ? await signedUrl(path, 3600) : null] as const;
        }),
      );
      if (!cancelled) setDocUrls(Object.fromEntries(entries));
    })();
    return () => { cancelled = true; };
  }, [app]);

  useEffect(() => {
    (async () => {
      const p = await getMyProfile();
      if (!p) { router.replace(`/giris?next=/panel/${id}`); return; }
      if (!p.isAdmin && !p.isCouncilMember) { setDenied(true); setLoading(false); return; }
      setProfile(p);
      const a = await getReviewApplicationById(id);
      setApp(a);
      setLoading(false);
    })();
  }, [id, router]);

  async function openDoc(path: string | null) {
    if (!path) return;
    const url = await signedUrl(path, 3600);
    if (url) window.open(url, '_blank', 'noopener');
  }

  async function refresh() {
    const a = await getReviewApplicationById(id);
    setApp(a);
  }

  async function act(fn: () => Promise<{ error: string | null }>, confirmMsg: string) {
    if (!window.confirm(confirmMsg)) return;
    setBusy(true);
    const { error } = await fn();
    setBusy(false);
    if (error) { alert('Hata: ' + error); return; }
    await refresh();
    setShowRevise(false);
    setShowReject(false);
  }

  if (denied) {
    return (
      <>
        <SiteHeader />
        <main className="mx-auto max-w-2xl px-5 py-24 text-center">
          <h1 className="font-display font-semibold text-[24px]" style={{ color: 'var(--ink)' }}>Erişim yetkiniz yok</h1>
          <Link href="/" className="btn btn-ghost mt-6">Ana sayfaya dön</Link>
        </main>
      </>
    );
  }
  if (loading) return (<><SiteHeader /><main className="py-24 text-center" style={{ color: 'var(--muted)' }}>Yükleniyor…</main></>);
  if (!app) return (<><SiteHeader /><main className="mx-auto max-w-2xl px-5 py-24 text-center"><p style={{ color: 'var(--muted)' }}>Başvuru bulunamadı.</p><Link href="/panel" className="btn btn-ghost mt-6">Panele dön</Link></main></>);

  const color = STATUS_COLOR[app.status];
  const isReviewer = !!(profile?.isCouncilMember || profile?.isAdmin);
  const canTakeReview = isReviewer && app.status === 'pending';
  const canCouncilAct = isReviewer && app.status === 'under_review';
  const canAdminAct = profile?.isAdmin && app.status === 'admin_review';
  const residence = FAMILY_RESIDENCE_OPTIONS.find((r) => r.value === app.familyResidence)?.label ?? '—';

  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-5 py-8 w-full">
        <div className="no-print flex items-center justify-between gap-3 mb-6">
          <Link href="/panel" className="text-[14px] font-medium inline-flex items-center gap-1.5" style={{ color: 'var(--ink-soft)' }}>
            ← Panele dön
          </Link>
          <div className="flex items-center gap-2.5">
            <Link href={`/panel/${id}/belgeler`} className="btn btn-ghost !py-2 !px-3.5 text-[13px]">
              <IconDoc width={15} height={15} /> İmzalı Belgeler
            </Link>
            <button onClick={() => window.print()} className="btn btn-ghost !py-2 !px-3.5 text-[13px]">
              <IconPrint width={15} height={15} /> Yazdır / PDF
            </button>
          </div>
        </div>

        <div className="print-area card p-7 sm:p-8">
          {/* Header */}
          <div className="flex items-start justify-between gap-4 pb-5" style={{ borderBottom: '1px solid var(--line)' }}>
            <div className="flex items-start gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/logo-icon.png" alt="Balkan Vakfı" style={{ width: 46, height: 'auto', marginTop: 2 }} />
              <div>
              <div className="font-display font-semibold text-[15px]" style={{ color: 'var(--gold-deep)' }}>Balkan Vakfı · Burs Başvurusu</div>
              <h1 className="font-display font-semibold text-[26px] mt-1 tracking-tight" style={{ color: 'var(--ink)' }}>{app.fullName}</h1>
              <div className="text-[14px] mt-0.5" style={{ color: 'var(--ink-soft)' }}>{app.university} · {app.department}</div>
              </div>
            </div>
            <span className="chip text-[13px]" style={{ background: `${color}1A`, color }}>{STATUS_LABEL[app.status]}</span>
          </div>

          {app.status === 'revision' && app.feedbackNote && (
            <Note tone="warning" label="Kurul notu">{app.feedbackNote}</Note>
          )}
          {app.status === 'rejected' && app.rejectReason && (
            <Note tone="error" label="Ret gerekçesi">{app.rejectReason}</Note>
          )}

          {/* Sections */}
          <Group title="Kişisel Bilgiler">
            <Row k="Ad Soyad" v={app.fullName} />
            <Row k="Pasaport No" v={app.passportNo} />
            <Row k="Kimlik No" v={app.nationalId} />
            <Row k="E-posta" v={app.email} />
            <Row k="Telefon" v={app.phone} />
            <Row k="Ülke" v={app.country} />
            <Row k="Türkiye Adresi" v={app.noTrAddress ? 'Henüz belli değil (öğrenci güncelleyecek)' : app.trAddress} wide />
          </Group>

          <Group title="Akademik Bilgiler">
            <Row k="Üniversite" v={app.university} />
            <Row k="Fakülte" v={app.faculty} />
            <Row k="Bölüm" v={app.department} />
            <Row k="Sınıf" v={app.classYear} />
            <Row k="Sınıf tekrarı" v={app.repeatedClass === null ? '—' : app.repeatedClass ? 'Evet' : 'Hayır'} />
            <Row k="İlkokul" v={app.primarySchool} />
            <Row k="Ortaokul" v={app.middleSchool} />
            <Row k="Lise" v={app.highSchool} />
          </Group>

          <Group title="Aile Bilgileri">
            <Row k="Baba" v={app.fatherAlive === null ? '—' : app.fatherAlive ? `Sağ · ${app.fatherJob || '—'} · ${app.fatherAge || '—'}` : 'Vefat etti'} wide />
            <Row k="Anne" v={app.motherAlive === null ? '—' : app.motherAlive ? `Sağ · ${app.motherJob || '—'} · ${app.motherAge || '—'}` : 'Vefat etti'} wide />
            <Row k="Aile ikamet" v={residence} />
          </Group>

          <Group title="Banka Bilgileri">
            {app.noBankAccount
              ? <Row k="Banka" v="Banka hesabı yok (1. sınıf)" wide />
              : <><Row k="Banka" v={app.bankName} /><Row k="IBAN" v={app.iban ? formatIban(app.iban) : '—'} wide /></>}
          </Group>

          {(app.instagram || app.xTwitter || app.facebook || app.linkedin || app.tiktok || app.otherSocial) && (
            <Group title="Sosyal Medya">
              {app.instagram && <Row k="Instagram" v={app.instagram} />}
              {app.xTwitter && <Row k="X (Twitter)" v={app.xTwitter} />}
              {app.facebook && <Row k="Facebook" v={app.facebook} />}
              {app.linkedin && <Row k="LinkedIn" v={app.linkedin} />}
              {app.tiktok && <Row k="TikTok" v={app.tiktok} />}
              {app.otherSocial && <Row k="Diğer" v={app.otherSocial} />}
            </Group>
          )}

          {app.referencePerson && (
            <Group title="Referans">
              <Row k="Referans kişi" v={app.referencePerson} wide />
            </Group>
          )}

          {/* Documents — download buttons (screen only) */}
          <div className="mt-6 no-print">
            <div className="font-display font-semibold text-[15px] mb-3" style={{ color: 'var(--ink)' }}>Belgeler</div>
            <div className="grid sm:grid-cols-2 gap-2.5">
              {DOCS.map((d) => {
                const path = app[d.key] as string | null;
                return (
                  <button key={d.key as string} onClick={() => openDoc(path)} disabled={!path}
                    className="card flex items-center gap-3 px-4 py-3 text-left disabled:opacity-40"
                    style={{ cursor: path ? 'pointer' : 'default' }}>
                    <span className="grid place-items-center rounded-lg shrink-0" style={{ width: 32, height: 32, background: 'var(--gold-tint)', color: 'var(--gold-deep)' }}>
                      <IconDoc width={16} height={16} />
                    </span>
                    <span className="flex-1 text-[14px] font-medium" style={{ color: 'var(--ink)' }}>{d.label}</span>
                    {path && <IconDownload width={16} height={16} style={{ color: 'var(--muted)' }} />}
                  </button>
                );
              })}
            </div>
            <p className="text-[12px] mt-2 no-print" style={{ color: 'var(--muted)' }}>Belgeler yeni sekmede güvenli bağlantı ile açılır.</p>
          </div>

          {/* Document images — inline for on-screen review AND print output */}
          <div className="mt-6">
            <div className="font-display font-semibold text-[15px] mb-3" style={{ color: 'var(--ink)' }}>Belge Görüntüleri</div>
            {DOCS.map((d) => {
              const path = app[d.key] as string | null;
              if (!path) return null;
              const url = docUrls[d.key as string];
              const isImage = isImagePath(path);
              return (
                <div key={d.key as string} className={`doc-print mt-4 rounded-xl overflow-hidden ${isImage ? '' : 'doc-print-multi'}`} style={{ border: '1px solid var(--line)' }}>
                  <div className="px-4 py-2.5 text-[13px] font-semibold" style={{ background: '#FAF9F6', color: 'var(--ink-soft)', borderBottom: '1px solid var(--line)' }}>
                    {d.label}
                  </div>
                  {url ? (
                    isImage ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={url} alt={d.label} className="w-full" style={{ maxHeight: 880, objectFit: 'contain', background: '#fff' }} />
                    ) : (
                      <PdfPages url={url} label={d.label} />
                    )
                  ) : (
                    <div className="px-4 py-3 text-[13px]" style={{ color: 'var(--muted)' }}>Görüntü yükleniyor…</div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="no-print mt-6">
          {canTakeReview && (
            <div className="card p-6">
              <div className="font-semibold text-[15px]" style={{ color: 'var(--ink)' }}>Yeni Başvuru</div>
              <p className="mt-2 text-[14px] leading-relaxed" style={{ color: 'var(--ink-soft)' }}>
                Öğrenci, başvurusu incelemeye alınana kadar bilgilerini güncelleyebilir. Yukarıdan
                hızlıca göz atın; incelemeye aldığınızda öğrenci artık değişiklik yapamaz ve
                karar işlemleri (Onayla / Geri Bildirim / Reddet) açılır.
              </p>
              <button disabled={busy} className="btn btn-gold mt-4"
                onClick={() => act(() => takeUnderReview(app.id), 'Başvuru incelemeye alınsın mı? Öğrenci bu aşamadan sonra başvurusunda değişiklik yapamaz.')}>
                <IconCheck width={17} height={17} /> İncelemeye Al
              </button>
            </div>
          )}

          {canCouncilAct && (
            <div className="card p-6">
              <div className="font-semibold text-[15px] mb-4" style={{ color: 'var(--ink)' }}>Kurul Değerlendirmesi</div>
              {!showRevise && !showReject && (
                <div className="flex flex-wrap gap-3">
                  <button disabled={busy} onClick={() => act(() => councilApprove(app.id, profile!.id), `${app.fullName} başvurusu Yönetim onayına gönderilsin mi?`)} className="btn btn-gold">
                    <IconCheck width={17} height={17} /> Onayla (Yönetime Gönder)
                  </button>
                  <button disabled={busy} onClick={() => setShowRevise(true)} className="btn btn-ghost">Geri Bildirim / Düzeltme</button>
                  <button disabled={busy} onClick={() => setShowReject(true)} className="btn btn-ghost" style={{ color: 'var(--error)' }}>Reddet</button>
                </div>
              )}
              {showRevise && (
                <ReviseBox note={note} setNote={setNote} busy={busy}
                  onCancel={() => setShowRevise(false)}
                  onSubmit={() => {
                    if (!note.trim()) return alert('Lütfen düzeltme notu yazın.');
                    act(() => councilRequestRevision(app.id, profile!.id, note.trim()), 'Başvuru düzeltme için öğrenciye geri gönderilsin mi?');
                  }} />
              )}
              {showReject && (
                <RejectBox reason={rejectReason} setReason={setRejectReason} busy={busy}
                  onCancel={() => setShowReject(false)}
                  onSubmit={() => act(() => rejectApplication(app.id, profile!.id, rejectReason.trim() || null, 'council'), 'Başvuru REDDEDİLSİN mi? Bu işlem başvuruyu sonuçlandırır.')} />
              )}
            </div>
          )}

          {canAdminAct && (
            <div className="card p-6">
              <div className="font-semibold text-[15px] mb-4" style={{ color: 'var(--ink)' }}>Yönetim Onayı</div>
              {!showReject && (
                <div className="flex flex-wrap gap-3">
                  <button disabled={busy} onClick={() => act(() => adminApprove(app.id, profile!.id), `${app.fullName} başvurusu KESİN olarak onaylansın mı?`)} className="btn btn-gold">
                    <IconCheck width={17} height={17} /> Kesin Onay
                  </button>
                  <button disabled={busy} onClick={() => setShowReject(true)} className="btn btn-ghost" style={{ color: 'var(--error)' }}>Reddet</button>
                </div>
              )}
              {showReject && (
                <RejectBox reason={rejectReason} setReason={setRejectReason} busy={busy}
                  onCancel={() => setShowReject(false)}
                  onSubmit={() => act(() => rejectApplication(app.id, profile!.id, rejectReason.trim() || null, 'admin'), 'Başvuru REDDEDİLSİN mi? Bu işlem başvuruyu sonuçlandırır.')} />
              )}
            </div>
          )}

          {profile?.isCouncilMember && !profile?.isAdmin && app.status === 'admin_review' && (
            <div className="card p-5 text-[14px]" style={{ color: 'var(--info)' }}>Bu başvuru Yönetim onayında. Yalnızca yönetim işlem yapabilir.</div>
          )}
          {(app.status === 'approved' || app.status === 'rejected') && (
            <div className="card p-5 text-[14px]" style={{ color: 'var(--ink-soft)' }}>Bu başvuru sonuçlanmıştır ({STATUS_LABEL[app.status]}).</div>
          )}
          {app.status === 'revision' && (
            <div className="card p-5 text-[14px]" style={{ color: 'var(--warning)' }}>Öğrenciden düzeltme bekleniyor.</div>
          )}
        </div>
      </main>
    </>
  );
}

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-6">
      <div className="font-display font-semibold text-[15px] mb-2.5" style={{ color: 'var(--ink)' }}>{title}</div>
      <div className="grid sm:grid-cols-2 gap-x-6 gap-y-0.5">{children}</div>
    </div>
  );
}
function Row({ k, v, wide }: { k: string; v: string; wide?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 py-2 ${wide ? 'sm:col-span-2' : ''}`} style={{ borderBottom: '1px solid var(--line)' }}>
      <span className="text-[13.5px] shrink-0" style={{ color: 'var(--muted)' }}>{k}</span>
      <span className="text-[14px] font-medium text-right" style={{ color: 'var(--ink)' }}>{v || '—'}</span>
    </div>
  );
}
function Note({ tone, label, children }: { tone: 'warning' | 'error'; label: string; children: React.ReactNode }) {
  const bg = tone === 'warning' ? '#FDF3E6' : '#FBEAE8';
  const fg = tone === 'warning' ? 'var(--warning)' : 'var(--error)';
  return (
    <div className="mt-5 rounded-lg px-4 py-3 text-[14px] flex items-start gap-2.5" style={{ background: bg, color: fg }}>
      <IconAlert width={16} height={16} className="mt-0.5 shrink-0" />
      <span><b>{label}:</b> {children}</span>
    </div>
  );
}
function ReviseBox({ note, setNote, busy, onCancel, onSubmit }: { note: string; setNote: (v: string) => void; busy: boolean; onCancel: () => void; onSubmit: () => void }) {
  return (
    <div>
      <label className="label">Öğrenciye iletilecek düzeltme notu</label>
      <textarea className="input" value={note} onChange={(e) => setNote(e.target.value)} placeholder="Örn. Öğrenci belgeniz okunaklı değil, lütfen yeniden yükleyin." />
      <div className="flex gap-3 mt-3">
        <button disabled={busy} onClick={onSubmit} className="btn btn-gold">Düzeltme Gönder</button>
        <button disabled={busy} onClick={onCancel} className="btn btn-ghost">Vazgeç</button>
      </div>
    </div>
  );
}
function RejectBox({ reason, setReason, busy, onCancel, onSubmit }: { reason: string; setReason: (v: string) => void; busy: boolean; onCancel: () => void; onSubmit: () => void }) {
  return (
    <div>
      <label className="label">Ret gerekçesi <span style={{ color: 'var(--muted)', fontWeight: 400 }}>(isteğe bağlı)</span></label>
      <textarea className="input" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Gerekçe (öğrenciye gösterilir)" />
      <div className="flex gap-3 mt-3">
        <button disabled={busy} onClick={onSubmit} className="btn" style={{ background: 'var(--error)', color: '#fff' }}>Reddet <IconX width={16} height={16} /></button>
        <button disabled={busy} onClick={onCancel} className="btn btn-ghost">Vazgeç</button>
      </div>
    </div>
  );
}

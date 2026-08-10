'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { SignaturePad, type SignaturePadHandle } from '@/components/SignaturePad';
import { UploadField } from '@/components/UploadField';
import { ConsentBlock } from '@/components/ConsentBlock';
import {
  IconAlert, IconCheck, IconClock, IconArrowRight,
} from '@/components/icons';
import {
  CLASS_YEAR_OPTIONS, COUNTRY_OPTIONS, FAMILY_RESIDENCE_OPTIONS,
  UPLOADS, CONSENTS, EMPTY_DRAFT, STATUS_LABEL, STATUS_COLOR,
  type ScholarshipFormDraft, type ScholarshipApplication,
  type UploadKey, type ConsentKey, type FamilyResidence,
} from '@/lib/scholarship-constants';
import {
  getMyApplication, getSettings, windowOpen, createApplication,
  resubmitApplication, uploadFile, newAppId, getMyProfile,
  type ScholarshipSettings, type WebProfile,
} from '@/lib/scholarship';
import {
  sanitizePassport, sanitizeNationalId, sanitizeIban,
  isValidPassport, isValidNationalId, isValidEmail, isValidIban,
} from '@/lib/validation';
import { prepareUpload, PDF_MAX_BYTES } from '@/lib/image';

type Mode = 'loading' | 'closed' | 'status' | 'form' | 'reviewer';
type EditKind = 'new' | 'update' | 'revision';

function docPath(a: ScholarshipApplication | null, key: UploadKey): string | null {
  if (!a) return null;
  switch (key) {
    case 'passport_doc': return a.passportDocUrl;
    case 'transcript': return a.transcriptUrl;
    case 'ogrenci_belgesi': return a.ogrenciBelgesiUrl;
    case 'photo': return a.photoUrl;
  }
}

export default function BasvuruPage() {
  const [mode, setMode] = useState<Mode>('loading');
  const [profile, setProfile] = useState<WebProfile | null>(null);
  const [settings, setSettings] = useState<ScholarshipSettings | null>(null);
  const [existing, setExisting] = useState<ScholarshipApplication | null>(null);

  // form state
  const [draft, setDraft] = useState<ScholarshipFormDraft>(EMPTY_DRAFT);
  const [files, setFiles] = useState<Record<UploadKey, File | null>>({
    passport_doc: null, transcript: null, ogrenci_belgesi: null, photo: null,
  });
  const [hasSig, setHasSig] = useState(false);
  const sigRef = useRef<SignaturePadHandle>(null);

  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // 'update' = student edits a received (pending) application before the council
  // takes it under review; 'revision' = council sent it back with a note.
  const editKind: EditKind =
    existing?.status === 'revision' ? 'revision'
    : existing?.status === 'pending' ? 'update'
    : 'new';
  // One application id per form session — reusing it across retries keeps a
  // failed submit from orphaning already-uploaded files under a stale id.
  const appIdRef = useRef<string | null>(null);

  useEffect(() => {
    (async () => {
      const [p, s, app] = await Promise.all([getMyProfile(), getSettings(), getMyApplicationSafe()]);
      setProfile(p);
      setSettings(s);
      setExisting(app);

      // Commission members review applications; they cannot apply themselves.
      if (p && (p.isAdmin || p.isCouncilMember)) {
        setMode('reviewer');
        return;
      }

      if (app && (app.status === 'pending' || app.status === 'under_review' || app.status === 'admin_review' || app.status === 'approved')) {
        setMode('status');
        return;
      }
      if (app && app.status === 'revision') {
        // prefill text fields + consents (files/signature must be redone)
        setDraft(applicationToDraft(app));
        setMode('form');
        return;
      }
      // no active app (none or rejected)
      if (windowOpen(s)) {
        if (app) setDraft((d) => ({ ...d, email: app.email || '', fullName: app.fullName || '' }));
        else if (p) setDraft((d) => ({ ...d, email: p.email || '', fullName: p.name || '' }));
        setMode('form');
      } else {
        setMode(app ? 'status' : 'closed');
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function getMyApplicationSafe() {
    const me = await getMyProfile();
    if (!me) return null;
    return getMyApplication(me.id);
  }

  function set<K extends keyof ScholarshipFormDraft>(key: K, val: ScholarshipFormDraft[K]) {
    setDraft((d) => ({ ...d, [key]: val }));
  }

  function validate(): string | null {
    const d = draft;
    // Türkiye applicants: Kimlik No is required, Pasaport No optional.
    // Every other nationality: Pasaport No is required.
    const isTurkey = d.country === 'Türkiye';
    const req: [keyof ScholarshipFormDraft, string][] = [
      ['fullName', 'Ad Soyad'],
      ['email', 'E-posta'], ['phone', 'Telefon'], ['country', 'Ülke'],
      ['university', 'Üniversite'], ['faculty', 'Fakülte'], ['department', 'Bölüm'],
      ['classYear', 'Sınıf'], ['primarySchool', 'İlkokul'], ['middleSchool', 'Ortaokul'], ['highSchool', 'Lise'],
    ];
    for (const [k, label] of req) if (!String(d[k] ?? '').trim()) return `${label} alanı zorunludur.`;
    if (isTurkey) {
      if (!d.nationalId.trim()) return 'Türkiye vatandaşları için Kimlik No alanı zorunludur.';
    } else if (!d.passportNo.trim()) {
      return 'Pasaport No alanı zorunludur.';
    }
    if (!d.noTrAddress && !d.trAddress.trim()) return 'Türkiye Adresi alanı zorunludur. Henüz adresiniz yoksa ilgili kutucuğu işaretleyiniz.';
    if (d.repeatedClass === null) return 'Sınıf tekrarı sorusunu yanıtlayın.';
    if (d.fatherAlive === null) return 'Baba durumu sorusunu yanıtlayın.';
    if (d.motherAlive === null) return 'Anne durumu sorusunu yanıtlayın.';
    if (d.fatherAlive && (!d.fatherJob.trim() || !d.fatherAge.trim())) return 'Baba meslek ve yaş bilgisini girin.';
    if (d.motherAlive && (!d.motherJob.trim() || !d.motherAge.trim())) return 'Anne meslek ve yaş bilgisini girin.';
    if (!d.familyResidence) return 'Aile ikamet durumunu seçin.';
    if (d.passportNo.trim() && !isValidPassport(d.passportNo)) return 'Pasaport numarası 6–9 karakter olmalı ve yalnızca harf/rakam içermelidir.';
    if (d.nationalId.trim() && !isValidNationalId(d.nationalId)) return 'Lütfen 11 haneli geçerli bir kimlik numarası giriniz veya alanı boş bırakınız.';
    if (!isValidEmail(d.email)) return 'Lütfen geçerli bir e-posta adresi giriniz.';
    if (!d.noBankAccount) {
      if (!d.bankName.trim()) return 'Banka adını girin veya "banka hesabım yok" seçeneğini işaretleyin.';
      if (!isValidIban(d.iban)) return 'Lütfen geçerli bir IBAN giriniz veya "banka hesabım yok" seçeneğini işaretleyiniz.';
    }
    const isEdit = editKind !== 'new';
    for (const u of UPLOADS) {
      const f = files[u.key];
      if (!f && !(isEdit && docPath(existing, u.key))) return `${u.label} belgesini yükleyin.`;
      if (f && (f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')) && f.size > PDF_MAX_BYTES) {
        return `${u.label} PDF dosyası 10 MB'den büyük olamaz. Lütfen daha küçük bir dosya yükleyin.`;
      }
    }
    for (const c of CONSENTS) if (!draft[toConsentDraftKey(c.key)]) return `"${c.title}" beyanını onaylayın.`;
    if ((!hasSig || sigRef.current?.isEmpty()) && !(isEdit && existing?.signatureUrl)) return 'Lütfen imzanızı çizin.';
    return null;
  }

  async function submit() {
    setError(null);
    const err = validate();
    if (err) { setError(err); window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    if (!profile) { setError('Oturum bulunamadı. Lütfen tekrar giriş yapın.'); return; }

    setBusy(true);
    try {
      const isEdit = editKind !== 'new';
      const appId = isEdit && existing ? existing.id : (appIdRef.current ??= newAppId());
      const userId = profile.id;

      // compress (canvas → JPEG) + upload documents. When editing, a null path
      // means "keep the file already on record" (resubmitApplication skips it).
      const paths: Record<string, string | null> = {
        passport_doc: null, transcript: null, ogrenci_belgesi: null, photo: null, signature: null,
      };
      for (const u of UPLOADS) {
        const f = files[u.key];
        if (!f) continue; // validation guarantees an existing upload covers it
        const prep = await prepareUpload(f);
        paths[u.key] = await uploadFile(userId, appId, `${u.key}.${prep.ext}`, prep.blob, prep.mime);
      }
      if (sigRef.current && !sigRef.current.isEmpty()) {
        const sigBlob = await sigRef.current.toBlob();
        if (sigBlob) paths.signature = await uploadFile(userId, appId, 'signature.png', sigBlob, 'image/png');
      }

      const payload = {
        id: appId,
        applicantId: userId,
        draft,
        signaturePath: paths.signature,
        passportDocPath: paths.passport_doc,
        transcriptPath: paths.transcript,
        ogrenciBelgesiPath: paths.ogrenci_belgesi,
        photoPath: paths.photo,
      };

      const { error } = isEdit
        ? await resubmitApplication(payload)
        : await createApplication(payload);
      if (error) throw new Error(error);

      const app = await getMyApplication(userId);
      appIdRef.current = null;
      setExisting(app);
      setMode('status');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      setError((e as Error).message || 'Başvuru gönderilirken bir hata oluştu.');
    } finally {
      setBusy(false);
    }
  }

  // ---------------------------------------------------------------- render
  return (
    <>
      <SiteHeader />
      <main className="mx-auto max-w-3xl px-5 py-10 sm:py-14 w-full">
        {mode === 'loading' && (
          <div className="py-24 text-center" style={{ color: 'var(--muted)' }}>Yükleniyor…</div>
        )}

        {mode === 'closed' && <ClosedCard settings={settings} />}

        {mode === 'reviewer' && <ReviewerCard />}

        {mode === 'status' && existing && <StatusView app={existing} onEdit={() => {
          setDraft(applicationToDraft(existing));
          setFiles({ passport_doc: null, transcript: null, ogrenci_belgesi: null, photo: null });
          setHasSig(false);
          setMode('form');
        }} />}

        {mode === 'form' && (
          <FormView
            draft={draft} set={set} files={files} setFiles={setFiles}
            sigRef={sigRef} setHasSig={setHasSig}
            busy={busy} error={error} onSubmit={submit} editKind={editKind}
            existing={existing}
            feedback={existing?.feedbackNote ?? null}
          />
        )}
      </main>
      <SiteFooter />
    </>
  );
}

// ===========================================================================
// Sub-views
// ===========================================================================

function ClosedCard({ settings }: { settings: ScholarshipSettings | null }) {
  const opensAt = settings?.opensAt ? new Date(settings.opensAt).toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', year: 'numeric' }) : null;
  return (
    <div className="card p-8 sm:p-10 text-center fade-up">
      <span className="grid place-items-center rounded-full mx-auto" style={{ width: 60, height: 60, background: 'var(--gold-tint)', color: 'var(--gold-deep)' }}>
        <IconClock width={28} height={28} />
      </span>
      <h1 className="font-display font-semibold text-[26px] mt-5" style={{ color: 'var(--ink)' }}>Başvurular şu anda kapalı</h1>
      <p className="mt-3 text-[15px] leading-relaxed max-w-md mx-auto" style={{ color: 'var(--ink-soft)' }}>
        Burs başvuru dönemi henüz açılmadı{opensAt ? `. Başvurular ${opensAt} tarihinde açılacaktır.` : '.'} Lütfen daha sonra tekrar kontrol edin.
      </p>
      <Link href="/" className="btn btn-ghost mt-6">Ana sayfaya dön</Link>
    </div>
  );
}

function ReviewerCard() {
  return (
    <div className="card p-8 sm:p-10 text-center fade-up">
      <span className="grid place-items-center rounded-full mx-auto" style={{ width: 60, height: 60, background: 'var(--gold-tint)', color: 'var(--gold-deep)' }}>
        <IconAlert width={28} height={28} />
      </span>
      <h1 className="font-display font-semibold text-[26px] mt-5" style={{ color: 'var(--ink)' }}>Komisyon üyeleri başvuru yapamaz</h1>
      <p className="mt-3 text-[15px] leading-relaxed max-w-md mx-auto" style={{ color: 'var(--ink-soft)' }}>
        Hesabınız Değerlendirme Kurulu / Yönetim yetkisine sahiptir. Bu hesapla burs
        başvurusunda bulunamazsınız; başvuruları değerlendirme panelinden inceleyebilirsiniz.
      </p>
      <Link href="/panel" className="btn btn-gold mt-6">Değerlendirme Paneline Git <IconArrowRight width={16} height={16} /></Link>
    </div>
  );
}

function StatusView({ app, onEdit }: { app: ScholarshipApplication; onEdit: () => void }) {
  const color = STATUS_COLOR[app.status];
  const messages: Record<string, string> = {
    pending: 'Başvurunuz alınmıştır. Değerlendirme Kurulu başvurunuzu incelemeye alana kadar bilgilerinizi aşağıdan kontrol edip güncelleyebilirsiniz.',
    under_review: 'Başvurunuz Akademik Destek ve Değerlendirme Kurulu tarafından incelemeye alınmıştır. Bu aşamada başvurunuzda değişiklik yapılamaz.',
    admin_review: 'Başvurunuz Değerlendirme Kurulu tarafından onaylandı ve Yönetim onayı beklemektedir.',
    approved: 'Tebrikler! Burs başvurunuz onaylandı. Vakıf sizinle iletişime geçecektir.',
    revision: 'Başvurunuzda düzeltme talep edildi. Aşağıdaki notu dikkate alarak başvurunuzu güncelleyip yeniden gönderin.',
    rejected: 'Başvurunuz bu dönem için olumlu sonuçlanmadı.',
  };
  return (
    <div className="fade-up">
      <h1 className="font-display font-semibold text-[30px] tracking-tight" style={{ color: 'var(--ink)' }}>Başvuru Durumu</h1>
      <div className="card p-7 mt-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <div className="text-[13px]" style={{ color: 'var(--muted)' }}>Durum</div>
            <div className="chip mt-1.5 text-[14px]" style={{ background: `${color}1A`, color }}>
              {app.status === 'approved' ? <IconCheck width={15} height={15} /> : <IconClock width={15} height={15} />}
              {STATUS_LABEL[app.status]}
            </div>
          </div>
          {app.submittedAt && (
            <div className="text-right">
              <div className="text-[13px]" style={{ color: 'var(--muted)' }}>Gönderim</div>
              <div className="text-[14px] font-medium mt-1" style={{ color: 'var(--ink)' }}>
                {new Date(app.submittedAt).toLocaleDateString('tr-TR')}
              </div>
            </div>
          )}
        </div>
        <p className="mt-5 text-[15px] leading-relaxed" style={{ color: 'var(--ink-soft)' }}>
          {messages[app.status]}
        </p>
        {app.status === 'rejected' && app.rejectReason && (
          <div className="mt-4 rounded-lg px-4 py-3 text-[14px]" style={{ background: '#FBEAE8', color: 'var(--error)' }}>
            {app.rejectReason}
          </div>
        )}
        {app.status === 'revision' && app.feedbackNote && (
          <div className="mt-4 rounded-lg px-4 py-3 text-[14px]" style={{ background: '#FDF3E6', color: 'var(--warning)' }}>
            <b>Kurul notu:</b> {app.feedbackNote}
          </div>
        )}
      </div>

      {app.status === 'pending' && (
        <button onClick={onEdit} className="btn btn-gold mt-6 w-full sm:w-auto">
          Başvuruyu Güncelle <IconArrowRight width={17} height={17} />
        </button>
      )}
      {app.status === 'revision' && (
        <button onClick={onEdit} className="btn btn-gold mt-6 w-full sm:w-auto">
          Düzenle ve Tekrar Gönder <IconArrowRight width={17} height={17} />
        </button>
      )}

      <ApplicationSummary app={app} />
    </div>
  );
}

// Read-only summary so the applicant can double-check what was submitted.
// Documents are listed as uploaded/missing only — no download links.
function ApplicationSummary({ app }: { app: ScholarshipApplication }) {
  const residence = FAMILY_RESIDENCE_OPTIONS.find((r) => r.value === app.familyResidence)?.label ?? '—';
  const docs: { label: string; path: string | null }[] = [
    { label: 'Pasaport', path: app.passportDocUrl },
    { label: 'Transkript', path: app.transcriptUrl },
    { label: 'Öğrenci Belgesi', path: app.ogrenciBelgesiUrl },
    { label: 'Vesikalık Fotoğraf', path: app.photoUrl },
    { label: 'İmza', path: app.signatureUrl },
  ];
  return (
    <div className="card p-6 sm:p-7 mt-6">
      <h2 className="font-display font-semibold text-[19px]" style={{ color: 'var(--ink)' }}>Başvuru Bilgileriniz</h2>

      <SummaryGroup title="Kişisel Bilgiler">
        <SummaryRow k="Ad Soyad" v={app.fullName} />
        <SummaryRow k="Pasaport No" v={app.passportNo} />
        <SummaryRow k="Kimlik No" v={app.nationalId} />
        <SummaryRow k="E-posta" v={app.email} />
        <SummaryRow k="Telefon" v={app.phone} />
        <SummaryRow k="Ülke" v={app.country} />
        <SummaryRow k="Türkiye Adresi" v={app.noTrAddress ? 'Henüz belli değil (güncellenecek)' : app.trAddress} wide />
      </SummaryGroup>

      <SummaryGroup title="Akademik Bilgiler">
        <SummaryRow k="Üniversite" v={app.university} />
        <SummaryRow k="Fakülte" v={app.faculty} />
        <SummaryRow k="Bölüm" v={app.department} />
        <SummaryRow k="Sınıf" v={app.classYear} />
        <SummaryRow k="Sınıf tekrarı" v={app.repeatedClass === null ? '—' : app.repeatedClass ? 'Evet' : 'Hayır'} />
        <SummaryRow k="İlkokul" v={app.primarySchool} />
        <SummaryRow k="Ortaokul" v={app.middleSchool} />
        <SummaryRow k="Lise" v={app.highSchool} />
      </SummaryGroup>

      <SummaryGroup title="Aile Bilgileri">
        <SummaryRow k="Baba" v={app.fatherAlive === null ? '—' : app.fatherAlive ? `Sağ · ${app.fatherJob || '—'} · ${app.fatherAge || '—'}` : 'Vefat etti'} wide />
        <SummaryRow k="Anne" v={app.motherAlive === null ? '—' : app.motherAlive ? `Sağ · ${app.motherJob || '—'} · ${app.motherAge || '—'}` : 'Vefat etti'} wide />
        <SummaryRow k="Aile ikamet" v={residence} />
      </SummaryGroup>

      <SummaryGroup title="Banka Bilgileri">
        {app.noBankAccount
          ? <SummaryRow k="Banka" v="Banka hesabı yok (1. sınıf)" wide />
          : <><SummaryRow k="Banka" v={app.bankName} /><SummaryRow k="IBAN" v={app.iban} wide /></>}
      </SummaryGroup>

      {(app.instagram || app.xTwitter || app.facebook || app.linkedin || app.tiktok || app.otherSocial) && (
        <SummaryGroup title="Sosyal Medya">
          {app.instagram && <SummaryRow k="Instagram" v={app.instagram} />}
          {app.xTwitter && <SummaryRow k="X (Twitter)" v={app.xTwitter} />}
          {app.facebook && <SummaryRow k="Facebook" v={app.facebook} />}
          {app.linkedin && <SummaryRow k="LinkedIn" v={app.linkedin} />}
          {app.tiktok && <SummaryRow k="TikTok" v={app.tiktok} />}
          {app.otherSocial && <SummaryRow k="Diğer" v={app.otherSocial} />}
        </SummaryGroup>
      )}

      {app.referencePerson && (
        <SummaryGroup title="Referans">
          <SummaryRow k="Referans kişi" v={app.referencePerson} wide />
        </SummaryGroup>
      )}

      <SummaryGroup title="Belgeler">
        {docs.map((d) => (
          <div key={d.label} className="flex items-center gap-2.5 py-2" style={{ borderBottom: '1px solid var(--line)' }}>
            <span className="grid place-items-center rounded-md shrink-0" style={{ width: 22, height: 22, background: d.path ? 'var(--gold-tint)' : '#F1F0EC', color: d.path ? 'var(--gold-deep)' : 'var(--muted)' }}>
              <IconCheck width={14} height={14} />
            </span>
            <span className="text-[14px] font-medium" style={{ color: 'var(--ink)' }}>{d.label}</span>
            <span className="text-[12.5px] ml-auto" style={{ color: 'var(--muted)' }}>{d.path ? 'Yüklendi' : 'Yok'}</span>
          </div>
        ))}
      </SummaryGroup>
      <p className="text-[12px] mt-3" style={{ color: 'var(--muted)' }}>
        Yüklediğiniz belgeler güvenlik nedeniyle buradan görüntülenemez; yalnızca değerlendirme kurulu erişebilir.
      </p>
    </div>
  );
}

function SummaryGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-5">
      <div className="font-display font-semibold text-[15px] mb-2" style={{ color: 'var(--ink)' }}>{title}</div>
      <div className="grid sm:grid-cols-2 gap-x-6 gap-y-0.5">{children}</div>
    </div>
  );
}

function SummaryRow({ k, v, wide }: { k: string; v: string; wide?: boolean }) {
  return (
    <div className={`flex justify-between gap-4 py-2 ${wide ? 'sm:col-span-2' : ''}`} style={{ borderBottom: '1px solid var(--line)' }}>
      <span className="text-[13.5px] shrink-0" style={{ color: 'var(--muted)' }}>{k}</span>
      <span className="text-[14px] font-medium text-right" style={{ color: 'var(--ink)' }}>{v || '—'}</span>
    </div>
  );
}

// ===========================================================================
// Form
// ===========================================================================

function Section({ title, desc, children }: { title: string; desc?: string; children: React.ReactNode }) {
  return (
    <section className="card p-6 sm:p-7">
      <h2 className="font-display font-semibold text-[19px]" style={{ color: 'var(--ink)' }}>{title}</h2>
      {desc && <p className="text-[13.5px] mt-1" style={{ color: 'var(--muted)' }}>{desc}</p>}
      <div className="mt-5 space-y-4">{children}</div>
    </section>
  );
}

function Field({ label, children, hint }: { label: string; children: React.ReactNode; hint?: string }) {
  return (
    <div>
      <label className="label">{label}</label>
      {children}
      {hint && <p className="text-[12px] mt-1" style={{ color: 'var(--muted)' }}>{hint}</p>}
    </div>
  );
}

function Choices<T extends string>({ options, value, onChange }: {
  options: { value: T; label: string }[]; value: T | '' | null; onChange: (v: T) => void;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((o) => {
        const active = value === o.value;
        return (
          <button key={o.value} type="button" onClick={() => onChange(o.value)}
            className="text-[14px] font-medium rounded-lg px-3.5 py-2 transition-colors"
            style={{
              background: active ? 'var(--gold)' : '#fff',
              color: active ? '#fff' : 'var(--ink-soft)',
              border: `1px solid ${active ? 'var(--gold)' : 'var(--line)'}`,
            }}>
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

function FormView({
  draft, set, files, setFiles, sigRef, setHasSig, busy, error, onSubmit, editKind, existing, feedback,
}: {
  draft: ScholarshipFormDraft;
  set: <K extends keyof ScholarshipFormDraft>(k: K, v: ScholarshipFormDraft[K]) => void;
  files: Record<UploadKey, File | null>;
  setFiles: React.Dispatch<React.SetStateAction<Record<UploadKey, File | null>>>;
  sigRef: React.RefObject<SignaturePadHandle | null>;
  setHasSig: (v: boolean) => void;
  busy: boolean; error: string | null; onSubmit: () => void;
  editKind: EditKind; existing: ScholarshipApplication | null; feedback: string | null;
}) {
  const isEdit = editKind !== 'new';
  const isRevision = editKind === 'revision';
  const socials: [keyof ScholarshipFormDraft, string][] = [
    ['instagram', 'Instagram'], ['xTwitter', 'X (Twitter)'], ['facebook', 'Facebook'],
    ['linkedin', 'LinkedIn'], ['tiktok', 'TikTok'], ['otherSocial', 'Diğer'],
  ];

  return (
    <div className="space-y-6 fade-up">
      <div>
        <h1 className="font-display font-semibold text-[30px] tracking-tight" style={{ color: 'var(--ink)' }}>
          {isRevision ? 'Başvurunuzu Düzenleyin' : editKind === 'update' ? 'Başvurunuzu Güncelleyin' : 'Burs Başvuru Formu'}
        </h1>
        <p className="mt-2 text-[15px]" style={{ color: 'var(--ink-soft)' }}>
          Tüm alanları eksiksiz doldurun. Yıldızlı alanlar zorunludur.
        </p>
      </div>

      {isRevision && feedback && (
        <div className="rounded-xl px-4 py-3.5 text-[14px] flex items-start gap-2.5" style={{ background: '#FDF3E6', color: 'var(--warning)' }}>
          <IconAlert width={17} height={17} className="mt-0.5 shrink-0" />
          <span><b>Kurul notu:</b> {feedback}</span>
        </div>
      )}

      {error && (
        <div className="rounded-xl px-4 py-3.5 text-[14px] flex items-start gap-2.5" style={{ background: '#FBEAE8', color: 'var(--error)' }}>
          <IconAlert width={17} height={17} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Kişisel */}
      <Section title="Kişisel Bilgiler">
        <Field label="Ad Soyad"><input className="input" value={draft.fullName} onChange={(e) => set('fullName', e.target.value)} /></Field>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label={draft.country === 'Türkiye' ? 'Pasaport No (isteğe bağlı)' : 'Pasaport No'}
            hint={draft.country === 'Türkiye' ? 'Türkiye vatandaşları için zorunlu değildir.' : undefined}>
            <input className="input" value={draft.passportNo} onChange={(e) => set('passportNo', sanitizePassport(e.target.value))} placeholder="U1234567" /></Field>
          <Field label={draft.country === 'Türkiye' ? 'Kimlik No' : 'Kimlik No (isteğe bağlı)'}
            hint={draft.country === 'Türkiye' ? 'TC kimlik numaranızı giriniz.' : 'TC / yabancı kimlik numaranız varsa giriniz.'}>
            <input className="input" inputMode="numeric" value={draft.nationalId} onChange={(e) => set('nationalId', sanitizeNationalId(e.target.value))} placeholder="11 haneli" /></Field>
        </div>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="E-posta"><input className="input" type="email" value={draft.email} onChange={(e) => set('email', e.target.value)} /></Field>
          <Field label="Telefon"><input className="input" type="tel" value={draft.phone} onChange={(e) => set('phone', e.target.value)} placeholder="05xx xxx xx xx" /></Field>
        </div>
        <Field label="Türkiye Adresi">
          {!draft.noTrAddress && (
            <textarea className="input" value={draft.trAddress} onChange={(e) => set('trAddress', e.target.value)} />
          )}
          <button type="button" onClick={() => { const v = !draft.noTrAddress; set('noTrAddress', v); if (v) set('trAddress', ''); }}
            className={`flex items-start gap-3 text-left ${draft.noTrAddress ? '' : 'mt-3'}`}>
            <span className="grid place-items-center rounded-md shrink-0 mt-0.5" style={{ width: 22, height: 22, background: draft.noTrAddress ? 'var(--gold)' : '#fff', border: `1.5px solid ${draft.noTrAddress ? 'var(--gold)' : 'var(--line)'}`, color: '#fff' }}>
              {draft.noTrAddress && <IconCheck width={15} height={15} />}
            </span>
            <span className="text-[14px] font-medium leading-snug" style={{ color: 'var(--ink)' }}>
              Henüz Türkiye adresiniz yoksa bu kutucuğu işaretleyiniz. Türkiye adresiniz belli olduğunda güncellemeniz gerekmektedir.
            </span>
          </button>
        </Field>
        <Field label="Yaşadığınız Ülke">
          <Choices options={COUNTRY_OPTIONS.map((c) => ({ value: c, label: c }))} value={draft.country} onChange={(v) => set('country', v)} />
        </Field>
      </Section>

      {/* Akademik */}
      <Section title="Akademik Bilgiler">
        <Field label="Üniversite"><input className="input" value={draft.university} onChange={(e) => set('university', e.target.value)} /></Field>
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Fakülte"><input className="input" value={draft.faculty} onChange={(e) => set('faculty', e.target.value)} /></Field>
          <Field label="Bölüm"><input className="input" value={draft.department} onChange={(e) => set('department', e.target.value)} /></Field>
        </div>
        <Field label="Sınıf">
          <Choices options={CLASS_YEAR_OPTIONS.map((c) => ({ value: c, label: c }))} value={draft.classYear} onChange={(v) => set('classYear', v)} />
        </Field>
        <Field label="Sınıf tekrarı yaptınız mı?">
          <Choices options={[{ value: 'e', label: 'Evet' }, { value: 'h', label: 'Hayır' }]}
            value={draft.repeatedClass === null ? '' : draft.repeatedClass ? 'e' : 'h'}
            onChange={(v) => set('repeatedClass', v === 'e')} />
        </Field>
        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="İlkokul"><input className="input" value={draft.primarySchool} onChange={(e) => set('primarySchool', e.target.value)} /></Field>
          <Field label="Ortaokul"><input className="input" value={draft.middleSchool} onChange={(e) => set('middleSchool', e.target.value)} /></Field>
          <Field label="Lise"><input className="input" value={draft.highSchool} onChange={(e) => set('highSchool', e.target.value)} /></Field>
        </div>
      </Section>

      {/* Aile */}
      <Section title="Aile Bilgileri">
        <Field label="Baba durumu">
          <Choices options={[{ value: 'e', label: 'Sağ' }, { value: 'h', label: 'Vefat Etti' }]}
            value={draft.fatherAlive === null ? '' : draft.fatherAlive ? 'e' : 'h'}
            onChange={(v) => { const alive = v === 'e'; set('fatherAlive', alive); if (!alive) { set('fatherJob', ''); set('fatherAge', ''); } }} />
        </Field>
        {draft.fatherAlive && (
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Baba mesleği"><input className="input" value={draft.fatherJob} onChange={(e) => set('fatherJob', e.target.value)} /></Field>
            <Field label="Baba yaşı"><input className="input" inputMode="numeric" value={draft.fatherAge} onChange={(e) => set('fatherAge', e.target.value.replace(/\D/g, '').slice(0, 3))} /></Field>
          </div>
        )}
        <Field label="Anne durumu">
          <Choices options={[{ value: 'e', label: 'Sağ' }, { value: 'h', label: 'Vefat Etti' }]}
            value={draft.motherAlive === null ? '' : draft.motherAlive ? 'e' : 'h'}
            onChange={(v) => { const alive = v === 'e'; set('motherAlive', alive); if (!alive) { set('motherJob', ''); set('motherAge', ''); } }} />
        </Field>
        {draft.motherAlive && (
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Anne mesleği"><input className="input" value={draft.motherJob} onChange={(e) => set('motherJob', e.target.value)} /></Field>
            <Field label="Anne yaşı"><input className="input" inputMode="numeric" value={draft.motherAge} onChange={(e) => set('motherAge', e.target.value.replace(/\D/g, '').slice(0, 3))} /></Field>
          </div>
        )}
        <Field label="Aile ikamet durumu">
          <Choices options={FAMILY_RESIDENCE_OPTIONS} value={draft.familyResidence} onChange={(v) => set('familyResidence', v as FamilyResidence)} />
        </Field>
      </Section>

      {/* Banka */}
      <Section title="Banka Bilgileri" desc="Burs ödemesi bu hesaba yapılacaktır.">
        <button type="button" onClick={() => set('noBankAccount', !draft.noBankAccount)} className="flex items-center gap-3">
          <span className="grid place-items-center rounded-md shrink-0" style={{ width: 22, height: 22, background: draft.noBankAccount ? 'var(--gold)' : '#fff', border: `1.5px solid ${draft.noBankAccount ? 'var(--gold)' : 'var(--line)'}`, color: '#fff' }}>
            {draft.noBankAccount && <IconCheck width={15} height={15} />}
          </span>
          <span className="text-[14px] font-medium" style={{ color: 'var(--ink)' }}>Henüz banka hesabım yok (1. sınıf)</span>
        </button>
        {!draft.noBankAccount && (
          <>
            <Field label="Banka Adı"><input className="input" value={draft.bankName} onChange={(e) => set('bankName', e.target.value)} /></Field>
            <Field label="IBAN"><input className="input" value={draft.iban} onChange={(e) => set('iban', sanitizeIban(e.target.value))} placeholder="TR00 0000 0000 0000 0000 0000 00" /></Field>
          </>
        )}
      </Section>

      {/* Sosyal medya */}
      <Section title="Sosyal Medya" desc="İsteğe bağlı. Hesaplarınızı kullanıcı adı veya bağlantı olarak girebilirsiniz.">
        <div className="grid sm:grid-cols-2 gap-4">
          {socials.map(([k, label]) => (
            <Field key={k as string} label={label}>
              <input className="input" value={draft[k] as string} onChange={(e) => set(k, e.target.value as never)} />
            </Field>
          ))}
        </div>
      </Section>

      {/* Referans */}
      <Section title="Referans" desc="İsteğe bağlı. Sizi tanıyan ve vakfa referans olabilecek bir kişi varsa bilgilerini yazabilirsiniz.">
        <Field label="Referans kişi" hint="Referansınız yoksa bu alanı boş bırakabilirsiniz.">
          <input className="input" value={draft.referencePerson} onChange={(e) => set('referencePerson', e.target.value)}
            placeholder="Ad Soyad · Yakınlık / Kurum · Telefon" />
        </Field>
      </Section>

      {/* Belgeler */}
      <Section title="Belgeler" desc={isEdit ? 'Mevcut belgeleriniz korunur; yalnızca değiştirmek istediğiniz belgeyi yeniden yükleyin.' : 'Dört belgenin tümü zorunludur. Fotoğraf veya PDF yükleyebilirsiniz.'}>
        {UPLOADS.map((u) => (
          <UploadField key={u.key} label={u.label}
            note={isEdit && docPath(existing, u.key) && !files[u.key] ? 'Mevcut belgeniz kayıtlı. Yeni dosya yüklerseniz eskisinin yerine geçer.' : u.note}
            accept={u.accept}
            file={files[u.key]} onPick={(f) => setFiles((prev) => ({ ...prev, [u.key]: f }))} />
        ))}
      </Section>

      {/* Beyanlar */}
      <Section title="Beyan ve Onaylar" desc="Aşağıdaki beyanların tümünü okuyup onaylamanız gerekmektedir.">
        {CONSENTS.map((c) => (
          <ConsentBlock key={c.key} def={c}
            checked={!!draft[toConsentDraftKey(c.key)]}
            onToggle={(v) => set(toConsentDraftKey(c.key), v as never)} />
        ))}
      </Section>

      {/* İmza */}
      <Section title="İmza" desc={isEdit && existing?.signatureUrl ? 'Mevcut imzanız kayıtlıdır ve korunur. Değiştirmek isterseniz yeniden çizin.' : 'Başvurunuzu imzalayın.'}>
        <SignaturePad ref={sigRef} onChange={setHasSig} />
      </Section>

      <div className="flex items-center gap-3 pb-4">
        <button onClick={onSubmit} disabled={busy} className="btn btn-gold !py-3.5 !px-7 text-[16px]">
          {busy ? 'Gönderiliyor…' : isRevision ? 'Güncelle ve Gönder' : editKind === 'update' ? 'Değişiklikleri Kaydet' : 'Başvuruyu Gönder'}
          {!busy && <IconArrowRight width={18} height={18} />}
        </button>
        <span className="text-[13px]" style={{ color: 'var(--muted)' }}>Göndermeden önce bilgilerinizi kontrol edin.</span>
      </div>
    </div>
  );
}

// ===========================================================================
// helpers
// ===========================================================================

function toConsentDraftKey(k: ConsentKey): keyof ScholarshipFormDraft {
  const map: Record<ConsentKey, keyof ScholarshipFormDraft> = {
    consent_taahhutname: 'consentTaahhutname',
    consent_adli: 'consentAdli',
    consent_kvkk: 'consentKvkk',
    consent_sosyal_medya: 'consentSosyalMedya',
    consent_karne_beyan: 'consentKarneBeyan',
  };
  return map[k];
}

function applicationToDraft(a: ScholarshipApplication): ScholarshipFormDraft {
  return {
    fullName: a.fullName, passportNo: a.passportNo, nationalId: a.nationalId, email: a.email,
    phone: a.phone, trAddress: a.trAddress, noTrAddress: a.noTrAddress, country: a.country,
    university: a.university, faculty: a.faculty, department: a.department, classYear: a.classYear,
    repeatedClass: a.repeatedClass, primarySchool: a.primarySchool, middleSchool: a.middleSchool, highSchool: a.highSchool,
    fatherAlive: a.fatherAlive, fatherJob: a.fatherJob, fatherAge: a.fatherAge,
    motherAlive: a.motherAlive, motherJob: a.motherJob, motherAge: a.motherAge, familyResidence: a.familyResidence,
    noBankAccount: a.noBankAccount, bankName: a.bankName, iban: a.iban,
    instagram: a.instagram, xTwitter: a.xTwitter, facebook: a.facebook, linkedin: a.linkedin, tiktok: a.tiktok, otherSocial: a.otherSocial,
    referencePerson: a.referencePerson,
    consentTaahhutname: a.consentTaahhutname, consentAdli: a.consentAdli, consentKvkk: a.consentKvkk,
    consentSosyalMedya: a.consentSosyalMedya, consentKarneBeyan: a.consentKarneBeyan,
  };
}

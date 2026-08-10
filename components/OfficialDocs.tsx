'use client';

// The foundation's official signed documents, rebuilt from stored application
// data + the applicant's drawn signature. Mirrors the mobile app's expo-print
// templates (src/lib/scholarshipPdf.ts): petition w/ board table, Bursiyer
// Karnesi, Taahhütname, Adli Durum, KVKK, Sosyal Medya. Styles: `odoc-*` in
// globals.css — screen shows stacked papers, print puts one document per page.

import {
  TAAHHUTNAME_INTRO, TAAHHUTNAME_MADDELER, TAAHHUTNAME_CLOSING,
  ADLI_DURUM_TEXT, KVKK_TEXT, SOSYAL_MEDYA_BEYAN, KARNE_BEYAN,
  FAMILY_RESIDENCE_OPTIONS, type ScholarshipApplication,
} from '@/lib/scholarship-constants';
import { formatIban } from '@/lib/validation';

const FOUNDATION = 'BALKAN ÜLKELERİ KÜLTÜREL ARAŞTIRMALAR VE EĞİTİM VAKFI';

const BOARD: [string, string][] = [
  ['Hıfzı Kuruşa', 'Yön. Kurulu Başkanı'],
  ['F. Özlem Baran', 'Yön. Kurulu Başkan V.'],
  ['Burhan Varol', 'Yön. Kurulu Bşk. Yrd.'],
  ['Cüneyt Volkan Kurtuldu', 'Yön. Kurulu Bşk. Yrd.'],
  ['Nur Tunç', 'Yön. Kurulu Üyesi'],
  ['Mine Bayram', 'Yön. Kurulu Üyesi'],
  ['Necmettin Yeta', 'Yön. Kurulu Üyesi'],
  ['Hülya Akandır', 'Yön. Kurulu Üyesi'],
  ['Mehmet Akif Sözüeroğlu', 'Yön. Kurulu Üyesi'],
];

const dash = (s: string | null | undefined) => (s && s.trim() ? s : '—');
const yesNo = (v: boolean | null) => (v === true ? 'Evet' : v === false ? 'Hayır' : '—');
const parentInfo = (alive: boolean | null, job: string, age: string) =>
  alive === false ? 'Vefat etti' : dash([job, age].filter(Boolean).join(' / '));
const fmtDate = (iso: string) => {
  const d = new Date(iso);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}/${p(d.getMonth() + 1)}/${d.getFullYear()}`;
};

export function OfficialDocs({ app, sigUrl }: { app: ScholarshipApplication; sigUrl: string | null }) {
  const date = fmtDate(app.submittedAt ?? app.createdAt);
  const residence = FAMILY_RESIDENCE_OPTIONS.find((r) => r.value === app.familyResidence)?.label ?? '—';
  const trAddress = app.noTrAddress ? 'Henüz belli değil' : app.trAddress;
  const bank = app.noBankAccount ? 'Banka hesabı yok (1. sınıf)' : dash(app.bankName);
  const iban = app.noBankAccount ? 'Banka hesabı yok (1. sınıf)' : dash(app.iban ? formatIban(app.iban) : '');

  const Sig = () => (sigUrl
    // eslint-disable-next-line @next/next/no-img-element
    ? <img src={sigUrl} alt="İmza" className="odoc-sig" />
    : <span className="odoc-nosig">İmza kaydı bulunamadı</span>);

  const Hdr = ({ subtitle }: { subtitle: string }) => (
    <div className="odoc-hdr">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/logo-icon.png" alt="Balkan Vakfı" className="odoc-logo" />
      <div>
        <div className="odoc-org">{FOUNDATION}</div>
        <div className="odoc-sub">{subtitle}</div>
      </div>
    </div>
  );

  const SignBlock = ({ withId }: { withId?: boolean }) => (
    <div className="odoc-sign">
      <div>
        <div>Adı Soyadı: <b>{dash(app.fullName)}</b></div>
        {withId && <div>Kimlik No: <b>{dash(app.nationalId)}</b></div>}
        <div>Tarih: <b>{date}</b></div>
        <div>İmza:</div>
      </div>
      <div className="odoc-sign-r"><Sig /></div>
    </div>
  );

  return (
    <>
      {/* 1 — Petition (Yönetim Kurulu Başkanlığına) */}
      <section className="odoc-paper">
        <Hdr subtitle="YÖNETİM KURULU BAŞKANLIĞINA" />
        <p className="odoc-p">
          Vakfınız tarafından yürütülen burs programına başvurmak istiyorum. Aşağıda bilgileri
          yer alan öğrenciniz olarak, başvuru formu ve ekinde sunmuş olduğum belgelerin
          değerlendirilerek tarafıma burs desteği sağlanmasını arz ederim.
        </p>
        <table className="odoc-cols">
          <thead><tr><th>ÜNİVERSİTE</th><th>FAKÜLTE</th><th>BÖLÜM - SINIF</th></tr></thead>
          <tbody><tr><td>{dash(app.university)}</td><td>{dash(app.faculty)}</td><td>{dash([app.department, app.classYear].filter(Boolean).join(' - '))}</td></tr></tbody>
        </table>
        <table className="odoc-cols">
          <thead><tr><th>SINIF TEKRARI YAPTINIZ MI?</th><th>KİMLİK NUMARANIZ</th><th>TELEFON NUMARANIZ</th></tr></thead>
          <tbody><tr><td>{yesNo(app.repeatedClass)}</td><td>{dash(app.nationalId)}</td><td>{dash(app.phone)}</td></tr></tbody>
        </table>
        <table className="odoc-cols">
          <thead><tr><th>TARİH</th><th>ADINIZ SOYADINIZ</th><th>İMZA</th></tr></thead>
          <tbody><tr><td>{date}</td><td>{dash(app.fullName)}</td><td className="odoc-sigcell"><Sig /></td></tr></tbody>
        </table>
        <div className="odoc-band">AKADEMİK DESTEK VE DEĞERLENDİRME KURULU</div>
        <table className="odoc-board">
          <thead><tr><th>Adı Soyadı</th><th>Görevi</th><th>İmza</th></tr></thead>
          <tbody>{BOARD.map(([n, r]) => <tr key={n}><td>{n}</td><td>{r}</td><td /></tr>)}</tbody>
        </table>
        <p className="odoc-foot">
          Başvuru sahibi tarafından sunulan bilgi ve belgeler ile Akademik Destek ve
          Değerlendirme Kurulu&apos;nun görüş ve tavsiyeleri incelenmiş olup, öğrencinin Balkan
          Ülkeleri Kültürel Araştırmalar ve Eğitim Vakfı burs programından yararlanması uygun
          görülmüştür.
        </p>
      </section>

      {/* 2 — Bursiyer Karnesi */}
      <section className="odoc-paper">
        <Hdr subtitle="BURSİYER KARNESİ" />
        <table className="odoc-grid">
          <tbody>
            <tr><td className="k">Adı Soyadı</td><td>{dash(app.fullName)}</td></tr>
            <tr><td className="k">Pasaport No</td><td>{dash(app.passportNo)}</td></tr>
            <tr><td className="k">E-Posta Adresi</td><td>{dash(app.email)}</td></tr>
            <tr><td className="k">Cep Telefon No</td><td>{dash(app.phone)}</td></tr>
            <tr><td className="k">TR İkametgah</td><td>{dash(trAddress)}</td></tr>
            <tr><td className="k">Okul - Bölüm - Sınıf</td><td>{dash([app.university, app.department, app.classYear].filter(Boolean).join(' - '))}</td></tr>
            <tr><td className="k">Yaşadığı Ülke</td><td>{dash(app.country)}</td></tr>
          </tbody>
        </table>
        <div className="odoc-band">EĞİTİM BİLGİLERİ</div>
        <table className="odoc-cols">
          <thead><tr><th>İLKOKUL</th><th>ORTAOKUL</th><th>LİSE</th></tr></thead>
          <tbody><tr><td>{dash(app.primarySchool)}</td><td>{dash(app.middleSchool)}</td><td>{dash(app.highSchool)}</td></tr></tbody>
        </table>
        <div className="odoc-band">AİLE BİLGİLERİ</div>
        <table className="odoc-cols">
          <thead><tr><th>BABA MESLEĞİ VE YAŞI</th><th>ANNE MESLEĞİ VE YAŞI</th><th>AİLENİZİN İKAMETİ</th></tr></thead>
          <tbody><tr><td>{parentInfo(app.fatherAlive, app.fatherJob, app.fatherAge)}</td><td>{parentInfo(app.motherAlive, app.motherJob, app.motherAge)}</td><td>{residence}</td></tr></tbody>
        </table>
        <div className="odoc-band">BURS KAZANILMASI DURUMUNDA İHTİYAÇ DUYULAN BİLGİLER</div>
        <table className="odoc-cols">
          <thead><tr><th>BANKA ADI</th><th>IBAN NO</th></tr></thead>
          <tbody><tr><td>{bank}</td><td>{iban}</td></tr></tbody>
        </table>
      </section>

      {/* 3 — Beyan ve Taahhüt (own page so printed papers can be divided per document) */}
      <section className="odoc-paper">
        <Hdr subtitle="BURSİYER KARNESİ" />
        <div className="odoc-title">BEYAN VE TAAHHÜT</div>
        <p className="odoc-decl">{KARNE_BEYAN}</p>
        <SignBlock />
      </section>

      {/* 4 — Taahhütname */}
      <section className="odoc-paper">
        <Hdr subtitle="YÖNETİM KURULU BAŞKANLIĞINA" />
        <div className="odoc-title">BURSİYER ADAYI BEYAN VE TAAHHÜTNAMESİ</div>
        <p className="odoc-decl">{TAAHHUTNAME_INTRO}</p>
        <ol className="odoc-madde">
          {TAAHHUTNAME_MADDELER.map((m, i) => <li key={i}>{m}</li>)}
        </ol>
        <p className="odoc-decl">{TAAHHUTNAME_CLOSING}</p>
        <SignBlock withId />
      </section>

      {/* 5 — Adli Durum Beyanı */}
      <section className="odoc-paper">
        <Hdr subtitle="YÖNETİM KURULU BAŞKANLIĞINA" />
        <div className="odoc-title">ADLİ DURUM BEYANI</div>
        {ADLI_DURUM_TEXT.map((p, i) => <p key={i} className="odoc-decl">{p}</p>)}
        <SignBlock />
      </section>

      {/* 6 — KVKK Açık Rıza Beyanı */}
      <section className="odoc-paper">
        <Hdr subtitle="YÖNETİM KURULU BAŞKANLIĞINA" />
        <div className="odoc-title">KİŞİSEL VERİLERİN İŞLENMESİNE İLİŞKİN AÇIK RIZA BEYANI</div>
        {KVKK_TEXT.map((p, i) => <p key={i} className="odoc-decl">{p}</p>)}
        <SignBlock withId />
      </section>

      {/* 7 — Sosyal Medya */}
      <section className="odoc-paper">
        <Hdr subtitle="YÖNETİM KURULU BAŞKANLIĞINA" />
        <div className="odoc-title">SOSYAL MEDYA BİLGİLERİ</div>
        <p className="odoc-decl">
          Aşağıda yer alan bilgiler, bursiyerlerimizle iletişimin güçlendirilmesi, vakıf
          faaliyetleri hakkında bilgilendirme yapılması ve bursiyer ağının oluşturulması
          amacıyla talep edilmektedir.
        </p>
        <div className="odoc-sm"><span>Instagram Kullanıcı Adı:</span> <b>{dash(app.instagram)}</b></div>
        <div className="odoc-sm"><span>X (Twitter) Kullanıcı Adı:</span> <b>{dash(app.xTwitter)}</b></div>
        <div className="odoc-sm"><span>Facebook Hesabı:</span> <b>{dash(app.facebook)}</b></div>
        <div className="odoc-sm"><span>LinkedIn Hesabı:</span> <b>{dash(app.linkedin)}</b></div>
        <div className="odoc-sm"><span>TikTok Hesabı:</span> <b>{dash(app.tiktok)}</b></div>
        <div className="odoc-sm"><span>Diğer Sosyal Medya Hesapları:</span> <b>{dash(app.otherSocial)}</b></div>
        <p className="odoc-decl">{SOSYAL_MEDYA_BEYAN}</p>
        <SignBlock />
      </section>
    </>
  );
}

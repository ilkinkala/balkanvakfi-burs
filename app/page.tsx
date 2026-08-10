import Link from 'next/link';
import { SiteHeader } from '@/components/SiteHeader';
import { SiteFooter } from '@/components/SiteFooter';
import { Faq } from '@/components/Faq';
import {
  IconArrowRight, IconGraduation, IconShield,
  IconGlobe, IconHeart, IconCheck,
} from '@/components/icons';

export default function Home() {
  return (
    <>
      <SiteHeader />

      {/* ---------------------------------------------------------------- Hero */}
      <section className="band-gold">
        <div className="mx-auto max-w-6xl px-5 pt-16 pb-20 sm:pt-24 sm:pb-28">
          <div className="max-w-3xl fade-up">
            <span className="chip" style={{ background: 'var(--gold-tint)', color: 'var(--gold-deep)' }}>
              <IconGraduation width={14} height={14} /> 2026 Burs Dönemi
            </span>
            <h1 className="font-display font-semibold tracking-tight mt-5 text-[40px] leading-[1.05] sm:text-[62px]" style={{ color: 'var(--ink)' }}>
              Eğitim yolculuğunuzda<br />
              <span style={{ color: 'var(--gold)' }}>yanınızdayız.</span>
            </h1>
            <p className="mt-6 text-[17px] sm:text-[19px] leading-relaxed max-w-2xl" style={{ color: 'var(--ink-soft)' }}>
              Balkan Ülkeleri Kültürel Araştırmalar ve Eğitim Vakfı burs programı,
              Balkan coğrafyasından öğrencilerin eğitimlerini desteklemek için
              kuruldu. Başvurunuzu birkaç adımda çevrimiçi tamamlayın.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/basvuru" className="btn btn-gold text-[16px] !px-6 !py-3.5">
                Burs Başvurusu Yap <IconArrowRight width={18} height={18} />
              </Link>
              <Link href="/#surec" className="btn btn-ghost text-[16px] !px-6 !py-3.5">
                Süreci İncele
              </Link>
            </div>
          </div>

          {/* Stat band */}
          <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-px rounded-2xl overflow-hidden" style={{ background: 'var(--line)', border: '1px solid var(--line)' }}>
            {[
              { k: '300+', v: 'Her yıl başvuru' },
              { k: '12', v: 'Balkan ülkesi' },
              { k: '2 aşama', v: 'Şeffaf değerlendirme' },
              { k: '%100', v: 'Çevrimiçi süreç' },
            ].map((s) => (
              <div key={s.v} className="px-5 py-6" style={{ background: 'var(--surface)' }}>
                <div className="font-display font-semibold text-[28px]" style={{ color: 'var(--gold)' }}>{s.k}</div>
                <div className="text-[13px] mt-1" style={{ color: 'var(--muted)' }}>{s.v}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- About */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { icon: IconGlobe, t: 'Balkan bağı', d: 'Kosova, Arnavutluk, Kuzey Makedonya, Bosna-Hersek ve tüm Balkan coğrafyasından öğrencilere açık.' },
            { icon: IconGraduation, t: 'Her seviye', d: 'Hazırlıktan doktoraya; ön lisans, lisans, yüksek lisans ve doktora öğrencileri başvurabilir.' },
            { icon: IconHeart, t: 'Karşılıksız destek', d: 'Vakıf, imkânları ölçüsünde eğitim ve gelişim faaliyetleriyle bursiyerlerinin yanında olur.' },
          ].map((c) => (
            <div key={c.t} className="card p-7">
              <span className="grid place-items-center rounded-xl" style={{ width: 46, height: 46, background: 'var(--gold-tint)', color: 'var(--gold-deep)' }}>
                <c.icon width={22} height={22} />
              </span>
              <h3 className="font-display font-semibold text-[19px] mt-4" style={{ color: 'var(--ink)' }}>{c.t}</h3>
              <p className="mt-2 text-[14.5px] leading-relaxed" style={{ color: 'var(--ink-soft)' }}>{c.d}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------------ Süreç */}
      <section id="surec" style={{ background: 'var(--surface)', borderTop: '1px solid var(--line)', borderBottom: '1px solid var(--line)' }}>
        <div className="mx-auto max-w-6xl px-5 py-20 sm:py-24 relative overflow-hidden">
          {/* Giant watermark behind the timeline */}
          <span aria-hidden className="hidden md:block absolute left-1/2 -translate-x-1/2 font-display font-semibold select-none pointer-events-none"
            style={{ top: '30%', fontSize: 290, lineHeight: 1, color: 'var(--gold)', opacity: 0.06, whiteSpace: 'nowrap' }}>
            balkan
          </span>

          <div className="relative text-center max-w-2xl mx-auto">
            <div className="text-[13px] font-semibold uppercase" style={{ letterSpacing: '.35em', color: 'var(--gold-deep)' }}>Süreç</div>
            <h2 className="font-display font-semibold text-[32px] sm:text-[42px] tracking-tight mt-3" style={{ color: 'var(--ink)' }}>
              Başvuru nasıl <em style={{ color: 'var(--gold)' }}>işliyor?</em>
            </h2>
            <p className="mt-4 text-[16px] leading-relaxed" style={{ color: 'var(--ink-soft)' }}>
              Tüm süreç çevrimiçi ve şeffaf. Hesabınızı oluşturun, formu doldurun,
              belgelerinizi yükleyin ve başvurunuzun durumunu adım adım takip edin.
            </p>
          </div>

          <div className="relative mt-14 sm:mt-16">
            {/* Connecting line between the step circles (desktop) */}
            <div className="hidden md:block absolute" style={{ left: '12.5%', right: '12.5%', top: 44, height: 1, background: 'var(--line-strong, var(--line))' }} />
            <div className="grid md:grid-cols-4 gap-10 md:gap-6">
              {[
                { n: '01', t: 'Hesap oluşturun', d: 'E-posta adresiniz ve şifrenizle birkaç saniyede kayıt olun.' },
                { n: '02', t: 'Formu doldurun', d: 'Kişisel, akademik ve aile bilgilerinizi girin; belgelerinizi yükleyip imzalayın.' },
                { n: '03', t: 'Gönderin, kontrol edin', d: 'Başvurunuz alınır. Kurul incelemeye alana kadar bilgilerinizi güncelleyebilirsiniz.' },
                { n: '04', t: 'Sonucu takip edin', d: 'Kurul ve yönetim değerlendirmesini hesabınızdan gerçek zamanlı izleyin.' },
              ].map((s) => (
                <div key={s.n} className="relative flex md:flex-col md:items-center items-start md:text-center text-left gap-5 md:gap-0">
                  <span className="grid place-items-center rounded-full shrink-0 font-display font-semibold text-[21px]"
                    style={{
                      width: 88, height: 88,
                      background: 'linear-gradient(135deg, #EBDCC2 0%, #CFA76B 100%)',
                      color: '#5C4526',
                      boxShadow: '0 10px 26px rgba(192,148,86,.28)',
                    }}>
                    {s.n}
                  </span>
                  <div>
                    <h3 className="font-display font-semibold text-[19px] md:mt-6" style={{ color: 'var(--ink)' }}>{s.t}</h3>
                    <p className="mt-1.5 md:mt-2 text-[14px] leading-relaxed md:max-w-[250px] md:mx-auto" style={{ color: 'var(--ink-soft)' }}>{s.d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- Belgeler */}
      <section className="mx-auto max-w-6xl px-5 py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-start">
          <div>
            <h2 className="font-display font-semibold text-[32px] sm:text-[40px] tracking-tight" style={{ color: 'var(--ink)' }}>
              Hazırlamanız gereken belgeler
            </h2>
            <p className="mt-4 text-[16px] leading-relaxed" style={{ color: 'var(--ink-soft)' }}>
              Başvuruya başlamadan önce bu dört belgeyi hazır bulundurmanız süreci
              hızlandırır. Belgeler fotoğraf ya da PDF olabilir.
            </p>
            <div className="mt-8">
              <Link href="/basvuru" className="btn btn-ink text-[15px]">
                Başvuruya Başla <IconArrowRight width={17} height={17} />
              </Link>
            </div>
          </div>

          <div className="space-y-3">
            {[
              { t: 'Pasaport', d: 'Fotoğraflı kimlik sayfası.' },
              { t: 'Transkript', d: 'Üniversite transkripti (1. sınıfsanız lise transkripti).' },
              { t: 'Öğrenci Belgesi', d: 'e-Devlet öğrenci belgesi veya kabul/kayıt mektubu.' },
              { t: 'Vesikalık Fotoğraf', d: 'Yüzünüzün net göründüğü, açık arka planlı fotoğraf.' },
            ].map((d) => (
              <div key={d.t} className="card p-5 flex items-start gap-4">
                <span className="grid place-items-center rounded-lg shrink-0 mt-0.5" style={{ width: 34, height: 34, background: 'var(--gold-tint)', color: 'var(--gold-deep)' }}>
                  <IconCheck width={18} height={18} />
                </span>
                <div>
                  <div className="font-semibold text-[15px]" style={{ color: 'var(--ink)' }}>{d.t}</div>
                  <div className="text-[13.5px] mt-0.5" style={{ color: 'var(--ink-soft)' }}>{d.d}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------------------------------------------------- KVKK/trust */}
      <section className="mx-auto max-w-6xl px-5 pb-20">
        <div className="card p-8 sm:p-10 flex flex-col sm:flex-row items-start gap-6" style={{ background: 'var(--ink)', borderColor: 'var(--ink)' }}>
          <span className="grid place-items-center rounded-xl shrink-0" style={{ width: 52, height: 52, background: 'rgba(192,148,86,.2)', color: 'var(--gold)' }}>
            <IconShield width={26} height={26} />
          </span>
          <div>
            <h3 className="font-display font-semibold text-[22px]" style={{ color: '#fff' }}>Verileriniz güvende</h3>
            <p className="mt-2 text-[15px] leading-relaxed max-w-2xl" style={{ color: 'rgba(255,255,255,.7)' }}>
              Başvuru kapsamında paylaştığınız tüm bilgiler 6698 sayılı Kişisel
              Verilerin Korunması Kanunu kapsamında işlenir. Yüklediğiniz belgelere
              yalnızca siz ve değerlendirme kurulu erişebilir; belgeler özel ve
              şifreli olarak saklanır.
            </p>
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------------- SSS */}
      <section id="sss" style={{ background: 'var(--surface)', borderTop: '1px solid var(--line)' }}>
        <div className="mx-auto max-w-3xl px-5 py-20">
          <h2 className="font-display font-semibold text-[32px] sm:text-[40px] tracking-tight text-center" style={{ color: 'var(--ink)' }}>
            Sık sorulan sorular
          </h2>
          <div className="mt-10">
            <Faq />
          </div>
        </div>
      </section>

      {/* --------------------------------------------------------------- CTA */}
      <section className="band-gold">
        <div className="mx-auto max-w-6xl px-5 py-20 text-center">
          <h2 className="font-display font-semibold text-[34px] sm:text-[46px] tracking-tight" style={{ color: 'var(--ink)' }}>
            Başvurunuzu bugün yapın
          </h2>
          <p className="mt-4 text-[17px] max-w-xl mx-auto" style={{ color: 'var(--ink-soft)' }}>
            Birkaç adımda tamamlayın. Eksik kalırsanız daha sonra kaldığınız yerden devam edebilirsiniz.
          </p>
          <div className="mt-8">
            <Link href="/basvuru" className="btn btn-gold text-[16px] !px-7 !py-4">
              Burs Başvurusu Yap <IconArrowRight width={18} height={18} />
            </Link>
          </div>
        </div>
      </section>

      <SiteFooter />
    </>
  );
}

import { BrandMark } from './BrandMark';

export function SiteFooter() {
  return (
    <footer className="no-print mt-auto" style={{ background: 'var(--ink)', color: '#fff' }}>
      <div className="mx-auto max-w-6xl px-5 py-12">
        <div className="flex flex-col sm:flex-row gap-8 sm:items-start justify-between">
          <div className="max-w-sm">
            <BrandMark light />
            <p className="mt-4 text-[14px] leading-relaxed" style={{ color: 'rgba(255,255,255,.65)' }}>
              Balkan Ülkeleri Kültürel Araştırmalar ve Eğitim Vakfı — Balkan
              coğrafyasından öğrencilere eğitim desteği.
            </p>
          </div>

          <div className="flex gap-14 text-[14px]">
            <div>
              <div className="font-semibold mb-3" style={{ color: 'rgba(255,255,255,.9)' }}>Başvuru</div>
              <ul className="space-y-2" style={{ color: 'rgba(255,255,255,.6)' }}>
                <li><a href="/basvuru" className="hover:text-white transition-colors">Burs Başvurusu</a></li>
                <li><a href="/giris" className="hover:text-white transition-colors">Giriş Yap</a></li>
                <li><a href="/#surec" className="hover:text-white transition-colors">Süreç</a></li>
                <li><a href="/#sss" className="hover:text-white transition-colors">Sık Sorulanlar</a></li>
              </ul>
            </div>
            <div>
              <div className="font-semibold mb-3" style={{ color: 'rgba(255,255,255,.9)' }}>Vakıf</div>
              <ul className="space-y-2" style={{ color: 'rgba(255,255,255,.6)' }}>
                <li><a href="https://www.balkanvakfi.org.tr" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Vakıf Sitesi</a></li>
                <li><a href="https://www.balkanvakfi.org.tr/iletisim" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">İletişim</a></li>
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-10 pt-6 text-[13px] flex flex-col sm:flex-row gap-2 justify-between" style={{ borderTop: '1px solid rgba(255,255,255,.12)', color: 'rgba(255,255,255,.5)' }}>
          <span>© {new Date().getFullYear()} Balkan Vakfı. Tüm hakları saklıdır.</span>
          <span>Ankara, Türkiye</span>
        </div>
      </div>
    </footer>
  );
}

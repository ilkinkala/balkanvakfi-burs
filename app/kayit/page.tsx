'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AuthShell } from '@/components/AuthShell';
import { createClient } from '@/lib/supabase/client';
import { isValidEmail } from '@/lib/validation';
import { IconAlert, IconMail } from '@/components/icons';

export default function KayitPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [password2, setPassword2] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!name.trim()) return setError('Lütfen ad soyad giriniz.');
    if (!isValidEmail(email)) return setError('Lütfen geçerli bir e-posta adresi giriniz.');
    if (password.length < 6) return setError('Şifre en az 6 karakter olmalıdır.');
    if (password !== password2) return setError('Şifreler eşleşmiyor. Lütfen aynı şifreyi iki kez giriniz.');

    setBusy(true);
    const supabase = createClient();
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: { name: name.trim(), phone: phone.trim() },
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });
    setBusy(false);
    if (error) {
      setError(error.message.includes('already registered')
        ? 'Bu e-posta zaten kayıtlı. Giriş yapmayı deneyin.'
        : error.message);
      return;
    }
    // If email confirmation is OFF, we get a session immediately → go straight in.
    if (data.session) {
      router.push('/basvuru');
      router.refresh();
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <AuthShell title="E-postanızı doğrulayın" subtitle="Son bir adım kaldı.">
        <div className="flex flex-col items-center text-center py-2">
          <span className="grid place-items-center rounded-full" style={{ width: 56, height: 56, background: 'var(--gold-tint)', color: 'var(--gold-deep)' }}>
            <IconMail width={26} height={26} />
          </span>
          <p className="mt-5 text-[15px] leading-relaxed" style={{ color: 'var(--ink-soft)' }}>
            <b style={{ color: 'var(--ink)' }}>{email}</b> adresine bir doğrulama
            bağlantısı gönderdik. Bağlantıya tıkladıktan sonra başvurunuza
            başlayabilirsiniz.
          </p>
          <p className="mt-4 text-[13px]" style={{ color: 'var(--muted)' }}>
            E-postayı göremiyorsanız spam/gereksiz klasörünü kontrol edin.
          </p>
          <Link href="/giris" className="btn btn-ghost mt-6 w-full">Giriş sayfasına git</Link>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Hesap oluşturun" subtitle="Burs başvurusu için önce bir hesap oluşturun.">
      <form onSubmit={submit} className="space-y-4">
        {error && (
          <div className="chip w-full !justify-start" style={{ background: '#FBEAE8', color: 'var(--error)' }}>
            <IconAlert width={15} height={15} /> {error}
          </div>
        )}
        <div>
          <label className="label">Ad Soyad</label>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="Adınız Soyadınız" autoComplete="name" />
        </div>
        <div>
          <label className="label">E-posta</label>
          <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ornek@eposta.com" autoComplete="email" />
        </div>
        <div>
          <label className="label">Telefon <span style={{ color: 'var(--muted)', fontWeight: 400 }}>(isteğe bağlı)</span></label>
          <input className="input" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="05xx xxx xx xx" autoComplete="tel" />
        </div>
        <div>
          <label className="label">Şifre</label>
          <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="En az 6 karakter" autoComplete="new-password" />
        </div>
        <div>
          <label className="label">Şifre (tekrar)</label>
          <input className="input" type="password" value={password2} onChange={(e) => setPassword2(e.target.value)} placeholder="Şifrenizi tekrar girin" autoComplete="new-password" />
          {password2.length > 0 && password !== password2 && (
            <p className="text-[12px] mt-1" style={{ color: 'var(--error)' }}>Şifreler eşleşmiyor.</p>
          )}
        </div>
        <button type="submit" disabled={busy} className="btn btn-gold w-full !py-3">
          {busy ? 'Oluşturuluyor…' : 'Hesap Oluştur'}
        </button>
      </form>
      <p className="text-center text-[13.5px] mt-5" style={{ color: 'var(--ink-soft)' }}>
        Zaten hesabınız var mı?{' '}
        <Link href="/giris" className="font-semibold" style={{ color: 'var(--gold-deep)' }}>Giriş yapın</Link>
      </p>
    </AuthShell>
  );
}

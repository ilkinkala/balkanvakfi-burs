'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AuthShell } from '@/components/AuthShell';
import { createClient } from '@/lib/supabase/client';
import { IconAlert } from '@/components/icons';

function GirisForm() {
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get('next') || '/basvuru';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(
    params.get('error') === 'onay' ? 'Doğrulama bağlantısı geçersiz veya süresi dolmuş.' : null,
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    setBusy(false);
    if (error) {
      setError(
        error.message.includes('Email not confirmed')
          ? 'E-postanız henüz doğrulanmamış. Lütfen e-postanızdaki bağlantıya tıklayın.'
          : error.message.includes('Invalid login')
          ? 'E-posta veya şifre hatalı.'
          : error.message,
      );
      return;
    }
    router.push(next);
    router.refresh();
  }

  return (
    <AuthShell title="Giriş yapın" subtitle="Başvurunuza devam etmek için giriş yapın.">
      <form onSubmit={submit} className="space-y-4">
        {error && (
          <div className="chip w-full !justify-start" style={{ background: '#FBEAE8', color: 'var(--error)' }}>
            <IconAlert width={15} height={15} /> {error}
          </div>
        )}
        <div>
          <label className="label">E-posta</label>
          <input className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="ornek@eposta.com" autoComplete="email" />
        </div>
        <div>
          <label className="label">Şifre</label>
          <input className="input" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Şifreniz" autoComplete="current-password" />
        </div>
        <button type="submit" disabled={busy} className="btn btn-gold w-full !py-3">
          {busy ? 'Giriş yapılıyor…' : 'Giriş Yap'}
        </button>
      </form>
      <p className="text-center text-[13.5px] mt-5" style={{ color: 'var(--ink-soft)' }}>
        Hesabınız yok mu?{' '}
        <Link href="/kayit" className="font-semibold" style={{ color: 'var(--gold-deep)' }}>Kayıt olun</Link>
      </p>
    </AuthShell>
  );
}

export default function GirisPage() {
  return (
    <Suspense fallback={null}>
      <GirisForm />
    </Suspense>
  );
}

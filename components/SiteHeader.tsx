'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { BrandMark } from './BrandMark';
import { createClient } from '@/lib/supabase/client';
import { IconExternal } from './icons';

interface Me {
  loggedIn: boolean;
  isReviewer: boolean;
}

export function SiteHeader() {
  const router = useRouter();
  const [me, setMe] = useState<Me>({ loggedIn: false, isReviewer: false });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let active = true;

    async function load() {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user) {
        if (active) { setMe({ loggedIn: false, isReviewer: false }); setReady(true); }
        return;
      }
      const { data: p } = await supabase
        .from('profiles')
        .select('is_admin, is_council_member')
        .eq('id', auth.user.id)
        .maybeSingle();
      if (active) {
        setMe({ loggedIn: true, isReviewer: !!(p?.is_admin || p?.is_council_member) });
        setReady(true);
      }
    }
    load();
    const { data: sub } = supabase.auth.onAuthStateChange(() => load());
    return () => { active = false; sub.subscription.unsubscribe(); };
  }, []);

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push('/');
    router.refresh();
  }

  return (
    <header className="sticky top-0 z-40 no-print" style={{ background: 'rgba(245,244,240,.85)', backdropFilter: 'blur(10px)', borderBottom: '1px solid var(--line)' }}>
      <div className="mx-auto max-w-6xl px-5 h-16 flex items-center justify-between">
        <BrandMark />

        <nav className="flex items-center gap-2 sm:gap-3">
          <a
            href="https://www.balkanvakfi.org.tr"
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline-flex items-center gap-1.5 text-[14px] font-medium px-3 py-2 rounded-lg"
            style={{ color: 'var(--ink-soft)' }}
          >
            Vakıf Sitesi <IconExternal width={15} height={15} />
          </a>

          {ready && !me.loggedIn && (
            <>
              <Link href="/giris" className="btn btn-ghost !py-2 !px-3.5 text-[14px]">Giriş</Link>
              <Link href="/basvuru" className="btn btn-gold !py-2 !px-4 text-[14px]">Başvur</Link>
            </>
          )}

          {ready && me.loggedIn && (
            <>
              {me.isReviewer && (
                <Link href="/panel" className="btn btn-ghost !py-2 !px-3.5 text-[14px]">Panel</Link>
              )}
              <Link href="/basvuru" className="btn btn-ghost !py-2 !px-3.5 text-[14px]">Başvurum</Link>
              <button onClick={signOut} className="btn btn-ink !py-2 !px-4 text-[14px]">Çıkış</button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

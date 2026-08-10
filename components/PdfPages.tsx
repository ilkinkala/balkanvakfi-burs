'use client';

import { useEffect, useState } from 'react';

const MAX_PAGES = 20;
const TARGET_WIDTH = 1600;

/**
 * Renders every page of a PDF as an inline image so uploaded PDF documents
 * appear in the on-screen review AND in the print output (Yazdır / PDF),
 * exactly like photo uploads. Uses pdfjs-dist; the worker is served from
 * /public/pdf.worker.min.mjs (copied from node_modules/pdfjs-dist/build/).
 */
export function PdfPages({ url, label }: { url: string; label: string }) {
  const [pages, setPages] = useState<string[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const pdfjs = await import('pdfjs-dist');
        // Worker served from a version-matched CDN (jsDelivr mirrors npm exactly),
        // so it never has to be bundled/uploaded. A local copy at
        // public/pdf.worker.min.mjs is kept as an offline fallback for dev.
        pdfjs.GlobalWorkerOptions.workerSrc =
          `https://cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjs.version}/build/pdf.worker.min.mjs`;
        const loadingTask = pdfjs.getDocument({ url: new URL(url, window.location.href).toString() });
        const doc = await loadingTask.promise;
        const images: string[] = [];
        const count = Math.min(doc.numPages, MAX_PAGES);
        for (let i = 1; i <= count; i++) {
          const page = await doc.getPage(i);
          const base = page.getViewport({ scale: 1 });
          const scale = Math.min(3, Math.max(1, TARGET_WIDTH / base.width));
          const viewport = page.getViewport({ scale });
          const canvas = document.createElement('canvas');
          canvas.width = Math.floor(viewport.width);
          canvas.height = Math.floor(viewport.height);
          await page.render({ canvas, viewport }).promise;
          images.push(canvas.toDataURL('image/jpeg', 0.85));
          if (cancelled) { await loadingTask.destroy(); return; }
        }
        await loadingTask.destroy();
        if (!cancelled) setPages(images);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => { cancelled = true; };
  }, [url]);

  if (failed) {
    return (
      <div className="px-4 py-3 text-[13.5px]" style={{ color: 'var(--ink-soft)' }}>
        PDF görüntülenemedi. Lütfen &quot;Belgeler&quot; bölümünden indirip ayrıca yazdırınız.
      </div>
    );
  }
  if (!pages) {
    return (
      <div className="px-4 py-3 text-[13px]" style={{ color: 'var(--muted)' }}>PDF hazırlanıyor…</div>
    );
  }
  return (
    <div style={{ background: '#fff' }}>
      {pages.map((src, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={i} src={src} alt={`${label} — sayfa ${i + 1}`} className="pdf-page-img w-full"
          style={{ display: 'block', borderTop: i > 0 ? '1px solid var(--line)' : 'none' }} />
      ))}
    </div>
  );
}

'use client';

import {
  forwardRef, useEffect, useImperativeHandle, useRef, useState,
} from 'react';

export interface SignaturePadHandle {
  toBlob: () => Promise<Blob | null>;
  clear: () => void;
  isEmpty: () => boolean;
}

/** Pointer-based signature canvas → PNG. Retina-aware. */
export const SignaturePad = forwardRef<SignaturePadHandle, { onChange?: (has: boolean) => void }>(
  function SignaturePad({ onChange }, ref) {
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const drawing = useRef(false);
    const dirty = useRef(false);
    const last = useRef<{ x: number; y: number } | null>(null);
    const [, force] = useState(0);

    useEffect(() => {
      const canvas = canvasRef.current!;
      const ratio = Math.max(window.devicePixelRatio || 1, 1);
      const rect = canvas.getBoundingClientRect();
      canvas.width = rect.width * ratio;
      canvas.height = rect.height * ratio;
      const ctx = canvas.getContext('2d')!;
      ctx.scale(ratio, ratio);
      ctx.lineWidth = 2.2;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.strokeStyle = '#1F2230';
    }, []);

    function pos(e: PointerEvent | React.PointerEvent) {
      const rect = canvasRef.current!.getBoundingClientRect();
      return { x: (e as PointerEvent).clientX - rect.left, y: (e as PointerEvent).clientY - rect.top };
    }

    function start(e: React.PointerEvent) {
      e.preventDefault();
      drawing.current = true;
      last.current = pos(e);
      canvasRef.current!.setPointerCapture(e.pointerId);
    }
    function move(e: React.PointerEvent) {
      if (!drawing.current) return;
      const ctx = canvasRef.current!.getContext('2d')!;
      const p = pos(e);
      ctx.beginPath();
      ctx.moveTo(last.current!.x, last.current!.y);
      ctx.lineTo(p.x, p.y);
      ctx.stroke();
      last.current = p;
      if (!dirty.current) {
        dirty.current = true;
        onChange?.(true);
        force((n) => n + 1);
      }
    }
    function end() { drawing.current = false; last.current = null; }

    function clear() {
      const canvas = canvasRef.current!;
      const ctx = canvas.getContext('2d')!;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      dirty.current = false;
      onChange?.(false);
      force((n) => n + 1);
    }

    useImperativeHandle(ref, () => ({
      clear,
      isEmpty: () => !dirty.current,
      toBlob: () =>
        new Promise((resolve) => {
          if (!dirty.current) return resolve(null);
          // Composite onto white so the PNG isn't transparent.
          const src = canvasRef.current!;
          const out = document.createElement('canvas');
          out.width = src.width;
          out.height = src.height;
          const ctx = out.getContext('2d')!;
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, out.width, out.height);
          ctx.drawImage(src, 0, 0);
          out.toBlob((b) => resolve(b), 'image/png');
        }),
    }));

    return (
      <div>
        <div
          className="relative rounded-xl overflow-hidden"
          style={{ border: '1px dashed var(--gold)', background: '#fff', height: 180 }}
        >
          <canvas
            ref={canvasRef}
            onPointerDown={start}
            onPointerMove={move}
            onPointerUp={end}
            onPointerLeave={end}
            style={{ width: '100%', height: '100%', touchAction: 'none', display: 'block', cursor: 'crosshair' }}
          />
          {!dirty.current && (
            <div className="absolute inset-0 grid place-items-center pointer-events-none">
              <span className="text-[14px]" style={{ color: 'var(--muted)' }}>Bu alana imzanızı çizin</span>
            </div>
          )}
        </div>
        <button type="button" onClick={clear} className="btn btn-ghost mt-3 !py-2 !px-4 text-[13px]">
          Temizle
        </button>
      </div>
    );
  },
);

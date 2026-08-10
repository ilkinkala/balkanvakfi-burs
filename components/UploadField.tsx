'use client';

import { useRef } from 'react';
import { IconUpload, IconCheck, IconX, IconDoc } from './icons';

export function UploadField({
  label,
  note,
  accept,
  file,
  onPick,
}: {
  label: string;
  note?: string;
  accept: string;
  file: File | null;
  onPick: (f: File | null) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const has = !!file;

  return (
    <div className="card p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="grid place-items-center rounded-lg shrink-0" style={{ width: 32, height: 32, background: has ? 'var(--gold-tint)' : '#F1F0EC', color: has ? 'var(--gold-deep)' : 'var(--muted)' }}>
              {has ? <IconCheck width={17} height={17} /> : <IconDoc width={17} height={17} />}
            </span>
            <div className="font-semibold text-[15px]" style={{ color: 'var(--ink)' }}>{label}</div>
          </div>
          {note && <p className="mt-2 text-[12.5px] leading-relaxed" style={{ color: 'var(--muted)' }}>{note}</p>}
          {has && (
            <div className="mt-2 flex items-center gap-2 text-[13px]" style={{ color: 'var(--ink-soft)' }}>
              <span className="truncate max-w-[220px]">{file!.name}</span>
              <button type="button" onClick={() => { onPick(null); if (inputRef.current) inputRef.current.value = ''; }} style={{ color: 'var(--error)' }} aria-label="Kaldır">
                <IconX width={15} height={15} />
              </button>
            </div>
          )}
        </div>
        <button type="button" onClick={() => inputRef.current?.click()} className="btn btn-ghost shrink-0 !py-2 !px-3.5 text-[13px]">
          <IconUpload width={15} height={15} /> {has ? 'Değiştir' : 'Yükle'}
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        hidden
        onChange={(e) => onPick(e.target.files?.[0] ?? null)}
      />
    </div>
  );
}

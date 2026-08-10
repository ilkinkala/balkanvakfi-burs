'use client';

import type { ConsentDef } from '@/lib/scholarship-constants';
import { IconCheck } from './icons';

export function ConsentBlock({
  def,
  checked,
  onToggle,
}: {
  def: ConsentDef;
  checked: boolean;
  onToggle: (v: boolean) => void;
}) {
  return (
    <div className="card overflow-hidden">
      <div className="px-5 pt-5">
        <h4 className="font-display font-semibold text-[16px]" style={{ color: 'var(--ink)' }}>{def.title}</h4>
      </div>
      <div
        className="mx-5 mt-3 rounded-lg px-4 py-3 max-h-52 overflow-y-auto text-[13px] leading-relaxed space-y-2"
        style={{ background: '#FAF9F6', border: '1px solid var(--line)', color: 'var(--ink-soft)' }}
      >
        {def.paragraphs[0] && <p>{def.paragraphs[0]}</p>}
        {def.items && (
          <ol className="list-decimal pl-5 space-y-1.5">
            {def.items.map((it, i) => <li key={i}>{it}</li>)}
          </ol>
        )}
        {def.paragraphs.slice(1).map((p, i) => <p key={i}>{p}</p>)}
      </div>
      <button
        type="button"
        onClick={() => onToggle(!checked)}
        className="w-full flex items-center gap-3 px-5 py-4 text-left"
      >
        <span
          className="grid place-items-center rounded-md shrink-0"
          style={{
            width: 22, height: 22,
            background: checked ? 'var(--gold)' : '#fff',
            border: `1.5px solid ${checked ? 'var(--gold)' : 'var(--line)'}`,
            color: '#fff',
          }}
        >
          {checked && <IconCheck width={15} height={15} />}
        </span>
        <span className="text-[14px] font-medium" style={{ color: 'var(--ink)' }}>{def.checkboxLabel}</span>
      </button>
    </div>
  );
}

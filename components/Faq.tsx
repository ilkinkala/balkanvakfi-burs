'use client';

import { useState } from 'react';
import { IconChevronDown } from './icons';

const FAQ_ITEMS = [
  {
    q: 'Burs başvurusunu kimler yapabilir?',
    a: 'Balkan coğrafyasıyla bağı bulunan, bir yükseköğretim kurumunda (ön lisans, lisans, yüksek lisans veya doktora) öğrenim gören ya da yeni kayıt olan öğrenciler başvurabilir. Hazırlık sınıfı öğrencileri de başvuru yapabilir.',
  },
  {
    q: 'Başvuru için hangi belgeler gerekli?',
    a: 'Pasaport (fotoğraflı sayfa), transkript, öğrenci belgesi ve vesikalık fotoğraf yüklemeniz gerekir. Üniversiteye yeni kayıt olduysanız transkript yerine lise transkripti, öğrenci belgesi yerine kabul/kayıt mektubu yükleyebilirsiniz.',
  },
  {
    q: 'Banka hesabım yoksa başvurabilir miyim?',
    a: 'Evet. Özellikle 1. sınıf öğrencileri için "banka hesabım yok" seçeneği bulunur. Bu durumda banka ve IBAN bilgisi istenmez; hesabınızı açtığınızda bilgilerinizi güncelleyebilirsiniz.',
  },
  {
    q: 'Başvurumu gönderdikten sonra ne olur?',
    a: 'Başvurunuz önce Akademik Destek ve Değerlendirme Kurulu tarafından incelenir. Kurul onayından sonra Yönetim onayına gönderilir. Her aşamada başvuru durumunuzu bu sitede takip edebilirsiniz. Eksik bir bilgi olursa size düzeltme talebi iletilir.',
  },
  {
    q: 'Düzeltme talebi gelirse ne yapmam gerekir?',
    a: 'Başvurunuz "Düzeltme Bekleniyor" durumuna geçtiğinde, kurulun notunu başvuru sayfanızda görürsünüz. Bilgilerinizi güncelleyip belgelerinizi yeniden yükleyerek başvurunuzu tekrar gönderebilirsiniz.',
  },
  {
    q: 'Bilgilerim güvende mi?',
    a: 'Evet. Tüm kişisel veriler 6698 sayılı KVKK kapsamında işlenir. Yüklediğiniz belgelere yalnızca siz ve değerlendirme kurulu erişebilir; belgeler özel ve şifreli olarak saklanır.',
  },
];

export function Faq() {
  const [open, setOpen] = useState<number | null>(0);
  return (
    <div className="space-y-3">
      {FAQ_ITEMS.map((item, i) => {
        const isOpen = open === i;
        return (
          <div key={i} className="card overflow-hidden">
            <button
              onClick={() => setOpen(isOpen ? null : i)}
              className="w-full flex items-center justify-between gap-4 text-left px-5 py-4"
            >
              <span className="font-semibold text-[15px]" style={{ color: 'var(--ink)' }}>
                {item.q}
              </span>
              <IconChevronDown
                width={18}
                height={18}
                style={{
                  color: 'var(--gold)',
                  transition: 'transform .2s',
                  transform: isOpen ? 'rotate(180deg)' : 'none',
                  flexShrink: 0,
                }}
              />
            </button>
            {isOpen && (
              <div className="px-5 pb-5 text-[14.5px] leading-relaxed fade-up" style={{ color: 'var(--ink-soft)' }}>
                {item.a}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

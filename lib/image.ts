// Balkan Vakfı — shrink images in the browser before uploading to Supabase
// Storage. Mirrors the mobile app's src/lib/imageCompress.ts: cap the longest
// edge and re-encode as JPEG so a 2–8 MB phone photo becomes ~300–500 KB,
// keeping the storage bucket and egress manageable at 300+ applicants.
'use client';

/** Longest-edge cap in px. 1600 keeps text on a document scan readable. */
const MAX_EDGE = 1600;
/** JPEG quality (0–1). Good size/legibility trade-off for documents. */
const QUALITY = 0.7;
/** Hard cap for PDFs (they can't be recompressed client-side). */
export const PDF_MAX_BYTES = 10 * 1024 * 1024;

export interface PreparedUpload {
  blob: Blob;
  mime: string;
  ext: string;
}

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = url;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', QUALITY));
}

/**
 * Resize (never upscale) + JPEG-encode an image file. PDFs and non-image
 * files pass through untouched; on any failure the original file is returned
 * so the upload still succeeds.
 */
export async function prepareUpload(file: File): Promise<PreparedUpload> {
  const name = file.name.toLowerCase();
  if (file.type === 'application/pdf' || name.endsWith('.pdf')) {
    return { blob: file, mime: 'application/pdf', ext: 'pdf' };
  }
  if (!file.type.startsWith('image/')) {
    return { blob: file, mime: file.type || 'application/octet-stream', ext: name.split('.').pop() || 'bin' };
  }

  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const longest = Math.max(img.naturalWidth, img.naturalHeight);
    const scale = longest > MAX_EDGE ? MAX_EDGE / longest : 1;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(img.naturalWidth * scale);
    canvas.height = Math.round(img.naturalHeight * scale);
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('no 2d context');
    // White backdrop so transparent PNGs don't turn black in JPEG.
    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    const blob = await canvasToBlob(canvas);
    if (!blob) throw new Error('encode failed');
    return { blob, mime: 'image/jpeg', ext: 'jpg' };
  } catch {
    return {
      blob: file,
      mime: file.type || 'image/jpeg',
      ext: name.endsWith('.png') ? 'png' : 'jpg',
    };
  } finally {
    URL.revokeObjectURL(url);
  }
}

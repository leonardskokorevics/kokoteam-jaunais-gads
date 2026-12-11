/** Bildes samazināšana un saspiešana uz WebP pirms augšupielādes. */
import { tr } from '../i18n';
import gifts from '../i18n/gifts';

export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(tr(gifts).imgRead));
    img.src = src;
  });
}

function canvasToBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (b) => {
        if (b) resolve(b);
        else reject(new Error(tr(gifts).imgCompress));
      },
      'image/webp',
      quality,
    );
  });
}

/** Samazina, lai garākā mala ≤ maxSize, un saspiež WebP formātā. */
export async function resizeToWebp(file: Blob, maxSize = 1200, quality = 0.82): Promise<Blob> {
  const url = URL.createObjectURL(file);
  try {
    const img = await loadImage(url);
    const scale = Math.min(1, maxSize / Math.max(img.naturalWidth, img.naturalHeight));
    const w = Math.max(1, Math.round(img.naturalWidth * scale));
    const h = Math.max(1, Math.round(img.naturalHeight * scale));
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext('2d')!;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img, 0, 0, w, h);
    return await canvasToBlob(canvas, quality);
  } finally {
    URL.revokeObjectURL(url);
  }
}

export interface PixelCrop {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** Izgriež kvadrātu (no react-easy-crop) un saglabā size×size WebP. */
export async function cropToWebp(src: string, crop: PixelCrop, size = 400, quality = 0.85): Promise<Blob> {
  const img = await loadImage(src);
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.imageSmoothingQuality = 'high';
  ctx.fillStyle = '#142a5c';
  ctx.fillRect(0, 0, size, size);
  ctx.drawImage(img, crop.x, crop.y, crop.width, crop.height, 0, 0, size, size);
  return canvasToBlob(canvas, quality);
}

export function readAsDataUrl(file: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const r = new FileReader();
    r.onload = () => resolve(String(r.result));
    r.onerror = () => reject(new Error(tr(gifts).fileRead));
    r.readAsDataURL(file);
  });
}

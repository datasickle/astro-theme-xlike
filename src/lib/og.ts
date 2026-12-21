import fs from 'node:fs';
import path from 'node:path';
import { SITE } from '../config';

export type OgImage = {
  url: string;
  type: string;
  width?: number;
  height?: number;
};

const RASTER_EXTENSION = /\.(png|jpe?g|webp)$/i;
const MIME: Record<string, string> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
};

/** 读取 public/ 下位图的像素尺寸（PNG / JPEG / WebP 的基础解析）。 */
function imageDimensions(file: string): { width: number; height: number } | undefined {
  try {
    const buffer = fs.readFileSync(file);
    // PNG: IHDR chunk starts at byte 16.
    if (buffer.length >= 24 && buffer.toString('ascii', 1, 4) === 'PNG') {
      return { width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20) };
    }
    // WebP: VP8X / VP8 / VP8L.
    if (buffer.length >= 30 && buffer.toString('ascii', 0, 4) === 'RIFF' && buffer.toString('ascii', 8, 12) === 'WEBP') {
      const chunk = buffer.toString('ascii', 12, 16);
      if (chunk === 'VP8X') {
        return {
          width: 1 + buffer.readUIntLE(24, 3),
          height: 1 + buffer.readUIntLE(27, 3),
        };
      }
      if (chunk === 'VP8 ') {
        return { width: buffer.readUInt16LE(26) & 0x3fff, height: buffer.readUInt16LE(28) & 0x3fff };
      }
      if (chunk === 'VP8L') {
        const bits = buffer.readUInt32LE(21);
        return { width: (bits & 0x3fff) + 1, height: ((bits >> 14) & 0x3fff) + 1 };
      }
    }
    // JPEG: scan for a Start Of Frame marker.
    if (buffer.length > 4 && buffer[0] === 0xff && buffer[1] === 0xd8) {
      let offset = 2;
      while (offset + 9 < buffer.length) {
        if (buffer[offset] !== 0xff) {
          offset += 1;
          continue;
        }
        const marker = buffer[offset + 1];
        if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
          return { width: buffer.readUInt16BE(offset + 7), height: buffer.readUInt16BE(offset + 5) };
        }
        const length = buffer.readUInt16BE(offset + 2);
        if (length < 2) break;
        offset += 2 + length;
      }
    }
  } catch {
    // Missing or unreadable image: dimensions are optional metadata.
  }
  return undefined;
}

const DEFAULT_OG: OgImage = {
  url: new URL('/og.png', SITE.url).toString(),
  type: 'image/png',
  width: 1200,
  height: 630,
};

/**
 * 分享卡片只使用位图：SVG 封面在大多数社交平台不会渲染，回退到站点 og.png。
 * 位图封面保留其文件类型与像素尺寸，方便平台正确裁剪。
 */
export function resolveOgImage(image?: string): OgImage {
  if (!image) return DEFAULT_OG;
  const clean = image.split(/[?#]/)[0];
  if (!RASTER_EXTENSION.test(clean)) return DEFAULT_OG;

  const extension = path.extname(clean).toLowerCase();
  const type = MIME[extension] ?? 'image/png';
  const result: OgImage = { url: new URL(image, SITE.url).toString(), type };

  if (image.startsWith('/')) {
    const file = path.resolve(process.cwd(), 'public', image.replace(/^\/+/, ''));
    const dimensions = imageDimensions(file);
    if (dimensions) {
      result.width = dimensions.width;
      result.height = dimensions.height;
    }
  }
  return result;
}

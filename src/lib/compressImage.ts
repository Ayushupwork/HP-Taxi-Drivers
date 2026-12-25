export interface CompressImageOptions {
  /** Maximum width or height in pixels (proportional resize). Default: 1200 */
  maxDimension?: number;
  /** Output quality between 0 and 1. Default: 0.72 */
  quality?: number;
  /** Preferred output MIME type. Default: "image/webp" (falls back to "image/jpeg") */
  mimeType?: "image/webp" | "image/jpeg";
}

function loadHtmlImage(objectUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Failed to decode image for compression."));
    img.src = objectUrl;
  });
}

function canvasToBlob(
  canvas: HTMLCanvasElement,
  mimeType: string,
  quality: number
): Promise<Blob | null> {
  return new Promise((resolve) => {
    canvas.toBlob(
      (blob) => {
        resolve(blob);
      },
      mimeType,
      quality
    );
  });
}

function replaceExtension(originalName: string, ext: "webp" | "jpg"): string {
  const base = originalName.replace(/\.[^/.]+$/, "").trim() || "photo";
  return `${base}.${ext}`;
}

/**
 * Compresses and proportionally resizes an image `File` client-side using HTML5 `<canvas>`.
 * - Resizes proportionally if width or height exceeds `1200px`
 * - Encodes to WebP (or JPEG fallback) at quality `0.72` (targeting ~150–250 KB)
 * - Preserves crisp facial details and yellow commercial number-plate legibility
 */
export async function compressImage(
  file: File,
  options: CompressImageOptions = {}
): Promise<File> {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return file;
  }

  const maxDimension = options.maxDimension ?? 1200;
  const quality = options.quality ?? 0.72;
  const preferredMime = options.mimeType ?? "image/webp";

  const objectUrl = URL.createObjectURL(file);

  try {
    const img = await loadHtmlImage(objectUrl);
    const srcWidth = img.naturalWidth || img.width;
    const srcHeight = img.naturalHeight || img.height;

    if (!srcWidth || !srcHeight) {
      return file;
    }

    let targetWidth = srcWidth;
    let targetHeight = srcHeight;

    if (srcWidth > maxDimension || srcHeight > maxDimension) {
      const scale = Math.min(
        maxDimension / srcWidth,
        maxDimension / srcHeight
      );
      targetWidth = Math.max(1, Math.round(srcWidth * scale));
      targetHeight = Math.max(1, Math.round(srcHeight * scale));
    }

    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;

    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return file;
    }

    // Fill crisp white background in case a transparent PNG is converted to JPEG/WebP
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, targetWidth, targetHeight);
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

    let activeMime: "image/webp" | "image/jpeg" = preferredMime;
    let blob = await canvasToBlob(canvas, activeMime, quality);

    // Older browsers that don't support WebP encoding fall back to image/png in toBlob;
    // detect that and encode cleanly as JPEG at 0.72 instead.
    if (!blob || blob.type !== activeMime) {
      activeMime = "image/jpeg";
      blob = await canvasToBlob(canvas, activeMime, quality);
    }

    if (!blob) {
      return file;
    }

    // Gentle secondary pass if a high-detail 1200px image still exceeds ~320 KB,
    // keeping it comfortably near the ~150–250 KB target without losing plate clarity.
    if (blob.size > 320 * 1024 && quality > 0.62) {
      const tighterBlob = await canvasToBlob(canvas, activeMime, 0.64);
      if (tighterBlob && tighterBlob.type === activeMime && tighterBlob.size < blob.size) {
        blob = tighterBlob;
      }
    }

    // If original was already smaller and within maxDimension in JPEG/WebP, keep original
    const wasResized = targetWidth !== srcWidth || targetHeight !== srcHeight;
    const isAlreadyWebSafe =
      file.type === "image/jpeg" || file.type === "image/webp";
    if (!wasResized && isAlreadyWebSafe && file.size <= blob.size) {
      return file;
    }

    const ext = activeMime === "image/webp" ? "webp" : "jpg";
    return new File([blob], replaceExtension(file.name, ext), {
      type: activeMime,
      lastModified: Date.now(),
    });
  } catch {
    // Never block upload if client-side canvas decoding fails on an unusual device
    return file;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

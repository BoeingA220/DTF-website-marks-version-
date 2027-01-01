import type { UploadedArtwork } from "@/types";
import {
  MAX_ARTWORK_BYTES,
  MIN_ACCEPTABLE_DPI,
  detectArtworkFileType,
  effectiveDpi,
  formatBytes,
} from "@/lib/artwork";

const RASTER_TYPES = ["PNG", "JPG", "WEBP"] as const;

/**
 * Validates a File and (for raster types) measures its pixel dimensions to
 * flag low-resolution artwork — the shared logic behind both the single-file
 * ArtworkUploader and the multi-file gang sheet uploader. Browser-only
 * (Image, URL.createObjectURL), so only import this from client components.
 */
export function analyzeArtworkFile(
  file: File,
  opts: { printWidthIn?: number; printHeightIn?: number }
): Promise<{ entry: UploadedArtwork } | { error: string }> {
  return new Promise((resolve) => {
    if (file.size > MAX_ARTWORK_BYTES) {
      resolve({
        error: `"${file.name}" is too large (${formatBytes(file.size)}). Max size is ${formatBytes(MAX_ARTWORK_BYTES)}.`,
      });
      return;
    }

    const fileType = detectArtworkFileType(file.name);
    if (!fileType) {
      resolve({ error: `"${file.name}" isn't a supported file type.` });
      return;
    }

    const previewable =
      (RASTER_TYPES as readonly string[]).includes(fileType) || fileType === "SVG" || fileType === "PDF";
    const previewUrl = previewable ? URL.createObjectURL(file) : undefined;

    const base: UploadedArtwork = {
      id: crypto.randomUUID(),
      file,
      fileName: file.name,
      fileType,
      previewUrl,
      unsupportedPreview: !previewable,
      uploadStatus: "uploading",
    };

    if ((RASTER_TYPES as readonly string[]).includes(fileType) && previewUrl) {
      const img = new Image();
      img.onload = () => {
        const widthDpi = opts.printWidthIn ? effectiveDpi(img.width, opts.printWidthIn) : Infinity;
        const heightDpi = opts.printHeightIn ? effectiveDpi(img.height, opts.printHeightIn) : Infinity;
        const lowResWarning = Math.min(widthDpi, heightDpi) < MIN_ACCEPTABLE_DPI;
        resolve({ entry: { ...base, widthPx: img.width, heightPx: img.height, lowResWarning } });
      };
      img.onerror = () => resolve({ entry: base });
      img.src = previewUrl;
    } else {
      resolve({ entry: base });
    }
  });
}

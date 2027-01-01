"use client";

import { useEffect, useRef, useState } from "react";
import { AlertTriangle, CheckCircle2, File, Loader2, Upload, X } from "lucide-react";
import type { UploadedArtwork } from "@/types";
import { ACCEPTED_ARTWORK_ACCEPT, MAX_GANG_SHEET_FILES, MIN_ACCEPTABLE_DPI, formatBytes } from "@/lib/artwork";
import { analyzeArtworkFile } from "@/lib/artwork-client";
import { uploadArtworkFile } from "@/lib/upload-artwork";

type Props = {
  printWidthIn?: number;
  printHeightIn?: number;
  onChange: (artworks: UploadedArtwork[]) => void;
};

export function GangSheetArtworkUploader({ printWidthIn, printHeightIn, onChange }: Props) {
  const [items, setItems] = useState<UploadedArtwork[]>([]);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    onChange(items);
    // onChange is the parent's setState dispatch, which is referentially
    // stable, so omitting it here avoids re-notifying on unrelated renders.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items]);

  function replaceOne(id: string, updater: (a: UploadedArtwork) => UploadedArtwork) {
    setItems((prev) => prev.map((a) => (a.id === id ? updater(a) : a)));
  }

  async function persistOne(entry: UploadedArtwork) {
    try {
      const result = await uploadArtworkFile(entry.file, {
        fileType: entry.fileType,
        widthPx: entry.widthPx,
        heightPx: entry.heightPx,
        lowResWarning: entry.lowResWarning,
      });
      replaceOne(entry.id, (a) => ({
        ...a,
        uploadStatus: result.stored ? "done" : "skipped",
        artworkFileId: result.id,
      }));
    } catch {
      replaceOne(entry.id, (a) => ({ ...a, uploadStatus: "error" }));
    }
  }

  async function handleFiles(fileList: FileList | File[]) {
    setError(null);
    const files = Array.from(fileList);
    const remaining = MAX_GANG_SHEET_FILES - items.length;

    if (files.length > remaining) {
      setError(
        remaining > 0
          ? `You can upload up to ${MAX_GANG_SHEET_FILES} files total — only added the first ${remaining}.`
          : `You've already reached the ${MAX_GANG_SHEET_FILES}-file limit.`
      );
    }

    for (const file of files.slice(0, Math.max(0, remaining))) {
      const result = await analyzeArtworkFile(file, { printWidthIn, printHeightIn });
      if ("error" in result) {
        setError(result.error);
        continue;
      }
      setItems((prev) => [...prev, result.entry]);
      persistOne(result.entry);
    }
  }

  function handleRemove(id: string) {
    setItems((prev) => {
      const removed = prev.find((a) => a.id === id);
      if (removed?.previewUrl) URL.revokeObjectURL(removed.previewUrl);
      return prev.filter((a) => a.id !== id);
    });
    setError(null);
  }

  const atCap = items.length >= MAX_GANG_SHEET_FILES;

  return (
    <div className="space-y-3">
      {items.length > 0 && (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {items.map((artwork) => (
            <li key={artwork.id} className="rounded-xl border border-black/10 bg-white p-3">
              <div className="flex items-start gap-3">
                {artwork.previewUrl ? (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-black/10 bg-white">
                    {artwork.fileType === "PDF" ? (
                      <embed
                        src={artwork.previewUrl}
                        type="application/pdf"
                        className="h-14 w-14"
                        aria-label={`Preview of ${artwork.fileName}`}
                      />
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={artwork.previewUrl}
                        alt={`Preview of ${artwork.fileName}`}
                        className="h-full w-full object-contain"
                      />
                    )}
                  </div>
                ) : (
                  <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-royal/10 text-royal">
                    <File className="h-5 w-5" aria-hidden="true" />
                  </div>
                )}

                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-semibold text-ink">{artwork.fileName}</p>
                  <p className="text-[11px] text-ink/50">
                    {artwork.fileType} · {formatBytes(artwork.file.size)}
                  </p>

                  {artwork.unsupportedPreview && (
                    <p className="mt-1 text-[11px] text-ink/50">Preview not available — we&apos;ll review it.</p>
                  )}
                  {artwork.lowResWarning && (
                    <p className="mt-1 flex items-start gap-1 text-[11px] font-semibold text-accent">
                      <AlertTriangle className="mt-0.5 h-3 w-3 shrink-0" aria-hidden="true" />
                      Low resolution (under {MIN_ACCEPTABLE_DPI} DPI)
                    </p>
                  )}
                  {!artwork.lowResWarning && !artwork.unsupportedPreview && (
                    <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-royal">
                      <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                      Looks good
                    </p>
                  )}
                  {artwork.uploadStatus === "uploading" && (
                    <p className="mt-1 flex items-center gap-1 text-[11px] font-semibold text-ink/50">
                      <Loader2 className="h-3 w-3 animate-spin" aria-hidden="true" />
                      Saving…
                    </p>
                  )}
                  {artwork.uploadStatus === "error" && (
                    <p className="mt-1 text-[11px] font-semibold text-accent">Couldn&apos;t save this file.</p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleRemove(artwork.id)}
                  aria-label={`Remove ${artwork.fileName}`}
                  className="shrink-0 rounded-full p-1 text-ink/40 hover:bg-black/5 hover:text-accent"
                >
                  <X className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {!atCap ? (
        <label
          htmlFor="gang-sheet-artwork-input"
          className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-black/15 bg-black/[0.02] px-4 py-8 text-center transition-colors hover:border-royal hover:bg-royal/5"
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            if (e.dataTransfer.files?.length) handleFiles(e.dataTransfer.files);
          }}
        >
          <input
            ref={inputRef}
            type="file"
            multiple
            accept={ACCEPTED_ARTWORK_ACCEPT}
            className="sr-only"
            id="gang-sheet-artwork-input"
            onChange={(e) => {
              if (e.target.files?.length) handleFiles(e.target.files);
              e.target.value = "";
            }}
          />
          <Upload className="h-6 w-6 text-royal" aria-hidden="true" />
          <span className="text-sm font-semibold text-ink">
            {items.length === 0
              ? "Click to upload or drag & drop your designs"
              : `Add more designs (${items.length}/${MAX_GANG_SHEET_FILES})`}
          </span>
          <span className="text-xs text-ink/50">
            Up to {MAX_GANG_SHEET_FILES} files — PNG, JPG, AI, PDF, SVG, PSD, or EPS
          </span>
        </label>
      ) : (
        <p className="text-center text-xs text-ink/50">
          Maximum of {MAX_GANG_SHEET_FILES} files reached — remove one to add another.
        </p>
      )}

      {error && <p className="text-xs font-semibold text-accent">{error}</p>}
    </div>
  );
}

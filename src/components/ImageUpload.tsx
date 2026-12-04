"use client";

import { useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Props = {
  value: string;
  onChange: (url: string) => void;
  /** Storage folder prefix inside the 'bikes' bucket, e.g. "site/" for CMS images. */
  prefix?: string;
};

/**
 * Drag & drop photo upload — uploads to Supabase Storage bucket "bikes",
 * shows a preview, max 5 MB, image files only.
 * Mirrors the FARMORA ImageUpload pattern.
 */
export default function ImageUpload({ value, onChange, prefix = "" }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function uploadFile(file: File) {
    setError("");
    if (!file.type.startsWith("image/")) {
      setError("Please select an image file only (JPG, PNG or WebP).");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setError("This photo is larger than 5 MB. Please select a smaller photo.");
      return;
    }
    const supabase = createClient();
    if (!supabase) {
      setError(
        "Supabase is not configured yet. Please add the Supabase URL and key to .env.local first."
      );
      return;
    }
    setUploading(true);
    try {
      const ext = (file.name.split(".").pop() || "jpg").toLowerCase();
      const path = `${prefix}${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 8)}.${ext}`;
      const { error: upError } = await supabase.storage
        .from("bikes")
        .upload(path, file, { upsert: false });
      if (upError) {
        setError(
          `Upload failed: ${upError.message}. Please check that the 'bikes' storage bucket exists in Supabase (has supabase-setup.sql been run?)`
        );
        return;
      }
      const { data } = supabase.storage.from("bikes").getPublicUrl(path);
      onChange(data.publicUrl);
    } finally {
      setUploading(false);
    }
  }

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") inputRef.current?.click();
        }}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          const file = e.dataTransfer.files?.[0];
          if (file) void uploadFile(file);
        }}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-8 text-center transition ${
          dragOver
            ? "border-[#2388FF] bg-blue-50"
            : "border-slate-300 bg-slate-50 hover:border-[#2388FF]"
        }`}
      >
        {value ? (
          <>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={value}
              alt="Bike preview"
              className="mb-3 h-44 w-full rounded-xl object-contain"
            />
            <p className="text-sm font-semibold text-[#101827]">
              {uploading ? "Uploading..." : "Click or drop a photo here to change it"}
            </p>
          </>
        ) : (
          <>
            <p className="text-2xl font-black tracking-widest text-slate-300">C365</p>
            <p className="mt-2 text-sm font-bold text-[#101827]">
              {uploading ? "Uploading..." : "Drag and drop a photo here"}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              or click to select a file — maximum 5 MB, images only
            </p>
          </>
        )}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const file = e.target.files?.[0];
          if (file) void uploadFile(file);
          e.target.value = "";
        }}
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          className="mt-2 text-xs font-semibold text-red-600 hover:underline"
        >
          Remove Photo
        </button>
      )}
      {error && <p className="mt-2 text-sm font-medium text-red-600">{error}</p>}
    </div>
  );
}

"use client";

import { useState, useRef } from "react";
import { Upload, FileText, Loader2, CheckCircle } from "lucide-react";

interface CSVUploadProps {
  onSuccess: () => void;
}

export default function CSVUpload({ onSuccess }: CSVUploadProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (file: File) => {
    setError("");
    setSuccess("");

    if (!file.name.endsWith(".csv")) {
      setError("Only CSV files are accepted");
      return;
    }

    if (file.size > 1024 * 1024) {
      setError("File must be under 1MB");
      return;
    }

    setIsUploading(true);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch("/api/channel-profiles/upload-csv", {
        method: "POST",
        body: formData,
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Upload failed");
        return;
      }

      setSuccess(`Profile "${data.profile.profileName}" created successfully!`);
      onSuccess();
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => fileInputRef.current?.click()}
        className={`flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition ${
          isDragging
            ? "border-violet-500 bg-violet-500/10"
            : "border-white/10 bg-white/[0.02] hover:border-white/20"
        }`}
      >
        {isUploading ? (
          <Loader2 className="mb-3 h-8 w-8 animate-spin text-violet-400" />
        ) : success ? (
          <CheckCircle className="mb-3 h-8 w-8 text-green-400" />
        ) : (
          <Upload className="mb-3 h-8 w-8 text-gray-500" />
        )}

        <p className="text-sm text-gray-300">
          {isUploading
            ? "Uploading..."
            : success
            ? success
            : "Drag & drop a CSV file, or click to browse"}
        </p>
        <p className="mt-1 text-xs text-gray-500">Max 1MB, .csv format</p>

        <input
          ref={fileInputRef}
          type="file"
          accept=".csv"
          onChange={handleInputChange}
          className="hidden"
        />
      </div>

      {error && (
        <p className="rounded-lg bg-red-500/10 px-3 py-2 text-sm text-red-400">{error}</p>
      )}

      {/* CSV format guide */}
      <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
        <div className="mb-2 flex items-center gap-2 text-sm font-medium text-gray-300">
          <FileText className="h-4 w-4" />
          Expected CSV Format
        </div>
        <p className="mb-2 text-xs text-gray-500">
          Columns: profileName, niche, description, keywords, youtube, appLink, instagram, facebook, telegram
        </p>
        <p className="text-xs text-gray-500">
          Use semicolons (;) to separate multiple values within a field (e.g., keywords, instagram links).
        </p>
      </div>
    </div>
  );
}

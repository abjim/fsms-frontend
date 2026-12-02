"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  Check,
  Eraser,
  ImagePlus,
  Loader2,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface CloudinarySignatureUploadProps {
  value: string;
  onChange: (url: string) => void;
}

interface UploadStatusResponse {
  success: boolean;
  data?: {
    configured: boolean;
    mode: "cloudinary" | "local";
    maxBytes: number;
  };
}

interface UploadResultResponse {
  success: boolean;
  message?: string;
  data?: {
    secureUrl?: string;
  };
}

const MAX_LOCAL_DATA_URL_BYTES = 120 * 1024;

function compressImageToDataUrl(file: Blob): Promise<string | null> {
  return new Promise((resolve) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      try {
        const maxWidth = 640;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL("image/webp", 0.8);
        resolve(compressed.length <= MAX_LOCAL_DATA_URL_BYTES ? compressed : null);
      } finally {
        URL.revokeObjectURL(objectUrl);
      }
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(null);
    };
    img.src = objectUrl;
  });
}

export function CloudinarySignatureUpload({
  value,
  onChange,
}: CloudinarySignatureUploadProps) {
  const [cloudinaryReady, setCloudinaryReady] = useState(false);
  const [statusChecked, setStatusChecked] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [drawing, setDrawing] = useState(false);
  const [hasStrokes, setHasStrokes] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    let active = true;
    fetch("/api/upload", { credentials: "include", cache: "no-store" })
      .then((res) => (res.ok ? (res.json() as Promise<UploadStatusResponse>) : null))
      .then((json) => {
        if (!active) return;
        setCloudinaryReady(Boolean(json?.data?.configured));
      })
      .catch(() => {
        if (!active) return;
        setCloudinaryReady(false);
      })
      .finally(() => {
        if (active) setStatusChecked(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const uploadViaServer = (file: Blob | File) => {
    setUploading(true);
    setProgress(10);

    const formData = new FormData();
    formData.append("file", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/upload");
    xhr.withCredentials = true;

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const pct = Math.min(95, Math.round((event.loaded / event.total) * 100));
        setProgress(pct);
      }
    };

    xhr.onload = async () => {
      setUploading(false);
      setProgress(100);

      let parsed: UploadResultResponse | null = null;
      try {
        parsed = JSON.parse(xhr.responseText) as UploadResultResponse;
      } catch {
        parsed = null;
      }

      if (xhr.status >= 200 && xhr.status < 300 && parsed?.data?.secureUrl) {
        onChange(parsed.data.secureUrl);
        toast.success("Signature uploaded to Cloudinary");
        return;
      }

      if (xhr.status === 503) {
        const fallbackDataUrl = await compressImageToDataUrl(file);
        if (fallbackDataUrl) {
          onChange(fallbackDataUrl);
          toast.success("Signature attached locally (server Cloudinary keys not configured yet)");
          return;
        }
        toast.error(
          "Image is too large for inline storage. Add server Cloudinary env vars or paste an HTTPS URL.",
        );
        return;
      }

      toast.error(parsed?.message || "Image upload failed");
    };

    xhr.onerror = () => {
      setUploading(false);
      toast.error("Network error during image upload");
    };

    xhr.send(formData);
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!["image/png", "image/jpeg", "image/jpg", "image/webp"].includes(file.type)) {
      toast.error("Please select a PNG, JPG, or WebP image");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5 MB");
      return;
    }

    if (cloudinaryReady) {
      uploadViaServer(file);
      return;
    }

    const compressed = await compressImageToDataUrl(file);
    if (compressed) {
      onChange(compressed);
      toast.success("Proof image compressed and attached to this report");
    } else {
      toast.error(
        "Image exceeds inline size limit. Configure server Cloudinary credentials or paste an HTTPS image URL.",
      );
    }
  };

  const getCanvasPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * canvas.width,
      y: ((e.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  const startDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const pt = getCanvasPoint(e);
    ctx.beginPath();
    ctx.moveTo(pt.x, pt.y);
    ctx.lineWidth = 2.5;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#0F172A";
    setDrawing(true);
    setHasStrokes(true);
  };

  const moveDraw = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing) return;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const pt = getCanvasPoint(e);
    ctx.lineTo(pt.x, pt.y);
    ctx.stroke();
  };

  const stopDraw = () => setDrawing(false);

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHasStrokes(false);
  };

  const saveDrawnSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasStrokes) {
      toast.error("Draw a customer signature first");
      return;
    }

    if (cloudinaryReady) {
      canvas.toBlob((blob) => {
        if (!blob) return;
        uploadViaServer(blob);
      }, "image/png");
      return;
    }

    const dataUrl = canvas.toDataURL("image/png");
    if (dataUrl.length > MAX_LOCAL_DATA_URL_BYTES) {
      toast.error("Drawn signature exceeds local capture size limit");
      return;
    }
    onChange(dataUrl);
    toast.success("Signature pad captured and attached");
  };

  const isDataUrlPreview = value.startsWith("data:image/");

  return (
    <div className="space-y-3 rounded-xl border border-[#E4E2DC] bg-[#F8F7F4] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label className="text-xs font-semibold uppercase tracking-wider text-[#525E70]">
          Customer Sign-Off / Site Proof (Optional)
        </Label>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          onChange={handleFileSelect}
          className="hidden"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
        >
          <ImagePlus className="h-3.5 w-3.5" />
          Upload Image
        </Button>
      </div>

      {uploading ? (
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs text-[#1D4ED8]">
            <span className="flex items-center gap-1.5">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              Uploading via secure server handler...
            </span>
            <span className="font-mono">{progress}%</span>
          </div>
          <div className="h-2 w-full overflow-hidden rounded-full bg-[#E4E2DC]">
            <div
              className="h-full bg-[#1D4ED8] transition-all"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      ) : null}

      {value ? (
        <div className="space-y-2 rounded-lg border border-[#E4E2DC] bg-white p-3">
          <div className="relative h-28 w-full overflow-hidden rounded-md bg-[#F8F7F4]">
            <Image
              src={value}
              alt="Customer signature preview"
              fill
              unoptimized
              className="object-contain"
            />
          </div>
          <div className="flex items-center justify-between gap-2">
            <span className="truncate font-mono text-[11px] text-[#525E70]">
              {isDataUrlPreview ? "Inline signature PNG captured" : value}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onChange("")}
              className="text-[#DC2626] hover:bg-[#FEF2F2]"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remove
            </Button>
          </div>
        </div>
      ) : (
        <>
          <div className="space-y-2">
            <canvas
              ref={canvasRef}
              width={460}
              height={130}
              onPointerDown={startDraw}
              onPointerMove={moveDraw}
              onPointerUp={stopDraw}
              onPointerLeave={stopDraw}
              className="w-full touch-none rounded-lg border border-dashed border-[#CBD5E1] bg-white cursor-crosshair"
            />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={clearCanvas}
              >
                <Eraser className="h-3.5 w-3.5" />
                Clear Pad
              </Button>
              <div className="flex items-center gap-2">
                {statusChecked ? (
                  <span className="hidden sm:flex items-center gap-1 text-[11px] text-[#64748B]">
                    <Check className="h-3 w-3 text-[#15803D]" />
                    {cloudinaryReady
                      ? "Cloudinary server upload active"
                      : "Inline signature capture ready"}
                  </span>
                ) : null}
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={!hasStrokes || uploading}
                  onClick={saveDrawnSignature}
                >
                  <UploadCloud className="h-3.5 w-3.5" />
                  {cloudinaryReady ? "Upload Pad to Cloudinary" : "Attach Drawn Signature"}
                </Button>
              </div>
            </div>
          </div>

          <Input
            type="text"
            inputMode="url"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Or paste hosted signature/photo URL (https://...)"
          />
        </>
      )}
    </div>
  );
}

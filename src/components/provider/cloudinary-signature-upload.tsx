"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { Check, Eraser, ImagePlus, Loader2, Trash2, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface CloudinarySignatureUploadProps {
  value: string;
  onChange: (url: string) => void;
}

export function CloudinarySignatureUpload({
  value,
  onChange,
}: CloudinarySignatureUploadProps) {
  const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
  const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;
  const cloudinaryEnabled = Boolean(cloudName && uploadPreset);

  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [drawing, setDrawing] = useState(false);
  const [hasStrokes, setHasStrokes] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const uploadToCloudinary = (file: Blob | File) => {
    if (!cloudName || !uploadPreset) {
      toast.info(
        "Configure NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME and NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET to upload files, or paste an image URL below.",
      );
      return;
    }

    setUploading(true);
    setProgress(5);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("upload_preset", uploadPreset);
    formData.append("folder", "fsms-signatures");

    const xhr = new XMLHttpRequest();
    xhr.open(
      "POST",
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
    );

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const pct = Math.round((event.loaded / event.total) * 100);
        setProgress(pct);
      }
    };

    xhr.onload = () => {
      setUploading(false);
      if (xhr.status >= 200 && xhr.status < 300) {
        const res = JSON.parse(xhr.responseText) as { secure_url?: string };
        if (res.secure_url) {
          onChange(res.secure_url);
          toast.success("Signature uploaded to Cloudinary");
        }
      } else {
        toast.error("Cloudinary upload failed");
      }
    };

    xhr.onerror = () => {
      setUploading(false);
      toast.error("Network error during image upload");
    };

    xhr.send(formData);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file (PNG, JPG, WebP)");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be smaller than 5 MB");
      return;
    }
    uploadToCloudinary(file);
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

  const uploadDrawnSignature = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasStrokes) {
      toast.error("Draw a customer signature first");
      return;
    }
    canvas.toBlob((blob) => {
      if (!blob) return;
      uploadToCloudinary(blob);
    }, "image/png");
  };

  return (
    <div className="space-y-3 rounded-xl border border-[#E4E2DC] bg-[#F8F7F4] p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Label className="text-xs font-semibold uppercase tracking-wider text-[#525E70]">
          Customer Sign-Off / Site Proof (Optional)
        </Label>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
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
              Uploading to Cloudinary...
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
              {value}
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
              {cloudinaryEnabled ? (
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  disabled={!hasStrokes || uploading}
                  onClick={uploadDrawnSignature}
                >
                  <UploadCloud className="h-3.5 w-3.5" />
                  Upload Pad to Cloudinary
                </Button>
              ) : (
                <span className="flex items-center gap-1 text-[11px] text-[#64748B]">
                  <Check className="h-3 w-3 text-[#15803D]" />
                  Add Cloudinary env vars for cloud storage or paste URL below
                </span>
              )}
            </div>
          </div>

          <Input
            type="url"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="Or paste hosted signature/photo URL (https://...)"
          />
        </>
      )}
    </div>
  );
}

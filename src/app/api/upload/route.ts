import { createHash } from "node:crypto";
import { NextResponse } from "next/server";
import { fetchServerProfile } from "@/lib/auth-server";
import { getCloudinaryServerConfig } from "@/lib/server-env";

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_TYPES = new Set([
  "image/png",
  "image/jpeg",
  "image/jpg",
  "image/webp",
]);

function hasValidImageMagicBytes(bytes: Uint8Array, mime: string): boolean {
  if (bytes.length < 12) return false;

  if (mime === "image/png") {
    return (
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47
    );
  }

  if (mime === "image/jpeg" || mime === "image/jpg") {
    return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  }

  if (mime === "image/webp") {
    const riff = String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]);
    const webp = String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]);
    return riff === "RIFF" && webp === "WEBP";
  }

  return false;
}

export async function GET() {
  const profile = await fetchServerProfile();
  if (!profile || profile.status !== "ACTIVE") {
    return NextResponse.json(
      { success: false, statusCode: 401, message: "Authentication required", errors: [] },
      { status: 401 },
    );
  }

  const config = getCloudinaryServerConfig();
  return NextResponse.json(
    {
      success: true,
      statusCode: 200,
      message: "Upload configuration ready",
      data: {
        configured: config.mode !== "unconfigured",
        mode: config.mode === "unconfigured" ? "local" : "cloudinary",
        maxBytes: MAX_UPLOAD_BYTES,
      },
    },
    { status: 200 },
  );
}

export async function POST(request: Request) {
  const profile = await fetchServerProfile();
  if (!profile || profile.status !== "ACTIVE") {
    return NextResponse.json(
      { success: false, statusCode: 401, message: "Authentication required", errors: [] },
      { status: 401 },
    );
  }

  if (profile.role !== "TECHNICIAN" && profile.role !== "ADMIN") {
    return NextResponse.json(
      {
        success: false,
        statusCode: 403,
        message: "Only technicians or admins can upload service proof images",
        errors: [],
      },
      { status: 403 },
    );
  }

  const config = getCloudinaryServerConfig();
  if (config.mode === "unconfigured") {
    return NextResponse.json(
      {
        success: false,
        statusCode: 503,
        message: "Cloudinary server credentials are not configured yet on this deployment",
        data: { configured: false },
        errors: [],
      },
      { status: 503 },
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { success: false, statusCode: 400, message: "Invalid multipart form payload", errors: [] },
      { status: 400 },
    );
  }

  const uploadedEntry = formData.get("file");
  if (!(uploadedEntry instanceof Blob)) {
    return NextResponse.json(
      { success: false, statusCode: 400, message: "Missing image file field", errors: [] },
      { status: 400 },
    );
  }

  if (uploadedEntry.size <= 0 || uploadedEntry.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      {
        success: false,
        statusCode: 413,
        message: "Image size must be between 1 byte and 5 MB",
        errors: [],
      },
      { status: 413 },
    );
  }

  const mime = uploadedEntry.type.toLowerCase();
  if (!ALLOWED_MIME_TYPES.has(mime)) {
    return NextResponse.json(
      {
        success: false,
        statusCode: 400,
        message: "Only PNG, JPG, and WebP images are supported",
        errors: [],
      },
      { status: 400 },
    );
  }

  const buffer = Buffer.from(await uploadedEntry.arrayBuffer());
  if (!hasValidImageMagicBytes(new Uint8Array(buffer), mime)) {
    return NextResponse.json(
      {
        success: false,
        statusCode: 400,
        message: "File signature does not match a valid PNG, JPG, or WebP image",
        errors: [],
      },
      { status: 400 },
    );
  }

  const outbound = new FormData();
  const safeBlob = new Blob([buffer], { type: mime });
  outbound.append("file", safeBlob, "fsms-signature");
  outbound.append("folder", "fsms-signatures");

  if (config.mode === "signed" && config.apiKey && config.apiSecret) {
    const timestamp = Math.floor(Date.now() / 1000);
    const paramString = `folder=fsms-signatures&timestamp=${timestamp}${config.apiSecret}`;
    const signature = createHash("sha1").update(paramString).digest("hex");

    outbound.append("api_key", config.apiKey);
    outbound.append("timestamp", String(timestamp));
    outbound.append("signature", signature);
  } else if (config.mode === "preset" && config.uploadPreset) {
    outbound.append("upload_preset", config.uploadPreset);
  }

  try {
    const cloudinaryRes = await fetch(
      `https://api.cloudinary.com/v1_1/${encodeURIComponent(config.cloudName)}/image/upload`,
      {
        method: "POST",
        body: outbound,
        cache: "no-store",
      },
    );

    const payload = (await cloudinaryRes.json()) as {
      secure_url?: string;
      public_id?: string;
      width?: number;
      height?: number;
      format?: string;
      error?: { message?: string };
    };

    if (!cloudinaryRes.ok || !payload.secure_url) {
      return NextResponse.json(
        {
          success: false,
          statusCode: 502,
          message: payload.error?.message || "Image hosting provider rejected upload",
          errors: [],
        },
        { status: 502 },
      );
    }

    return NextResponse.json(
      {
        success: true,
        statusCode: 200,
        message: "Image uploaded to Cloudinary",
        data: {
          secureUrl: payload.secure_url,
          publicId: payload.public_id ?? null,
          width: payload.width ?? null,
          height: payload.height ?? null,
          format: payload.format ?? null,
        },
      },
      { status: 200 },
    );
  } catch {
    return NextResponse.json(
      {
        success: false,
        statusCode: 502,
        message: "Unable to connect to image upload service",
        errors: [],
      },
      { status: 502 },
    );
  }
}

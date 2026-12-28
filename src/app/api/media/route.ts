import crypto from 'crypto';
import { NextRequest } from 'next/server';
import { getAdminStorageBucket } from '@/lib/firebase-admin-storage';
import {
  apiError,
  apiJson,
  authenticateContentApiRequest,
  writeAuditLog,
} from '@/lib/content-api-auth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB

interface DetectedImageType {
  ext: 'jpg' | 'png' | 'webp';
  mime: 'image/jpeg' | 'image/png' | 'image/webp';
}

function detectImageMagicBytes(buffer: Buffer): DetectedImageType | null {
  if (buffer.length < 12) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return { ext: 'jpg', mime: 'image/jpeg' };
  }

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  if (
    buffer[0] === 0x89 &&
    buffer[1] === 0x50 &&
    buffer[2] === 0x4e &&
    buffer[3] === 0x47 &&
    buffer[4] === 0x0d &&
    buffer[5] === 0x0a &&
    buffer[6] === 0x1a &&
    buffer[7] === 0x0a
  ) {
    return { ext: 'png', mime: 'image/png' };
  }

  // WebP: "RIFF" .... "WEBP"
  const riff = buffer.subarray(0, 4).toString('ascii');
  const webp = buffer.subarray(8, 12).toString('ascii');
  if (riff === 'RIFF' && webp === 'WEBP') {
    return { ext: 'webp', mime: 'image/webp' };
  }

  return null;
}

export async function POST(req: NextRequest) {
  const authResult = await authenticateContentApiRequest(req, 'media:write');
  if (!authResult.ok) return authResult.response;

  const contentType = req.headers.get('content-type') || '';
  if (!contentType.toLowerCase().includes('multipart/form-data')) {
    return apiError(
      'INVALID_CONTENT_TYPE',
      'Upload must be sent as multipart/form-data with field name "file".',
      415,
      undefined,
      authResult.rateLimit
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return apiError('INVALID_MULTIPART', 'Unable to parse multipart upload.', 400, undefined, authResult.rateLimit);
  }

  const candidate = formData.get('file') || formData.get('image');
  if (!candidate || !(candidate instanceof File)) {
    return apiError(
      'MISSING_FILE',
      'No image file found. Attach a JPG, PNG, or WebP file using the "file" field.',
      400,
      undefined,
      authResult.rateLimit
    );
  }

  if (candidate.size === 0) {
    return apiError('EMPTY_FILE', 'Uploaded file is empty.', 400, undefined, authResult.rateLimit);
  }

  if (candidate.size > MAX_FILE_BYTES) {
    return apiError(
      'FILE_TOO_LARGE',
      'Maximum allowed file size is 10 MB.',
      413,
      { max_bytes: MAX_FILE_BYTES, received_bytes: candidate.size },
      authResult.rateLimit
    );
  }

  const buffer = Buffer.from(await candidate.arrayBuffer());
  const detected = detectImageMagicBytes(buffer);
  if (!detected) {
    return apiError(
      'UNSUPPORTED_MEDIA_TYPE',
      'Only valid JPG, PNG, and WebP images are supported (verified by file signature).',
      415,
      undefined,
      authResult.rateLimit
    );
  }

  try {
    const id = crypto.randomUUID();
    const downloadToken = crypto.randomUUID();
    const now = new Date();
    const folder = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, '0')}`;
    const storagePath = `content-media/${folder}/${id}.${detected.ext}`;

    const bucket = getAdminStorageBucket();
    const fileRef = bucket.file(storagePath);

    await fileRef.save(buffer, {
      resumable: false,
      metadata: {
        contentType: detected.mime,
        cacheControl: 'public, max-age=31536000, immutable',
        metadata: {
          firebaseStorageDownloadTokens: downloadToken,
          uploadedByApiKeyId: authResult.apiKey.id,
        },
      },
    });

    const encodedPath = encodeURIComponent(storagePath);
    const url = `https://firebasestorage.googleapis.com/v0/b/${bucket.name}/o/${encodedPath}?alt=media&token=${downloadToken}`;

    void writeAuditLog({
      action: 'media.upload',
      actorType: 'api_key',
      actorId: authResult.apiKey.id,
      keyId: authResult.apiKey.id,
      keyName: authResult.apiKey.name,
      method: 'POST',
      path: '/api/media',
      resourceType: 'media',
      resourceId: id,
      statusCode: 201,
      ipHash: authResult.ipHash,
      note: `${detected.mime} (${buffer.length} bytes)`,
    });

    return apiJson(
      {
        data: {
          id,
          url,
          content_type: detected.mime,
          extension: detected.ext,
          size_bytes: buffer.length,
          storage_path: storagePath,
          created_at: now.toISOString(),
        },
      },
      201,
      authResult.rateLimit
    );
  } catch (err) {
    console.error('POST /api/media failed:', err instanceof Error ? err.message : err);
    return apiError(
      'MEDIA_UPLOAD_FAILED',
      'Unable to store image in Firebase Storage. Verify Storage permissions and bucket configuration.',
      500,
      undefined,
      authResult.rateLimit
    );
  }
}

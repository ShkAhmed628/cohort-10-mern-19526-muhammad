import cloudinary, { cloudinaryConfigured } from '../config/cloudinary.js';
import https from 'node:https';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import Note from '../models/Note.js';
import { logger } from '../logger/logger.js';

const supportedTypes = new Map([
  ['image/jpeg', 'jpeg'],
  ['image/png', 'png'],
  ['image/webp', 'webp'],
  ['image/gif', 'gif'],
]);

function detectImageType(buffer) {
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  )
    return 'image/jpeg';
  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  )
    return 'image/png';
  if (
    buffer.length >= 12 &&
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  )
    return 'image/webp';
  if (
    buffer.length >= 6 &&
    ['GIF87a', 'GIF89a'].includes(buffer.toString('ascii', 0, 6))
  )
    return 'image/gif';
  return null;
}

function uploadToCloudinary(buffer, format) {
  return new Promise((resolve, reject) => {
    let unexpectedResponseBody;
    const originalHttpsRequest = https.request;
    https.request = function (...args) {
      const requestOptions = args[0];
      const callbackIndex = args.findIndex(
        (argument) => typeof argument === 'function',
      );
      const isCloudinaryUpload =
        requestOptions?.hostname?.endsWith('cloudinary.com') &&
        requestOptions?.path?.includes('/image/upload');
      if (isCloudinaryUpload && callbackIndex >= 0) {
        const handleResponse = args[callbackIndex];
        args[callbackIndex] = (response) => {
          if (
            ![200, 400, 401, 404, 420, 429, 500].includes(response.statusCode)
          ) {
            unexpectedResponseBody = new Promise((resolveBody) => {
              const chunks = [];
              response.on('data', (chunk) => chunks.push(chunk));
              response.on('end', () => {
                try {
                  resolveBody(
                    JSON.parse(Buffer.concat(chunks).toString('utf8')),
                  );
                } catch {
                  resolveBody(null);
                }
              });
              response.on('error', () => resolveBody(null));
            });
          }
          handleResponse(response);
        };
      }
      return originalHttpsRequest.apply(this, args);
    };

    let uploadStream;
    try {
      uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: 'leafnote/notes',
          resource_type: 'image',
          format,
          allowed_formats: [...supportedTypes.values()],
          use_filename: false,
          unique_filename: true,
          timeout: 30000,
        },
        (error, result) => {
          if (error) {
            Promise.resolve(unexpectedResponseBody).then((providerResponse) => {
              const providerMessage = providerResponse?.error?.message;
              reject(
                providerMessage
                  ? Object.assign(error, { providerMessage })
                  : error,
              );
            });
            return;
          }
          if (result?.error) return reject(result.error);
          // Cloudinary SDK versions may deliver unexpected HTTP statuses as a top-level error object.
          if (result?.http_code || (result?.message && !result?.secure_url))
            return reject(result);
          resolve(result);
        },
      );
    } catch (error) {
      reject(error);
    } finally {
      // The Cloudinary SDK creates its HTTPS request synchronously in upload_stream.
      https.request = originalHttpsRequest;
    }
    uploadStream.end(buffer);
  });
}

export async function uploadNoteImage(file) {
  if (!file) throw new ApiError(400, 'Select an image to upload');
  if (!Buffer.isBuffer(file.buffer))
    throw new ApiError(
      400,
      'The uploaded image could not be read. Please select it again',
    );
  const detectedType = detectImageType(file.buffer);
  if (
    !detectedType ||
    !supportedTypes.has(detectedType) ||
    (file.mimetype &&
      file.mimetype !== detectedType &&
      !(detectedType === 'image/jpeg' && file.mimetype === 'image/jpg'))
  ) {
    throw new ApiError(
      415,
      'Unsupported image format. Use JPEG, PNG, WEBP, or GIF',
    );
  }

  if (!cloudinaryConfigured) {
    throw new ApiError(
      503,
      'Image uploads are not configured. Add Cloudinary credentials to the backend environment',
    );
  }

  try {
    const result = await uploadToCloudinary(
      file.buffer,
      supportedTypes.get(detectedType),
    );
    if (!result?.secure_url || !result.public_id)
      throw new Error('Cloudinary returned an incomplete upload response');
    return { url: result.secure_url, public_id: result.public_id };
  } catch (error) {
    const errorCode =
      error?.http_code ?? error?.statusCode ?? error?.code ?? 'UNKNOWN';
    const originalMessage =
      error?.providerMessage ||
      error?.message ||
      'Cloudinary returned an unknown upload error';
    const safeMessage = [
      env.CLOUDINARY_API_SECRET,
      env.CLOUDINARY_API_KEY,
      env.CLOUDINARY_CLOUD_NAME,
    ]
      .filter(Boolean)
      .reduce(
        (message, credential) => message.split(credential).join('[redacted]'),
        originalMessage,
      );
    logger.error(
      { cloudinaryErrorMessage: safeMessage, cloudinaryErrorCode: errorCode },
      'Cloudinary image upload failed',
    );
    const developmentMessage =
      errorCode === 403
        ? `Cloudinary denied image creation (403): the configured API key needs the create/upload permission. ${safeMessage}`
        : `Cloudinary upload failed${errorCode !== 'UNKNOWN' ? ` (${errorCode})` : ''}: ${safeMessage}`;
    const responseMessage =
      env.NODE_ENV === 'production'
        ? 'Image upload failed'
        : developmentMessage;
    throw new ApiError(502, responseMessage);
  }
}

function cloudinaryPublicIds(content = '') {
  const ids = new Set();
  const imageSources = content.matchAll(
    /<img\b[^>]*\bsrc\s*=\s*(["'])(.*?)\1/gi,
  );
  for (const [, , source] of imageSources) {
    try {
      const url = new URL(source.replaceAll('&amp;', '&'));
      if (url.hostname !== 'res.cloudinary.com') continue;
      const parts = url.pathname.split('/').filter(Boolean);
      if (
        parts[0] !== env.CLOUDINARY_CLOUD_NAME ||
        parts[1] !== 'image' ||
        parts[2] !== 'upload'
      )
        continue;
      const folderIndex = parts.indexOf('leafnote');
      if (folderIndex < 0 || parts[folderIndex + 1] !== 'notes') continue;
      const publicId = parts
        .slice(folderIndex)
        .join('/')
        .replace(/\.[^/.]+$/, '');
      if (
        publicId.startsWith('leafnote/notes/') &&
        publicId.length > 'leafnote/notes/'.length
      )
        ids.add(publicId);
    } catch {
      /* Ignore malformed or non-Cloudinary image URLs. */
    }
  }
  return ids;
}

export async function cleanupRemovedNoteImages(
  previousContent,
  currentContent = '',
) {
  if (!cloudinaryConfigured) return;
  const currentIds = cloudinaryPublicIds(currentContent);
  const removedIds = [...cloudinaryPublicIds(previousContent)].filter(
    (publicId) => !currentIds.has(publicId),
  );
  if (!removedIds.length) return;

  for (const publicId of removedIds) {
    try {
      const escapedId = publicId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const stillReferenced = await Note.exists({
        content: { $regex: escapedId },
      });
      if (!stillReferenced)
        await cloudinary.uploader.destroy(publicId, {
          resource_type: 'image',
          invalidate: true,
        });
    } catch (error) {
      logger.warn(
        { publicId, err: error },
        'Could not clean up an unreferenced note image',
      );
    }
  }
}

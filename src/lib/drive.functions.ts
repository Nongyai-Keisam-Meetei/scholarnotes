import { createServerFn } from '@tanstack/react-start';
import { getRequest } from '@tanstack/react-start/server';
import { z } from 'zod';

import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';

import {
  DOWNLOAD_CHUNK_BYTES,
  MAX_IMAGES_PER_SET,
  fileProblem,
  formatSize,
  isImageFile,
  isPdfFile,
  mimeFor,
} from './drive-files';
import { MAX_TOPIC } from './syllabus';

/** Longest side of a preview, in pixels: sharp enough to read notes on a phone. */
const PREVIEW_SIDE = 1200;

const fields = z.object({
  subject: z.string().min(1).max(40),
  category: z.enum(['notes', 'pyq', 'slides', 'books', 'misc']),
  title: z.string().trim().max(200),
  uploaderName: z.string().trim().max(100),
  topic: z.string().trim().max(MAX_TOPIC).optional(),
});

const BADGES = {
  notes: { label: 'Class Notes', tone: 'secondary' },
  pyq: { label: 'PYQ', tone: 'neutral' },
  slides: { label: 'Lecture Slides', tone: 'slides' },
  books: { label: 'Reference PDF', tone: 'neutral' },
  misc: { label: 'Miscellaneous', tone: 'neutral' },
};

/** Step 1: check the file is allowed and get a URL the browser can upload it to. */
export const startUpload = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ name: z.string().min(1).max(255), size: z.number().int() }).parse(data))
  .handler(async ({ data, context }) => {
    const problem = fileProblem(data);
    if (problem) return { url: null, error: problem };

    const allowed = (process.env['UPLOAD_ALLOWED_EMAILS'] ?? '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);
    const email = String(context.claims['email'] ?? '').toLowerCase();
    if (allowed.length > 0 && !allowed.includes(email)) {
      return { url: null, error: "Your account isn't allowed to upload files." };
    }

    const request = getRequest();
    const origin = request.headers.get('origin') ?? new URL(request.url).origin;
    const { driveStartUpload } = await import('./drive.server');
    try {
      const url = await driveStartUpload({ ...data, mimeType: mimeFor(data.name)! }, context.userId, origin);
      return { url, error: null };
    } catch (error) {
      console.error(error);
      return { url: null, error: "Couldn't reach Google Drive. Check the server logs for the reason." };
    }
  });

/** Step 2, after the browser has uploaded the bytes: verify the file and save its ID in Supabase. */
export const finishUpload = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => fields.extend({ fileId: z.string().regex(/^[\w-]+$/) }).parse(data))
  .handler(async ({ data, context }) => {
    const { driveFileInfo, driveDelete, driveShareByLink } = await import('./drive.server');
    const driveFileId = data.fileId;
    const info = await driveFileInfo(driveFileId);
    if (!info?.ours || info.uploader !== context.userId) return { row: null, error: "That upload couldn't be verified." };
    const problem = fileProblem(info);
    if (problem) {
      await driveDelete(driveFileId).catch(console.error);
      return { row: null, error: problem };
    }
    // Shared now so that View can open Drive's viewer without waiting on the server.
    if (isPdfFile(info.name)) {
      try {
        await driveShareByLink(driveFileId);
      } catch (error) {
        // The upload is still good; scripts/share-existing-pdfs.mjs can share it later.
        console.error(error);
      }
    }

    const badge = BADGES[data.category];
    const title = data.title || info.name.replace(/\.[^/.]+$/, '');
    const uploader = data.uploaderName || 'a classmate';
    const item = {
      subject: data.subject,
      category: data.category,
      badgeLabel: badge.label,
      badgeTone: badge.tone,
      title,
      meta: `${data.subject} · by ${uploader} · ${formatSize(info.size)}`,
      previewMeta: `${data.subject} · ${badge.label} · ${uploader}`,
      previewBody: `${info.name} (${formatSize(info.size)}), shared by ${uploader}.`,
      pageLabel: info.name.split('.').pop()!.toUpperCase(),
      fileName: info.name,
      driveFileId,
      ...(data.topic ? { topic: data.topic } : {}),
    };
    const { data: row, error } = await context.supabase
      .from('shared_resources')
      .insert({ uploader_id: context.userId, subject: data.subject, item })
      .select('id, uploader_id, item, created_at')
      .single();
    if (error) {
      console.error(error);
      await driveDelete(driveFileId).catch(console.error);
      return { row: null, error: "Couldn't save the file to the library. Please try again." };
    }
    return { row: { ...row, item }, error: null };
  });

const fileId = z.string().regex(/^[\w-]+$/);

/**
 * Step 2 for several images uploaded together: verify every file, then save them as one
 * library note so they stay connected. If anything is wrong, none of them are kept.
 */
export const finishImageSetUpload = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    fields.extend({ fileIds: z.array(fileId).min(2).max(MAX_IMAGES_PER_SET) }).parse(data)
  )
  .handler(async ({ data, context }) => {
    const { driveFileInfo, driveDelete } = await import('./drive.server');
    const discard = () => Promise.all(data.fileIds.map((id) => driveDelete(id).catch(console.error)));
    if (new Set(data.fileIds).size !== data.fileIds.length) {
      await discard();
      return { row: null, error: "Those uploads couldn't be verified." };
    }

    const images: { driveFileId: string; fileName: string; size: number }[] = [];
    for (const id of data.fileIds) {
      const info = await driveFileInfo(id);
      if (!info?.ours || info.uploader !== context.userId) {
        await discard();
        return { row: null, error: "Those uploads couldn't be verified." };
      }
      const problem = fileProblem(info) ?? (isImageFile(info.name) ? null : 'Only images can be uploaded together.');
      if (problem) {
        await discard();
        return { row: null, error: problem };
      }
      images.push({ driveFileId: id, fileName: info.name, size: info.size });
    }

    const badge = BADGES[data.category];
    const first = images[0]!;
    const count = images.length;
    const totalSize = images.reduce((sum, image) => sum + image.size, 0);
    const uploader = data.uploaderName || 'a classmate';
    const item = {
      subject: data.subject,
      category: data.category,
      badgeLabel: badge.label,
      badgeTone: badge.tone,
      title: data.title || `${count} images`,
      meta: `${data.subject} · by ${uploader} · ${count} images · ${formatSize(totalSize)}`,
      previewMeta: `${data.subject} · ${badge.label} · ${uploader}`,
      previewBody: `${count} images (${formatSize(totalSize)}), shared by ${uploader}.`,
      pageLabel: `${count} IMAGES`,
      fileName: first.fileName,
      driveFileId: first.driveFileId,
      images,
      ...(data.topic ? { topic: data.topic } : {}),
    };
    const { data: row, error } = await context.supabase
      .from('shared_resources')
      .insert({ uploader_id: context.userId, subject: data.subject, item })
      .select('id, uploader_id, item, created_at')
      .single();
    if (error) {
      console.error(error);
      await discard();
      return { row: null, error: "Couldn't save the images to the library. Please try again." };
    }
    return { row: { ...row, item }, error: null };
  });

/** Removes files the caller uploaded to Drive that never made it into the library. */
export const discardUploads = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ fileIds: z.array(fileId).max(MAX_IMAGES_PER_SET) }).parse(data))
  .handler(async ({ data, context }) => {
    const { driveFileInfo, driveDelete } = await import('./drive.server');
    for (const id of data.fileIds) {
      try {
        const info = await driveFileInfo(id);
        if (info?.ours && info.uploader === context.userId) await driveDelete(id);
      } catch (e) {
        console.error(e);
      }
    }
    return { error: null };
  });

/** One piece of a shared file, starting at byte `start`. */
export const downloadNote = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({ fileId: z.string().regex(/^[\w-]+$/), start: z.number().int().min(0) }).parse(data)
  )
  .handler(async ({ data }) => {
    const { driveFileInfo, driveDownload } = await import('./drive.server');
    // Looked up and downloaded at the same time, to save a round trip to Drive. Nothing is sent
    // back until the lookup shows the file is ours.
    const [info, bytes] = await Promise.all([
      driveFileInfo(data.fileId),
      driveDownload(data.fileId, data.start, data.start + DOWNLOAD_CHUNK_BYTES - 1).catch(
        (error: unknown) => ({ error })
      ),
    ]);
    if (!info?.ours || data.start >= info.size) return new Response('File not found', { status: 404 });
    if ('error' in bytes) throw bytes.error;
    return new Response(bytes, {
      headers: {
        'content-type': 'application/octet-stream',
        'cache-control': 'private, no-store',
        'x-file-size': String(info.size),
      },
    });
  });

/** A smaller copy of a shared image, which shows much sooner than the full one. */
export const previewImage = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ fileId: z.string().regex(/^[\w-]+$/) }).parse(data))
  .handler(async ({ data }) => {
    const { driveThumbnail } = await import('./drive.server');
    const thumbnail = await driveThumbnail(data.fileId, PREVIEW_SIDE);
    if (!thumbnail) return new Response('No preview', { status: 404 });
    return new Response(thumbnail.bytes, {
      headers: { 'content-type': thumbnail.type, 'cache-control': 'private, no-store' },
    });
  });

const MAX_TITLE_LENGTH = 200;

/**
 * Changes the title of a note the caller uploaded. The database function checks the caller
 * is the uploader and changes the title only, so no service key is needed.
 */
export const renameNote = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({ id: z.string().uuid(), title: z.string().trim().min(1).max(MAX_TITLE_LENGTH) }).parse(data)
  )
  .handler(async ({ data, context }) => {
    const { error } = await context.supabase.rpc('rename_shared_resource', {
      resource_id: data.id,
      new_title: data.title,
    });
    if (!error) return { error: null };
    console.error(error);
    // 42501: not the uploader (or the note is gone). PGRST202 / 42883: the SQL below hasn't been run yet.
    if (error.code === '42501') return { error: 'Only the student who uploaded this can rename it.' };
    if (error.code === 'PGRST202' || error.code === '42883') {
      return {
        error:
          'Renaming needs a one-time database update: run supabase/migrations/20261222000000_rename_shared_resource.sql.',
      };
    }
    return { error: "Couldn't rename the note. Please try again." };
  });

/** Deletes the library entry and, if the caller uploaded it, the file in Drive. */
export const deleteNote = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) => z.object({ id: z.string().uuid() }).parse(data))
  .handler(async ({ data, context }) => {
    const { data: row, error } = await context.supabase
      .from('shared_resources')
      .select('uploader_id, item')
      .eq('id', data.id)
      .maybeSingle();
    if (error) return { error: "Couldn't delete the file. Please try again." };
    if (!row) return { error: null };
    if (row.uploader_id !== context.userId) {
      const { data: admin } = await context.supabase.rpc('is_admin');
      if (admin !== true) return { error: 'Only the student who uploaded this can delete it.' };
    }

    // The row's JSON is client-writable, so each file's ownership is checked against Drive's own tags.
    const stored = row.item as { driveFileId?: unknown; images?: unknown } | null;
    const ids = new Set<string>();
    if (typeof stored?.driveFileId === 'string') ids.add(stored.driveFileId);
    if (Array.isArray(stored?.images)) {
      for (const image of stored.images.slice(0, MAX_IMAGES_PER_SET)) {
        const id = (image as { driveFileId?: unknown } | null)?.driveFileId;
        if (typeof id === 'string') ids.add(id);
      }
    }
    if (ids.size > 0) {
      const { driveFileInfo, driveDelete } = await import('./drive.server');
      try {
        for (const id of ids) {
          const info = await driveFileInfo(id);
          if (info?.ours && info.uploader === row.uploader_id) await driveDelete(id);
        }
      } catch (e) {
        console.error(e);
        return { error: "Couldn't delete the file from Google Drive. Please try again." };
      }
    }
    const { error: deleteError } = await context.supabase.from('shared_resources').delete().eq('id', data.id);
    return { error: deleteError ? "Couldn't delete the file. Please try again." : null };
  });

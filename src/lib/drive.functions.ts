import { createServerFn } from '@tanstack/react-start';
import { getRequest } from '@tanstack/react-start/server';
import { z } from 'zod';

import { requireSupabaseAuth } from '@/integrations/supabase/auth-middleware';

import { DOWNLOAD_CHUNK_BYTES, fileProblem, formatSize, mimeFor } from './drive-files';

const fields = z.object({
  subject: z.string().min(1).max(40),
  category: z.enum(['notes', 'slides', 'books', 'misc']),
  title: z.string().trim().max(200),
  uploaderName: z.string().trim().max(100),
});

const BADGES = {
  notes: { label: 'Class Notes', tone: 'secondary' },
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
    const { driveFileInfo, driveDelete } = await import('./drive.server');
    const driveFileId = data.fileId;
    const info = await driveFileInfo(driveFileId);
    if (!info?.ours || info.uploader !== context.userId) return { row: null, error: "That upload couldn't be verified." };
    const problem = fileProblem(info);
    if (problem) {
      await driveDelete(driveFileId).catch(console.error);
      return { row: null, error: problem };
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
      meta: `${data.subject} · Uploaded by ${uploader} · ${formatSize(info.size)}`,
      previewMeta: `${data.subject} · ${badge.label} · ${uploader}`,
      previewBody: `${info.name} (${formatSize(info.size)}), shared by ${uploader}.`,
      pageLabel: info.name.split('.').pop()!.toUpperCase(),
      fileName: info.name,
      driveFileId,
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

/** One piece of a shared file, starting at byte `start`. */
export const downloadNote = createServerFn({ method: 'POST' })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({ fileId: z.string().regex(/^[\w-]+$/), start: z.number().int().min(0) }).parse(data)
  )
  .handler(async ({ data }) => {
    const { driveFileInfo, driveDownload } = await import('./drive.server');
    const info = await driveFileInfo(data.fileId);
    if (!info?.ours || data.start >= info.size) return new Response('File not found', { status: 404 });
    const end = Math.min(data.start + DOWNLOAD_CHUNK_BYTES, info.size) - 1;
    return new Response(await driveDownload(data.fileId, data.start, end), {
      headers: {
        'content-type': 'application/octet-stream',
        'cache-control': 'private, no-store',
        'x-file-size': String(info.size),
      },
    });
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
    if (row.uploader_id !== context.userId) return { error: 'Only the student who uploaded this can delete it.' };

    const fileId = (row.item as { driveFileId?: unknown } | null)?.driveFileId;
    if (typeof fileId === 'string') {
      const { driveFileInfo, driveDelete } = await import('./drive.server');
      try {
        // The row's JSON is client-writable, so ownership is checked against Drive's own tags.
        const info = await driveFileInfo(fileId);
        if (info?.ours && info.uploader === context.userId) await driveDelete(fileId);
      } catch (e) {
        console.error(e);
        return { error: "Couldn't delete the file from Google Drive. Please try again." };
      }
    }
    const { error: deleteError } = await context.supabase.from('shared_resources').delete().eq('id', data.id);
    return { error: deleteError ? "Couldn't delete the file. Please try again." : null };
  });

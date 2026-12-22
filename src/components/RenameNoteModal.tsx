import { useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import type { ResourceItem } from '@/lib/scholar-data';

const MAX_TITLE_LENGTH = 200;

interface RenameNoteModalProps {
  /** The note being renamed; null keeps the dialog closed. */
  item: ResourceItem | null;
  onClose: () => void;
  /** Saves the new title. Resolves to false when it couldn't be saved. */
  onSave: (id: string, title: string) => Promise<boolean>;
}

export function RenameNoteModal({ item, onClose, onSave }: RenameNoteModalProps) {
  const [title, setTitle] = useState('');
  const [saving, setSaving] = useState(false);

  const itemId = item?.id;
  const itemTitle = item?.title;
  useEffect(() => {
    if (itemId) {
      setTitle(itemTitle ?? '');
      setSaving(false);
    }
  }, [itemId, itemTitle]);

  const trimmed = title.trim();
  const unchanged = trimmed === itemTitle;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!item || saving || !trimmed) return;
    if (unchanged) {
      onClose();
      return;
    }
    setSaving(true);
    const ok = await onSave(item.id, trimmed);
    setSaving(false);
    if (ok) onClose();
  };

  return (
    <Dialog open={item !== null} onOpenChange={(open) => !open && !saving && onClose()}>
      <DialogContent className="max-w-md rounded border-light-outline-variant bg-light-surface-container-lowest p-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div className="flex flex-col gap-1">
            <DialogTitle className="font-headline text-title-lg text-light-on-surface">
              Rename note
            </DialogTitle>
            <DialogDescription className="font-body text-body-sm text-light-on-surface-variant">
              Everyone in your cohort will see the new title.
            </DialogDescription>
          </div>
          <label className="flex flex-col gap-1">
            <span className="font-label text-label-md text-light-on-surface">Title</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={MAX_TITLE_LENGTH}
              autoFocus
              onFocus={(e) => e.currentTarget.select()}
              className="rounded border border-light-outline-variant bg-light-surface px-3 py-2 text-body-md text-light-on-surface focus:border-light-secondary focus:outline-none"
            />
          </label>
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2 rounded border border-light-outline-variant text-label-lg font-label text-light-on-surface hover:bg-light-surface-container-low transition-colors disabled:opacity-40"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!trimmed || saving}
              className="px-4 py-2 rounded bg-light-secondary text-light-on-secondary text-label-lg font-label hover:opacity-90 transition-opacity disabled:opacity-40"
            >
              {saving ? 'Saving…' : 'Save title'}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

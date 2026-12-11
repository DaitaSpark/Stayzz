import { BottomSheet } from '@/components/BottomSheet';
import { Button } from '@/components/Button';

/** "Discard rating?" confirm with Save draft. */
export function CloseSheet({ open, onClose, onDiscard, onSave }: { open: boolean; onClose: () => void; onDiscard: () => void; onSave: () => void }) {
  return (
    <BottomSheet open={open} onClose={onClose} title="Discard rating?">
      <p className="mb-4 text-ink-2">You’ve started this report. Save it as a draft to finish later, or discard it.</p>
      <div className="space-y-2">
        <Button block size="lg" onClick={onSave}>Save draft</Button>
        <Button block size="lg" variant="danger" onClick={onDiscard}>Discard</Button>
        <Button block size="lg" variant="ghost" onClick={onClose}>Keep editing</Button>
      </div>
    </BottomSheet>
  );
}

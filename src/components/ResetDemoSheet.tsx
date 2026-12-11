import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BottomSheet } from './BottomSheet';
import { Button } from './Button';
import { useToast } from './useToast';
import { useUserStore } from '@/store/userStore';
import { useActivityStore } from '@/store/activityStore';
import { useSearchStore } from '@/store/searchStore';
import * as repo from '@/data/repo';

/** Confirm + perform "Reset demo data": clears user-created data and reseeds (keeps onboarding done — D19). */
export function ResetDemoSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();
  const run = async () => {
    setBusy(true);
    await repo.resetDemo();
    useUserStore.getState().reset();
    useActivityStore.getState().reset();
    useSearchStore.getState().reset();
    setBusy(false);
    onClose();
    toast.show('Demo data reset');
    navigate('/');
  };
  return (
    <BottomSheet open={open} onClose={onClose} title="Reset demo data?">
      <p className="mb-4 text-ink-2">This clears your reports, confirmations, tips, saved rooms and points, and restores the demo world.</p>
      <div className="space-y-2">
        <Button block size="lg" variant="danger" loading={busy} onClick={run}>Reset everything</Button>
        <Button block size="lg" variant="ghost" onClick={onClose}>Cancel</Button>
      </div>
    </BottomSheet>
  );
}

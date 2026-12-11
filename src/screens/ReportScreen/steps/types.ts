import type { ReportDraft } from '@/data/types';

export interface StepProps {
  draft: ReportDraft;
  update: (patch: Partial<ReportDraft>) => void;
  next: () => void;
}

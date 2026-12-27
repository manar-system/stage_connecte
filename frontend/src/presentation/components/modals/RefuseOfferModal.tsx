import React, { useState } from 'react';
import { Bell, XCircle } from 'lucide-react';
import { REFUSAL_REASON_OPTIONS, validateRefusalInput } from '@/domain';
import { Button, Modal, Select, Textarea } from '@/presentation/components/ui';

interface RefuseOfferModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (reason: string, details: string) => Promise<void> | void;
  targetTitle: string;
  companyName: string;
  modalTitle?: string;
  helperText?: string;
  submitLabel?: string;
}

export const RefuseOfferModal: React.FC<RefuseOfferModalProps> = ({
  open,
  onClose,
  onSubmit,
  targetTitle,
  companyName,
  modalTitle = 'Refuser l’offre',
  helperText,
  submitLabel = 'Refuser l’offre',
}) => {
  const [reason, setReason] = useState<string>(REFUSAL_REASON_OPTIONS[0]);
  const [details, setDetails] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateRefusalInput(reason, details);
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    setSubmitting(true);
    try {
      await onSubmit(reason, details.trim());
      setDetails('');
      setErrors({});
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} maxWidthClass="max-w-lg">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0 border border-red-200">
          <XCircle className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-[#312E81]">{modalTitle}</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            {helperText ||
              `Le motif sera envoyé à ${companyName} concernant « ${targetTitle} ».`}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <Select
          label="Motif du refus"
          requiredMark
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          error={errors.reason}
        >
          {REFUSAL_REASON_OPTIONS.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </Select>

        <Textarea
          label="Précisions pour le responsable RH"
          requiredMark
          rows={3}
          placeholder="Ex. Merci de détailler les missions quotidiennes et de préciser la gratification mensuelle…"
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          error={errors.details}
        />

        <div className="rounded-xl border border-[#A5B4FC]/60 bg-[#EEF2FF] p-3.5 flex items-start gap-2.5">
          <Bell className="w-4 h-4 text-[#312E81] shrink-0 mt-0.5" />
          <div className="text-xs text-[#312E81]">
            <span className="font-bold">Notification : </span>
            Le statut passera à « Refusée » et le responsable RH sera notifié immédiatement.
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 pt-1">
          <Button type="button" variant="outline" size="sm" onClick={onClose}>
            Annuler
          </Button>
          <Button
            type="submit"
            variant="dark"
            size="sm"
            loading={submitting}
            leftIcon={<XCircle className="w-3.5 h-3.5" />}
          >
            {submitLabel}
          </Button>
        </div>
      </form>
    </Modal>
  );
};

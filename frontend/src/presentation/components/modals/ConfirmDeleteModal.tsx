import React from 'react';
import { Info, Trash2 } from 'lucide-react';
import { Button, Modal } from '@/presentation/components/ui';

interface ConfirmDeleteModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
  offerTitle: string;
  offerMeta: string;
  applicationsCount: number;
  title?: string;
  confirmLabel?: string;
}

export const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({
  open,
  onClose,
  onConfirm,
  offerTitle,
  offerMeta,
  applicationsCount,
  title = 'Supprimer cette offre ?',
  confirmLabel = 'Supprimer l’offre',
}) => {
  return (
    <Modal open={open} onClose={onClose} maxWidthClass="max-w-md">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-red-50 text-red-600 flex items-center justify-center shrink-0 border border-red-200">
          <Trash2 className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base font-bold text-[#312E81]">{title}</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            L’offre ne sera plus visible par les étudiants. Cette action est définitive.
          </p>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5">
        <div className="text-sm font-bold text-[#312E81]">{offerTitle}</div>
        <div className="text-xs text-slate-500 mt-0.5">
          {offerMeta} · {applicationsCount} candidature{applicationsCount > 1 ? 's' : ''} reçue
          {applicationsCount > 1 ? 's' : ''}
        </div>
      </div>

      <div className="mt-3 rounded-xl border border-[#A5B4FC]/60 bg-[#EEF2FF] p-3.5 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-[#312E81] shrink-0 mt-0.5" />
        <div className="text-xs text-[#312E81]">
          <span className="font-bold">Candidatures associées : </span>
          Les candidatures déjà reçues sont conservées dans l’historique de la plateforme.
        </div>
      </div>

      <div className="mt-6 flex items-center justify-end gap-2.5">
        <Button variant="outline" size="sm" onClick={onClose}>
          Annuler
        </Button>
        <Button
          variant="dark"
          size="sm"
          leftIcon={<Trash2 className="w-3.5 h-3.5" />}
          onClick={onConfirm}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
};

import React from 'react';
import { Check, ArrowRight, XCircle } from 'lucide-react';
import { OfferModificationRequest } from '@/services';
import { buildOfferModificationDiff, formatFrenchDate } from '@/domain';
import { Badge, Button, Modal } from '@/presentation/components/ui';

interface OfferDiffModalProps {
  open: boolean;
  onClose: () => void;
  request: OfferModificationRequest | null;
  onApprove?: (request: OfferModificationRequest) => void;
  onRefuse?: (request: OfferModificationRequest) => void;
  readOnly?: boolean;
}

export const OfferDiffModal: React.FC<OfferDiffModalProps> = ({
  open,
  onClose,
  request,
  onApprove,
  onRefuse,
  readOnly = false,
}) => {
  if (!request) return null;
  const diffs = buildOfferModificationDiff(request);
  const changedCount = diffs.filter((d) => d.changed).length;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Comparaison Avant / Après"
      subtitle={`${request.originalData.title} · ${request.companyName} · Soumise le ${formatFrenchDate(request.submittedAt)}`}
      maxWidthClass="max-w-3xl"
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#EEF2FF] border border-[#A5B4FC]/60 px-4 py-2.5">
          <span className="text-xs font-semibold text-[#312E81]">
            {changedCount} champ{changedCount > 1 ? 's' : ''} modifié{changedCount > 1 ? 's' : ''} par{' '}
            {request.hrName}
          </span>
          <Badge tone={request.status === 'pending' ? 'warning' : request.status === 'approved' ? 'dark' : 'danger'}>
            {request.status === 'pending'
              ? 'En attente de décision'
              : request.status === 'approved'
                ? 'Modification acceptée'
                : 'Modification refusée'}
          </Badge>
        </div>

        <div className="space-y-2.5">
          {diffs.map((item) => (
            <div
              key={item.label}
              className={`rounded-xl border p-3.5 ${
                item.changed
                  ? 'border-[#6366F1]/60 bg-[#EEF2FF]/45'
                  : 'border-slate-200 bg-white opacity-75'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-bold text-[#312E81]">{item.label}</span>
                {item.changed ? (
                  <Badge tone="primary">Modifié</Badge>
                ) : (
                  <span className="text-[11px] text-slate-400">Inchangé</span>
                )}
              </div>

              {item.changed ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg bg-white border border-slate-200 p-2.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
                      Version en ligne (actuelle)
                    </div>
                    <p className="text-slate-600 leading-relaxed">{item.before}</p>
                  </div>
                  <div className="rounded-lg bg-white border border-[#6366F1]/50 p-2.5">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-[#6366F1] mb-1 flex items-center gap-1">
                      <ArrowRight className="w-3 h-3" /> Nouvelle version proposée
                    </div>
                    <p className="text-[#312E81] font-medium leading-relaxed">{item.after}</p>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-600">{item.before}</p>
              )}
            </div>
          ))}
        </div>

        {request.status === 'refused' && request.refusalReason && (
          <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 text-xs text-red-800">
            <div className="font-bold">Motif du refus : {request.refusalReason}</div>
            {request.refusalDetails && <p className="mt-1">{request.refusalDetails}</p>}
          </div>
        )}

        {!readOnly && request.status === 'pending' && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
            <p className="text-xs text-slate-500">
              En cas de refus, l’offre publiée actuelle reste intacte en ligne.
            </p>
            <div className="flex items-center gap-2.5">
              <Button
                variant="outline"
                size="sm"
                leftIcon={<XCircle className="w-3.5 h-3.5" />}
                onClick={() => onRefuse?.(request)}
              >
                Refuser avec motif
              </Button>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<Check className="w-3.5 h-3.5" />}
                onClick={() => onApprove?.(request)}
              >
                Accepter la modification
              </Button>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

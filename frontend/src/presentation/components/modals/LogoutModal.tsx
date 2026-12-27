import React from 'react';
import { LogOut } from 'lucide-react';
import { Button, Modal } from '@/presentation/components/ui';

interface LogoutModalProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void;
}

export const LogoutModal: React.FC<LogoutModalProps> = ({ open, onClose, onConfirm }) => {
  return (
    <Modal open={open} onClose={onClose} maxWidthClass="max-w-md">
      <div className="flex items-start gap-3.5">
        <div className="w-10 h-10 rounded-xl bg-[#EEF2FF] text-[#312E81] flex items-center justify-center shrink-0 border border-[#A5B4FC]/50">
          <LogOut className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <h3 className="text-base font-bold text-[#312E81]">Se déconnecter ?</h3>
          <p className="text-xs text-slate-500 mt-1 leading-relaxed">
            Ta session sera fermée et tu seras redirigé vers la page de connexion. Tu ne pourras
            plus accéder à cet espace via le bouton « Retour » du navigateur.
          </p>
        </div>
      </div>
      <div className="mt-6 flex items-center justify-end gap-2.5">
        <Button variant="outline" size="sm" onClick={onClose}>
          Annuler
        </Button>
        <Button
          variant="dark"
          size="sm"
          leftIcon={<LogOut className="w-3.5 h-3.5" />}
          onClick={onConfirm}
        >
          Se déconnecter
        </Button>
      </div>
    </Modal>
  );
};

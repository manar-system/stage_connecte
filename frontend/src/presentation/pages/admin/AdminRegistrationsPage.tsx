import React from 'react';
import { Check, UserCheck, X } from 'lucide-react';
import { formatFrenchDate, useAdminWorkspace } from '@/domain';
import {
  AccountStatusBadge,
  Button,
  Card,
  EmptyState,
} from '@/presentation/components/ui';
import { AdminLayout } from '@/presentation/components/layout/AdminLayout';

export const AdminRegistrationsPage: React.FC = () => {
  const { pendingRegistrations, companies, updateUserStatusByAdmin } = useAdminWorkspace();

  return (
    <AdminLayout breadcrumbCurrent="Demandes d’inscription">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#312E81]">Demandes d’inscription</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Vérifie les nouveaux comptes étudiants et responsables RH avant activation complète.
          </p>
        </div>

        {pendingRegistrations.length === 0 ? (
          <EmptyState
            icon={<UserCheck className="w-6 h-6" />}
            title="Aucune demande d’inscription en attente"
            description="Tous les comptes inscrits récemment ont déjà été traités."
          />
        ) : (
          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    <th className="py-3.5 px-5">Compte</th>
                    <th className="py-3.5 px-4">Rôle / Détail</th>
                    <th className="py-3.5 px-4">Date d’inscription</th>
                    <th className="py-3.5 px-4">Statut</th>
                    <th className="py-3.5 px-5 text-right">Décision</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-sm">
                  {pendingRegistrations.map((u) => {
                    const company = u.companyId
                      ? companies.find((c) => c.id === u.companyId)
                      : undefined;
                    return (
                      <tr key={u.id} className="hover:bg-[#EEF2FF]/35">
                        <td className="py-3.5 px-5">
                          <div className="font-bold text-[#312E81]">{u.fullName}</div>
                          <div className="text-xs text-slate-500">{u.email}</div>
                        </td>
                        <td className="py-3.5 px-4 text-xs">
                          <div className="font-semibold text-[#312E81]">
                            {u.role === 'hr' ? 'Responsable RH' : 'Étudiant'}
                          </div>
                          <div className="text-slate-500">
                            {u.role === 'hr'
                              ? `${company?.name || ''} · ${company?.proofDocumentName || 'Justificatif joint'}`
                              : `${u.studentProfile?.university || ''} · ${u.studentProfile?.specialty || ''}`}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-slate-500">
                          {formatFrenchDate(u.createdAt)}
                        </td>
                        <td className="py-3.5 px-4">
                          <AccountStatusBadge status={u.status} />
                        </td>
                        <td className="py-3.5 px-5 text-right">
                          <div className="inline-flex items-center gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              leftIcon={<X className="w-3.5 h-3.5" />}
                              onClick={() => updateUserStatusByAdmin(u.id, 'suspended')}
                            >
                              Refuser
                            </Button>
                            <Button
                              variant="primary"
                              size="sm"
                              leftIcon={<Check className="w-3.5 h-3.5" />}
                              onClick={() => updateUserStatusByAdmin(u.id, 'active')}
                            >
                              Valider
                            </Button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </AdminLayout>
  );
};

import React, { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  Building2,
  Check,
  Clock,
  Eye,
  GraduationCap,
  Search,
  ShieldCheck,
  Trash2,
  UserX,
  Users,
} from 'lucide-react';
import { AccountStatus, User } from '@/services';
import { formatFrenchDate, useAdminWorkspace } from '@/domain';
import {
  AccountStatusBadge,
  Badge,
  Button,
  Card,
  EmptyState,
  KpiCard,
  Tabs,
} from '@/presentation/components/ui';
import { ConfirmDeleteStudentModal } from '@/presentation/components/modals/ConfirmDeleteStudentModal';
import { AdminLayout } from '@/presentation/components/layout/AdminLayout';

type UserTab = 'students' | 'hr';
type StatusFilter = 'all' | AccountStatus;

/** Admin page for listing, filtering, inspecting, and managing students and HR accounts. */
export const AdminUsersPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialTab: UserTab = searchParams.get('tab') === 'hr' ? 'hr' : 'students';

  const {
    students,
    hrUsers,
    companies,
    offers,
    applications,
    updateUserStatusByAdmin,
    deleteStudentByAdmin,
  } = useAdminWorkspace();

  const [tab, setTab] = useState<UserTab>(initialTab);
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [deleteTarget, setDeleteTarget] = useState<User | null>(null);

  const counts = useMemo(() => {
    const managed = [...students, ...hrUsers];
    return {
      activeStudents: students.filter((s) => s.status === 'active').length,
      activeHr: hrUsers.filter((h) => h.status === 'active').length,
      pending: managed.filter((u) => u.status === 'pending').length,
      suspended: managed.filter((u) => u.status === 'suspended').length,
    };
  }, [students, hrUsers]);

  const getCompany = (companyId?: string) =>
    companyId ? companies.find((c) => c.id === companyId) : undefined;

  const getStudentAppsCount = (studentId: string) =>
    applications.filter((a) => a.studentId === studentId).length;

  const getCompanyOffersCount = (companyId?: string) =>
    companyId
      ? offers.filter((o) => o.companyId === companyId && o.status !== 'deleted').length
      : 0;

  const filteredStudents = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students.filter((s) => {
      if (statusFilter !== 'all' && s.status !== statusFilter) return false;
      if (!q) return true;
      return (
        s.fullName.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        (s.studentProfile?.university || '').toLowerCase().includes(q) ||
        (s.studentProfile?.specialty || '').toLowerCase().includes(q)
      );
    });
  }, [students, statusFilter, query]);

  const filteredHr = useMemo(() => {
    const q = query.trim().toLowerCase();
    return hrUsers.filter((hr) => {
      if (statusFilter !== 'all' && hr.status !== statusFilter) return false;
      if (!q) return true;
      const company = getCompany(hr.companyId);
      return (
        hr.fullName.toLowerCase().includes(q) ||
        hr.email.toLowerCase().includes(q) ||
        (company?.name || '').toLowerCase().includes(q) ||
        (company?.city || '').toLowerCase().includes(q)
      );
    });
  }, [hrUsers, companies, statusFilter, query]);

  return (
    <AdminLayout breadcrumbCurrent="Gestion des utilisateurs">
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#312E81]">Gestion des utilisateurs</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Consulte les comptes étudiants et responsables RH, accède à leurs fiches détaillées et
            gère leur statut ou suppression.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard
            label="Étudiants"
            value={students.length}
            subtitle={`${counts.activeStudents} actif${counts.activeStudents > 1 ? 's' : ''}`}
            icon={<GraduationCap className="w-4 h-4" />}
            accent="primary"
          />
          <KpiCard
            label="Responsables RH"
            value={hrUsers.length}
            subtitle={`${counts.activeHr} actif${counts.activeHr > 1 ? 's' : ''}`}
            icon={<Building2 className="w-4 h-4" />}
          />
          <KpiCard
            label="En attente"
            value={counts.pending}
            subtitle="Comptes à valider"
            icon={<Clock className="w-4 h-4" />}
          />
          <KpiCard
            label="Suspendus"
            value={counts.suspended}
            subtitle="Accès restreint"
            icon={<UserX className="w-4 h-4" />}
            accent="dark"
          />
        </div>

        <Tabs<UserTab>
          variant="underline"
          activeId={tab}
          onChange={setTab}
          items={[
            { id: 'students', label: 'Étudiants', count: students.length },
            { id: 'hr', label: 'Responsables RH', count: hrUsers.length },
          ]}
        />

        <Card padding="sm">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={
                  tab === 'students'
                    ? 'Rechercher un étudiant (nom, e-mail, établissement, spécialité)'
                    : 'Rechercher un responsable RH (nom, e-mail, entreprise, ville)'
                }
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                className="w-full h-10 pl-10 pr-3.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#A5B4FC]"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as StatusFilter)}
              aria-label="Filtrer par statut"
              className="h-10 rounded-xl border border-slate-200 px-3 text-sm text-[#312E81] bg-white"
            >
              <option value="all">Tous les statuts</option>
              <option value="active">Actifs</option>
              <option value="pending">En attente</option>
              <option value="suspended">Suspendus</option>
            </select>
          </div>
        </Card>

        {tab === 'students' && (
          <>
            {filteredStudents.length === 0 ? (
              <EmptyState
                icon={<Users className="w-6 h-6" />}
                title="Aucun étudiant trouvé"
                description="Aucun compte étudiant ne correspond à tes critères de recherche."
              />
            ) : (
              <Card padding="none" className="overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        <th className="py-3.5 px-5">Étudiant</th>
                        <th className="py-3.5 px-4">Formation</th>
                        <th className="py-3.5 px-4">Candidatures</th>
                        <th className="py-3.5 px-4">Inscription</th>
                        <th className="py-3.5 px-4">Statut</th>
                        <th className="py-3.5 px-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {filteredStudents.map((student) => {
                        const appsCount = getStudentAppsCount(student.id);
                        return (
                          <tr key={student.id} className="hover:bg-[#EEF2FF]/35">
                            <td className="py-3.5 px-5">
                              <div className="flex items-center gap-3">
                                <span className="w-9 h-9 rounded-xl bg-[#EEF2FF] text-[#312E81] border border-[#A5B4FC]/60 text-xs font-bold flex items-center justify-center shrink-0">
                                  {student.avatarInitials}
                                </span>
                                <div className="min-w-0">
                                  <div className="font-bold text-[#312E81] truncate">
                                    {student.fullName}
                                  </div>
                                  <div className="text-xs text-slate-500 truncate">
                                    {student.email}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-xs">
                              <div className="font-semibold text-[#312E81]">
                                {student.studentProfile?.university || 'Non renseigné'}
                              </div>
                              <div className="text-slate-500">
                                {student.studentProfile?.specialty || '—'} ·{' '}
                                {student.studentProfile?.studyLevel || '—'}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-xs font-semibold text-[#312E81]">
                              {appsCount > 0 ? appsCount : '—'}
                            </td>
                            <td className="py-3.5 px-4 text-xs text-slate-500">
                              {formatFrenchDate(student.createdAt)}
                            </td>
                            <td className="py-3.5 px-4">
                              <AccountStatusBadge status={student.status} />
                            </td>
                            <td className="py-3.5 px-5 text-right text-xs">
                              <div className="inline-flex flex-wrap items-center justify-end gap-2.5">
                                {student.status === 'pending' && (
                                  <Button
                                    variant="primary"
                                    size="sm"
                                    leftIcon={<Check className="w-3.5 h-3.5" />}
                                    onClick={() => updateUserStatusByAdmin(student.id, 'active')}
                                  >
                                    Valider
                                  </Button>
                                )}
                                <button
                                  type="button"
                                  onClick={() =>
                                    navigate(`/admin/utilisateurs/etudiant/${student.id}`)
                                  }
                                  className="inline-flex items-center gap-1 font-semibold text-[#312E81] hover:text-[#6366F1] cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5" /> Détails
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setDeleteTarget(student)}
                                  className="inline-flex items-center gap-1 font-medium text-red-600 hover:underline cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" /> Supprimer
                                </button>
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
          </>
        )}

        {tab === 'hr' && (
          <>
            {filteredHr.length === 0 ? (
              <EmptyState
                icon={<Building2 className="w-6 h-6" />}
                title="Aucun responsable RH trouvé"
                description="Aucun compte responsable RH ne correspond à tes critères de recherche."
              />
            ) : (
              <Card padding="none" className="overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                        <th className="py-3.5 px-5">Responsable RH</th>
                        <th className="py-3.5 px-4">Entreprise</th>
                        <th className="py-3.5 px-4">Offres</th>
                        <th className="py-3.5 px-4">Inscription</th>
                        <th className="py-3.5 px-4">Statut</th>
                        <th className="py-3.5 px-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-sm">
                      {filteredHr.map((hr) => {
                        const company = getCompany(hr.companyId);
                        const offersCount = getCompanyOffersCount(hr.companyId);
                        return (
                          <tr key={hr.id} className="hover:bg-[#EEF2FF]/35">
                            <td className="py-3.5 px-5">
                              <div className="flex items-center gap-3">
                                <span className="w-9 h-9 rounded-xl bg-[#EEF2FF] text-[#312E81] border border-[#A5B4FC]/60 text-xs font-bold flex items-center justify-center shrink-0">
                                  {hr.avatarInitials}
                                </span>
                                <div className="min-w-0">
                                  <div className="font-bold text-[#312E81] truncate">
                                    {hr.fullName}
                                  </div>
                                  <div className="text-xs text-slate-500 truncate">{hr.email}</div>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-xs">
                              <div className="flex items-center gap-1.5 font-semibold text-[#312E81]">
                                <span>{company?.name || 'Entreprise non renseignée'}</span>
                                {company?.verified && (
                                  <Badge tone="tint">
                                    <ShieldCheck className="w-3 h-3" /> Vérifiée
                                  </Badge>
                                )}
                              </div>
                              <div className="text-slate-500">
                                {company ? `${company.sector} · ${company.city}` : '—'}
                              </div>
                            </td>
                            <td className="py-3.5 px-4 text-xs font-semibold text-[#312E81]">
                              {offersCount > 0 ? offersCount : '—'}
                            </td>
                            <td className="py-3.5 px-4 text-xs text-slate-500">
                              {formatFrenchDate(hr.createdAt)}
                            </td>
                            <td className="py-3.5 px-4">
                              <AccountStatusBadge status={hr.status} />
                            </td>
                            <td className="py-3.5 px-5 text-right text-xs">
                              <div className="inline-flex flex-wrap items-center justify-end gap-2.5">
                                {hr.status === 'pending' && (
                                  <Button
                                    variant="primary"
                                    size="sm"
                                    leftIcon={<Check className="w-3.5 h-3.5" />}
                                    onClick={() => updateUserStatusByAdmin(hr.id, 'active')}
                                  >
                                    Valider
                                  </Button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => navigate(`/admin/utilisateurs/rh/${hr.id}`)}
                                  className="inline-flex items-center gap-1 font-semibold text-[#312E81] hover:text-[#6366F1] cursor-pointer"
                                >
                                  <Eye className="w-3.5 h-3.5" /> Détails
                                </button>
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
          </>
        )}
      </div>

      <ConfirmDeleteStudentModal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        studentName={deleteTarget?.fullName || ''}
        studentEmail={deleteTarget?.email || ''}
        applicationsCount={deleteTarget ? getStudentAppsCount(deleteTarget.id) : 0}
        onConfirm={async () => {
          if (deleteTarget) {
            await deleteStudentByAdmin(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
      />
    </AdminLayout>
  );
};

import React, { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Building2,
  Check,
  FileText,
  Globe,
  GraduationCap,
  Mail,
  MapPin,
  Phone,
  ShieldCheck,
  Trash2,
  UserX,
  Users,
} from 'lucide-react';
import { formatFrenchDate, useAdminWorkspace } from '@/domain';
import {
  AccountStatusBadge,
  ApplicationStatusBadge,
  Badge,
  Button,
  Card,
  EmptyState,
  OfferStatusBadge,
} from '@/presentation/components/ui';
import { ConfirmDeleteStudentModal } from '@/presentation/components/modals/ConfirmDeleteStudentModal';
import { AdminLayout } from '@/presentation/components/layout/AdminLayout';

interface AdminUserDetailPageProps {
  kind: 'student' | 'hr';
}

/** Admin detail view for inspecting an individual student or HR manager account. */
export const AdminUserDetailPage: React.FC<AdminUserDetailPageProps> = ({ kind }) => {
  const { userId } = useParams<{ userId: string }>();
  const navigate = useNavigate();
  const {
    students,
    hrUsers,
    companies,
    offers,
    applications,
    updateUserStatusByAdmin,
    deleteStudentByAdmin,
  } = useAdminWorkspace();

  const [deleteOpen, setDeleteOpen] = useState(false);

  const user =
    kind === 'student'
      ? students.find((s) => s.id === userId)
      : hrUsers.find((h) => h.id === userId);

  const backPath = kind === 'hr' ? '/admin/utilisateurs?tab=hr' : '/admin/utilisateurs';

  if (!user) {
    return (
      <AdminLayout breadcrumbCurrent="Détail utilisateur">
        <EmptyState
          icon={<Users className="w-6 h-6" />}
          title={kind === 'student' ? 'Étudiant introuvable' : 'Responsable RH introuvable'}
          description="Ce compte n’existe plus ou n’est pas disponible."
          action={
            <Button variant="primary" size="sm" onClick={() => navigate(backPath)}>
              Retour aux utilisateurs
            </Button>
          }
        />
      </AdminLayout>
    );
  }

  const studentApplications =
    kind === 'student' ? applications.filter((a) => a.studentId === user.id) : [];

  const company =
    kind === 'hr' && user.companyId
      ? companies.find((c) => c.id === user.companyId)
      : undefined;

  const companyOffers =
    kind === 'hr' && user.companyId
      ? offers.filter((o) => o.companyId === user.companyId && o.status !== 'deleted')
      : [];

  return (
    <AdminLayout
      breadcrumbCurrent={kind === 'student' ? 'Détails étudiant' : 'Détails responsable RH'}
    >
      <div className="space-y-5">
        <Link
          to={backPath}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#312E81] hover:text-[#6366F1]"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Retour à la gestion des utilisateurs
        </Link>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <span className="w-12 h-12 rounded-2xl bg-[#EEF2FF] text-[#312E81] border border-[#A5B4FC]/60 text-base font-extrabold flex items-center justify-center shrink-0">
              {user.avatarInitials}
            </span>
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-2xl sm:text-3xl font-extrabold text-[#312E81]">
                  {user.fullName}
                </h1>
                <AccountStatusBadge status={user.status} />
                <Badge tone="tint">
                  {kind === 'student' ? 'Étudiant' : 'Responsable RH'}
                </Badge>
              </div>
              <p className="text-xs text-slate-500 mt-1">
                {user.email} · Inscrit le {formatFrenchDate(user.createdAt)}
              </p>
            </div>
          </div>

          {kind === 'student' && (
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Trash2 className="w-3.5 h-3.5 text-red-600" />}
              onClick={() => setDeleteOpen(true)}
            >
              <span className="text-red-600">Supprimer l’étudiant</span>
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Colonne principale */}
          <div className="lg:col-span-8 space-y-5">
            {kind === 'student' ? (
              <>
                <Card padding="lg" className="space-y-4">
                  <div className="flex items-center gap-2">
                    <GraduationCap className="w-4 h-4 text-[#6366F1]" />
                    <h2 className="text-base font-bold text-[#312E81]">
                      Profil académique et coordonnées
                    </h2>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div>
                      <span className="text-slate-400">E-mail</span>
                      <div className="font-semibold text-[#312E81] mt-0.5 flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-[#6366F1]" />
                        {user.email}
                      </div>
                    </div>
                    <div>
                      <span className="text-slate-400">Téléphone</span>
                      <div className="font-semibold text-[#312E81] mt-0.5 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-[#6366F1]" />
                        {user.studentProfile?.phone || 'Non renseigné'}
                      </div>
                    </div>
                    <div>
                      <span className="text-slate-400">Établissement universitaire</span>
                      <div className="font-semibold text-[#312E81] mt-0.5">
                        {user.studentProfile?.university || 'Non renseigné'}
                      </div>
                    </div>
                    <div>
                      <span className="text-slate-400">Formation & niveau</span>
                      <div className="font-semibold text-[#312E81] mt-0.5">
                        {user.studentProfile?.specialty || '—'} ·{' '}
                        {user.studentProfile?.studyLevel || '—'}
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-slate-400">Adresse</span>
                      <div className="font-semibold text-[#312E81] mt-0.5 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-[#6366F1]" />
                        {user.studentProfile?.address || 'Non renseignée'}
                      </div>
                    </div>
                    <div className="sm:col-span-2">
                      <span className="text-slate-400">CV enregistré par défaut</span>
                      <div className="font-semibold text-[#312E81] mt-0.5 flex items-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-[#6366F1]" />
                        {user.studentProfile?.defaultCvName || 'Aucun CV enregistré'}
                      </div>
                    </div>
                  </div>
                </Card>

                <Card padding="none" className="overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
                    <span className="text-sm font-bold text-[#312E81]">
                      Candidatures envoyées ({studentApplications.length})
                    </span>
                  </div>
                  {studentApplications.length === 0 ? (
                    <p className="text-xs text-slate-500 p-6 text-center">
                      Cet étudiant n’a pas encore envoyé de candidature.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            <th className="py-3 px-5">Offre</th>
                            <th className="py-3 px-4">Entreprise</th>
                            <th className="py-3 px-4">Date</th>
                            <th className="py-3 px-5">Statut</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                          {studentApplications.map((app) => (
                            <tr key={app.id} className="hover:bg-[#EEF2FF]/35">
                              <td className="py-3 px-5 font-bold text-[#312E81]">
                                {app.offerTitleSnapshot}
                              </td>
                              <td className="py-3 px-4 text-slate-600">
                                {app.companyNameSnapshot}
                              </td>
                              <td className="py-3 px-4 text-slate-500">
                                {formatFrenchDate(app.submittedAt)}
                              </td>
                              <td className="py-3 px-5">
                                <ApplicationStatusBadge status={app.status} />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </Card>
              </>
            ) : (
              <>
                <Card padding="lg" className="space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Building2 className="w-4 h-4 text-[#6366F1]" />
                      <h2 className="text-base font-bold text-[#312E81]">
                        Entreprise rattachée
                      </h2>
                    </div>
                    {company?.verified && (
                      <Badge tone="tint">
                        <ShieldCheck className="w-3 h-3" /> Entreprise vérifiée
                      </Badge>
                    )}
                  </div>

                  {!company ? (
                    <p className="text-xs text-slate-500">
                      Aucune fiche entreprise associée à ce compte responsable RH.
                    </p>
                  ) : (
                    <div className="space-y-4 text-xs">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <span className="text-slate-400">Nom de l’entreprise</span>
                          <div className="font-bold text-[#312E81] mt-0.5">{company.name}</div>
                        </div>
                        <div>
                          <span className="text-slate-400">Secteur d’activité</span>
                          <div className="font-semibold text-[#312E81] mt-0.5">{company.sector}</div>
                        </div>
                        <div>
                          <span className="text-slate-400">Ville</span>
                          <div className="font-semibold text-[#312E81] mt-0.5">{company.city}</div>
                        </div>
                        <div>
                          <span className="text-slate-400">Téléphone</span>
                          <div className="font-semibold text-[#312E81] mt-0.5 flex items-center gap-1.5">
                            <Phone className="w-3.5 h-3.5 text-[#6366F1]" />
                            {company.phone}
                          </div>
                        </div>
                        <div>
                          <span className="text-slate-400">E-mail entreprise</span>
                          <div className="font-semibold text-[#312E81] mt-0.5 flex items-center gap-1.5">
                            <Mail className="w-3.5 h-3.5 text-[#6366F1]" />
                            {company.email}
                          </div>
                        </div>
                        <div>
                          <span className="text-slate-400">Site web</span>
                          <div className="font-semibold text-[#312E81] mt-0.5 flex items-center gap-1.5">
                            <Globe className="w-3.5 h-3.5 text-[#6366F1]" />
                            {company.website || 'Non renseigné'}
                          </div>
                        </div>
                        <div className="sm:col-span-2">
                          <span className="text-slate-400">Adresse</span>
                          <div className="font-semibold text-[#312E81] mt-0.5 flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[#6366F1]" />
                            {company.address}
                          </div>
                        </div>
                        <div className="sm:col-span-2">
                          <span className="text-slate-400">Justificatif fourni</span>
                          <div className="font-semibold text-[#312E81] mt-0.5 flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5 text-[#6366F1]" />
                            {company.proofDocumentName || 'Aucun document joint'}
                          </div>
                        </div>
                      </div>
                      <div className="pt-3 border-t border-slate-100">
                        <span className="text-slate-400">Présentation</span>
                        <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                          {company.description}
                        </p>
                      </div>
                    </div>
                  )}
                </Card>

                <Card padding="none" className="overflow-hidden">
                  <div className="px-5 py-4 border-b border-slate-100">
                    <span className="text-sm font-bold text-[#312E81]">
                      Offres de l’entreprise ({companyOffers.length})
                    </span>
                  </div>
                  {companyOffers.length === 0 ? (
                    <p className="text-xs text-slate-500 p-6 text-center">
                      Aucune offre enregistrée pour cette entreprise.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="border-b border-slate-100 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                            <th className="py-3 px-5">Titre</th>
                            <th className="py-3 px-4">Domaine / Ville</th>
                            <th className="py-3 px-4">Statut</th>
                            <th className="py-3 px-5 text-right">Détail</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-xs">
                          {companyOffers.map((offer) => (
                            <tr key={offer.id} className="hover:bg-[#EEF2FF]/35">
                              <td className="py-3 px-5 font-bold text-[#312E81]">{offer.title}</td>
                              <td className="py-3 px-4 text-slate-500">
                                {offer.domain} · {offer.city}
                              </td>
                              <td className="py-3 px-4">
                                <OfferStatusBadge status={offer.status} />
                              </td>
                              <td className="py-3 px-5 text-right">
                                <Link
                                  to={`/admin/validation/${offer.id}`}
                                  className="font-semibold text-[#6366F1] hover:underline"
                                >
                                  Consulter
                                </Link>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </Card>
              </>
            )}
          </div>

          {/* Colonne actions */}
          <Card padding="lg" className="lg:col-span-4 space-y-4">
            <h2 className="text-base font-bold text-[#312E81]">Actions administrateur</h2>
            <div className="rounded-xl bg-[#EEF2FF]/60 border border-[#A5B4FC]/60 p-3.5 text-xs space-y-1">
              <div className="text-slate-500">Statut actuel</div>
              <div className="pt-0.5">
                <AccountStatusBadge status={user.status} />
              </div>
            </div>

            <div className="space-y-2.5">
              {user.status !== 'active' && (
                <Button
                  variant="primary"
                  size="sm"
                  className="w-full"
                  leftIcon={<Check className="w-4 h-4" />}
                  onClick={() => updateUserStatusByAdmin(user.id, 'active')}
                >
                  Activer le compte
                </Button>
              )}

              {user.status !== 'suspended' && (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full"
                  leftIcon={<UserX className="w-4 h-4" />}
                  onClick={() => updateUserStatusByAdmin(user.id, 'suspended')}
                >
                  Suspendre le compte
                </Button>
              )}

              {kind === 'student' && (
                <Button
                  variant="dark"
                  size="sm"
                  className="w-full"
                  leftIcon={<Trash2 className="w-4 h-4" />}
                  onClick={() => setDeleteOpen(true)}
                >
                  Supprimer l’étudiant
                </Button>
              )}
            </div>
          </Card>
        </div>
      </div>

      {kind === 'student' && (
        <ConfirmDeleteStudentModal
          open={deleteOpen}
          onClose={() => setDeleteOpen(false)}
          studentName={user.fullName}
          studentEmail={user.email}
          applicationsCount={studentApplications.length}
          onConfirm={async () => {
            await deleteStudentByAdmin(user.id);
            setDeleteOpen(false);
            navigate('/admin/utilisateurs');
          }}
        />
      )}
    </AdminLayout>
  );
};

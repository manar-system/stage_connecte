import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  CheckCircle2,
  Edit2,
  FileText,
  Info,
  Upload,
} from 'lucide-react';
import { Application, Offer, User } from '@/services';
import { validateApplyStep1, validateApplyStep2 } from '@/domain';
import {
  Badge,
  Button,
  Input,
  Modal,
  Select,
  Textarea,
} from '@/presentation/components/ui';

interface ApplyOfferModalProps {
  open: boolean;
  onClose: () => void;
  offer: Offer;
  student: User;
  onSubmitApplication: (payload: {
    offerId: string;
    studentId: string;
    studentName: string;
    studentEmail: string;
    studentPhone: string;
    studentAddress: string;
    studentUniversity: string;
    studentSpecialty: string;
    studentLevel: string;
    cvFileName: string;
    cvFileSizeLabel: string;
    coverLetterFileName?: string;
    motivationMessage: string;
  }) => Promise<Application>;
  onGoToApplications: () => void;
}

export const ApplyOfferModal: React.FC<ApplyOfferModalProps> = ({
  open,
  onClose,
  offer,
  student,
  onSubmitApplication,
  onGoToApplications,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [submittedApp, setSubmittedApp] = useState<Application | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Step 1 state (prérempli depuis le profil étudiant)
  const [studentName, setStudentName] = useState(student.fullName);
  const [studentEmail, setStudentEmail] = useState(student.email);
  const [studentPhone, setStudentPhone] = useState(student.studentProfile?.phone || '');
  const [studentAddress, setStudentAddress] = useState(student.studentProfile?.address || '');
  const [studentUniversity, setStudentUniversity] = useState(
    student.studentProfile?.university || '',
  );
  const [studentSpecialty, setStudentSpecialty] = useState(
    student.studentProfile?.specialty || '',
  );
  const [studentLevel, setStudentLevel] = useState(
    student.studentProfile?.studyLevel || 'Master 2',
  );
  const [step1Errors, setStep1Errors] = useState<Record<string, string>>({});

  // Step 2 state
  const [cvFileName, setCvFileName] = useState(student.studentProfile?.defaultCvName || '');
  const [cvFileSizeLabel, setCvFileSizeLabel] = useState(
    student.studentProfile?.defaultCvName ? '420 Ko' : '',
  );
  const [cvIsPdf, setCvIsPdf] = useState(Boolean(student.studentProfile?.defaultCvName));
  const [coverLetterFileName, setCoverLetterFileName] = useState<string | undefined>(undefined);
  const [motivationMessage, setMotivationMessage] = useState('');
  const [step2Errors, setStep2Errors] = useState<Record<string, string>>({});

  // Step 3 state
  const [certified, setCertified] = useState(false);

  const cvInputRef = useRef<HTMLInputElement>(null);
  const lmInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setStep(1);
      setSubmittedApp(null);
      setSubmitError(null);
      setStep1Errors({});
      setStep2Errors({});
      setCertified(false);
    }
  }, [open]);

  const handleCvSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const isPdf = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    setCvFileName(file.name);
    setCvIsPdf(isPdf);
    setCvFileSizeLabel(`${Math.max(1, Math.round(file.size / 1024))} Ko`);
  };

  const handleCoverLetterSelected = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCoverLetterFileName(file.name);
  };

  const handleNextFromStep1 = () => {
    const errs = validateApplyStep1({
      studentName,
      studentEmail,
      studentPhone,
      studentAddress,
      studentUniversity,
      studentSpecialty,
      studentLevel,
    });
    setStep1Errors(errs);
    if (Object.keys(errs).length === 0) {
      setStep(2);
    }
  };

  const handleNextFromStep2 = () => {
    const errs = validateApplyStep2({
      cvFileName,
      cvIsPdf,
      motivationMessage,
    });
    setStep2Errors(errs);
    if (Object.keys(errs).length === 0) {
      setStep(3);
    }
  };

  const handleFinalSubmit = async () => {
    if (!certified) {
      setSubmitError('Veuillez certifier l’exactitude des informations transmises.');
      return;
    }
    setSubmitError(null);
    setSubmitting(true);
    try {
      const created = await onSubmitApplication({
        offerId: offer.id,
        studentId: student.id,
        studentName,
        studentEmail,
        studentPhone,
        studentAddress,
        studentUniversity,
        studentSpecialty,
        studentLevel,
        cvFileName,
        cvFileSizeLabel: cvFileSizeLabel || '350 Ko',
        coverLetterFileName,
        motivationMessage,
      });
      setSubmittedApp(created);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Erreur lors de l’envoi.');
    } finally {
      setSubmitting(false);
    }
  };

  // Modale de confirmation finale (fidèle à la capture "Candidature envoyée")
  if (submittedApp) {
    return (
      <Modal open={open} onClose={onClose} maxWidthClass="max-w-md">
        <div className="text-center py-2">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mx-auto mb-3">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="text-lg font-bold text-[#312E81]">Candidature envoyée</h3>
          <p className="text-xs text-slate-500 mt-1.5 leading-relaxed">
            Ta candidature au <span className="font-semibold text-[#312E81]">{offer.title}</span>{' '}
            ({offer.companyName}) a bien été envoyée. Elle est enregistrée dans « Mes
            candidatures ».
          </p>

          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 flex items-center justify-between text-xs">
            <div className="text-left">
              <div className="text-slate-400">Référence</div>
              <div className="font-bold text-[#312E81] mt-0.5">{submittedApp.reference}</div>
            </div>
            <div className="text-right">
              <div className="text-slate-400 mb-0.5">Statut</div>
              <Badge tone="tint">En attente</Badge>
            </div>
          </div>

          <div className="mt-3 rounded-xl border border-[#A5B4FC]/60 bg-[#EEF2FF] p-3 text-left flex items-start gap-2.5 text-xs text-[#312E81]">
            <Bell className="w-4 h-4 shrink-0 mt-0.5 text-[#6366F1]" />
            <div>
              <span className="font-bold">Notification envoyée : </span>
              {offer.companyName} a été informé de ta candidature. Tu seras notifié de sa décision.
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between gap-3">
            <Button variant="outline" size="sm" className="flex-1" onClick={onClose}>
              Continuer à explorer
            </Button>
            <Button
              variant="primary"
              size="sm"
              className="flex-1"
              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              onClick={() => {
                onClose();
                onGoToApplications();
              }}
            >
              Voir mes candidatures
            </Button>
          </div>
        </div>
      </Modal>
    );
  }

  const step2ErrorCount = Object.keys(step2Errors).length;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Postuler à cette offre"
      subtitle={`${offer.title} · ${offer.companyName}`}
      maxWidthClass="max-w-2xl"
    >
      {/* Stepper 3 étapes */}
      <div className="flex items-center gap-2 sm:gap-4 pb-4 mb-5 border-b border-slate-100">
        {[
          { num: 1, label: 'Informations' },
          { num: 2, label: 'Documents' },
          { num: 3, label: 'Vérification' },
        ].map((item, idx) => {
          const isCurrent = step === item.num;
          const isDone = step > item.num;
          return (
            <React.Fragment key={item.num}>
              <div className="flex items-center gap-2">
                <span
                  className={`w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center ${
                    isCurrent
                      ? 'bg-[#6366F1] text-white'
                      : isDone
                        ? 'bg-[#312E81] text-white'
                        : 'bg-[#EEF2FF] text-[#312E81] border border-[#A5B4FC]'
                  }`}
                >
                  {isDone ? <Check className="w-3.5 h-3.5" /> : item.num}
                </span>
                <span
                  className={`text-xs font-semibold ${
                    isCurrent ? 'text-[#312E81]' : 'text-slate-400'
                  }`}
                >
                  {item.label}
                </span>
              </div>
              {idx < 2 && <div className="flex-1 h-px bg-slate-200" />}
            </React.Fragment>
          );
        })}
      </div>

      {/* ÉTAPE 1 : Informations */}
      {step === 1 && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <Input
              label="Nom et prénom"
              requiredMark
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              error={step1Errors.studentName}
            />
            <Input
              label="Adresse e-mail"
              requiredMark
              type="email"
              value={studentEmail}
              onChange={(e) => setStudentEmail(e.target.value)}
              error={step1Errors.studentEmail}
            />
            <Input
              label="Numéro de téléphone"
              requiredMark
              value={studentPhone}
              onChange={(e) => setStudentPhone(e.target.value)}
              error={step1Errors.studentPhone}
            />
            <Input
              label="Adresse"
              requiredMark
              value={studentAddress}
              onChange={(e) => setStudentAddress(e.target.value)}
              error={step1Errors.studentAddress}
            />
            <div className="sm:col-span-2">
              <Input
                label="Établissement universitaire"
                requiredMark
                value={studentUniversity}
                onChange={(e) => setStudentUniversity(e.target.value)}
                error={step1Errors.studentUniversity}
              />
            </div>
            <Input
              label="Formation et spécialité"
              requiredMark
              value={studentSpecialty}
              onChange={(e) => setStudentSpecialty(e.target.value)}
              error={step1Errors.studentSpecialty}
            />
            <Select
              label="Niveau d'études"
              requiredMark
              value={studentLevel}
              onChange={(e) => setStudentLevel(e.target.value)}
              error={step1Errors.studentLevel}
            >
              <option value="Licence 3">Licence 3</option>
              <option value="Bac+3">Bac+3 / BUT</option>
              <option value="Master 1">Master 1</option>
              <option value="Master 2">Master 2</option>
              <option value="École d'ingénieur">École d’ingénieur</option>
            </Select>
          </div>

          <div className="rounded-xl bg-[#EEF2FF] border border-[#A5B4FC]/60 p-3.5 flex items-start gap-2.5 text-xs text-[#312E81]">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#6366F1]" />
            <div>
              <span className="font-bold">Champs préremplis : </span>
              Ces informations viennent de ton profil. Elles sont modifiables pour cet envoi.
            </div>
          </div>

          <div className="flex items-center justify-between pt-2">
            <Button variant="outline" size="sm" onClick={onClose}>
              Annuler
            </Button>
            <Button
              variant="primary"
              size="sm"
              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              onClick={handleNextFromStep1}
            >
              Continuer
            </Button>
          </div>
        </div>
      )}

      {/* ÉTAPE 2 : Documents */}
      {step === 2 && (
        <div className="space-y-4">
          {step2ErrorCount > 0 && (
            <div className="rounded-xl bg-red-50 border border-red-200 p-3.5 flex items-start gap-2.5 text-xs text-red-800">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div>
                <div className="font-bold">
                  {step2ErrorCount} champ{step2ErrorCount > 1 ? 's' : ''} à corriger
                </div>
                <div className="mt-0.5">
                  Vérifie le format du CV (PDF uniquement) et ajoute un message de motivation avant
                  de continuer.
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#312E81] mb-1.5">
              CV (PDF) <span className="text-[#6366F1]">*</span>
            </label>
            <input
              ref={cvInputRef}
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleCvSelected}
              className="hidden"
            />
            {cvFileName ? (
              <div
                className={`rounded-xl border p-3.5 flex items-center justify-between gap-3 ${
                  cvIsPdf ? 'border-emerald-200 bg-emerald-50/40' : 'border-red-300 bg-red-50/50'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                      cvIsPdf ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-600'
                    }`}
                  >
                    <FileText className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[#312E81] truncate">{cvFileName}</div>
                    <div className="text-[11px] text-slate-500">
                      {cvIsPdf ? `PDF · ${cvFileSizeLabel}` : 'Format non valide (PDF requis)'}
                    </div>
                  </div>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => cvInputRef.current?.click()}
                >
                  Remplacer
                </Button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => cvInputRef.current?.click()}
                className="w-full rounded-xl border-2 border-dashed border-[#A5B4FC] bg-[#EEF2FF]/40 hover:bg-[#EEF2FF] p-5 flex flex-col items-center justify-center gap-1.5 text-center transition-colors cursor-pointer"
              >
                <Upload className="w-5 h-5 text-[#6366F1]" />
                <span className="text-xs font-semibold text-[#312E81]">
                  Ajouter un CV (PDF)
                </span>
                <span className="text-[11px] text-slate-500">PDF uniquement · 5 Mo max</span>
              </button>
            )}
            {step2Errors.cvFileName && (
              <p className="mt-1 text-xs font-medium text-red-600">{step2Errors.cvFileName}</p>
            )}
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#312E81] mb-1.5">
              Lettre de motivation (PDF, facultative)
            </label>
            <input
              ref={lmInputRef}
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleCoverLetterSelected}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => lmInputRef.current?.click()}
              className="w-full rounded-xl border border-dashed border-slate-300 hover:border-[#A5B4FC] hover:bg-[#EEF2FF]/40 p-3.5 flex items-center justify-center gap-2 text-xs font-semibold text-[#312E81] transition-colors cursor-pointer"
            >
              <Upload className="w-4 h-4 text-[#6366F1]" />
              <span>
                {coverLetterFileName
                  ? `Fichier sélectionné : ${coverLetterFileName}`
                  : 'Ajouter une lettre de motivation (facultative)'}
              </span>
            </button>
          </div>

          <Textarea
            label="Message de motivation"
            requiredMark
            rows={4}
            placeholder="Quelques lignes sur ta motivation et ce que tu souhaites apporter à l’équipe…"
            value={motivationMessage}
            onChange={(e) => setMotivationMessage(e.target.value)}
            error={step2Errors.motivationMessage}
          />

          <div className="flex items-center justify-between pt-2">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}
              onClick={() => setStep(1)}
            >
              Retour
            </Button>
            <Button
              variant="primary"
              size="sm"
              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              onClick={handleNextFromStep2}
            >
              Continuer
            </Button>
          </div>
        </div>
      )}

      {/* ÉTAPE 3 : Vérification */}
      {step === 3 && (
        <div className="space-y-4">
          <div className="rounded-xl border border-slate-200 p-4 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#312E81]">Informations personnelles</span>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-xs font-semibold text-[#6366F1] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <Edit2 className="w-3 h-3" /> Modifier
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-xs">
              <div>
                <span className="text-slate-400">Nom et prénom : </span>
                <span className="font-medium text-[#312E81]">{studentName}</span>
              </div>
              <div>
                <span className="text-slate-400">E-mail : </span>
                <span className="font-medium text-[#312E81]">{studentEmail}</span>
              </div>
              <div>
                <span className="text-slate-400">Téléphone : </span>
                <span className="font-medium text-[#312E81]">{studentPhone}</span>
              </div>
              <div>
                <span className="text-slate-400">Établissement : </span>
                <span className="font-medium text-[#312E81]">{studentUniversity}</span>
              </div>
              <div className="sm:col-span-2">
                <span className="text-slate-400">Formation : </span>
                <span className="font-medium text-[#312E81]">
                  {studentSpecialty} · {studentLevel}
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#312E81]">Documents</span>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="text-xs font-semibold text-[#6366F1] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <Edit2 className="w-3 h-3" /> Modifier
              </button>
            </div>
            <div className="text-xs text-slate-600">
              <span className="text-slate-400">CV : </span>
              <span className="font-semibold text-[#312E81]">{cvFileName}</span>
            </div>
            <div className="text-xs text-slate-600">
              <span className="text-slate-400">Lettre de motivation : </span>
              <span>{coverLetterFileName || 'Non fournie'}</span>
            </div>
          </div>

          <div className="rounded-xl border border-slate-200 p-4 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#312E81]">Message de motivation</span>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="text-xs font-semibold text-[#6366F1] hover:underline inline-flex items-center gap-1 cursor-pointer"
              >
                <Edit2 className="w-3 h-3" /> Modifier
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">{motivationMessage}</p>
          </div>

          <div className="rounded-xl bg-[#EEF2FF] border border-[#A5B4FC]/60 p-3.5 flex items-start gap-2.5 text-xs text-[#312E81]">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-[#6366F1]" />
            <div>
              <span className="font-bold">Association automatique : </span>
              Cette candidature est liée à l’offre « {offer.title} » et à ton compte étudiant pour
              un suivi en temps réel.
            </div>
          </div>

          <label className="flex items-center gap-2.5 text-xs text-[#312E81] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={certified}
              onChange={(e) => setCertified(e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-[#6366F1] focus:ring-[#A5B4FC]"
            />
            <span>Je certifie l’exactitude des informations transmises.</span>
          </label>

          {submitError && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {submitError}
            </div>
          )}

          <div className="flex items-center justify-between pt-2">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<ArrowLeft className="w-3.5 h-3.5" />}
              onClick={() => setStep(2)}
            >
              Retour
            </Button>
            <Button
              variant="primary"
              size="sm"
              loading={submitting}
              rightIcon={<ArrowRight className="w-3.5 h-3.5" />}
              onClick={handleFinalSubmit}
            >
              Envoyer ma candidature
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
};

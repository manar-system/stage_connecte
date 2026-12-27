import React, { useState } from 'react';
import { Check, FileText, Save } from 'lucide-react';
import { useStudentWorkspace } from '@/domain';
import { Button, Card, Input, Select } from '@/presentation/components/ui';
import { StudentLayout } from '@/presentation/components/layout/StudentLayout';

export const StudentProfilePage: React.FC = () => {
  const { student, updateStudentProfile } = useStudentWorkspace();

  const [fullName, setFullName] = useState(student?.fullName || '');
  const [phone, setPhone] = useState(student?.studentProfile?.phone || '');
  const [address, setAddress] = useState(student?.studentProfile?.address || '');
  const [university, setUniversity] = useState(student?.studentProfile?.university || '');
  const [specialty, setSpecialty] = useState(student?.studentProfile?.specialty || '');
  const [studyLevel, setStudyLevel] = useState(student?.studentProfile?.studyLevel || 'Master 2');
  const [defaultCvName, setDefaultCvName] = useState(
    student?.studentProfile?.defaultCvName || 'CV_Etudiant.pdf',
  );
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateStudentProfile(fullName, {
        phone,
        address,
        university,
        specialty,
        studyLevel,
        defaultCvName,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <StudentLayout breadcrumbCurrent="Mon profil">
      <div className="max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-[#312E81]">Mon profil étudiant</h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Ces informations sont utilisées pour préremplir automatiquement tes candidatures.
          </p>
        </div>

        <Card padding="lg">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Nom et prénom"
                requiredMark
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
              <Input label="Adresse e-mail" value={student?.email || ''} disabled />
              <Input
                label="Téléphone"
                requiredMark
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <Input
                label="Adresse"
                requiredMark
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />
              <div className="sm:col-span-2">
                <Input
                  label="Établissement universitaire"
                  requiredMark
                  value={university}
                  onChange={(e) => setUniversity(e.target.value)}
                />
              </div>
              <Input
                label="Formation et spécialité"
                requiredMark
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
              />
              <Select
                label="Niveau d'études"
                requiredMark
                value={studyLevel}
                onChange={(e) => setStudyLevel(e.target.value)}
              >
                <option value="Licence 3">Licence 3</option>
                <option value="Bac+3">Bac+3 / BUT</option>
                <option value="Master 1">Master 1</option>
                <option value="Master 2">Master 2</option>
                <option value="École d'ingénieur">École d’ingénieur</option>
              </Select>
            </div>

            <div className="rounded-xl bg-[#EEF2FF] border border-[#A5B4FC]/60 p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <FileText className="w-5 h-5 text-[#6366F1]" />
                <div>
                  <div className="text-xs font-bold text-[#312E81]">CV enregistré par défaut</div>
                  <div className="text-xs text-slate-600">{defaultCvName}</div>
                </div>
              </div>
              <label className="text-xs font-semibold text-[#6366F1] hover:underline cursor-pointer">
                Mettre à jour
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) setDefaultCvName(f.name);
                  }}
                />
              </label>
            </div>

            <div className="flex justify-end pt-2">
              <Button
                type="submit"
                variant="primary"
                loading={saving}
                leftIcon={saving ? <Check className="w-4 h-4" /> : <Save className="w-4 h-4" />}
              >
                Enregistrer mon profil
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </StudentLayout>
  );
};

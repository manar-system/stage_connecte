import React, { useState } from 'react';
import { Building2, Save, ShieldCheck } from 'lucide-react';
import { useHrWorkspace } from '@/domain';
import { Badge, Button, Card, Input, Textarea } from '@/presentation/components/ui';
import { HrLayout } from '@/presentation/components/layout/HrLayout';

export const HrCompanyProfilePage: React.FC = () => {
  const { company, updateCompanyProfile } = useHrWorkspace();

  const [name, setName] = useState(company?.name || '');
  const [sector, setSector] = useState(company?.sector || '');
  const [address, setAddress] = useState(company?.address || '');
  const [city, setCity] = useState(company?.city || '');
  const [phone, setPhone] = useState(company?.phone || '');
  const [website, setWebsite] = useState(company?.website || '');
  const [description, setDescription] = useState(company?.description || '');
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateCompanyProfile({
        name,
        sector,
        address,
        city,
        phone,
        website,
        description,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <HrLayout breadcrumbCurrent="Profil entreprise">
      <div className="max-w-3xl space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#312E81]">Profil entreprise</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Ces informations apparaissent sur tes offres de stage auprès des étudiants.
            </p>
          </div>
          {company?.verified && (
            <Badge tone="tint">
              <ShieldCheck className="w-3.5 h-3.5" /> Entreprise vérifiée
            </Badge>
          )}
        </div>

        <Card padding="lg">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div className="w-11 h-11 rounded-xl bg-[#EEF2FF] text-[#6366F1] flex items-center justify-center border border-[#A5B4FC]/60">
                <Building2 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold text-[#312E81]">{company?.name}</div>
                <div className="text-xs text-slate-500">{company?.email}</div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input
                label="Nom de l'entreprise"
                requiredMark
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Input
                label="Secteur d'activité"
                requiredMark
                value={sector}
                onChange={(e) => setSector(e.target.value)}
              />
              <Input
                label="Ville"
                requiredMark
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />
              <Input
                label="Téléphone"
                requiredMark
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
              <div className="sm:col-span-2">
                <Input
                  label="Adresse complète"
                  requiredMark
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>
              <div className="sm:col-span-2">
                <Input
                  label="Site web"
                  value={website}
                  onChange={(e) => setWebsite(e.target.value)}
                />
              </div>
            </div>

            <Textarea
              label="Présentation de l'entreprise"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />

            <div className="flex justify-end">
              <Button
                type="submit"
                variant="primary"
                loading={saving}
                leftIcon={<Save className="w-4 h-4" />}
              >
                Enregistrer les modifications
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </HrLayout>
  );
};

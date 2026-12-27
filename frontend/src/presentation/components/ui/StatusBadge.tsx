import React from 'react';
import {
  AccountStatus,
  ApplicationStatus,
  ModificationRequestStatus,
  OfferStatus,
} from '@/services';
import { Badge } from './Badge';

export const ApplicationStatusBadge: React.FC<{
  status: ApplicationStatus;
  hrView?: boolean;
}> = ({ status, hrView = false }) => {
  switch (status) {
    case 'pending':
      return <Badge tone="tint">{hrView ? 'Nouvelle' : 'En attente'}</Badge>;
    case 'in_review':
      return <Badge tone="primary">{hrView ? 'En cours' : 'En attente'}</Badge>;
    case 'accepted':
      return <Badge tone="dark">Acceptée</Badge>;
    case 'refused':
      return <Badge tone="neutral">Refusée</Badge>;
  }
};

export const OfferStatusBadge: React.FC<{ status: OfferStatus }> = ({ status }) => {
  switch (status) {
    case 'approved':
      return <Badge tone="dark">Approuvée</Badge>;
    case 'pending':
      return <Badge tone="tint">En attente</Badge>;
    case 'refused':
      return <Badge tone="danger">Refusée</Badge>;
    case 'draft':
      return <Badge tone="neutral">Brouillon</Badge>;
    case 'closed':
      return <Badge tone="neutral">Clôturée</Badge>;
    case 'deleted':
      return <Badge tone="danger">Supprimée</Badge>;
  }
};

export const ModificationStatusBadge: React.FC<{ status: ModificationRequestStatus }> = ({
  status,
}) => {
  switch (status) {
    case 'pending':
      return <Badge tone="warning">Modification en attente</Badge>;
    case 'approved':
      return <Badge tone="dark">Modification acceptée</Badge>;
    case 'refused':
      return <Badge tone="danger">Modification refusée</Badge>;
  }
};

export const AccountStatusBadge: React.FC<{ status: AccountStatus }> = ({ status }) => {
  switch (status) {
    case 'active':
      return <Badge tone="dark">Actif</Badge>;
    case 'pending':
      return <Badge tone="warning">En attente</Badge>;
    case 'suspended':
      return <Badge tone="neutral">Suspendu</Badge>;
  }
};

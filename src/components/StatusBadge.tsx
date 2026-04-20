type Status = 'active' | 'maintenance' | 'inactive';
type ConservationStatus = 'LC' | 'NT' | 'VU' | 'EN' | 'CR' | 'EW' | 'EX';

const statusConfig: Record<Status, { label: string; classes: string }> = {
  active: { label: 'Ativa', classes: 'bg-emerald-100 text-emerald-700' },
  maintenance: { label: 'Manutenção', classes: 'bg-amber-100 text-amber-700' },
  inactive: { label: 'Inativa', classes: 'bg-red-100 text-red-600' },
};

const conservationConfig: Record<ConservationStatus, { label: string; classes: string }> = {
  LC: { label: 'Pouco Preocupante', classes: 'bg-emerald-100 text-emerald-700' },
  NT: { label: 'Quase Ameaçada', classes: 'bg-blue-100 text-blue-700' },
  VU: { label: 'Vulnerável', classes: 'bg-amber-100 text-amber-700' },
  EN: { label: 'Em Perigo', classes: 'bg-orange-100 text-orange-700' },
  CR: { label: 'Criticamente Ameaçada', classes: 'bg-red-100 text-red-700' },
  EW: { label: 'Extinta na Natureza', classes: 'bg-purple-100 text-purple-700' },
  EX: { label: 'Extinta', classes: 'bg-slate-100 text-slate-700' },
};

export function CameraBadge({ status }: { status: Status }) {
  const cfg = statusConfig[status];
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${cfg.classes}`}>
      {cfg.label}
    </span>
  );
}

export function ConservationBadge({ status }: { status: ConservationStatus }) {
  const cfg = conservationConfig[status];
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${cfg.classes}`}>
      {status} · {cfg.label}
    </span>
  );
}

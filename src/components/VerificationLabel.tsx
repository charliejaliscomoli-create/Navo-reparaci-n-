import { AlertCircle, CheckCircle2, Clock } from 'lucide-react';
import type { VerificationStatus } from '../types/electrofix';

export function VerificationLabel({ status }: { status: VerificationStatus }) {
  if (status === 'verified') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-400 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        Verificado
      </span>
    );
  }
  if (status === 'partial') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-400 whitespace-nowrap">
        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
        Verificación parcial
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9BA7B8] whitespace-nowrap">
      <Clock className="w-3.5 h-3.5 shrink-0" />
      Pendiente de verificación
    </span>
  );
}

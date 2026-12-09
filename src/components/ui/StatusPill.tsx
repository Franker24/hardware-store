import {
  LuBan,
  LuCalendarClock,
  LuCheck,
  LuClock,
  LuEye,
  LuEyeOff,
  LuFileText,
  LuCircleHelp,
  LuMessageSquare,
  LuTriangleAlert,
} from 'react-icons/lu';
import type { Availability, PromotionStatus, QuoteStatus } from '../../domain/types';
import { Badge } from './Badge';

export function AvailabilityBadge({ status }: { status: Availability }) {
  if (status === 'available') {
    return (
      <Badge variant="sage">
        <LuCheck size={12} strokeWidth={1.75} aria-hidden="true" />
        <span>Disponible</span>
      </Badge>
    );
  }
  if (status === 'consult') {
    return (
      <Badge variant="outline">
        <LuCircleHelp size={12} strokeWidth={1.5} aria-hidden="true" />
        <span>Consultar</span>
      </Badge>
    );
  }
  return (
    <Badge variant="neutral">
      <LuBan size={12} strokeWidth={1.5} aria-hidden="true" />
      <span>Sin stock</span>
    </Badge>
  );
}

export function LowStockBadge({ stock }: { stock?: number }) {
  return (
    <Badge variant="warning">
      <LuTriangleAlert size={12} strokeWidth={1.5} aria-hidden="true" />
      <span>Stock bajo{typeof stock === 'number' ? ` (${stock})` : ''}</span>
    </Badge>
  );
}

export function QuoteStatusBadge({ status }: { status: QuoteStatus }) {
  switch (status) {
    case 'new':
      return (
        <Badge variant="accent">
          <LuClock size={12} strokeWidth={1.5} aria-hidden="true" />
          <span>Nueva</span>
        </Badge>
      );
    case 'contacted':
      return (
        <Badge variant="sage">
          <LuMessageSquare size={12} strokeWidth={1.5} aria-hidden="true" />
          <span>En contacto</span>
        </Badge>
      );
    case 'quoted':
      return (
        <Badge variant="outline">
          <LuFileText size={12} strokeWidth={1.5} aria-hidden="true" />
          <span>Presupuestada</span>
        </Badge>
      );
    case 'closed':
      return (
        <span className="inline-flex items-center gap-1.5 rounded px-2 py-0.5 text-xs font-medium bg-sage text-ink whitespace-nowrap">
          <LuCheck size={12} strokeWidth={1.75} aria-hidden="true" />
          <span>Cerrada</span>
        </span>
      );
    case 'discarded':
      return (
        <Badge variant="neutral">
          <LuBan size={12} strokeWidth={1.5} aria-hidden="true" />
          <span>Descartada</span>
        </Badge>
      );
  }
}

export function PromotionStatusBadge({ status }: { status: PromotionStatus }) {
  switch (status) {
    case 'active':
      return (
        <Badge variant="sage">
          <LuCheck size={12} strokeWidth={1.75} aria-hidden="true" />
          <span>Activa</span>
        </Badge>
      );
    case 'scheduled':
      return (
        <Badge variant="accent">
          <LuCalendarClock size={12} strokeWidth={1.5} aria-hidden="true" />
          <span>Programada</span>
        </Badge>
      );
    case 'expired':
      return (
        <Badge variant="neutral">
          <LuClock size={12} strokeWidth={1.5} aria-hidden="true" />
          <span>Vencida</span>
        </Badge>
      );
    case 'inactive':
      return (
        <Badge variant="outline">
          <LuBan size={12} strokeWidth={1.5} aria-hidden="true" />
          <span>Inactiva</span>
        </Badge>
      );
  }
}

export function PublishedBadge({ published }: { published: boolean }) {
  return published ? (
    <Badge variant="sage">
      <LuEye size={12} strokeWidth={1.5} aria-hidden="true" />
      <span>Publicado</span>
    </Badge>
  ) : (
    <Badge variant="outline">
      <LuEyeOff size={12} strokeWidth={1.5} aria-hidden="true" />
      <span>Borrador</span>
    </Badge>
  );
}

import './StatusCard.css';

interface StatusCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: string;
  accent?: 'blue' | 'green' | 'orange' | 'purple';
}

const ACCENT_CLASS: Record<NonNullable<StatusCardProps['accent']>, string> = {
  blue: 'status-card--blue',
  green: 'status-card--green',
  orange: 'status-card--orange',
  purple: 'status-card--purple',
};

export function StatusCard({ title, value, subtitle, icon, accent = 'blue' }: StatusCardProps): JSX.Element {
  return (
    <div className={`status-card ${ACCENT_CLASS[accent]}`}>
      <div className="status-card__header">
        <span className="status-card__icon" aria-hidden>
          {icon ?? '✨'}
        </span>
        <span className="status-card__title">{title}</span>
      </div>
      <div className="status-card__value">{value}</div>
      {subtitle ? <div className="status-card__subtitle">{subtitle}</div> : null}
    </div>
  );
}

import './ProgressBar.css';

interface ProgressBarProps {
  label: string;
  value: number;
  max: number;
  color?: 'accent' | 'success' | 'warning';
  helper?: string;
}

export function ProgressBar({ label, value, max, color = 'accent', helper }: ProgressBarProps): JSX.Element {
  const percentage = Math.min(100, Math.round((value / Math.max(max, 1)) * 100));

  return (
    <div className="progress-bar">
      <div className="progress-bar__header">
        <span>{label}</span>
        <span>
          {value}/{max}
        </span>
      </div>
      <div className="progress-bar__track">
        <div className={`progress-bar__fill progress-bar__fill--${color}`} style={{ width: `${percentage}%` }} />
      </div>
      {helper ? <div className="progress-bar__helper">{helper}</div> : null}
    </div>
  );
}

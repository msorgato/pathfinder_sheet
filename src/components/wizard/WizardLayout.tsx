import { useContext } from 'react';
import { CLASS_CHOICES_STEP, ClassChoicesStepContext } from './wizardSteps';

interface Props {
  step: number;
  totalSteps: number;
  title: string;
  children: React.ReactNode;
  onBack?: () => void;
  onNext?: () => void;
  nextLabel?: string;
  /** What is still missing or wrong in this step: the user cannot go on, and reads why. */
  blockReason?: string | null;
}

const BASE_STEPS = ['Razza', 'Classe', 'Caratteristiche', 'Abilità', 'Talenti', 'Incantesimi', 'Dettagli']
  .map((label, i) => ({ id: i + 1, label }));

export function WizardLayout({
  step, title, children, onBack, onNext,
  nextLabel = 'Avanti', blockReason = null,
}: Props) {
  const hasClassChoices = useContext(ClassChoicesStepContext);
  const steps = hasClassChoices
    ? [...BASE_STEPS.slice(0, 2), { id: CLASS_CHOICES_STEP, label: 'Scelte di classe' }, ...BASE_STEPS.slice(2)]
    : BASE_STEPS;
  const current = steps.findIndex(s => s.id === step);
  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--theme-bg)' }}>
      {/* Header */}
      <div className="pf-header px-6 py-4">
        <h1 className="font-bold" style={{ fontSize: 26, color: 'var(--theme-text)', fontFamily: 'var(--font-rune)' }}>
          ⚔️ Creazione Personaggio
        </h1>
        <p style={{ fontSize: 15, marginTop: 4, color: 'var(--theme-accent)' }}>{title}</p>
      </div>

      {/* Progress bar */}
      <div className="px-6 py-3" style={{ background: 'var(--theme-bg-panel)', borderBottom: '1px solid var(--theme-border)' }}>
        <div className="flex gap-1 mb-2">
          {steps.map((s, i) => (
            <div
              key={s.id}
              className="flex-1 h-1.5 rounded-full transition-all"
              style={{ background: i <= current ? 'var(--theme-accent)' : 'var(--theme-ghost-border)' }}
            />
          ))}
        </div>
        <div className="flex gap-4 overflow-x-auto">
          {steps.map((s, i) => (
            <span
              key={s.id}
              className="whitespace-nowrap"
              style={{
                fontSize: 13,
                color: i === current ? 'var(--theme-accent)' : i < current ? 'var(--theme-text-faint)' : 'var(--ink-mute)',
                fontWeight: i === current ? 700 : 400,
              }}
            >
              {i + 1}. {s.label}
            </span>
          ))}
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-6 max-w-3xl mx-auto w-full">
        {children}
      </div>

      {/* Footer buttons */}
      {blockReason && (
        <p id="wizard-blocked" role="status" className="step-blocked">
          <span aria-hidden="true">ℹ </span>{blockReason}
        </p>
      )}
      <div
        className="px-6 py-4 flex justify-between gap-4"
        style={{ background: 'var(--theme-bg-panel)', borderTop: '1px solid var(--theme-border)' }}
      >
        <button className="pf-btn pf-btn-ghost" onClick={onBack} disabled={!onBack}>
          ← Indietro
        </button>
        <button
          className="pf-btn pf-btn-gold"
          onClick={onNext}
          disabled={!!blockReason || !onNext}
          aria-describedby={blockReason ? 'wizard-blocked' : undefined}
        >
          {nextLabel} →
        </button>
      </div>
    </div>
  );
}

import { cn } from '../lib/cn';

export type Step = { id: string; label: string };

export function Stepper({
  steps,
  currentId,
}: {
  steps: Step[];
  currentId: string;
}) {
  const currentIndex = steps.findIndex((s) => s.id === currentId);
  return (
    <ol className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-3">
      {steps.map((step, index) => {
        const done = index < currentIndex;
        const active = step.id === currentId;
        return (
          <li
            key={step.id}
            className={cn(
              'flex items-center gap-2 rounded-lg border px-3 py-2 text-sm',
              active && 'border-indigo-500 bg-indigo-50 text-indigo-900',
              done && !active && 'border-emerald-200 bg-emerald-50 text-emerald-900',
              !done && !active && 'border-slate-200 bg-white text-slate-500',
            )}
          >
            <span
              className={cn(
                'flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold',
                active && 'bg-indigo-600 text-white',
                done && !active && 'bg-emerald-600 text-white',
                !done && !active && 'bg-slate-200 text-slate-600',
              )}
            >
              {done ? '✓' : index + 1}
            </span>
            <span className="font-medium">{step.label}</span>
          </li>
        );
      })}
    </ol>
  );
}

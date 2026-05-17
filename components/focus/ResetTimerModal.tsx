'use client';

interface ResetTimerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onResetSegment: () => void;
  onResetFull: () => void;
}

export function ResetTimerModal({
  isOpen,
  onClose,
  onResetSegment,
  onResetFull,
}: ResetTimerModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-sm"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="relative card max-w-sm w-full p-6 sm:p-8">
        <h2 className="text-xl font-semibold text-foreground mb-3">
          Reset Timer
        </h2>
        <p className="text-muted text-sm mb-6">
          Would you like to reset your current segment, or your full session?
        </p>

        <div className="flex flex-col gap-3">
          <button
            onClick={onResetSegment}
            className="btn-ghost w-full justify-center"
          >
            Reset Current Segment
          </button>
          <button
            onClick={onResetFull}
            className="btn-ghost w-full justify-center"
          >
            Reset Full Session
          </button>
        </div>

        <p className="text-muted text-xs mt-6 text-center">
          Reset timers don&apos;t count toward stats.
        </p>

        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-muted hover:text-foreground transition p-1"
          aria-label="Close"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M18 6L6 18M6 6l12 12" />
          </svg>
        </button>
      </div>
    </div>
  );
}

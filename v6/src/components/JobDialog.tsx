import { useId, useLayoutEffect, useRef } from 'react';
import { ArrowDown, X } from 'lucide-react';
import type { Job } from './jobs';
import './JobDialog.css';

export default function JobDialog({ job, onClose }: { job: Job; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const pressedOutside = useRef(false);
  const name = useId();
  const role = useId();

  useLayoutEffect(() => {
    const element = dialog.current!;
    element.showModal();
    // Close before unmounting so the browser restores focus to the opener.
    return () => element.close();
  }, []);

  return (
    <dialog
      className="jobDialog"
      ref={dialog}
      aria-labelledby={`${name} ${role}`}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onPointerDown={(event) => {
        pressedOutside.current = event.target === event.currentTarget;
      }}
      onClick={(event) => {
        if (pressedOutside.current && event.target === event.currentTarget) onClose();
      }}
    >
      <div className="jobStory">
        <div className="jobHeading">
          <h3 id={name}>{job.name}</h3>
          <button type="button" aria-label="Close job details" onClick={onClose}>
            <X size={20} aria-hidden="true" />
          </button>
        </div>
        <div className="jobFacts">
          <span id={role}>{job.role}</span>
          <span>{job.dates}</span>
        </div>
        <h4>{job.title}</h4>
        <p>{job.body}</p>
        {job.more && <p>{job.more}</p>}
        {job.id === 'jpmorgan' && (
          <a
            href="#cache"
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              onClose();
              requestAnimationFrame(() => {
                // The browser may have already moved focus into the demo.
                const cache = document.getElementById('cache');
                if (cache && !cache.contains(document.activeElement)) {
                  cache.focus({ preventScroll: true });
                }
              });
            }}
          >
            Try the caching demo <ArrowDown size={16} aria-hidden="true" />
          </a>
        )}
      </div>
    </dialog>
  );
}

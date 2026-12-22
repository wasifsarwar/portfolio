import { useEffect, useState, type CSSProperties } from 'react';
import { ArrowRight, ArrowUpRight, Plus } from 'lucide-react';
import { PageLink } from '../PageLink';
import { resume } from '../profile';
import JobDialog from './JobDialog';
import { jobs, type Job } from './jobs';
import './Timeline.css';

export function WorkPreview() {
  const [interactive, setInteractive] = useState(false);
  const last = jobs.length - 1;
  const [index, select] = useState(last);
  const [open, setOpen] = useState(false);
  const selected = jobs[index];

  // The prerendered links go directly to each job in the full work history.
  useEffect(() => setInteractive(true), []);

  function role(job: Job, i: number) {
    const label = (
      <>
        <span className="jobYear">{job.year}</span>{' '}
        <strong>{job.name}</strong>{' '}
        <span className="jobRole">{job.role}</span>
        {interactive ? <Plus size={20} aria-hidden /> : <ArrowRight size={20} aria-hidden />}
      </>
    );
    return (
      <li key={job.id}>
        {interactive ? (
          <button
            className="jobRow"
            type="button"
            aria-haspopup="dialog"
            aria-current={i === index || undefined}
            onClick={(event) => {
              event.currentTarget.focus({ preventScroll: true });
              select(i);
              setOpen(true);
            }}
          >
            {label}
          </button>
        ) : (
          <PageLink className="jobRow" href={'/work/#' + job.id}>
            {label}
          </PageLink>
        )}
      </li>
    );
  }

  return (
    <section id="experience" className="timeline" aria-labelledby="career-title" tabIndex={-1}>
      <div className="wrap timelineLayout">
        <div className="timelineIntro">
          <h2 id="career-title">My career</h2>
          <span className="timelineHint">Drag the dot or open a role.</span>
          <div className="milestones">
            <div className="rail" aria-hidden style={{ '--progress': index / last } as CSSProperties}>
              {jobs.map((job, i) => (
                <span
                  className={'stop' + (i === index ? ' active' : i < index ? ' past' : '')}
                  key={job.id}
                >
                  <span>{job.year}</span>
                </span>
              ))}
            </div>
            <input
              aria-label="Career milestones"
              aria-valuetext={selected.year + ', ' + selected.name + ', ' + selected.role}
              aria-describedby="milestone-story"
              aria-keyshortcuts="Enter"
              type="range"
              min="0"
              max={last}
              value={index}
              onChange={(event) => select(event.currentTarget.valueAsNumber)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  setOpen(true);
                }
              }}
            />
          </div>
          <p id="milestone-story" key={selected.id}>
            {selected.summary} <strong>{selected.name}</strong>.
          </p>
        </div>
        <ol className="employers">{jobs.map(role)}</ol>
        <PageLink className="historyLink" href="/work/">
          Full experience &amp; skills <ArrowRight size={17} />
        </PageLink>
        {open && <JobDialog job={selected} onClose={() => setOpen(false)} />}
      </div>
    </section>
  );
}

export function Work() {
  return (
    <section id="experience" className="wrap career">
      <div className="sectionTop">
        <h1>Work</h1>
        <a href={resume} target="_blank" rel="noreferrer">
          Open résumé <ArrowUpRight size={17} />
        </a>
      </div>
      <div className="workgrid">
        <aside>
          <h2>Technical skills</h2>
          <dl>
            <dt>Languages</dt>
            <dd>Go, Java, TypeScript</dd>
            <dt>Backend &amp; data</dt>
            <dd>APIs, WebSockets, data pipelines, PostgreSQL, SQL Server</dd>
            <dt>Infrastructure</dt>
            <dd>AWS, Azure, Kubernetes, Docker, Grafana</dd>
          </dl>
        </aside>
        <ol>
          {[...jobs].reverse().map((job) => (
            <li key={job.id} id={job.id} tabIndex={-1}>
              <div>
                <h2>{job.name}</h2>
                <time>{job.dates}</time>
              </div>
              <p className="jobTitle">
                {job.role}
                {job.id === 'jpmorgan' ? ' · Payments' : ''}
              </p>
              <p>{job.body}</p>
              {job.id === 'jpmorgan' && (
                <PageLink href="/#cache">
                  See caching in action <ArrowRight size={16} />
                </PageLink>
              )}
              {job.more && <p>{job.more}</p>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

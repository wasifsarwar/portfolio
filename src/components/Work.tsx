import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Minus, Plus } from 'lucide-react';
import { resume } from '../profile';
import { jobs, type Job } from './jobs';
import './Timeline.css';

export function WorkPreview() {
  const [interactive, setInteractive] = useState(false);
  const last = jobs.length - 1;
  const [index, select] = useState(last);
  const [expanded, setExpanded] = useState<number[]>([]);
  const currentRow = useRef<HTMLButtonElement>(null);
  const selected = jobs[index];

  // The prerendered links go directly to each job in the full work history.
  useEffect(() => setInteractive(true), []);

  function toggleRole(i: number) {
    select(i);
    setExpanded((rows) => (rows.includes(i) ? rows.filter((row) => row !== i) : [...rows, i]));
    if (!expanded.includes(i)) {
      // Reveal the description only as far as needed below the sticky header.
      requestAnimationFrame(() => {
        currentRow.current?.closest('li')?.scrollIntoView?.({ block: 'nearest' });
      });
    }
  }

  function role(job: Job, i: number) {
    const open = expanded.includes(i);
    const panelId = 'career-' + job.id;
    const Icon = !interactive ? ArrowRight : open ? Minus : Plus;
    const label = (
      <>
        <span className="jobYear">{job.year}</span>{' '}
        <strong>{job.name}</strong>{' '}
        <span className="jobRole">{job.role}</span>
        <Icon size={20} aria-hidden />
      </>
    );
    return (
      <li
        key={job.id}
        onKeyDown={(event) => {
          if (open && event.key === 'Escape') {
            toggleRole(i);
            event.currentTarget.querySelector('button')?.focus();
          }
        }}
      >
        {interactive ? (
          <>
            <button
              ref={i === index ? currentRow : null}
              className="jobRow"
              type="button"
              aria-expanded={open}
              aria-controls={panelId}
              aria-current={i === index || undefined}
              onClick={(event) => {
                event.currentTarget.focus({ preventScroll: true });
                toggleRole(i);
              }}
            >
              {label}
            </button>
            <div className="jobDetails" id={panelId} hidden={!open}>
              <div className="jobDetailHeading">
                <h3>{job.title}</h3>
                {job.dates !== job.year && <span>{job.dates}</span>}
              </div>
              <p>{job.detail}</p>
              <a href={'/work/#' + job.id} aria-label={'Full role details at ' + job.name}>
                Full role details <ArrowRight size={16} aria-hidden />
              </a>
            </div>
          </>
        ) : (
          <a className="jobRow" href={'/work/#' + job.id}>
            {label}
          </a>
        )}
      </li>
    );
  }

  return (
    <section id="experience" className="timeline" aria-labelledby="career-title" tabIndex={-1}>
      <div className="wrap timelineLayout">
        <div className="timelineIntro">
          <h2 id="career-title">My career</h2>
          <span className="timelineHint">Select a year or expand a role.</span>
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
                  currentRow.current?.focus({ preventScroll: !expanded.includes(index) });
                  if (!expanded.includes(index)) toggleRole(index);
                }
              }}
            />
          </div>
          <p id="milestone-story" key={selected.id}>
            At <strong>{selected.name}</strong>, {selected.summary}
          </p>
        </div>
        <ol className="employers">{jobs.map(role)}</ol>
        <a className="historyLink" href="/work/">
          Full experience &amp; skills <ArrowRight size={17} />
        </a>
      </div>
    </section>
  );
}

export function Work() {
  return (
    <section id="experience" className="wrap career">
      <div className="sectionTop">
        <h1>Work</h1>
        <a className="skillsLink" href="#skills">
          Technical skills <ArrowDown size={17} aria-hidden />
        </a>
        <a className="workResume" href={resume} target="_blank" rel="noreferrer">
          Open résumé <ArrowUpRight size={17} />
        </a>
      </div>
      <div className="workgrid">
        <aside id="skills" tabIndex={-1}>
          <h2>Technical skills</h2>
          <dl>
            <dt>Languages</dt>
            <dd>Java, Go, Scala, TypeScript</dd>
            <dt>Backend and data</dt>
            <dd>Spring Boot, REST APIs, PostgreSQL, SQL&nbsp;Server</dd>
            <dt>Infrastructure</dt>
            <dd>AWS Lambda, Docker, Kubernetes</dd>
            <dt>Monitoring</dt>
            <dd>Datadog, Grafana</dd>
          </dl>
        </aside>
        <ol>
          {[...jobs].reverse().map((job) => (
            <li key={job.id} id={job.id} tabIndex={-1}>
              <div>
                <h2>{job.name}</h2>
                <time>{job.dates}</time>
              </div>
              <p className="jobTitle">{job.role}</p>
              {job.work.map(({ team, text, impact }) => (
                <p key={text}>
                  {team && <strong>{team}. </strong>}
                  {text}
                  {impact && <strong> {impact}</strong>}
                </p>
              ))}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

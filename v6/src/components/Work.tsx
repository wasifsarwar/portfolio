import { PageLink } from '../PageLink';
import { useState } from 'react';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { resume } from '../profile';

const jobs = [
  {
    name: 'JPMorgan Chase',
    dates: 'Current',
    role: 'Software Engineer',
    title: 'Payments',
    body: 'I work on payments at JPMorgan Chase.',
  },
  {
    name: 'Axon',
    dates: 'Apr 2022 – Apr 2025',
    title: 'Digital evidence and live video',
    body: 'I built a Go API that processed over 600,000 evidence items a month. I also led development of a public portal that handled over 5,000 uploads a month.',
    more: 'On Axon Air, I prototyped live drone video over WebSockets and built Grafana dashboards to track API latency.',
  },
  {
    name: 'DIRECTV',
    dates: 'Jun – Nov 2021',
    title: 'When two shows overlap',
    body: 'My team caught about 50 TV schedule conflicts a week. I led the effort to automate fixes, cutting manual correction time by 85%.',
    more: 'I built a Java service that processed over 30 GB of listings a day across more than 1,000 channels.',
  },
  {
    name: 'Nike',
    dates: 'Mar 2020 – Apr 2021',
    title: 'Connecting stores to Nike.com',
    body: 'I built data pipelines connecting over 1,000 stores to Nike.com. I also wrote a Java service that alerted the team to migration errors in Slack.',
  },
  {
    name: 'Nordstrom',
    dates: 'Summers 2018 & 2019',
    role: 'Software Engineering Intern',
    title: 'Monitoring load balancers',
    body: 'I built a Go application that monitored load balancers and helped my team reduce server resource use by 30%.',
    more: 'I used AWS Lambda to automate profile creation for new hires.',
  },
];

export function WorkPreview() {
  const [selected, set] = useState(1);
  const job = jobs[selected];
  return (
    <section id="experience" className="wrap preview" aria-labelledby="selected">
      <div className="sectionTop">
        <h2 id="selected">Selected work</h2>
        <PageLink href="/work/">
          Full experience &amp; skills <ArrowRight size={17} />
        </PageLink>
      </div>
      <div className="employers" role="group" aria-label="Choose employer">
        {jobs.map((item, i) => (
          <button key={item.name} aria-pressed={selected === i} onClick={() => set(i)}>
            {item.name}
          </button>
        ))}
      </div>
      <div aria-live="polite" aria-atomic="true">
        <article className="selection" key={job.name}>
          <div>
            <h3>{job.title}</h3>
            <p>
              {job.role || 'Software Engineer'} · <time>{job.dates}</time>
            </p>
          </div>
          <p>{job.body}</p>
        </article>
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
          <PageLink href="/#cache">
            Try my caching demo <ArrowRight size={16} />
          </PageLink>
        </aside>
        <ol>
          {jobs.map((job) => (
            <li key={job.name}>
              <div>
                <h2>{job.name}</h2>
                <time>{job.dates}</time>
              </div>
              <p className="jobTitle">
                {job.role || 'Software Engineer'}
                {job === jobs[0] ? ' · Payments' : ''}
              </p>
              {job !== jobs[0] && <p>{job.body}</p>}
              {job.more && <p>{job.more}</p>}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

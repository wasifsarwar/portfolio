import './Experience.css';

const roles = [
  {
    company: 'Axon', dates: 'Apr 2022 – Apr 2025',
    work: 'I built a Go API for processing digital evidence and led development of a public portal that handled over 5,000 uploads a month.',
    extra: 'On the Axon Air team, I prototyped live drone video over WebSockets and built Grafana dashboards to track API latency.',
  },
  {
    company: 'DIRECTV', dates: 'Jun 2021 – Nov 2021',
    work: 'I built a Java service that processed over 30 GB of TV listings a day across more than 1,000 channels. My team caught about 50 scheduling conflicts a week. I led the effort to automate fixes, cutting manual correction time by 85%.',
  },
  {
    company: 'Nike', dates: 'Mar 2020 – Apr 2021',
    work: 'I built data pipelines connecting over 1,000 stores with Nike.com. I also wrote a Java service that alerted the team to data migration errors in Slack.',
  },
  {
    company: 'Nordstrom', dates: 'Summers 2018 & 2019', role: 'Software Engineering Intern',
    work: 'I built a Go application to monitor load balancers, helping the team reduce server resource use by 30%. I also used AWS Lambda to automate profile creation for new hires.',
  },
];

export default function Experience() {
  return (
    <section id="experience" tabIndex={-1} className="wrap section" aria-labelledby="career">
      <h2 id="career">Experience</h2>
      <ol className="roles">
        {roles.map(({ company, dates, role, work, extra }) => (
          <li key={company}>
            <div><h3>{company}</h3><p className="dates">{dates}</p></div>
            <div>
              <p className="job">{role ?? 'Software Engineer'}</p>
              <p>{work}</p>
              {extra && <p className="extra">{extra}</p>}
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export type Job = {
  id: string;
  year: string;
  name: string;
  dates: string;
  role: string;
  title: string;
  summary: string; // The employer name follows this phrase in the timeline.
  body: string;
  more?: string;
};

// Milestones show the first year of each role. Only the current status is public for JPMorgan Chase.
export const jobs: Job[] = [
  {
    id: 'nordstrom',
    year: '2018',
    name: 'Nordstrom',
    dates: 'Summers 2018 & 2019',
    role: 'Software Engineering Intern',
    title: 'Monitoring load balancers in Go',
    summary: 'My Go app helped my team cut server resource use by 30% at',
    body: 'I built a Go application that monitored load balancers and helped my team reduce server resource use by 30%.',
    more: 'I used AWS Lambda to automate profile creation for new hires.',
  },
  {
    id: 'nike',
    year: '2020',
    name: 'Nike',
    dates: 'Mar 2020 – Apr 2021',
    role: 'Software Engineer',
    title: 'Connecting 1,000+ stores to Nike.com',
    summary: 'I built data pipelines for over 1,000 stores at',
    body: 'I built data pipelines connecting over 1,000 stores to Nike.com. I also wrote a Java service that alerted the team to migration errors in Slack.',
  },
  {
    id: 'directv',
    year: '2021',
    name: 'DIRECTV',
    dates: 'Jun – Nov 2021',
    role: 'Software Engineer',
    title: 'Automating TV schedule fixes',
    summary: 'I led the work to automate TV schedule fixes at',
    body: 'My team caught about 50 TV schedule conflicts a week. I led the effort to automate fixes, cutting manual correction time by 85%.',
    more: 'I built a Java service that processed over 30 GB of listings a day across more than 1,000 channels.',
  },
  {
    id: 'axon',
    year: '2022',
    name: 'Axon',
    dates: 'Apr 2022 – Apr 2025',
    role: 'Software Engineer',
    title: 'Digital evidence and live video',
    summary: 'I prototyped live video streaming from drones at',
    body: 'I built a Go API that processed over 600,000 evidence items a month. I also led development of a public portal that handled over 5,000 uploads a month.',
    more: 'On Axon Air, I prototyped live drone video over WebSockets and built Grafana dashboards to track API latency.',
  },
  {
    id: 'jpmorgan',
    year: 'Present',
    name: 'JPMorgan Chase',
    dates: 'Present',
    role: 'Software Engineer',
    title: 'Payments',
    summary: 'I went from writing Go as a Nordstrom intern to working on payments at',
    body: 'I used caching to reduce repeated API calls.',
  },
];

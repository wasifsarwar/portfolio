export type Job = {
  id: string;
  year: string;
  name: string;
  dates: string;
  role: string;
  summary: string; // Follows “At [company],” on the timeline.
  title: string;
  detail: string;
  work: { team?: string; text: string; impact?: string }[];
};

// Each milestone marks the start of a role. The current role shows only “Present”.
export const jobs: Job[] = [
  {
    id: 'nordstrom',
    year: '2018',
    name: 'Nordstrom',
    dates: 'Summers 2018 & 2019',
    role: 'Software Engineering Intern',
    summary: 'my two internships took me from serverless automation in Java to infrastructure monitoring in Go.',
    title: 'Two summers in backend engineering',
    detail: 'My first summer, I automated profile creation for warehouse hires and cut onboarding time by 40%. The next summer, I wrote a Go application to monitor load balancers.',
    work: [
      {
        text: 'During my first internship, I automated warehouse onboarding using Java and AWS Lambda. The service created profiles for 50–100 new hires weekly,',
        impact: 'reducing average onboarding time by 40%.',
      },
      {
        text: 'I returned the following summer to develop a Go application that collected performance metrics from F5 load balancers and published them to Datadog. It helped our team reduce server resource utilization by 30%.',
      },
    ],
  },
  {
    id: 'nike',
    year: '2020',
    name: 'Nike',
    dates: 'Mar 2020 – Apr 2021',
    role: 'Software Engineer',
    summary: 'the Java pipelines I developed processed over 50 million transactions a day.',
    title: 'Connecting 1,000+ stores to Nike.com',
    detail: 'I developed real-time Java pipelines that processed 50M+ transactions a day with 99.99% uptime. I also automated Slack alerts for data migration errors.',
    work: [
      {
        text: 'I contributed to Nike’s Retail Orchestration Platform by developing real-time data pipelines in Java that connected 1,000+ stores, Nike.com, and third-party vendors. These pipelines processed',
        impact: '50M+ transactions daily with 99.99% uptime.',
      },
      {
        text: 'I programmed a Java service that detected 98% of data migration errors and notified engineering teams through Slack.',
      },
    ],
  },
  {
    id: 'directv',
    year: '2021',
    name: 'DIRECTV',
    dates: 'Jun – Nov 2021',
    role: 'Software Engineer',
    summary: 'I automated TV scheduling corrections, reducing manual correction time by 85%.',
    title: 'Fixing overlapping TV listings',
    detail: 'My Java service flagged about 50 TV scheduling conflicts a week. I led the effort to correct overlapping listings automatically, cutting manual correction time by 85%.',
    work: [
      {
        text: 'I developed a Java microservice that detected an average of 50 television scheduling conflicts per week. I then led the automation of scheduling corrections,',
        impact: 'reducing manual correction time by 85%.',
      },
      {
        text: 'I also implemented a Java API that ingested more than 30\u00a0GB of XML metadata daily, keeping program listings current across 1,000+ channels.',
      },
    ],
  },
  {
    id: 'axon',
    year: '2022',
    name: 'Axon',
    dates: 'Apr 2022 – Apr 2025',
    role: 'Software Engineer',
    summary: 'my work on per-user licensing helped generate $3M in additional revenue.',
    title: 'A license for each pilot',
    detail: 'I extended Axon Air’s licensing service so administrators could assign licenses to individual pilots. The change helped generate $3M in additional revenue from 6,000+ new licenses.',
    work: [
      {
        team: 'Axon Air',
        text: 'I extended the licensing service in Scala and developed a React interface that enabled administrators to assign licenses to individual pilots. The transition from organization-wide to per-user licensing helped generate',
        impact: '$3M in additional revenue from 6,000+ new licenses.',
      },
      {
        team: 'Axon Justice',
        text: 'I built a Go API that processed 20,000+ digital evidence items daily for prosecutors and defense attorneys.',
        impact: 'Evidence volume grew 30% year over year.',
      },
      {
        text: 'I also led the development of a public-facing evidence portal that handled more than 5,000 uploads a month.',
      },
    ],
  },
  {
    id: 'jpmorgan',
    year: 'Present',
    name: 'JPMorgan Chase',
    dates: 'Present',
    role: 'Software Engineer II',
    summary: 'I work on distributed systems supporting over a million credit card payments a day.',
    title: 'Applying payments in real time',
    detail: 'I implement the rules that determine how credit card payments are applied as they post. Our system supports over a million payments a day.',
    work: [
      {
        text: 'I develop and maintain distributed systems that power card pricing and financial calculations across Consumer and Credit Banking.',
      },
      {
        text: 'I implement real-time payment allocation logic for a system that supports',
        impact: 'over 1\u00a0million credit card payments daily.',
      },
    ],
  },
];

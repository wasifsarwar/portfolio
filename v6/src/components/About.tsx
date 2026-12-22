import { PageLink } from '../PageLink';
import { ArrowUpRight, Mail } from 'lucide-react';
import { email } from '../profile';
import './About.css';

export default function About() {
  return (
    <article className="wrap personal" id="about" aria-labelledby="about-title">
      <div className="album">
        <img className="portrait" src="/portrait.webp" alt="Wasif Siddique" width="480" height="721" />
        <PageLink href="/playground/#dhaka-dash" aria-label="Explore Dhaka Dash">
          <img src="/projects/dhaka-dash.webp" alt="" width="1200" height="630" />
        </PageLink>
        <PageLink href="/playground/#bengalis" aria-label="Explore Bengalis of Philadelphia">
          <img src="/projects/philadelphia.webp" alt="" width="1200" height="630" />
        </PageLink>
      </div>
      <div className="story">
        <h1 id="about-title">
          Hi, I’m Wasif<span>.</span>
        </h1>
        <p>
          I studied aeronautics and astronautics at the University of Washington, with a concentration in
          computer science. I got to use both at Axon Air, where I built a prototype that streamed live
          video from drones.
        </p>
        <h2>A game I started on a flight</h2>
        <p>
          In <PageLink href="/playground/#dhaka-dash">Dhaka Dash</PageLink>, I put you behind the wheel of a green
          auto-rickshaw. You’ve got three lanes of traffic to dodge and cups of cha to collect.
        </p>
        <p>
          The tricky part was keeping it fair. An open lane doesn’t help if you can’t get there in
          time, so the game checks whether you can make the switch, even during a speed boost.
        </p>
        <h2>A photo album for a community</h2>
        <p>
          I built <PageLink href="/playground/#bengalis">Bengalis of Philadelphia</PageLink> as a place to find the
          next gathering and look back at the last one. Alongside the photos, I used patterns inspired by{' '}
          <em>nakshi kantha</em>, a Bengali tradition of embroidered quilts.
        </p>
        <a className="write" href={'mailto:' + email}>
          <Mail size={17} /> Write to me <ArrowUpRight size={16} />
        </a>
      </div>
    </article>
  );
}

import { ArrowDown, ArrowDownRight, Mail } from 'lucide-react';
import { email } from '../profile';
import SystemIllustration from './SystemIllustration';
import './Hero.css';

export default function Hero() {
  return (
    <section id="home" tabIndex={-1} className="wrap hero" aria-labelledby="name">
      <div className="intro">
        <h1 id="name">Wasif Siddique<span aria-hidden="true">.</span></h1>
        <p className="role">Backend Engineer</p>
        <p className="summary">
          I build distributed systems in <strong>Go and Java</strong>. My API at Axon processed
          over <strong>600,000 evidence items a month</strong>. At Nike, I built pipelines
          that handled <strong>50&nbsp;million transactions a day</strong>.
        </p>
        <div className="actions">
          <a className="primary" href="#experience">View experience <ArrowDown size={18} /></a>
          <a className="email" href={'mailto:' + email}><Mail size={18} /> Email me</a>
        </div>
        <a className="project-preview" href="#projects">
          <span aria-hidden="true">
            <img src="/projects/philadelphia-thumb.webp" alt="" />
            <img src="/projects/garden-thumb.webp" alt="" />
            <img src="/projects/dhaka-thumb.webp" alt="" />
          </span>
          Explore my projects <ArrowDownRight size={16} />
        </a>
      </div>
      <SystemIllustration />
    </section>
  );
}

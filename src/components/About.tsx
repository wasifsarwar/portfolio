import { ArrowUpRight, Mail } from 'lucide-react';
import { email } from '../profile';
import './About.css';

export default function About() {
  return (
    <article className="wrap personal" id="about" aria-labelledby="about-title">
      <div className="portraitFrame">
        <img className="portrait" src="/portrait.webp" alt="Wasif Siddique" width="480" height="721" />
      </div>
      <div className="story">
        <h1 id="about-title">
          Hi, I’m Wasif<span>.</span>
        </h1>
        <p>
          I majored in aeronautics and astronautics at the University of Washington. Computer
          science was my concentration, and it ended up becoming my career.
        </p>
        <p>
          These days, I mentor students through the Washington State Opportunity Scholarship
          as they figure out their own paths into software.
        </p>
        <p>
          Outside of work, I volunteer at a local cat shelter, spend time at the gym, and
          catch NBA games whenever I can.
        </p>
        <p>
          I’m always excited to dig into complex backend problems and build systems that
          stay fast and reliable as demand grows. I’d love to hear what your team is working on.
        </p>
        <a className="write" href={'mailto:' + email}>
          <Mail size={17} /> Write to me <ArrowUpRight size={16} />
        </a>
      </div>
    </article>
  );
}

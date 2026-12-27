import { ArrowDown } from 'lucide-react';
import Globe from './Globe';
import Beyond from './Beyond';
import { WorkPreview } from './Work';

export default function Home() {
  return (
    <>
      <div className="sky">
        <section className="wrap opening" aria-labelledby="name">
          <div className="intro">
            <h1 id="name">
              Wasif Siddique<span>.</span>
            </h1>
            <p className="role">Backend Engineer</p>
            <p className="bio">
              I’ve spent over five years building distributed systems in <strong>Java&nbsp;and&nbsp;Go</strong>.
              At <strong>JPMorgan Chase</strong>, I work on card pricing and the software that
              allocates <strong>1M+&nbsp;credit card payments a&nbsp;day</strong>.
            </p>
            <div className="actions">
              <a className="primary" href="#experience">
                Explore my career <ArrowDown size={18} />
              </a>
              <a href="#beyond">
                Side projects <ArrowDown size={17} />
              </a>
            </div>
          </div>
          <Globe />
        </section>
      </div>
      <WorkPreview />
      <Beyond />
    </>
  );
}

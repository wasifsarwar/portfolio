import { ArrowUpRight, Github, Linkedin, Mail } from 'lucide-react';
import { email, github, linkedin } from '../profile';

type ContactProps = { showArrows?: boolean; invite?: boolean };

export default function ContactLinks({ showArrows = false, invite = false }: ContactProps) {
  return (
    <>
      {invite ? (
        <div className="invitation">
          <h2>Let’s talk</h2>
          <a href={'mailto:' + email}>
            {email} <ArrowUpRight size={16} aria-hidden />
          </a>
        </div>
      ) : (
        <a href={'mailto:' + email}>
          <Mail size={17} aria-hidden />
          {email}
        </a>
      )}
      <a href={github}>
        <Github size={17} aria-hidden />
        GitHub
        {showArrows && <ArrowUpRight size={16} aria-hidden />}
      </a>
      <a href={linkedin}>
        <Linkedin size={17} aria-hidden />
        LinkedIn
        {showArrows && <ArrowUpRight size={16} aria-hidden />}
      </a>
    </>
  );
}

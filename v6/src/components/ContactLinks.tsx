import { ArrowUpRight, Github, Linkedin, Mail } from 'lucide-react';
import { email, github, linkedin } from '../profile';

export default function ContactLinks({ showArrows = false }: { showArrows?: boolean }) {
  return (
    <>
      <a href={'mailto:' + email}>
        <Mail size={17} aria-hidden />
        {email}
      </a>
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

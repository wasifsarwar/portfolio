import { ArrowUpRight, Download } from 'lucide-react';
import { email, github, linkedin, resume } from '../profile';
import './Contact.css';

export default function Contact() {
  return (
    <section id="contact" tabIndex={-1} className="wrap section contact" aria-labelledby="reach">
      <h2 id="reach">Contact</h2>
      <p>I’m looking for backend engineering roles. Have a team in mind?</p>
      <a className="address" href={'mailto:' + email}>{email} <ArrowUpRight /></a>
      <div className="connect">
        <a href={linkedin}>LinkedIn <ArrowUpRight size={16} /></a>
        <a href={github}>GitHub <ArrowUpRight size={16} /></a>
        <a href={resume} download>Download résumé <Download size={16} /></a>
      </div>
    </section>
  );
}

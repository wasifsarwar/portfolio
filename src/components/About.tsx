import './About.css';

export default function About() {
  return (
    <section id="about" tabIndex={-1} className="wrap section about" aria-labelledby="bio">
      <img src="/portrait.webp" alt="Wasif Siddique" width="200" height="230" loading="lazy" />
      <div>
        <h2 id="bio">About me</h2>
        <p>I studied aeronautics and astronautics at the University of Washington, with a
          concentration in computer science. Those interests came together at Axon Air,
          where I worked on streaming video from drones.</p>
        <p>Outside work, I keep coming back to two cities. I built a calendar and
          photo archive for Philadelphia’s Bengali community. Dhaka gave me the setting
          for a three-lane arcade game I started on a flight.</p>
      </div>
    </section>
  );
}

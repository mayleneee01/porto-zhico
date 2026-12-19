import Image from 'next/image';
import { MapPin } from 'lucide-react';
import FadeIn from './FadeIn';
import SectionTitle from './SectionTitle';

export default function About() {
  return (
    <section id="about" className="chapter">
      <div className="content-width">
        <SectionTitle number="01">About me</SectionTitle>
        <div className="profile-layout">
          <FadeIn direction="right" className="profile-photo">
            <Image src="/zhico-itera.webp" alt="Zhico Pradita" width={320} height={400} />
          </FadeIn>
          <FadeIn direction="left" className="profile-text glass">
            <div className="profile-meta">
              <span><MapPin size={15} /> Lampung, Indonesia</span>
              <span>1+ year of experience</span>
            </div>
            <h3>Breaking systems to build better defenses.</h3>
            <p>I study Informatics at <strong>Institut Teknologi Sumatera (ITERA)</strong> and work as a freelance penetration tester. I test how web applications handle access and document what developers can do to fix the gaps I find.</p>
            <p>On the defensive side, I use Wazuh and Sysmon to investigate alerts, trace suspicious activity and reconstruct incidents. I also build tools to speed up phishing investigations.</p>
          </FadeIn>
        </div>
      </div>
    </section>
  );
}

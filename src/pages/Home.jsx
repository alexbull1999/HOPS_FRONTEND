import Navigation from '../components/marketing/Navigation';
import Hero from '../components/marketing/Hero';
import Features from '../components/marketing/Features';
import Benefits from '../components/marketing/Benefits';
import HowItWorks from '../components/marketing/HowItWorks';

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <Hero />
      <Features />
      <Benefits />
      <HowItWorks />
    </div>
  );
}
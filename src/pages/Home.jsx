import Navigation from '../components/marketing/Navigation';
import Hero from '../components/marketing/Hero';
import Features from '../components/marketing/Features';
import Benefits from '../components/marketing/Benefits';
import HowItWorks from '../components/marketing/HowItWorks';
import Testimonials from '../components/marketing/Testimonials';
import Pricing from '../components/marketing/Pricing';
import CallToAction from '../components/marketing/CallToAction';
import Footer from '../components/marketing/Footer';

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <Hero />
      <Features />
      <Benefits />
      <HowItWorks />
      <Testimonials />
      <Pricing />
      <CallToAction />
      <Footer />
    </div>
  );
}
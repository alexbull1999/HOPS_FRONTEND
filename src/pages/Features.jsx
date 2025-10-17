import Navigation from '../components/marketing/Navigation';
import Footer from '../components/marketing/Footer';
import FeaturesSection from '../components/marketing/Features';
import HowItWorks from '../components/marketing/HowItWorks';
import Testimonials from '../components/marketing/Testimonials';

export default function FeaturesPage() {
  return (
    <main className="min-h-screen bg-white">
      <Navigation />
      {/* offset for fixed nav */}
      <div className="pt-16" />
      <FeaturesSection />
      <HowItWorks />
      <Testimonials />
      <Footer />
    </main>
  );
}

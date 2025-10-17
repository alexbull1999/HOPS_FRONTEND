import Navigation from '../components/marketing/Navigation';
import Footer from '../components/marketing/Footer';
import PricingSection from '../components/marketing/Pricing';

export default function PricingPage() {
  return (
    <main className="min-h-screen bg-white">
      <Navigation />
      <div className="pt-16" />
      <PricingSection />
      <Footer />
    </main>
  );
}

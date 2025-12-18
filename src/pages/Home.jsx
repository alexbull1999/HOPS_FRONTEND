import Navigation from '../components/marketing/Navigation';
import Hero from '../components/marketing/Hero';
import ValueProposition from '../components/marketing/ValueProposition';
import KeyBenefits from '../components/marketing/KeyBenefits';
import ProductDescription from '../components/marketing/ProductDescription';
import DetailedFeatures from '../components/marketing/DetailedFeatures';
import CallToAction from '../components/marketing/CallToAction';
import Footer from '../components/marketing/Footer';

export default function Home() {
  return (
    <div className="snap-container">
      <Navigation />
      
      {/* Full-screen sections with snap scrolling */}
      <div className="snap-section">
        <Hero />
      </div>
      
      <div className="snap-section bg-white">
        <ValueProposition />
      </div>
      
      <div className="snap-section bg-gray-50">
        <KeyBenefits />
      </div>
      
      <div className="snap-section bg-white">
        <ProductDescription />
      </div>
      
      <div className="snap-section bg-gray-50">
        <DetailedFeatures />
      </div>
      
      <div className="snap-section bg-gradient-to-br from-primary-50 to-white">
        <CallToAction />
      </div>
      
      {/* Footer - no snap, scrollable naturally */}
      <div className="no-snap bg-white">
        <Footer />
      </div>
    </div>
  );
}
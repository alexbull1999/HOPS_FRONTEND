import Navigation from '../components/marketing/Navigation';
import Footer from '../components/marketing/Footer';
import FeaturesSection from '../components/marketing/Features';
import HowItWorksSteps from '../components/marketing/HowItWorksSteps';
import HowItWorksDemo from '../components/marketing/HowItWorksDemo';

export default function FeaturesPage() {
  return (
    <div className="snap-container">
      <Navigation />
      
      {/* Section 1: Feature Cards */}
      <div className="snap-section bg-gray-50">
        <FeaturesSection />
      </div>
      
      {/* Section 2: From Data to Decisions - 4 Steps */}
      <div className="snap-section bg-white">
        <HowItWorksSteps />
      </div>
      
      {/* Section 3: See Omnia in Action - Blue Background */}
      <div className="snap-section bg-gradient-to-br from-primary-600 to-primary-800">
        <HowItWorksDemo />
      </div>
      
      {/* Footer - no snap, scrollable naturally */}
      <div className="no-snap bg-white">
        <Footer />
      </div>
    </div>
  );
}

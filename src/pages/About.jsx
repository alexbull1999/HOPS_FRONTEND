import Navigation from '../components/marketing/Navigation';
import Footer from '../components/marketing/Footer';
import BenefitsCards from '../components/marketing/BenefitsCards';
import TeamSection from '../components/marketing/TeamSection';

export default function AboutPage() {
  return (
    <div className="snap-container">
      <Navigation />
      
      {/* Section 1: Why Leading NHS Trusts Choose Omnia */}
      <div className="snap-section bg-white">
        <BenefitsCards />
      </div>
      
      {/* Section 2: Built by Healthcare Insiders - Team */}
      <div className="snap-section bg-white">
        <TeamSection />
      </div>
      
      {/* Footer - no snap, scrollable naturally */}
      <div className="no-snap bg-white">
        <Footer />
      </div>
    </div>
  );
}

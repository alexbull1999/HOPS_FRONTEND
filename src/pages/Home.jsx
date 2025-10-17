import Navigation from '../components/marketing/Navigation';
import Hero from '../components/marketing/Hero';
import Footer from '../components/marketing/Footer';

export default function Home() {
  return (
    <div className="min-h-screen bg-white">
      <Navigation />
      <Hero />
      <Footer />
    </div>
  );
}
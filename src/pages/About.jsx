import Navigation from '../components/marketing/Navigation';
import Footer from '../components/marketing/Footer';
import Benefits from '../components/marketing/Benefits';

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-white">
      <Navigation />
      <div className="pt-16" />
      <Benefits />
      <Footer />
    </main>
  );
}

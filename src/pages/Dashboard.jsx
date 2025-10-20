import Navigation from '../components/marketing/Navigation';
import Footer from '../components/marketing/Footer';

export default function Dashboard() {
  return (
    <main className="min-h-screen bg-white">
      <Navigation />
      {/* offset for fixed nav */}
        <div className="min-h-screen px-6 py-10">
          <h1 className="text-2xl font-semibold">Dashboard</h1>
          <p className="text-gray-600 mt-2">Welcome. This is a placeholder dashboard.</p>
        </div>
      <Footer />
    </main>
  );
}

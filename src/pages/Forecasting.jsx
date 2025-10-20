import Navigation from '../components/marketing/Navigation';
import Footer from '../components/marketing/Footer';


export default function Forecasting() {
  return (
    <main className="min-h-screen bg-white">
      <Navigation />
        <div className="min-h-screen px-6 py-10">
          <h1 className="text-2xl font-semibold">Forecasting</h1>
          <p className="text-gray-600 mt-2">Welcome. This is a placeholder forecasting page.</p>
        </div>
      <Footer />
    </main>
  );
}

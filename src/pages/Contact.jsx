import ContactForm from '../components/marketing/ContactForm';
import Navigation from '../components/marketing/Navigation';

export default function Contact() {
  return (
    <main className="min-h-screen bg-white">
      <Navigation />
      <section className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="mb-10 text-center">
            <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-3">Request a demo</h1>
            <p className="text-gray-600">
              Tell us a how we can be of assistance and we'll be in touch within 1-2 business days.
            </p>
          </div>

          <div className="bg-gray-50 rounded-2xl border border-gray-200 p-6 sm:p-8">
            <ContactForm />
          </div>
        </div>
      </section>
    </main>
  );
}

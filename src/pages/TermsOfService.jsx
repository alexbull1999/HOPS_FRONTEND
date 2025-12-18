import Navigation from '../components/marketing/Navigation';

export default function TermsOfService() {
  return (
    <main className="min-h-screen bg-gray-50">
      <Navigation />
      <section className="pt-28 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-6 tracking-tight">Terms of Service</h1>
          <p className="text-lg text-gray-600 mb-10 leading-relaxed">
            These are placeholder Terms of Service for Omnia. Replace with your final terms prior to
            production deployment.
          </p>

          <div className="space-y-8 text-gray-700">
            <section className="card p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4 tracking-tight">Use of Service</h2>
              <p className="leading-relaxed">
                The Omnia marketing site is provided for informational purposes only. Access to the
                Omnia product is governed by a separate agreement.
              </p>
            </section>
            <section className="card p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4 tracking-tight">Limitations</h2>
              <p className="leading-relaxed">
                We are not liable for any damages arising from use of the marketing site. All
                content is provided as-is without warranty.
              </p>
            </section>
            <section className="card p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4 tracking-tight">Contact</h2>
              <p className="leading-relaxed">
                For questions about these terms, please contact us at legal@hops.health
                (placeholder).
              </p>
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}

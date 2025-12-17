import Navigation from '../components/marketing/Navigation';

export default function TermsOfService() {
  return (
    <main className="min-h-screen bg-white">
      <Navigation />
      <section className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">Terms of Service</h1>
          <p className="text-gray-600 mb-4">
            These are placeholder Terms of Service for Omnia. Replace with your final terms prior to
            production deployment.
          </p>

          <div className="space-y-6 text-gray-700">
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Use of Service</h2>
              <p>
                The Omnia marketing site is provided for informational purposes only. Access to the
                Omnia product is governed by a separate agreement.
              </p>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Limitations</h2>
              <p>
                We are not liable for any damages arising from use of the marketing site. All
                content is provided as-is without warranty.
              </p>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Contact</h2>
              <p>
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

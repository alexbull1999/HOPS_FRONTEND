import Navigation from '../components/marketing/Navigation';

export default function PrivacyPolicy() {
  return (
    <main className="min-h-screen bg-white">
      <Navigation />
      <section className="pt-24 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-6">Privacy Policy</h1>
          <p className="text-gray-600 mb-4">
            This is a placeholder Privacy Policy for Omnia. Replace with your final policy prior to
            production deployment.
          </p>

          <div className="space-y-6 text-gray-700">
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Information We Collect</h2>
              <p>
                We collect contact information you provide (such as name, email, trust) for demo
                requests. We do not process patient data on the marketing site.
              </p>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">How We Use Information</h2>
              <p>
                We use your information to respond to enquiries, schedule demos, and provide product
                updates. We do not sell your data.
              </p>
            </section>
            <section>
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Contact</h2>
              <p>
                For privacy-related questions, please contact us at privacy@hops.health (placeholder).
              </p>
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}

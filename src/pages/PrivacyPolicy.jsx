import Navigation from '../components/marketing/Navigation';

export default function PrivacyPolicy() {
  return (
    <main className="min-h-screen bg-gray-50">
      <Navigation />
      <section className="pt-28 pb-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 mb-6 tracking-tight">Privacy Policy</h1>
          <p className="text-lg text-gray-600 mb-10 leading-relaxed">
            This is a placeholder Privacy Policy for Omnia. Replace with your final policy prior to
            production deployment.
          </p>

          <div className="space-y-8 text-gray-700">
            <section className="card p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4 tracking-tight">Information We Collect</h2>
              <p className="leading-relaxed">
                We collect contact information you provide (such as name, email, trust) for demo
                requests. We do not process patient data on the marketing site.
              </p>
            </section>
            <section className="card p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4 tracking-tight">How We Use Information</h2>
              <p className="leading-relaxed">
                We use your information to respond to enquiries, schedule demos, and provide product
                updates. We do not sell your data.
              </p>
            </section>
            <section className="card p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4 tracking-tight">Contact</h2>
              <p className="leading-relaxed">
                For privacy-related questions, please contact us at privacy@hops.health (placeholder).
              </p>
            </section>
          </div>
        </div>
      </section>
    </main>
  );
}

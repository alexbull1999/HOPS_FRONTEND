export default function CallToAction() {
  return (
    <section className="py-20 px-4 sm:px-6 lg:px-8 bg-blue-50">
      <div className="max-w-5xl mx-auto text-center">
        <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
          Ready to transform your hospital?
        </h2>
        <p className="text-gray-700 mb-8">
          See how Omnia unifies job plans, patient activity and demand forecasts into one
          actionable view.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <a
            href="/contact"
            className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-blue-600 text-white font-medium hover:bg-blue-700"
          >
            Request a demo
          </a>
          <a
            href="#team"
            className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-white text-blue-700 font-medium border border-blue-200 hover:border-blue-300"
          >
            Meet the team
          </a>
        </div>
      </div>
    </section>
  );
}

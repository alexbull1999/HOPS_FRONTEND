export default function CallToAction() {
  return (
    <section className="w-full px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-5xl mx-auto text-center w-full">
        <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-gray-900 mb-6 tracking-tight">
          Ready to transform your hospital?
        </h2>
        <p className="text-lg sm:text-xl text-gray-700 mb-8 leading-relaxed font-light max-w-3xl mx-auto">
          See how Omnia unifies job plans, patient activity and demand forecasts into one
          actionable view.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <a
            href="/contact"
            className="btn-primary inline-flex items-center justify-center"
          >
            Request a demo
          </a>
          <a
            href="#team"
            className="btn-secondary inline-flex items-center justify-center"
          >
            Meet the team
          </a>
        </div>
      </div>
    </section>
  );
}

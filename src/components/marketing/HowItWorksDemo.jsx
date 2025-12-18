export default function HowItWorksDemo() {
  return (
    <section className="w-full px-4 sm:px-6 lg:px-8 flex items-center justify-center">
      <div className="max-w-6xl mx-auto w-full">
        {/* Dashboard Preview */}
        <div className="text-center text-white">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-5 tracking-tight">
            See Omnia in action
          </h2>
          <p className="text-base sm:text-lg mb-8 text-primary-100 max-w-2xl mx-auto leading-relaxed font-light">
            Watch a quick demo of Omnia's performance management and demand forecasting 
            capabilities to discover how it can help your hospital.
          </p>
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 max-w-4xl mx-auto">
            <div className="aspect-video bg-black/20 rounded-xl flex items-center justify-center">
              <div className="text-center">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4 hover:bg-white/30 transition-all duration-200 cursor-pointer">
                  <div className="w-0 h-0 border-l-[20px] border-l-white border-y-[14px] border-y-transparent ml-1"></div>
                </div>
                <p className="text-xs text-primary-100 font-medium">Click to play case study video</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

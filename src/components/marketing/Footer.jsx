export default function Footer() {
  return (
    <footer className="bg-gray-950 text-gray-400">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div>
            <div className="text-white font-bold text-xl mb-4 tracking-tight">Omnia</div>
            <p className="text-sm text-gray-400 leading-relaxed">
              Healthcare Operations Management. Built with clinicians for clinicians.
            </p>
          </div>
          <div>
            <div className="text-white font-semibold mb-4 tracking-tight">Company</div>
            <ul className="space-y-3 text-sm">
              <li><a href="#team" className="hover:text-white transition-colors duration-200">About</a></li>
              <li><a href="/contact" className="hover:text-white transition-colors duration-200">Contact</a></li>
            </ul>
          </div>
          <div>
            <div className="text-white font-semibold mb-4 tracking-tight">Legal</div>
            <ul className="space-y-3 text-sm">
              <li><a href="/privacy" className="hover:text-white transition-colors duration-200">Privacy Policy</a></li>
              <li><a href="/terms" className="hover:text-white transition-colors duration-200">Terms of Service</a></li>
            </ul>
          </div>
          <div>
            <div className="text-white font-semibold mb-4 tracking-tight">Follow</div>
            <ul className="space-y-3 text-sm">
              <li><a href="#linkedin" className="hover:text-white transition-colors duration-200">LinkedIn</a></li>
              <li><a href="#twitter" className="hover:text-white transition-colors duration-200">Twitter/X</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-12 pt-8 text-sm text-gray-500">
          © {new Date().getFullYear()} Omnia. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

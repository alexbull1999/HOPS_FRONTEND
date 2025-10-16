export default function Footer() {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div>
            <div className="text-white font-semibold text-lg mb-3">HOPS</div>
            <p className="text-sm text-gray-400">
              Hospital Operations Performance System. Built with clinicians for clinicians.
            </p>
          </div>
          <div>
            <div className="text-white font-semibold mb-3">Company</div>
            <ul className="space-y-2 text-sm">
              <li><a href="#team" className="hover:text-white">About</a></li>
              <li><a href="/contact" className="hover:text-white">Contact</a></li>
            </ul>
          </div>
          <div>
            <div className="text-white font-semibold mb-3">Legal</div>
            <ul className="space-y-2 text-sm">
              <li><a href="/privacy" className="hover:text-white">Privacy Policy</a></li>
              <li><a href="/terms" className="hover:text-white">Terms of Service</a></li>
            </ul>
          </div>
          <div>
            <div className="text-white font-semibold mb-3">Follow</div>
            <ul className="space-y-2 text-sm">
              <li><a href="#linkedin" className="hover:text-white">LinkedIn</a></li>
              <li><a href="#twitter" className="hover:text-white">Twitter/X</a></li>
            </ul>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-10 pt-6 text-sm text-gray-400">
          © {new Date().getFullYear()} HOPS. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

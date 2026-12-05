import { Mail, MapPin, Phone } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <h3 className="text-xl font-bold mb-4">SANGAWIDE</h3>
            <p className="text-gray-400 text-sm leading-relaxed">
              Mzuzu University's official platform for accessing past examination papers.
              Prepare for your exams with resources from different faculties and departments.
            </p>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">Contact</h4>
            <ul className="space-y-3 text-sm text-gray-400">
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Mzuzu University, Mzuzu, Malawi
              </li>
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4" />
                <a href="tel:+265994973601" className="hover:text-white transition-colors">
                  +265 994 973 601
                </a>
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                <a href="mailto:yusufmzee30@gmail.com" className="hover:text-white transition-colors">
                  yusufmzee@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-gray-800 text-center text-sm text-gray-500">
          <p>&copy; {new Date().getFullYear()} Yusuf Mzee</p>
          { /* <p className="mt-1">Developed by Yusuf Mzee.</p>*/}
        </div>
      </div>
    </footer>
  );
}

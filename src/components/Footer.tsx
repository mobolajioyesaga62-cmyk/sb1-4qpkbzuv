import { MapPin, Phone, Mail, Package } from 'lucide-react';

export const Footer = () => {
  const whatsappNumber = import.meta.env.VITE_WHATSAPP_NUMBER || '2348012345678';

  return (
    <footer className="bg-black border-t border-gray-800 py-12">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-3 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-3 mb-4">
              <div className="bg-gradient-to-br from-[#D4AF37] to-orange-500 p-2 rounded-lg">
                <Package className="text-[#121212] w-5 h-5" />
              </div>
              <h3 className="text-white font-bold text-lg">Importsale NG</h3>
            </div>
            <p className="text-gray-400 text-sm">
              Your trusted partner for premium catering equipment in Lagos. Importing quality from around the world.
            </p>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Contact Us</h4>
            <div className="space-y-3">
              <a
                href={`tel:+${whatsappNumber}`}
                className="flex items-center gap-3 text-gray-400 hover:text-[#D4AF37] transition-colors text-sm"
              >
                <Phone className="w-4 h-4" />
                +{whatsappNumber}
              </a>
              <a
                href="mailto:info@importsaleng.com"
                className="flex items-center gap-3 text-gray-400 hover:text-[#D4AF37] transition-colors text-sm"
              >
                <Mail className="w-4 h-4" />
                info@importsaleng.com
              </a>
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Our Location</h4>
            <div className="flex items-start gap-3 text-gray-400 text-sm">
              <MapPin className="w-4 h-4 text-[#D4AF37] flex-shrink-0 mt-1" />
              <div>
                <p className="font-semibold text-white mb-1">Surulere, Lagos</p>
                <p>Nigeria's premier catering equipment hub</p>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 text-center">
          <p className="text-gray-500 text-sm">
            &copy; {new Date().getFullYear()} Importsale NG Limited. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
};

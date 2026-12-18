import { Link } from 'react-router-dom';
import Logo from './Logo';
import { CONTACT } from '../data';
import {
  FacebookIcon,
  InstagramIcon,
  MailIcon,
  MapPinIcon,
  PhoneIcon,
  WhatsAppIcon,
  XSocialIcon,
  YouTubeIcon,
} from './Icons';

const SOCIALS = [
  {
    name: 'Facebook',
    href: 'https://facebook.com',
    icon: FacebookIcon,
    hover: 'hover:bg-[#1877F2] hover:border-[#1877F2] hover:text-white',
  },
  {
    name: 'Instagram',
    href: 'https://instagram.com',
    icon: InstagramIcon,
    hover: 'hover:bg-gradient-to-tr hover:from-amber-500 hover:via-pink-600 hover:to-purple-600 hover:border-pink-500 hover:text-white',
  },
  {
    name: 'YouTube',
    href: 'https://youtube.com',
    icon: YouTubeIcon,
    hover: 'hover:bg-[#FF0000] hover:border-[#FF0000] hover:text-white',
  },
  {
    name: 'WhatsApp',
    href: `https://wa.me/${CONTACT.whatsapp}`,
    icon: WhatsAppIcon,
    hover: 'hover:bg-[#25D366] hover:border-[#25D366] hover:text-white',
  },
  {
    name: 'X (Twitter)',
    href: 'https://x.com',
    icon: XSocialIcon,
    hover: 'hover:bg-black hover:border-gold hover:text-gold',
  },
];

export default function Footer() {
  return (
    <footer className="bg-maroon text-amber-100 border-t-4 border-gold">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 sm:py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-10">
        {/* Col 1: Brand + Social Icons */}
        <div className="space-y-4">
          <Link to="/" className="inline-block" aria-label="Acharya Rekhaa Home">
            <Logo size="footer" />
          </Link>
          <p className="text-sm text-amber-100/85 leading-relaxed">
            Acharya Rekhaa brings authentic Vedic Astrology, Vastu Shastra, Palmistry, Numerology, Reiki Healing &amp; Relationship Counseling to awaken, align, and transform your life.
          </p>
          <div>
            <p className="text-xs uppercase tracking-widest text-gold font-semibold mb-2.5">
              Connect With Us
            </p>
            <div className="flex flex-wrap items-center gap-2.5">
              {SOCIALS.map(({ name, href, icon: Icon, hover }) => (
                <a
                  key={name}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={name}
                  title={name}
                  className={`w-10 h-10 rounded-full border border-gold/70 bg-[#320207] text-gold flex items-center justify-center transition-all duration-300 hover:scale-110 shadow-sm ${hover}`}
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Col 2: Quick Links */}
        <div>
          <h4 className="text-gold font-display font-bold text-lg mb-4 pb-2 border-b border-gold/30">
            Quick Links
          </h4>
          <ul className="space-y-2.5 text-sm">
            {[
              ['/', 'Home'],
              ['/about', 'About Us'],
              ['/services', 'Our Services'],
              ['/appointment', 'Book Appointment'],
              ['/astrologer', 'Our Astrologers'],
              ['/pricing', 'Consultation'],
              ['/contact', 'Contact Us'],
              ['/shop', 'Sacred Shop'],
            ].map(([path, label]) => (
              <li key={path}>
                <Link
                  to={path}
                  className="text-amber-100/90 hover:text-gold hover:translate-x-1 inline-flex items-center gap-2 transition-all"
                >
                  <span className="text-gold text-xs">✦</span>
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Col 3: Core Offerings */}
        <div>
          <h4 className="text-gold font-display font-bold text-lg mb-4 pb-2 border-b border-gold/30">
            Our Expertise
          </h4>
          <ul className="space-y-2 text-sm text-amber-100/90">
            {[
              'Vedic Astrologer',
              'Vastu Expert',
              'Palmist',
              'Numerologist',
              'Reiki Healer',
              'Relationship Counselor',
            ].map((item) => (
              <li key={item} className="flex items-start gap-2">
                <span className="text-gold mt-0.5">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Col 4: Contact Info */}
        <div>
          <h4 className="text-gold font-display font-bold text-lg mb-4 pb-2 border-b border-gold/30">
            Sacred Office
          </h4>
          <div className="space-y-3.5 text-sm text-amber-100/90">
            <div className="flex items-start gap-2.5">
              <MapPinIcon className="w-4 h-4 text-gold shrink-0 mt-1" />
              <span className="leading-relaxed">{CONTACT.address}</span>
            </div>
            <a
              href={`tel:${CONTACT.phone.replace(/\s+/g, '')}`}
              className="flex items-center gap-2.5 hover:text-gold transition"
            >
              <PhoneIcon className="w-4 h-4 text-gold shrink-0" />
              <span>{CONTACT.phone}</span>
            </a>
            <a
              href={`mailto:${CONTACT.email}`}
              className="flex items-center gap-2.5 hover:text-gold transition break-all"
            >
              <MailIcon className="w-4 h-4 text-gold shrink-0" />
              <span>{CONTACT.email}</span>
            </a>
            <div className="pt-2">
              <Link
                to="/appointment"
                className="inline-flex items-center justify-center w-full gap-2 bg-gold text-maroon font-bold text-sm px-4 py-2.5 rounded-lg hover:bg-amber-300 transition shadow"
              >
                Book Consultation Now
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="bg-maroon border-t border-gold/35">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex flex-col lg:flex-row items-center justify-between gap-3 text-xs text-amber-100/90 text-center">
          <p>© {new Date().getFullYear()} Acharya Rekhaa • Astrologer Vedic Kendra. All rights reserved.</p>

          <a
            href="https://uniquedigitaltech.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#320207] border border-gold/60 shadow-[0_2px_12px_rgba(0,0,0,0.4)] hover:border-gold hover:shadow-[0_0_16px_rgba(246,171,35,0.45)] hover:-translate-y-0.5 transition-all duration-300"
          >
            <span className="inline-block w-2 h-2 rounded-full bg-gold animate-pulse" />
            <span className="text-amber-200/90 font-medium">Powered By</span>
            <span className="bg-gradient-to-r from-amber-300 via-yellow-200 to-cyan-300 bg-clip-text text-transparent font-extrabold tracking-wide text-[13px] group-hover:brightness-110">
              Unique Digital Tech
            </span>
            <span className="text-gold text-xs group-hover:translate-x-0.5 transition-transform">↗</span>
          </a>

          <p className="text-gold font-medium tracking-wide">॥ सर्वे भवन्तु सुखिनः • सर्वे सन्तु निरामयाः ॥</p>
        </div>
      </div>
    </footer>
  );
}

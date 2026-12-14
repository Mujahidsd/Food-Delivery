import { Link } from 'react-router-dom';
import { Truck, Headphones, Shield, Smartphone, Facebook, Twitter, Instagram, Youtube, MapPin, Mail, Phone } from 'lucide-react';

export function Footer() {
  const footerLinks = {
    company: [
      { label: 'About Us', href: '#' },
      { label: 'Careers', href: '#' },
      { label: 'Press', href: '#' },
      { label: 'Blog', href: '#' },
      { label: 'Partnerships', href: '#' },
    ],
    support: [
      { label: 'Help Center', href: '#' },
      { label: 'Contact Us', href: '#' },
      { label: 'FAQs', href: '#' },
      { label: 'Delivery Info', href: '#' },
      { label: 'Refund Policy', href: '#' },
    ],
    legal: [
      { label: 'Privacy Policy', href: '#' },
      { label: 'Terms of Service', href: '#' },
      { label: 'Cookie Policy', href: '#' },
      { label: 'License', href: '#' },
    ],
  };

  const features = [
    { icon: Truck, title: 'Fast Delivery', desc: 'Delivered in 30 mins or less' },
    { icon: Headphones, title: '24/7 Support', desc: 'Always here to help you' },
    { icon: Shield, title: 'Secure Payment', desc: '100% secure transactions' },
    { icon: Smartphone, title: 'Easy Ordering', desc: 'Order with just a few taps' },
  ];

  const socialLinks = [
    { icon: Facebook, href: '#', label: 'Facebook' },
    { icon: Twitter, href: '#', label: 'Twitter' },
    { icon: Instagram, href: '#', label: 'Instagram' },
    { icon: Youtube, href: '#', label: 'YouTube' },
  ];

  const contactInfo = [
    { icon: MapPin, text: '123 Food Street, Bangalore, KA 560001' },
    { icon: Mail, text: 'support@fooddelivery.com' },
    { icon: Phone, text: '+91 1800-123-456' },
  ];

  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="container-custom py-16 lg:py-20">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-12">
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-6" aria-label="Food Delivery Home">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary-500 to-secondary-500 flex items-center justify-center shadow-lg shadow-primary-500/25">
                <Truck className="w-7 h-7 text-white" />
              </div>
              <span className="font-display font-bold text-2xl text-white">Food<span className="text-primary-400">Delivery</span></span>
            </Link>
            <p className="text-gray-400 mb-6 max-w-xs leading-relaxed">
              Your favorite meals delivered fast. Discover the best restaurants in your city and enjoy delicious food at your doorstep.
            </p>
            <div className="flex gap-4">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  className="w-10 h-10 rounded-xl bg-gray-800 flex items-center justify-center text-gray-400 hover:text-white hover:bg-gray-700 transition-all duration-200"
                  aria-label={social.label}
                >
                  <social.icon className="w-5 h-5" />
                </a>
              ))}
            </div>
          </div>

          <div>
            <h3 className="font-display font-semibold text-white mb-4">Company</h3>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display font-semibold text-white mb-4">Support</h3>
            <ul className="space-y-3">
              {footerLinks.support.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display font-semibold text-white mb-4">Legal</h3>
            <ul className="space-y-3">
              {footerLinks.legal.map((link) => (
                <li key={link.label}>
                  <Link to={link.href} className="hover:text-white transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display font-semibold text-white mb-4">Contact Us</h3>
            <ul className="space-y-3">
              {contactInfo.map((item, index) => (
                <li key={index} className="flex items-start gap-3">
                  <item.icon className="w-5 h-5 text-primary-400 mt-0.5 flex-shrink-0" />
                  <span className="min-w-0 break-words text-sm">{item.text}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-16 pt-8 border-t border-gray-800">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-8">
              {features.map((feature, index) => (
                <div key={index} className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gray-800 flex items-center justify-center">
                    <feature.icon className="w-5 h-5 text-primary-400" />
                  </div>
                  <div>
                    <p className="font-medium text-white text-sm">{feature.title}</p>
                    <p className="text-xs text-gray-500">{feature.desc}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-center md:justify-end gap-4">
              <div className="flex items-center gap-2 bg-gray-800 rounded-xl px-4 py-2">
                <Smartphone className="w-5 h-5 text-primary-400" />
                <span className="text-sm font-medium text-white">Get the App</span>
              </div>
            </div>
          </div>

          <div className="mt-12 text-center">
            <p className="text-gray-500 text-sm">
              © {new Date().getFullYear()} Food Delivery. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
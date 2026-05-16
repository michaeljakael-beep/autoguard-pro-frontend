// src/pages/LandingPage.jsx
import React, { useState, useEffect } from 'react';
import { Users, Award } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';
import SocialIcons from './SocialIcons';

const LandingPage = () => {
  const navigate = useNavigate();

  const [showServicesModal, setShowServicesModal] = useState(false);
  const [showInfoModal, setShowInfoModal] = useState(false);
  const [showContactModal, setShowContactModal] = useState(false);
  const [modalPosition, setModalPosition] = useState({ top: 0, left: 0 });

  // Theme
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'light') {
      setIsDark(false);
      document.documentElement.classList.remove('dark');
    } else {
      setIsDark(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const closeAllModals = () => {
    setShowServicesModal(false);
    setShowInfoModal(false);
    setShowContactModal(false);
  };

  const openModalBelow = (e, setModalState) => {
    closeAllModals();
    const rect = e.currentTarget.getBoundingClientRect();
    setModalPosition({
      top: rect.bottom + 12,
      left: rect.left,
    });
    setModalState(true);
  };

  // Gallery Images
  const galleryImages = Array.from({ length: 30 }, (_, i) => ({
    id: i + 1,
    src: `/images/image${i + 1}.jpg`,
    alt: `Security Installation ${i + 1}`,
  }));

  return (
    <div className="min-h-screen bg-[#e6fafa] dark:bg-gray-950 text-gray-900 dark:text-gray-100 overflow-x-hidden">
      
      {/* ==================== TOP NAVIGATION ==================== */}
      <nav 
        className="sticky top-0 z-50 bg-[#e6fafa] dark:bg-gray-950 border-b border-emerald-200 dark:border-gray-800 shadow-sm"
        onMouseLeave={closeAllModals}
      >
        <div className="px-6 py-5 mx-auto max-w-7xl">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <img 
                src="/logo.png" 
                alt="Manson Security Logo" 
                className="w-auto h-16" 
              />
              <div>
                <h1 className="text-2xl font-bold tracking-tight text-emerald-800 dark:text-emerald-500">
                  MANSON SECURITY
                </h1>
                {/*
                <p className="text-sm text-emerald-700 dark:text-emerald-400">
                  Surveillance Systems
                </p>
                */}
              </div>
            </div>

            {/* Navigation */}
            <div className="items-center hidden gap-2 md:flex">
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-2.5 text-sm font-medium text-emerald-800 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-gray-800 rounded-xl transition-all"
              >
                HOME
              </button>

              <button
                onClick={(e) => openModalBelow(e, setShowServicesModal)}
                onMouseEnter={closeAllModals}
                className="px-6 py-2.5 text-sm font-medium text-emerald-800 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-gray-800 rounded-xl transition-all"
              >
                OUR SERVICES
              </button>

              <button
                onClick={(e) => openModalBelow(e, setShowInfoModal)}
                onMouseEnter={closeAllModals}
                className="px-6 py-2.5 text-sm font-medium text-emerald-800 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-gray-800 rounded-xl transition-all"
              >
                INFORMATION
              </button>

              <button
                onClick={(e) => openModalBelow(e, setShowContactModal)}
                onMouseEnter={closeAllModals}
                className="px-6 py-2.5 text-sm font-medium text-emerald-800 dark:text-emerald-400 hover:bg-emerald-100 dark:hover:bg-gray-800 rounded-xl transition-all"
              >
                CONTACT US
              </button>
            </div>

            {/* Right Side */}
            <div className="flex items-center gap-4">
              <button
                onClick={() => navigate('/Signup')}
                className="hidden md:block px-6 py-2.5 text-sm font-semibold bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl transition-all"
              >
                Sign Up
              </button>

              <ThemeToggle />
            </div>
          </div>
        </div>

        {/* ==================== MODALS ==================== */}
        {showServicesModal && (
          <div
            className="fixed bg-[#e6fafa] dark:bg-gray-900 shadow-2xl z-[100] rounded-2xl w-96 max-w-[90vw] border border-emerald-200 dark:border-gray-700"
            style={{ top: `${modalPosition.top}px`, left: `${modalPosition.left}px` }}
          >
            <div className="p-8">
              <h3 className="mb-6 text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                Available Security Solutions
              </h3>
              <div className="space-y-3">
                {[
                  "Unarmed Guard Services",
                  "Armed Guard Services",
                  "Surveillance Cameras Installation",
                  "CCTV Monitoring & Maintenance",
                  "Access Control Systems"
                ].map((service, index) => (
                  <div
                    key={index}
                    className="px-6 py-4 font-medium text-gray-800 transition-colors bg-white border dark:text-gray-200 dark:bg-gray-800 border-emerald-100 dark:border-gray-700 hover:bg-emerald-50 dark:hover:bg-gray-700 rounded-xl"
                  >
                    {service}
                  </div>
                ))}
              </div>
            </div>
            <div className="p-6 border-t border-emerald-200 dark:border-gray-700">
              <button
                onClick={() => setShowServicesModal(false)}
                className="w-full py-3 font-medium text-white transition-all bg-emerald-700 hover:bg-emerald-800 rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        )}

        {/* Information Modal */}
        {showInfoModal && (
          <div
            className="fixed bg-[#e6fafa] dark:bg-gray-900 shadow-2xl z-[100] rounded-2xl w-96 max-w-[90vw] border border-emerald-200 dark:border-gray-700"
            style={{ top: `${modalPosition.top}px`, left: `${modalPosition.left}px` }}
          >
            <div className="p-8">
              <h3 className="mb-6 text-2xl font-bold text-emerald-700 dark:text-emerald-400">
                About Manson Surveillance Systems
              </h3>
              <p className="leading-relaxed text-gray-700 dark:text-gray-300">
                Manson Surveillance Systems is a modern, secure, and easy-to-use security management platform designed specifically for Manson Security. 
                We provide comprehensive solutions with real-time tracking, digital reporting, staff advance management, and role-based access control.
              </p>
            </div>
            <div className="p-6 border-t border-emerald-200 dark:border-gray-700">
              <button
                onClick={() => setShowInfoModal(false)}
                className="w-full py-3 font-medium text-white transition-all bg-emerald-700 hover:bg-emerald-800 rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        )}

        {/* Contact Modal */}
        {showContactModal && (
          <div
            className="fixed bg-[#e6fafa] dark:bg-gray-900 shadow-2xl z-[100] rounded-2xl w-96 max-w-[90vw] border border-emerald-200 dark:border-gray-700"
            style={{ top: `${modalPosition.top}px`, left: `${modalPosition.left}px` }}
          >
            <div className="p-8">
              <h3 className="mb-6 text-2xl font-bold text-center text-emerald-700 dark:text-emerald-400">
                Contact Us
              </h3>
              <div className="space-y-8 text-gray-700 dark:text-gray-300">
                <div>
                  <p className="mb-1 font-medium text-emerald-700 dark:text-emerald-400">Email</p>
                  <a href="mailto:info@Mansonsurv.co.ke" className="text-emerald-700 dark:text-emerald-400 hover:underline">
                    info@Mansonsurv.co.ke
                    mansonsurv@gmail.com
                  </a>
                </div>
                <div>
                  <p className="mb-1 font-medium text-emerald-700 dark:text-emerald-400">Phone</p>
                  <p className="text-emerald-700 dark:text-emerald-400">
                    +254 72269 2597 | +254 728351823
                  </p>
                </div>
                <div>
                  <p className="mb-1 font-medium text-emerald-700 dark:text-emerald-400">Office Location</p>
                  <p>Ndemi Road, Near UDA Headquarters, Nairobi</p>
                </div>
              </div>
            </div>
            <div className="p-6 border-t border-emerald-200 dark:border-gray-700">
              <button
                onClick={() => setShowContactModal(false)}
                className="w-full py-3 font-medium text-white transition-all bg-emerald-700 hover:bg-emerald-800 rounded-xl"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </nav>

      {/* ==================== ROLE ZONES SECTION ==================== */}
      <section className="py-24 bg-[#e6fafa] dark:bg-gray-950">
        <div className="px-6 mx-auto max-w-7xl">
          <div className="mb-16 text-center">
            <h2 className="mb-4 text-5xl font-bold text-emerald-700 dark:text-emerald-500">
              Digital Self Gateway
            </h2>
            <p className="max-w-2xl mx-auto text-lg text-emerald-600 dark:text-emerald-400">
              Select your designated zone based on your role for secure and tailored access
            </p>
          </div>

          <div className="grid max-w-5xl gap-8 mx-auto md:grid-cols-3">
            <div
              onClick={() => navigate('/login')}
              className="p-10 text-center transition-all duration-300 bg-white border cursor-pointer dark:bg-gray-900 group rounded-3xl hover:shadow-2xl border-emerald-100 dark:border-emerald-800 hover:border-emerald-500"
            >
              <div className="flex items-center justify-center w-20 h-20 mx-auto mb-6 transition-transform bg-emerald-100 dark:bg-emerald-900/50 rounded-2xl group-hover:scale-110">
                <span className="text-[36px] leading-none" role="img" aria-label="police officer">👮</span>
              </div>
              <h3 className="text-2xl font-semibold text-emerald-700 dark:text-emerald-400">Guard Zone</h3>
            </div>

            <div
              onClick={() => navigate('/staff-login')}
              className="p-10 text-center transition-all duration-300 bg-white border cursor-pointer dark:bg-gray-900 group rounded-3xl hover:shadow-2xl border-amber-100 dark:border-amber-800 hover:border-amber-500"
            >
              <div className="flex items-center justify-center w-20 h-20 mx-auto mb-6 transition-transform bg-amber-100 dark:bg-amber-900/50 rounded-2xl group-hover:scale-110">
                <Users className="w-11 h-11 text-amber-600" />
              </div>
              <h3 className="text-2xl font-semibold text-amber-600">Staff Zone</h3>
            </div>

            <div
              onClick={() => navigate('/management-login')}
              className="p-10 text-center transition-all duration-300 bg-white border border-red-100 cursor-pointer dark:bg-gray-900 group rounded-3xl hover:shadow-2xl dark:border-red-800 hover:border-red-500"
            >
              <div className="flex items-center justify-center w-20 h-20 mx-auto mb-6 transition-transform bg-red-100 dark:bg-red-900/50 rounded-2xl group-hover:scale-110">
                <Award className="text-red-600 w-11 h-11" />
              </div>
              <h3 className="text-2xl font-semibold text-red-600">Management Zone</h3>
            </div>
          </div>
        </div>
      </section>

{/* ==================== GALLERY ==================== */}
      {/*
      <section className="bg-[#e4fffa] py-10 border-t border-b border-emerald-200">
        <div className="px-6 mx-auto max-w-7xl">
          <div className="mb-8 text-center">
            <h2 className="text-3xl font-bold text-emerald-700">Our Projects & Installations</h2>
            <p className="mt-1 text-emerald-600">Recent security installations across Kenya</p>
          </div>

          <div className="overflow-hidden" style={{ height: '340px' }}>
            <div className="flex h-full gap-6 animate-scroll whitespace-nowrap">
              {galleryImages.concat(galleryImages).map((image, index) => (
                <div
                  key={index}
                  className="shrink-0 w-80 h-full overflow-hidden rounded-2xl shadow-xl hover:scale-[1.03] transition-transform duration-500"
                >
                  <img
                    src={image.src}
                    alt={image.alt}
                    className="object-cover object-center w-full h-full"
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
      */}

      {/* ==================== FOOTER ==================== */}
      <footer className="py-16 bg-[#e6fafa] dark:bg-gray-950 border-t border-emerald-200 dark:border-gray-800">
        <div className="px-6 mx-auto max-w-7xl">
          <div className="grid gap-10 mb-12 md:grid-cols-3">
            <div>
              <h3 className="mb-4 font-semibold text-emerald-700 dark:text-emerald-400">Why Choose Us?</h3>
              <ul className="space-y-2 text-sm text-gray-700 dark:text-gray-400">
                <li>Real-time GPS tracking of guards</li>
                <li>Digital daily activity reports</li>
                <li>Staff advance management system</li>
                <li>Secure role-based access control</li>
              </ul>
            </div>

            <div>
              <h3 className="mb-4 font-semibold text-emerald-700 dark:text-emerald-400">Our Location</h3>
              <p className="text-sm text-gray-700 dark:text-gray-400">
                Ndemi Road, Near UDA Headquarters<br />
                Karen, Nairobi, Kenya
              </p>
            </div>

            <div>
              <h3 className="mb-4 font-semibold text-emerald-700 dark:text-emerald-400">Our Policy</h3>
              <p className="text-sm text-gray-700 dark:text-gray-400">
                Professional, reliable, and ethical security services with confidentiality and quality at the core.
              </p>
            </div>
          </div>

          <div className="flex flex-col items-center gap-6 pt-10 border-t border-emerald-200 dark:border-gray-800">
            <SocialIcons />
            <p className="text-sm text-emerald-700 dark:text-emerald-400">
              © {new Date().getFullYear()} Manson Surveillance Security Limited. All Rights Reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default LandingPage;
import React, { useState, useEffect } from "react";
import { Menu, X, Calendar, MessageSquare, Phone, Upload, Camera, Lock, ShieldCheck } from "lucide-react";
import Logo from "./Logo";

interface HeaderProps {
  onNavigate: (sectionId: string) => void;
  activeSection: string;
  customLogoSrc?: string | null;
  onOpenLogoModal?: () => void;
  isAdmin?: boolean;
  onOpenAdminLogin?: () => void;
}

export default function Header({
  onNavigate,
  activeSection,
  customLogoSrc,
  onOpenLogoModal,
  isAdmin = false,
  onOpenAdminLogin,
}: HeaderProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // Monitor scrolling to add background blur/shadow for a highly premium, floating look
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 50) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const navItems = [
    { id: "home", label: "Início" },
    { id: "cabanas", label: "Nossas Acomodações" },
    { id: "experiencias", label: "Momentos Únicos" },
    { id: "reserva", label: "Disponibilidade" },
    { id: "localizacao", label: "Localização" },
    { id: "whatsapp", label: "WhatsApp" },
    { id: "faq", label: "Perguntas Frequentes" },
  ];

  const handleNavItemClick = (id: string) => {
    if (id === "whatsapp") {
      window.open(
        "https://wa.me/5567991330660?text=Ol%C3%A1!%20Gostaria%20de%20mais%20informa%C3%A7%C3%B5es%20sobre%20reservas%20no%20Baruchy%20Chal%C3%A9s.",
        "_blank"
      );
      setIsOpen(false);
      return;
    }
    onNavigate(id);
    setIsOpen(false);
  };

  return (
    <header
      className={`fixed top-0 left-0 w-full z-50 transition-all duration-500 ${
        isScrolled
          ? "bg-black/85 backdrop-blur-md border-b border-amber-950/20 py-2 shadow-lg"
          : "bg-gradient-to-b from-black/70 to-transparent py-4"
      }`}
      id="main-header"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo Brand area */}
          <div className="flex items-center gap-3">
            <div
              className="flex items-center cursor-pointer group"
              onClick={() => handleNavItemClick("home")}
              id="brand-logo-trigger"
            >
              {customLogoSrc ? (
                <div className="h-[62px] w-[62px] rounded-full bg-black/90 border border-[#e27826]/40 p-2 flex items-center justify-center relative group shadow-2xl shrink-0 mr-3">
                  <img
                    src={customLogoSrc}
                    alt="Baruchy Chalés Logo"
                    className="w-[90%] h-[90%] max-w-full max-h-full object-contain filter drop-shadow-md group-hover:scale-105 transition-transform"
                  />
                </div>
              ) : (
                <>
                  <Logo
                    size="md"
                    showText={false}
                    withCircle={true}
                    customLogoSrc={customLogoSrc}
                    className="mr-3 group-hover:scale-105 transition-transform"
                  />
                  <div className="flex flex-col">
                    <span className="font-sans text-xl font-bold tracking-widest text-[#e27826] leading-none">
                      BARUCHY
                    </span>
                    <span className="font-sans text-[11px] tracking-[0.25em] text-gray-300 font-light mt-1">
                      CHALÉS
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* Change Logo Button - Admin Only */}
            {isAdmin && onOpenLogoModal && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenLogoModal();
                }}
                className="bg-[#e27826]/10 hover:bg-[#e27826] text-[#e27826] hover:text-white text-[11px] font-bold px-2.5 py-1.5 rounded-xl border border-[#e27826]/30 transition-all cursor-pointer flex items-center gap-1.5 shadow-md shrink-0"
                title="Alterar/Mudar a imagem do Logo do Baruchy Chalés"
              >
                <Camera size={13} />
                <span className="hidden sm:inline">Mudar Logo</span>
              </button>
            )}
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-6" id="desktop-nav">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => handleNavItemClick(item.id)}
                className={`text-sm font-medium tracking-wide transition-colors relative py-1 cursor-pointer ${
                  activeSection === item.id
                    ? "text-[#e27826]"
                    : "text-gray-300 hover:text-[#e27826]"
                }`}
              >
                {item.label}
                {activeSection === item.id && (
                  <span className="absolute bottom-0 left-0 w-full h-[2px] bg-[#e27826] rounded-full" />
                )}
              </button>
            ))}

            {/* Quick Action Book Button */}
            <button
              onClick={() => handleNavItemClick("reserva")}
              className="ml-2 px-5 py-2.5 bg-[#e27826] hover:bg-[#c9621b] text-white text-xs font-semibold uppercase tracking-widest rounded transition-all duration-300 shadow-md hover:shadow-orange-950/30 flex items-center gap-2 cursor-pointer"
            >
              <Calendar size="14" />
              Reservar
            </button>

            {/* Admin Login Button */}
            {!isAdmin && onOpenAdminLogin && (
              <button
                type="button"
                onClick={onOpenAdminLogin}
                className="text-zinc-500 hover:text-amber-400 p-2 rounded-lg hover:bg-white/5 transition-all cursor-pointer"
                title="Área do Administrador (Painel Admin)"
                aria-label="Área Admin"
              >
                <Lock size={15} />
              </button>
            )}
          </nav>

          {/* Mobile hamburger menu button */}
          <div className="lg:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-300 hover:text-[#e27826] p-2 focus:outline-none cursor-pointer"
              aria-label="Menu principal"
              id="mobile-menu-toggle"
            >
              {isOpen ? <X size={26} /> : <Menu size={26} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <div
        className={`lg:hidden fixed inset-x-0 top-18 bg-black/95 backdrop-blur-lg border-b border-amber-950/20 transition-all duration-300 ease-in-out ${
          isOpen ? "opacity-100 translate-y-0" : "opacity-0 -translate-y-4 pointer-events-none"
        }`}
        id="mobile-nav-drawer"
      >
        <div className="px-4 pt-4 pb-6 space-y-2 shadow-2xl">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavItemClick(item.id)}
              className={`block w-full text-left px-4 py-3 rounded text-base font-medium tracking-wide transition-all cursor-pointer ${
                activeSection === item.id
                  ? "bg-[#e27826]/10 text-[#e27826] pl-6 border-l-2 border-[#e27826]"
                  : "text-gray-300 hover:bg-white/5 hover:text-[#e27826]"
              }`}
            >
              {item.label}
            </button>
          ))}
          <div className="pt-4 border-t border-white/10 px-4 flex flex-col gap-3">
            <button
              onClick={() => handleNavItemClick("reserva")}
              className="w-full py-3 bg-[#e27826] hover:bg-[#c9621b] text-white text-center text-sm font-semibold uppercase tracking-widest rounded transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Calendar size="16" />
              Simular Reserva
            </button>
            <a
              href="https://wa.me/5567991330660?text=Olá! Gostaria de saber mais sobre as reservas do Baruchy Chalés."
              target="_blank"
              rel="noopener noreferrer"
              className="w-full py-3 bg-zinc-900 border border-zinc-800 text-gray-300 text-center text-sm font-semibold uppercase tracking-widest rounded transition-all duration-300 flex items-center justify-center gap-2 cursor-pointer"
            >
              <Phone size="16" className="text-green-500" />
              WhatsApp Direto
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}

import React from "react";
import { Instagram, Facebook, Mail, Phone, MapPin, ExternalLink, Calendar, Camera, Lock } from "lucide-react";
import Logo from "./Logo";

interface FooterProps {
  onNavigate: (sectionId: string) => void;
  customLogoSrc?: string | null;
  onOpenLogoModal?: () => void;
  isAdmin?: boolean;
  onOpenAdminLogin?: () => void;
}

export default function Footer({
  onNavigate,
  customLogoSrc,
  onOpenLogoModal,
  isAdmin = false,
  onOpenAdminLogin,
}: FooterProps) {
  const currentYear = new Date().getFullYear();

  const quickLinks = [
    { id: "home", label: "Início" },
    { id: "cabanas", label: "Nossas Acomodações" },
    { id: "experiencias", label: "Momentos Únicos" },
    { id: "reserva", label: "Disponibilidade" },
    { id: "localizacao", label: "Localização" },
    { id: "faq", label: "Perguntas Frequentes" },
  ];

  return (
    <footer className="bg-[#050505] border-t border-amber-950/10 text-gray-400 font-sans pt-16 pb-8" id="main-footer">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 mb-12">
          {/* Column 1: Brand & Bio */}
          <div className="lg:col-span-5 flex flex-col space-y-5">
            <div className="flex items-center gap-3">
              <div className="flex items-center cursor-pointer group" onClick={() => onNavigate("home")} id="footer-logo-trigger">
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
                      className="mr-3 group-hover:rotate-3 transition-transform"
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
                  <span>Mudar Logo</span>
                </button>
              )}
            </div>
            <p className="text-xs sm:text-sm text-gray-400 font-light leading-relaxed max-w-sm text-justify">
              Um refúgio de sofisticação e exclusividade no Distrito de Camisão, MS. Nossos
              chalés foram planejados para proporcionar experiências inesquecíveis em total harmonia com a natureza exuberante.
            </p>
            {/* Social Icons */}
            <div className="flex items-center space-x-3 pt-2">
              <a
                href="https://www.instagram.com/baruchychales"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-white/5 border border-white/5 hover:border-[#e27826]/40 hover:bg-[#e27826]/10 text-gray-400 hover:text-[#e27826] flex items-center justify-center transition-all cursor-pointer"
                aria-label="Siga-nos no Instagram @baruchychales"
              >
                <Instagram size={18} />
              </a>
              <a
                href="https://www.facebook.com/share/1NmTLHPc9J/?mibextid=wwXIfr"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-white/5 border border-white/5 hover:border-[#e27826]/40 hover:bg-[#e27826]/10 text-gray-400 hover:text-[#e27826] flex items-center justify-center transition-all cursor-pointer"
                aria-label="Siga-nos no Facebook Baruchy Chalés"
              >
                <Facebook size={18} />
              </a>
              <a
                href="https://wa.me/5567991330660"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-white/5 border border-white/5 hover:border-[#e27826]/40 hover:bg-[#e27826]/10 text-gray-400 hover:text-[#e27826] flex items-center justify-center transition-all cursor-pointer"
                aria-label="Fale conosco no WhatsApp"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.297-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.372-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372s-1.04 1.016-1.04 2.479 1.065 2.876 1.213 3.074c.149.198 2.095 3.2 5.076 4.487.709.306 1.263.489 1.694.626.712.226 1.36.194 1.872.118.571-.085 1.758-.719 2.006-1.413.248-.695.248-1.29.173-1.414z"/>
                </svg>
              </a>
              <a
                href="https://www.google.com/maps/place/Baruchy+Chal%C3%A9s/@-20.4905017,-55.6186051,816m/data=!3m2!1e3!4b1!4m6!3m5!1s0x947df1007efb930b:0xebc95cc617b12650!8m2!3d-20.4905017!4d-55.6160302!16s%2Fg%2F11ysg_qdwb?entry=ttu&g_ep=EgoyMDI2MDcxOS4wIKXMDSoASAFQAw%3D%3D"
                target="_blank"
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-white/5 border border-white/5 hover:border-[#e27826]/40 hover:bg-[#e27826]/10 text-gray-400 hover:text-[#e27826] flex items-center justify-center transition-all cursor-pointer"
                aria-label="Ver localização no Google Maps"
              >
                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                  <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 15.987 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Column 2: Quick links */}
          <div className="lg:col-span-3 flex flex-col space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-white border-l-2 border-[#e27826] pl-3">
              Links Rápidos
            </h4>
            <ul className="space-y-2 text-sm font-light">
              {quickLinks.map((link) => (
                <li key={link.id}>
                  <button
                    onClick={() => onNavigate(link.id)}
                    className="hover:text-[#e27826] transition-colors text-left cursor-pointer flex items-center gap-1.5"
                  >
                    <span>{link.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Contact Infos */}
          <div className="lg:col-span-4 flex flex-col space-y-4">
            <h4 className="text-xs font-bold uppercase tracking-widest text-white border-l-2 border-[#e27826] pl-3">
              Contato & Reservas
            </h4>
            <ul className="space-y-4 text-xs sm:text-sm font-light">
              <li className="flex items-start gap-3">
                <MapPin size={18} className="text-[#e27826] shrink-0 mt-0.5" />
                <span>
                  Distrito de Camisão - Aquidauana, MS, Brasil.
                  <br />
                  <span className="text-[11px] text-gray-500 font-light">
                    O endereço exato será enviado na confirmação da reserva.
                  </span>
                </span>
              </li>
              <li className="flex items-center gap-3">
                <Phone size={18} className="text-[#e27826] shrink-0" />
                <a
                  href="https://wa.me/5567991330660"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#e27826] transition-colors"
                >
                  +55 (67) 99133-0660
                </a>
              </li>
              <li className="flex items-center gap-3">
                <Mail size={18} className="text-[#e27826] shrink-0" />
                <a href="mailto:baruchychales@gmail.com" className="hover:text-[#e27826] transition-colors">
                  baruchychales@gmail.com
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Legal & Final footer line */}
        <div className="border-t border-white/5 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-500">
          <p id="copyright-text">
            &copy; {currentYear} Baruchy Chalés. Todos os direitos reservados.
          </p>
          <div className="flex items-center gap-4">
            <p className="flex items-center gap-1 font-light">
              Desenvolvido no Distrito de Camisão, MS, Brasil 🌄
            </p>
            {!isAdmin && onOpenAdminLogin && (
              <button
                type="button"
                onClick={onOpenAdminLogin}
                className="text-zinc-500 hover:text-amber-400 text-[11px] flex items-center gap-1.5 px-2.5 py-1 rounded bg-white/5 border border-white/10 hover:border-amber-500/40 transition-all cursor-pointer"
                title="Acessar o Painel de Administração"
              >
                <Lock size={12} />
                <span>Área Admin</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}

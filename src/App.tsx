import React, { useState, useEffect } from "react";
import {
  Compass,
  MapPin,
  Star,
  Flame,
  Coffee,
  Check,
  ChevronDown,
  ChevronUp,
  Mail,
  Phone,
  Send,
  Loader2,
  AlertTriangle,
  CheckCircle2,
  Heart,
  UtensilsCrossed,
  Trees,
  ExternalLink,
  Home,
  Mountain,
  PawPrint,
  Camera,
  Upload,
  ShieldCheck,
  Lock,
} from "lucide-react";
import Header from "./components/Header";
import ChaleCard from "./components/ChaleCard";
import BookingSimulator from "./components/BookingSimulator";
import AiConcierge from "./components/AiConcierge";
import Footer from "./components/Footer";
import Logo from "./components/Logo";
import ExperienceImageModal from "./components/ExperienceImageModal";
import HeroImageModal from "./components/HeroImageModal";
import LogoImageModal from "./components/LogoImageModal";
import AdminLoginModal from "./components/AdminLoginModal";
const baruchyHero = "/images/baruchy_hero_1784462699788.jpg";
import { CHALES, EXPERIENCES, FAQS, ExperienceItem } from "./data";
import { saveImagesToDB, loadImagesFromDB } from "./lib/imageStorage";

export default function App() {
  const [activeSection, setActiveSection] = useState("home");
  const [selectedChaleId, setSelectedChaleId] = useState("master");

  // Admin Mode Access Control
  const [isAdmin, setIsAdmin] = useState<boolean>(
    () => localStorage.getItem("baruchy_is_admin") === "true"
  );
  const [isAdminLoginOpen, setIsAdminLoginOpen] = useState(false);

  // Custom Logo State & Modal
  const [customLogoImage, setCustomLogoImage] = useState<string | null>(
    () => localStorage.getItem("baruchy_custom_logo_image") || null
  );
  const [isLogoModalOpen, setIsLogoModalOpen] = useState(false);

  // Dynamic Hero Background Image
  const [heroImage, setHeroImage] = useState<string>(
    () => localStorage.getItem("baruchy_custom_hero_image") || baruchyHero
  );
  const [isHeroModalOpen, setIsHeroModalOpen] = useState(false);

  // Dynamic Experiences State
  const [experiences, setExperiences] = useState<ExperienceItem[]>(() => {
    return EXPERIENCES.map((exp) => {
      const stored = localStorage.getItem(`baruchy_custom_experience_${exp.id}`);
      if (stored) {
        return { ...exp, image: stored };
      }
      return exp;
    });
  });
  const [isExpModalOpen, setIsExpModalOpen] = useState(false);
  const [selectedExpModalId, setSelectedExpModalId] = useState<string>("fire_pit");

  // Dynamic chales state with custom persistent images
  const [chales, setChales] = useState(() => {
    return CHALES.map((chale) => {
      const stored = localStorage.getItem(`baruchy_custom_images_${chale.id}`);
      if (stored) {
        try {
          const customImages: string[] = JSON.parse(stored);
          if (customImages.length > 0) {
            return {
              ...chale,
              mainImage: customImages[0],
              galleryImages: customImages.slice(1),
            };
          }
        } catch (e) {}
      }
      return chale;
    });
  });

  // Asynchronous persistent load from Server API & IndexedDB on startup
  useEffect(() => {
    let serverLoaded = false;
    // 1. Fetch persistent site images from backend API
    fetch("/api/site-images")
      .then((res) => res.json())
      .then((data) => {
        if (!data) return;
        serverLoaded = true;
        if (data.logo !== undefined) {
          setCustomLogoImage(data.logo);
        }
        if (data.hero) {
          setHeroImage(data.hero);
        }
        if (data.experiences && typeof data.experiences === "object" && Object.keys(data.experiences).length > 0) {
          setExperiences((prev) =>
            prev.map((e) =>
              data.experiences[e.id] ? { ...e, image: data.experiences[e.id] } : e
            )
          );
        }
        if (data.chales && typeof data.chales === "object" && Object.keys(data.chales).length > 0) {
          setChales((prev) =>
            prev.map((c) => {
              const customImages = data.chales[c.id];
              if (Array.isArray(customImages) && customImages.length > 0) {
                return {
                  ...c,
                  mainImage: customImages[0],
                  galleryImages: customImages.slice(1),
                };
              }
              return c;
            })
          );
        }
      })
      .catch((err) => {
        console.error("Erro ao carregar imagens do servidor:", err);
      })
      .finally(() => {
        if (!serverLoaded) {
          // Fallback to IndexedDB only if server didn't load
          loadImagesFromDB<string>("baruchy_custom_logo_image").then((savedLogo) => {
            if (savedLogo && typeof savedLogo === "string" && savedLogo.trim() !== "") {
              setCustomLogoImage(savedLogo);
            }
          });
          loadImagesFromDB<string>("baruchy_custom_hero_image").then((savedHero) => {
            if (savedHero && typeof savedHero === "string") {
              setHeroImage(savedHero);
            }
          });
          EXPERIENCES.forEach(async (exp) => {
            const savedExp = await loadImagesFromDB<string>(`baruchy_custom_experience_${exp.id}`);
            if (savedExp && typeof savedExp === "string") {
              setExperiences((prev) =>
                prev.map((e) => (e.id === exp.id ? { ...e, image: savedExp } : e))
              );
            }
          });
          CHALES.forEach(async (chale) => {
            const savedImages = await loadImagesFromDB<string[]>(`baruchy_custom_images_${chale.id}`);
            if (savedImages && Array.isArray(savedImages) && savedImages.length > 0) {
              setChales((prev) =>
                prev.map((c) => {
                  if (c.id === chale.id) {
                    return {
                      ...c,
                      mainImage: savedImages[0],
                      galleryImages: savedImages.slice(1),
                    };
                  }
                  return c;
                })
              );
            }
          });
        }
      });

    // Event listener for image updates from AdminPanel or Modals
    const handleChaleImagesUpdated = (event: any) => {
      const { chaleId, newImages } = event.detail || {};
      if (chaleId && Array.isArray(newImages)) {
        setChales((prev) =>
          prev.map((c) => {
            if (c.id === chaleId) {
              return {
                ...c,
                mainImage: newImages[0] || c.mainImage,
                galleryImages: newImages.slice(1),
              };
            }
            return c;
          })
        );
      }
    };

    const handleExperienceImageUpdated = (event: any) => {
      const { expId, newUrl } = event.detail || {};
      if (expId && newUrl) {
        setExperiences((prev) =>
          prev.map((e) => (e.id === expId ? { ...e, image: newUrl } : e))
        );
      }
    };

    (window as any).__openHeroModal = () => setIsHeroModalOpen(true);
    (window as any).__openExpModal = (expId?: string) => {
      if (expId) setSelectedExpModalId(expId);
      setIsExpModalOpen(true);
    };

    const handleOpenHero = () => setIsHeroModalOpen(true);
    const handleOpenExp = (e: any) => {
      if (e.detail?.expId) setSelectedExpModalId(e.detail.expId);
      setIsExpModalOpen(true);
    };

    window.addEventListener("open_hero_modal", handleOpenHero);
    window.addEventListener("open_exp_modal", handleOpenExp);
    window.addEventListener("chale_images_updated", handleChaleImagesUpdated);
    window.addEventListener("experience_image_updated", handleExperienceImageUpdated);

    return () => {
      window.removeEventListener("open_hero_modal", handleOpenHero);
      window.removeEventListener("open_exp_modal", handleOpenExp);
      window.removeEventListener("chale_images_updated", handleChaleImagesUpdated);
      window.removeEventListener("experience_image_updated", handleExperienceImageUpdated);
    };
  }, []);

  const handleSaveLogoImage = (newUrl: string | null) => {
    setCustomLogoImage(newUrl);
    fetch("/api/site-images", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ logo: newUrl }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.siteImages?.logo !== undefined) {
          const finalUrl = data.siteImages.logo;
          setCustomLogoImage(finalUrl);
          if (finalUrl) {
            saveImagesToDB("baruchy_custom_logo_image", finalUrl);
          } else {
            localStorage.removeItem("baruchy_custom_logo_image");
            saveImagesToDB("baruchy_custom_logo_image", "");
          }
        }
      })
      .catch((err) => console.error("Error saving logo image to server:", err));
  };

  const handleSaveHeroImage = (newUrl: string) => {
    setHeroImage(newUrl);
    fetch("/api/site-images", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hero: newUrl }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.siteImages?.hero) {
          const finalUrl = data.siteImages.hero;
          setHeroImage(finalUrl);
          saveImagesToDB("baruchy_custom_hero_image", finalUrl);
        }
      })
      .catch((err) => console.error("Error saving hero image to server:", err));
  };

  const handleSaveExperienceImage = (expId: string, newUrl: string) => {
    setExperiences((prev) =>
      prev.map((e) => (e.id === expId ? { ...e, image: newUrl } : e))
    );
    fetch("/api/site-images", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ experiences: { [expId]: newUrl } }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.siteImages?.experiences?.[expId]) {
          const finalUrl = data.siteImages.experiences[expId];
          setExperiences((prev) =>
            prev.map((e) => (e.id === expId ? { ...e, image: finalUrl } : e))
          );
          saveImagesToDB(`baruchy_custom_experience_${expId}`, finalUrl);
        }
      })
      .catch((err) => console.error("Error saving experience image to server:", err));
  };

  const handleSaveChaleImages = (chaleId: string, newImages: string[]) => {
    setChales((prev) =>
      prev.map((c) => {
        if (c.id === chaleId) {
          return {
            ...c,
            mainImage: newImages[0] || c.mainImage,
            galleryImages: newImages.slice(1),
          };
        }
        return c;
      })
    );
    fetch("/api/site-images", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chales: { [chaleId]: newImages } }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.siteImages?.chales?.[chaleId]) {
          const finalImages = data.siteImages.chales[chaleId];
          setChales((prev) =>
            prev.map((c) => {
              if (c.id === chaleId) {
                return {
                  ...c,
                  mainImage: finalImages[0] || c.mainImage,
                  galleryImages: finalImages.slice(1),
                };
              }
              return c;
            })
          );
          saveImagesToDB(`baruchy_custom_images_${chaleId}`, finalImages);
        }
      })
      .catch((err) => console.error("Error saving chale images to server:", err));
  };

  // Contact form state
  const [contactName, setContactName] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [contactSubject, setContactSubject] = useState("");
  const [contactMessage, setContactMessage] = useState("");
  const [contactLoading, setContactLoading] = useState(false);
  const [contactSuccess, setContactSuccess] = useState(false);
  const [contactError, setContactError] = useState("");

  // FAQ Accordion open index state
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);

  // Monitor scrolling to dynamically set activeSection in navbar
  useEffect(() => {
    const handleScroll = () => {
      const sections = ["home", "cabanas", "experiencias", "reserva", "concierge", "localizacao", "faq"];
      const scrollPosition = window.scrollY + 200;

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveSection(section);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleNavigate = (sectionId: string) => {
    setActiveSection(sectionId);
    const element = document.getElementById(sectionId);
    if (element) {
      const offset = 80; // height of sticky header
      const elementPosition = element.getBoundingClientRect().top + window.scrollY;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: "smooth",
      });
    }
  };

  const handleSelectChaleFromCard = (chaleId: string) => {
    setSelectedChaleId(chaleId);
    handleNavigate("reserva");
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setContactError("");

    if (!contactName.trim() || !contactEmail.trim() || !contactMessage.trim()) {
      setContactError("Nome, e-mail e mensagem são obrigatórios.");
      return;
    }

    setContactLoading(true);

    try {
      const response = await fetch("/api/contacts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: contactName,
          email: contactEmail,
          phone: contactPhone,
          subject: contactSubject || "Mensagem do Site",
          message: contactMessage,
        }),
      });

      if (!response.ok) {
        throw new Error("Erro ao registrar a mensagem no servidor.");
      }

      setContactSuccess(true);
      // reset form
      setContactName("");
      setContactEmail("");
      setContactPhone("");
      setContactSubject("");
      setContactMessage("");
    } catch (err: any) {
      console.error(err);
      setContactError("Ocorreu um problema ao enviar sua mensagem. Por favor, tente novamente.");
    } finally {
      setContactLoading(false);
    }
  };

  return (
    <div className="bg-[#050505] min-h-screen text-gray-200 selection:bg-[#e27826] selection:text-white relative" id="main-container">
      {/* Top Admin Banner */}
      {isAdmin && (
        <div className="fixed top-0 inset-x-0 z-[60] bg-gradient-to-r from-amber-950/95 via-amber-900/95 to-amber-950/95 backdrop-blur-md text-white text-xs font-medium py-2 px-4 border-b border-amber-500/40 flex items-center justify-between shadow-2xl animate-fade-in">
          <div className="flex items-center gap-2 max-w-2xl">
            <ShieldCheck size={18} className="text-amber-400 shrink-0 animate-pulse" />
            <span className="text-amber-100 leading-tight">
              <strong>Modo Administrador Ativo:</strong> Botões de alteração de logo, fotos das acomodações e capa estão visíveis.
            </span>
          </div>
          <button
            type="button"
            onClick={() => {
              setIsAdmin(false);
              localStorage.removeItem("baruchy_is_admin");
            }}
            className="bg-black/60 hover:bg-black/90 text-amber-200 hover:text-white px-3 py-1.5 rounded-xl border border-amber-500/40 transition-all text-[11px] font-bold cursor-pointer flex items-center gap-1.5 shrink-0 ml-2"
            title="Sair do modo admin para visualizar o site como um cliente visitante"
          >
            <Lock size={12} />
            <span>Sair do Modo Admin (Ver como Cliente)</span>
          </button>
        </div>
      )}

      {/* 1. STICKY BRAND HEADER */}
      <Header
        onNavigate={handleNavigate}
        activeSection={activeSection}
        customLogoSrc={customLogoImage}
        onOpenLogoModal={() => setIsLogoModalOpen(true)}
        isAdmin={isAdmin}
        onOpenAdminLogin={() => setIsAdminLoginOpen(true)}
      />

      {/* 2. CINEMATIC FULL SCREEN HERO BANNER */}
      <section
        id="home"
        className="relative h-screen flex items-center justify-center overflow-hidden"
      >
        {/* Hero Background Image */}
        <div className="absolute inset-0 z-0">
          <img
            src={heroImage}
            alt="Baruchy Chalés - Vista da Montanha"
            className="w-full h-full object-cover brightness-[0.55] transition-all duration-700"
            referrerPolicy="no-referrer"
          />
          {/* Rich gradients to frame text and blend into dark layout */}
          <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-[#050505]/20 to-black/60 pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-[#050505] to-transparent pointer-events-none" />
        </div>

        {/* Floating Change Background Image Button - Admin Only */}
        {isAdmin && (
          <button
            type="button"
            onClick={() => setIsHeroModalOpen(true)}
            className="absolute top-20 right-4 sm:top-24 sm:right-8 bg-black/80 hover:bg-[#e27826] text-white text-xs font-bold px-4 py-2.5 rounded-2xl backdrop-blur-md border border-white/20 shadow-2xl flex items-center gap-2 transition-all duration-300 z-20 cursor-pointer group/btn"
            title="Alterar imagem de fundo da capa do site"
          >
            <Camera size={16} className="text-[#e27826] group-hover/btn:text-white transition-colors" />
            <span>Mudar Imagem de Fundo</span>
          </button>
        )}

        {/* Hero Text content */}
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center flex flex-col items-center">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/15 backdrop-blur-sm mb-6 animate-pulse-slow">
            <Compass size={14} className="text-[#e27826]" />
            <span className="text-[10px] sm:text-xs font-bold uppercase tracking-widest text-gray-300">
              DISTRITO DE CAMISÃO - MS
            </span>
          </div>

          <h1 className="font-serif text-5xl sm:text-7xl lg:text-8xl font-semibold tracking-tight text-[#e27826] mb-6 leading-tight">
            Baruchy <span className="text-white">Chalés</span>
          </h1>

          <p className="font-sans text-sm sm:text-lg lg:text-xl text-gray-300 max-w-2xl font-light tracking-wide leading-relaxed mb-10">
            Refúgios exclusivos e privativos para criarem momentos especiais
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <button
              onClick={() => handleNavigate("reserva")}
              className="px-8 py-4 bg-[#e27826] hover:bg-[#c9621b] text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-all duration-300 shadow-lg hover:shadow-orange-950/40 w-full sm:w-auto cursor-pointer"
            >
              Consultar Disponibilidade
            </button>
            <button
              onClick={() => handleNavigate("cabanas")}
              className="px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/15 hover:border-white/30 text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-all duration-300 backdrop-blur-sm w-full sm:w-auto cursor-pointer"
            >
              Conhecer as Cabanas
            </button>
            {isAdmin && (
              <button
                type="button"
                onClick={() => setIsHeroModalOpen(true)}
                className="px-6 py-4 bg-black/70 hover:bg-[#e27826] border border-white/20 hover:border-[#e27826] text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-all duration-300 backdrop-blur-md w-full sm:w-auto cursor-pointer flex items-center justify-center gap-2"
                title="Fazer upload de nova foto para a imagem de fundo"
              >
                <Upload size={15} className="text-[#e27826]" />
                <span>Mudar Fundo</span>
              </button>
            )}
          </div>
        </div>

        {/* Scroll helper down indicator */}
        <button
          onClick={() => handleNavigate("refugio")}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-gray-400 hover:text-[#e27826] transition-colors cursor-pointer animate-bounce flex flex-col items-center gap-1.5 z-10"
          id="hero-scroll-btn"
        >
          <span className="text-[10px] uppercase tracking-widest font-light text-gray-500">Descubra</span>
          <ChevronDown size={20} />
        </button>
      </section>

      {/* 3. INTRODUCTION SECTION ("O REFÚGIO") */}
      <section id="refugio" className="py-24 bg-[#050505] border-b border-amber-950/5 relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Col: Captivating copy */}
            <div className="lg:col-span-7 space-y-6">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#e27826] block">
                Conceito & Harmonia
              </span>
              <h2 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-white leading-tight">
                Um convite ao silêncio e ao reabastecimento.
              </h2>
              <p className="text-gray-300 text-sm sm:text-base font-light leading-relaxed text-justify">
                Situado no coração do Distrito de Camisão, o portal ecológico das maravilhas da região de Aquidauana, o{" "}
                <strong>Baruchy Chalés</strong> nasceu para ser um portal de desconexão da rotina e imersão
                nos encantos da natureza. Nossos chalés foram projetados individualmente para respeitar o
                ecossistema e oferecer a máxima privacidade e isolamento.
              </p>
              <p className="text-gray-400 text-sm font-light leading-relaxed text-justify">
                Aqui, cada manhã começa com a brisa fresca sobre os paredões de arenito e o canto livre dos
                pássaros silvestres. À tarde, o espetáculo dourado do pôr do sol colore os morros majestosos. E
                nas noites agradáveis de Camisão, o calor do fogo da lareira, acompanhado de uma
                hidromassagem aquecida e um bom vinho, criam a atmosfera romântica e acolhedora perfeita.
              </p>

              {/* Stat badges */}
              <div className="grid grid-cols-3 gap-4 pt-6 border-t border-white/5">
                <div className="text-center flex flex-col items-center justify-center">
                  <Home size={22} className="text-[#e27826] shrink-0 mb-1" />
                  <span className="font-serif text-2xl sm:text-3xl font-bold text-[#e27826]">2</span>
                  <span className="text-[10px] uppercase tracking-widest text-[#e27826] font-light block mt-1">
                    Chalés
                  </span>
                </div>
                <div className="text-center flex flex-col items-center justify-center">
                  <Mountain size={22} className="text-[#e27826] shrink-0 mb-1" />
                  <span className="font-serif text-2xl sm:text-3xl font-bold text-[#e27826]">Morro</span>
                  <span className="text-[10px] uppercase tracking-widest text-[#e27826] font-light block mt-1">
                    Santa Bárbara
                  </span>
                </div>
                <div className="text-center flex flex-col items-center justify-center">
                  <PawPrint size={22} className="text-[#e27826] shrink-0 mb-1" />
                  <span className="font-serif text-2xl sm:text-3xl font-bold text-[#e27826]">100%</span>
                  <span className="text-[10px] uppercase tracking-widest text-[#e27826] font-light block mt-1">
                    Pet Friendly
                  </span>
                </div>
              </div>
            </div>

            {/* Right Col: Brand Symbolism & Visuals */}
            <div className="lg:col-span-5 flex flex-col items-center justify-center">
              <div className="bg-[#0b0b0b] border border-amber-950/15 p-8 sm:p-10 rounded-3xl w-full max-w-sm text-center shadow-2xl relative group flex flex-col items-center">
                <div className="absolute inset-0 border border-[#e27826]/20 rounded-3xl m-3 pointer-events-none group-hover:scale-[1.02] transition-transform duration-500" />
                
                {/* Perfect Circle Logo Wrapper */}
                <div
                  className="w-44 h-44 sm:w-48 sm:h-48 rounded-full aspect-square border-2 border-[#e27826]/40 bg-black shadow-[0_0_30px_rgba(226,120,38,0.2)] flex items-center justify-center p-3 sm:p-4 mb-6 relative overflow-hidden shrink-0 group-hover:border-[#e27826] transition-all"
                  style={{
                    clipPath: "circle(50% at 50% 50%)",
                    WebkitClipPath: "circle(50% at 50% 50%)",
                  }}
                >
                  {customLogoImage ? (
                    <img
                      src={customLogoImage}
                      alt="Baruchy Chalés Logo"
                      className="w-full h-full object-contain filter drop-shadow-md rounded-full"
                      style={{
                        clipPath: "circle(50% at 50% 50%)",
                        WebkitClipPath: "circle(50% at 50% 50%)",
                      }}
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <Logo
                      size="lg"
                      showText={true}
                      withCircle={false}
                      className="w-full h-full"
                    />
                  )}
                </div>

                <h3 className="font-sans text-sm font-bold tracking-widest text-white uppercase mb-1">
                  Baruchy Chalés
                </h3>
                <span className="text-[10px] text-gray-500 tracking-[0.2em] font-light block mb-4">
                  Selo de Exclusividade
                </span>
                <p className="text-xs text-gray-400 font-light leading-relaxed">
                  "Baruchy" significa abençoado e próspero. Criamos este espaço para que sua passagem por aqui traga paz, harmonia e lembranças de puro encanto.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. AS CABANAS SECTION (CHALET CARDS) */}
      <section id="cabanas" className="py-24 bg-[#0a0a0a] relative border-b border-amber-950/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#e27826] block">
              Nossas Acomodações
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-white mt-2 mb-4">
              Escolha seu Refúgio Exclusivo
            </h2>
            <p className="text-gray-400 text-xs sm:text-sm font-light leading-relaxed">
              Duas propostas de hospedagem autônomas, projetadas meticulosamente para
              oferecer conforto, privacidade e vistas inigualáveis.
            </p>
          </div>

          <div className="space-y-12">
            {chales.map((chale) => (
              <ChaleCard
                key={chale.id}
                chale={chale}
                onSelectChale={handleSelectChaleFromCard}
                onSaveImages={handleSaveChaleImages}
                isAdmin={isAdmin}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 5. EXPERIÊNCIAS SECTION */}
      <section id="experiencias" className="py-24 bg-[#050505] relative border-b border-amber-950/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#e27826] block">
              Momentos Únicos
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-bold tracking-tight text-white mt-2 mb-4">
              Viva a Experiência Baruchy
            </h2>
            <p className="text-gray-400 text-xs sm:text-sm font-light leading-relaxed">
              Mais do que uma hospedagem, um refúgio para renovar as energias, reencontrar sua melhor versão com a pessoa amada.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8" id="experiences-grid">
            {experiences.map((exp) => (
              <div
                key={exp.id}
                className="bg-[#0e0e0e] border border-amber-950/10 rounded-2xl overflow-hidden shadow-xl group hover:border-[#e27826]/30 transition-all duration-300 flex flex-col sm:flex-row h-full relative"
              >
                {/* Image side */}
                <div className="w-full sm:w-2/5 h-72 sm:h-auto sm:min-h-full bg-zinc-900 overflow-hidden relative group/img shrink-0">
                  <img
                    src={exp.image}
                    alt={exp.title}
                    className="w-full h-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/30 sm:bg-gradient-to-t sm:from-black/60 sm:to-transparent" />
                  <div className="sm:hidden absolute inset-x-0 bottom-0 h-8 bg-gradient-to-t from-[#0e0e0e] to-transparent pointer-events-none" />
                  
                  {/* Floating Change Image Button on Image - Admin Only */}
                  {isAdmin && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedExpModalId(exp.id);
                        setIsExpModalOpen(true);
                      }}
                      className="absolute top-3 left-3 bg-black/80 hover:bg-[#e27826] text-white text-[11px] font-bold px-3 py-1.5 rounded-xl backdrop-blur-md border border-white/20 shadow-lg flex items-center gap-1.5 transition-all duration-300 z-10 cursor-pointer group/btn"
                      title={`Alterar foto da experiência "${exp.title}"`}
                    >
                      <Camera size={13} className="text-[#e27826] group-hover/btn:text-white transition-colors" />
                      <span>Mudar Foto</span>
                    </button>
                  )}
                </div>
                {/* Copy side */}
                <div className="p-6 sm:w-3/5 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] font-bold text-[#e27826] uppercase tracking-widest block mb-2">
                      {exp.category === "gastronomy" && "Gastronomia Artesanal"}
                      {exp.category === "romance" && "Momentos Românticos"}
                      {exp.category === "wellness" && "Bem-estar & Spa"}
                      {exp.category === "nature" && "Contato com a Natureza"}
                      {exp.category === "leisure" && "Lazer & Conforto"}
                      {exp.category === "pets" && "Somos Pet Friendly"}
                    </span>
                    <h3 className="font-sans text-base sm:text-lg font-bold text-white group-hover:text-[#e27826] transition-colors mb-2">
                      {exp.title}
                    </h3>
                    <p className="text-gray-400 text-xs sm:text-sm font-light leading-relaxed text-justify">
                      {exp.description}
                    </p>
                  </div>

                  {isAdmin && (
                    <div className="mt-4 pt-3 border-t border-zinc-800/60 flex items-center justify-end">
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedExpModalId(exp.id);
                          setIsExpModalOpen(true);
                        }}
                        className="text-xs text-[#e27826] hover:text-white font-bold flex items-center gap-1 bg-[#e27826]/10 hover:bg-[#e27826] px-3 py-1.5 rounded-lg border border-[#e27826]/30 transition-all cursor-pointer"
                      >
                        <Upload size={12} />
                        <span>Alterar Imagem</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. BOOKING ENGINE / SIMULATOR SECTION */}
      <section id="reserva" className="py-24 bg-[#0a0a0a] relative border-b border-amber-950/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <BookingSimulator
            selectedChaleId={selectedChaleId}
            onChaleChange={(chaleId) => setSelectedChaleId(chaleId)}
            isAdmin={isAdmin}
          />
        </div>
      </section>

      {/* 7. LOCALIZAÇÃO / COMO CHEGAR SECTION */}
      <section id="localizacao" className="py-24 bg-[#050505] relative border-b border-amber-950/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Guide information */}
            <div className="lg:col-span-5 space-y-6">
              <span className="text-[11px] font-bold uppercase tracking-widest text-[#e27826] block">
                Localização & Rotas
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white leading-tight">
                No Coração de Camisão - MS
              </h2>
              <p className="text-gray-300 text-sm font-light leading-relaxed text-justify">
                Nossas propriedades estao em uma zona rural preservada, a cerca de{" "}
                <strong>3 minutos (2,2 km)</strong> do centro do Distrito de Camisão, Mato Grosso do Sul.
                Isso garante aos nossos hóspedes o silêncio e privacidade absoluta da floresta nativa, sem abrir mão da proximidade de restaurantes típicos, passeios e trilhas locais.
              </p>

              <div className="space-y-4">
                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#e27826]/15 flex items-center justify-center text-[#e27826] shrink-0 mt-0.5">
                    <MapPin size={16} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Acesso Totalmente Viável</h4>
                    <p className="text-xs text-gray-400 font-light mt-1">
                      A estrada de acesso é pavimentada em asfalto, com um pequeno trecho final de cascalho (200 m dentro do condominio). Veículos convencionais chegam com total tranquilidade.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#e27826]/15 flex items-center justify-center text-[#e27826] shrink-0 mt-0.5">
                    <Compass size={16} />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white">Próximo aos Principais Pontos</h4>
                    <p className="text-xs text-gray-400 font-light mt-1">
                      Fácil acesso a atrações incríveis como o Morro do Paxixi (20 min), Rio Aquidauana (5 min) e a belíssima Estrada Parque de Piraputanga.
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4">
                <a
                  href="https://www.google.com/maps/place/Baruchy+Chal%C3%A9s/@-20.488131,-55.6303185,1632m/data=!3m1!1e3!4m10!1m2!2m1!1sbaruch+chales!3m6!1s0x947df1007efb930b:0xebc95cc617b12650!8m2!3d-20.4905017!4d-55.6160302!15sCg1iYXJ1Y2ggY2hhbGVzWg8iDWJhcnVjaCBjaGFsZXOSARhob2pmaWRheV9hcGFydG1lbnRfcmVudGFsYgFEQ2k5RFFVbFJRVU52WkVOb2RIbGpSamx2VDJ0c2VtUklhRTFqVjFVeVQwZHJVMVF6YUVobGhhazU0V1ZSR1UyTXpZeEFCdUFQQm9CQmdVR0V5VlhSdWg1c2Z0YWpWNHdBZ0FB!16s%2Fg%2F11ysg_qdwb?entry=ttu&g_ep=EgoyMDI2MDcxNS4wIKXMDSoASAFQAw%3D%3D"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[#e27826] hover:bg-[#c9621b] text-white text-xs font-bold uppercase tracking-widest rounded-xl transition-all cursor-pointer shadow-lg shadow-orange-950/10"
                >
                  <MapPin size={14} />
                  <span>Ver Rotas no Google Maps</span>
                  <ExternalLink size={12} className="opacity-80" />
                </a>
              </div>
            </div>

            {/* Simulated Interactive Map Display */}
            <div className="lg:col-span-7">
              <div className="bg-[#0e0e0e] border border-amber-950/15 p-4 rounded-3xl overflow-hidden shadow-2xl relative">
                {/* Map interface representation */}
                <div className="w-full h-[350px] bg-neutral-900 rounded-2xl relative overflow-hidden flex items-center justify-center border border-white/5">
                  {/* Styled terrain/topographic visual indicator */}
                  <div className="absolute inset-0 opacity-20 pointer-events-none" style={{ backgroundImage: "radial-gradient(#e27826 1.5px, transparent 1.5px)", backgroundSize: "24px 24px" }} />

                  {/* Lines representing local mountain grid */}
                  <svg className="absolute inset-0 w-full h-full opacity-10 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M 50 100 Q 150 50 250 150 T 450 100" stroke="#e27826" strokeWidth="2" fill="none" />
                    <path d="M 10 200 Q 180 150 280 280 T 500 200" stroke="#e27826" strokeWidth="2" fill="none" />
                    <path d="M 100 300 Q 220 220 320 350 T 480 320" stroke="#e27826" strokeWidth="2" fill="none" />
                  </svg>

                  {/* Marker representation: Baruchy Chalés */}
                  <a
                    href="https://www.google.com/maps/place/Baruchy+Chal%C3%A9s/@-20.488131,-55.6303185,1632m/data=!3m1!1e3!4m10!1m2!2m1!1sbaruch+chales!3m6!1s0x947df1007efb930b:0xebc95cc617b12650!8m2!3d-20.4905017!4d-55.6160302!15sCg1iYXJ1Y2ggY2hhbGVzWg8iDWJhcnVjaCBjaGFsZXOSARhob2pmaWRheV9hcGFydG1lbnRfcmVudGFsYgFEQ2k5RFFVbFJRVU52WkVOb2RIbGpSamx2VDJ0c2VtUklhRTFqVjFVeVQwZHJVMVF6YUVobGhhazU0V1ZSR1UyTXpZeEFCdUFQQm9CQmdVR0V5VlhSdWg1c2Z0YWpWNHdBZ0FB!16s%2Fg%2F11ysg_qdwb?entry=ttu&g_ep=EgoyMDI2MDcxNS4wIKXMDSoASAFQAw%3D%3D"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute top-[45%] left-[50%] -translate-x-1/2 -translate-y-1/2 flex flex-col items-center z-10 animate-bounce group/marker cursor-pointer"
                  >
                    <div className="bg-black/95 border border-[#e27826] text-white px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-widest shadow-xl flex items-center gap-1.5 group-hover/marker:scale-105 transition-transform duration-200">
                      <div className="w-2 h-2 rounded-full bg-[#e27826]" />
                      <span>Baruchy Chalés</span>
                      <ExternalLink size={10} className="opacity-70" />
                    </div>
                    <div className="w-5 h-5 rounded-full bg-[#e27826]/30 flex items-center justify-center mt-1">
                      <div className="w-2.5 h-2.5 rounded-full bg-[#e27826]" />
                    </div>
                  </a>

                  {/* Auxiliary markers */}
                  <div className="absolute top-[25%] left-[30%] opacity-70 flex flex-col items-center">
                    <span className="bg-black/80 px-2 py-1 rounded text-[9px] text-gray-400 font-light block">Aquidauana - MS (15 min)</span>
                    <div className="w-1.5 h-1.5 rounded-full bg-gray-500 mt-1" />
                  </div>
                  <div className="absolute top-[65%] left-[70%] opacity-70 flex flex-col items-center">
                    <span className="bg-black/80 px-2 py-1 rounded text-[9px] text-gray-400 font-light block">Morro do Paxixi</span>
                    <div className="w-1.5 h-1.5 rounded-full bg-gray-500 mt-1" />
                  </div>

                  {/* Google Maps link badge */}
                  <a
                    href="https://www.google.com/maps/place/Baruchy+Chal%C3%A9s/@-20.488131,-55.6303185,1632m/data=!3m1!1e3!4m10!1m2!2m1!1sbaruch+chales!3m6!1s0x947df1007efb930b:0xebc95cc617b12650!8m2!3d-20.4905017!4d-55.6160302!15sCg1iYXJ1Y2ggY2hhbGVzWg8iDWJhcnVjaCBjaGFsZXOSARhob2pmaWRheV9hcGFydG1lbnRfcmVudGFsYgFEQ2k5RFFVbFJRVU52WkVOb2RIbGpSamx2VDJ0c2VtUklhRTFqVjFVeVQwZHJVMVF6YUVobGhhazU0V1ZSR1UyTXpZeEFCdUFQQm9CQmdVR0V5VlhSdWg1c2Z0YWpWNHdBZ0FB!16s%2Fg%2F11ysg_qdwb?entry=ttu&g_ep=EgoyMDI2MDcxNS4wIKXMDSoASAFQAw%3D%3D"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="absolute top-4 right-4 bg-black/90 hover:bg-black border border-white/10 hover:border-[#e27826]/30 px-3 py-1.5 rounded-lg text-[10px] font-medium text-white flex items-center gap-1.5 transition-all shadow-lg cursor-pointer"
                  >
                    <span>Abrir Google Maps</span>
                    <ExternalLink size={10} />
                  </a>

                  {/* Map utilities overlay */}
                  <div className="absolute bottom-4 left-4 bg-black/80 border border-white/5 p-3 rounded-xl text-[10px] sm:text-xs font-light text-gray-300 max-w-[240px]">
                    <span className="font-bold text-white block mb-1">🌅 Pôr do Sol no Paxixi</span>
                    <span>Clima acolhedor ideal para desfrutar de hidromassagem aquecida no deck e noites estreladas.</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 8. FAQ SECTION */}
      <section id="faq" className="py-24 bg-[#0a0a0a] relative border-b border-amber-950/5">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-[11px] font-bold uppercase tracking-widest text-[#e27826] block">
              Dúvidas Frequentes
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold tracking-tight text-white mt-2 mb-4">
              Perguntas Frequentes
            </h2>
            <p className="text-gray-400 text-xs sm:text-sm font-light leading-relaxed">
              Tudo o que você precisa saber para planejar sua jornada de tranquilidade sem preocupações.
            </p>
          </div>

          <div className="space-y-4" id="faq-accordions">
            {FAQS.map((faq, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className="bg-[#0e0e0e] border border-amber-950/10 rounded-2xl overflow-hidden transition-all duration-300"
                >
                  <button
                    onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                    className="w-full px-6 py-5 text-left flex items-center justify-between text-white font-medium text-sm sm:text-base focus:outline-none cursor-pointer"
                  >
                    <span className="pr-4">{faq.question}</span>
                    <span className="text-[#e27826] shrink-0">
                      {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                    </span>
                  </button>

                  <div
                    className={`transition-all duration-300 ease-in-out overflow-hidden ${
                      isOpen ? "max-h-[300px] border-t border-white/5" : "max-h-0"
                    }`}
                  >
                    <div className="p-6 text-xs sm:text-sm text-gray-300 leading-relaxed font-light bg-neutral-950/50 text-justify">
                      {faq.answer}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 10. FLOATING AI CONCIERGE CHATBOT */}
      <section id="concierge">
        <AiConcierge />
      </section>

      {/* 11. FOOTER AREA */}
      <Footer
        onNavigate={handleNavigate}
        customLogoSrc={customLogoImage}
        onOpenLogoModal={() => setIsLogoModalOpen(true)}
        isAdmin={isAdmin}
        onOpenAdminLogin={() => setIsAdminLoginOpen(true)}
      />

      {/* Admin Login Modal */}
      {isAdminLoginOpen && (
        <AdminLoginModal
          isOpen={isAdminLoginOpen}
          onClose={() => setIsAdminLoginOpen(false)}
          onLoginSuccess={() => {
            setIsAdmin(true);
            localStorage.setItem("baruchy_is_admin", "true");
          }}
        />
      )}

      {/* Experience Image Modal */}
      {isExpModalOpen && (
        <ExperienceImageModal
          isOpen={isExpModalOpen}
          onClose={() => setIsExpModalOpen(false)}
          selectedExperienceId={selectedExpModalId}
          experiencesState={experiences}
          onSaveExperienceImage={handleSaveExperienceImage}
        />
      )}

      {/* Hero Cover Image Modal */}
      {isHeroModalOpen && (
        <HeroImageModal
          isOpen={isHeroModalOpen}
          onClose={() => setIsHeroModalOpen(false)}
          currentHeroImage={heroImage}
          defaultHeroImage={baruchyHero}
          onSaveHeroImage={handleSaveHeroImage}
        />
      )}

      {/* Logo Customization Modal */}
      {isLogoModalOpen && (
        <LogoImageModal
          isOpen={isLogoModalOpen}
          onClose={() => setIsLogoModalOpen(false)}
          currentLogoImage={customLogoImage}
          onSaveLogoImage={handleSaveLogoImage}
        />
      )}
    </div>
  );
}

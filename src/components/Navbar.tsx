import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Menu, X, ArrowRight, Compass } from "lucide-react";
import { NavbarData } from "../types";
import SafeImage from "./SafeImage";

interface NavbarProps {
  data: NavbarData;
}

export default function Navbar({ data }: NavbarProps) {
  const [activeTab, setActiveTab] = useState<string>("hero");
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const [scrolled, setScrolled] = useState<boolean>(false);

  // Monitor user scrolling to add shadow and track active section
  useEffect(() => {
    const handleScroll = () => {
      // 1. Detect if scrolled to apply premium backdrop opacity
      if (window.scrollY > 50) {
        setScrolled(true);
      } else {
        setScrolled(false);
      }

      // 2. Scrollspy tracking
      const sections = ["hero", "tong-quan", "minigame", "khuyen-mai", "workshop", "dang-ky"];
      const scrollPosition = window.scrollY + 120; // safe top offset

      for (const section of sections) {
        const el = document.getElementById(section);
        if (el) {
          const top = el.offsetTop;
          const height = el.offsetHeight;
          if (scrollPosition >= top && scrollPosition < top + height) {
            setActiveTab(section);
            break;
          }
        }
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const handleNavClick = (id: string) => {
    setMobileMenuOpen(false);
    const targetElement = document.getElementById(id);
    if (targetElement) {
      window.scrollTo({
        top: targetElement.offsetTop - 80, // compensate for sticky header
        behavior: "smooth"
      });
    }
  };

  return (
    <header className={`fixed top-0 left-0 w-full z-[999] transition-all duration-300 ${
      scrolled ? "glass-nav py-3 shadow-[0_10px_30px_rgba(0,0,0,0.6)]" : "bg-transparent py-5"
    }`}>
      <div className="max-w-7xl mx-auto px-4 md:px-8 flex items-center justify-between">
        {/* Brand Logo - Styled fixed left */}
        <button 
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="flex items-center group cursor-pointer focus:outline-none"
          id="nav-logo"
        >
          <div className="flex items-center gap-2 sm:gap-3">
            <div className="h-6 sm:h-8 md:h-9 flex items-center justify-center animate-fade-in">
              <SafeImage 
                src={data.logoImage} 
                alt={data.logoText} 
                className="h-full object-contain filter brightness-100 group-hover:scale-102 transition-all duration-300"
              />
            </div>
            <div className="w-[1px] h-3.5 sm:h-5 bg-white/15 self-center" />
            <div className="h-6 sm:h-8 md:h-9 flex items-center justify-center">
              <SafeImage 
                src="LOGO GV_TRẮNG.png" 
                alt="Global Vision Logo" 
                className="h-full object-contain filter brightness-110 opacity-90 group-hover:opacity-100 transition-all duration-300"
              />
            </div>
          </div>
        </button>

        {/* Desktop Menu - Center navigation links */}
        <nav className="hidden lg:flex items-center space-x-1 bg-matte-titanium/40 px-2 py-1.5 rounded-full border border-white/5 backdrop-blur-md">
          {data.menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => handleNavClick(item.id)}
              className={`relative px-5 py-2 font-inter text-sm font-medium tracking-wide transition-all duration-300 rounded-full cursor-pointer focus:outline-none flex items-center justify-center text-center ${
                activeTab === item.id 
                  ? "text-cyber-cyan" 
                  : "text-gray-400 hover:text-white"
              }`}
            >
              <span className="relative z-10 whitespace-pre-line leading-tight text-xs sm:text-sm">{item.label}</span>
              {activeTab === item.id && (
                <motion.div
                  layoutId="activeGlow"
                  className="absolute inset-0 bg-white/5 rounded-full border border-cyber-cyan/20 pointer-events-none"
                  transition={{ type: "spring", stiffness: 380, damping: 30 }}
                />
              )}
            </button>
          ))}
        </nav>

        {/* CTA Button Header - Removed for minimalist symmetrical layout */}
        <div className="hidden lg:flex items-center w-36 justify-end" />

        {/* Mobile menu trigger */}
        <div className="flex lg:hidden items-center">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-gray-400 hover:text-white focus:outline-none focus:ring-2 focus:ring-cyber-cyan rounded-md"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Slide Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:hidden w-full bg-matte-titanium border-b border-white/10 overflow-hidden"
          >
            <div className="px-4 py-6 space-y-4">
              {data.menuItems.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleNavClick(item.id)}
                  className={`block w-full text-left px-4 py-3 rounded-lg font-inter text-base font-semibold transition-all cursor-pointer ${
                    activeTab === item.id
                      ? "text-cyber-cyan bg-cyber-cyan/10 border-l-4 border-cyber-cyan"
                      : "text-gray-300 hover:text-white hover:bg-white/5"
                  }`}
                >
                  <span className="whitespace-pre-line block leading-tight">{item.label}</span>
                </button>
              ))}

              {/* Mobile CTA Button - Removed for clean drawer layout */}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

import { useState, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Ticket, Star, Layers, Activity, Calendar, Gift, ChevronUp, Database } from "lucide-react";

import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Overview from "./components/Overview";
import Minigame from "./components/Minigame";
import Promo from "./components/Promo";
import Workshop from "./components/Workshop";
import Showroom from "./components/Showroom";
import SafeImage from "./components/SafeImage";
import AdminConsole from "./components/AdminConsole";
import { initAuth } from "./lib/firebaseAuth";

import rawContentData from "./data/contentData.json";
import { ContentData } from "./types";

// Register ScrollTrigger plugin
gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const data = rawContentData as unknown as ContentData;
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [adminOpen, setAdminOpen] = useState<boolean>(false);
  const [isAdminMode, setIsAdminMode] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [clickCount, setClickCount] = useState<number>(0);
  const clickTimerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    // 1. Check URL parameters
    const params = new URLSearchParams(window.location.search);
    const hasAdminParam = params.get("admin") === "true" || params.get("admin") === "1" || params.has("admin");

    if (hasAdminParam) {
      localStorage.setItem("dji_is_admin_mode", "true");
      setIsAdminMode(true);
      // Clean up URL parameters dynamically so standard consumers don't notice it
      const newUrl = window.location.pathname + window.location.hash;
      window.history.replaceState({}, "", newUrl);
    } else {
      const storedAdmin = localStorage.getItem("dji_is_admin_mode") === "true";
      setIsAdminMode(storedAdmin);
    }

    // 2. Check current authenticated user. If logged in as phan03256@gmail.com, force admin mode TRUE
    const unsubscribe = initAuth(
      (currentUser) => {
        if (currentUser.email === "phan03256@gmail.com") {
          localStorage.setItem("dji_is_admin_mode", "true");
          setIsAdminMode(true);
        }
      },
      () => {
        // do nothing on failure to avoid logging out users who just refresh
      }
    );

    return () => {
      unsubscribe();
    };
  }, []);

  const handleLogoClick = () => {
    setClickCount((prev) => {
      const next = prev + 1;
      
      if (next >= 5) {
        const toggle = !isAdminMode;
        setIsAdminMode(toggle);
        if (toggle) {
          localStorage.setItem("dji_is_admin_mode", "true");
          setToastMessage("CHẾ ĐỘ QUẢN TRỊ VIÊN ĐÃ BẬT - GOOGLE SHEETS ADMIN ACTIVATED 🔒");
        } else {
          localStorage.removeItem("dji_is_admin_mode");
          setToastMessage("CHẾ ĐỘ QUẢN TRỊ VIÊN ĐÃ TẮT - GOOGLE SHEETS ADMIN HIDDEN 🔓");
        }
        setTimeout(() => setToastMessage(null), 4000);
        return 0;
      }
      
      if (clickTimerRef.current) clearTimeout(clickTimerRef.current);
      clickTimerRef.current = setTimeout(() => {
        setClickCount(0);
      }, 2000);
      
      return next;
    });
  };

  useEffect(() => {
    // GSAP ScrollTrigger Animations for smooth magazine reveal effects
    const sections = ["hero", "tong-quan", "minigame", "khuyen-mai", "workshop", "dang-ky"];

    sections.forEach((id) => {
      const section = document.getElementById(id);
      if (!section) return;

      // 1. Highlight fade-in for section child headers
      const sectionHeader = section.querySelector(".inline-block, h2, p");
      if (sectionHeader) {
        gsap.fromTo(
          sectionHeader,
          { opacity: 0, y: 30 },
          {
            opacity: 1,
            y: 0,
            duration: 0.8,
            ease: "power2.out",
            scrollTrigger: {
              trigger: section,
              start: "top 80%",
              toggleActions: "play none none none"
            }
          }
        );
      }

      // 2. Parallax background effects for section panels
      const images = section.querySelectorAll("img");
      images.forEach((img) => {
        gsap.fromTo(
          img,
          { y: -20 },
          {
            y: 20,
            ease: "none",
            scrollTrigger: {
              trigger: section,
              start: "top bottom",
              end: "bottom top",
              scrub: true
            }
          }
        );
      });
    });

    // Clean up triggers on component unmount
    return () => {
      ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    };
  }, []);

  // Scroll back to top utility
  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth"
    });
  };

  // Custom side dots navigation mapping
  const sideNavItems = [
    { id: "hero", label: "S1: Mở Đầu", icon: <Layers className="w-3.5 h-3.5" /> },
    { id: "tong-quan", label: "S2: Tổng Quan", icon: <Activity className="w-3.5 h-3.5" /> },
    { id: "minigame", label: "S3: Minigame", icon: <Gift className="w-3.5 h-3.5" /> },
    { id: "khuyen-mai", label: "S4: Khuyến Mãi", icon: <Ticket className="w-3.5 h-3.5" /> },
    { id: "workshop", label: "S5: Workshop", icon: <Calendar className="w-3.5 h-3.5" /> },
    { id: "dang-ky", label: "S6: Đăng Ký", icon: <Star className="w-3.5 h-3.5" /> }
  ];

  const handleSideNavClick = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      window.scrollTo({
        top: el.offsetTop - 80,
        behavior: "smooth"
      });
    }
  };

  return (
    <div 
      ref={scrollContainerRef} 
      className="bg-[#0B0B0F] min-h-screen text-gray-100 flex flex-col selection:bg-cyber-cyan selection:text-obsidian-black scroll-smooth overflow-x-hidden"
    >
      {/* S0: Floating Glassmorphism Sticky Navbar */}
      <Navbar data={data.s0_navbar} />

      {/* Main Campaign Slidedeck Presentation Container */}
      <main className="flex-grow">
        {/* S1: Hero Introductory Section */}
        <Hero data={data.s1_hero} />

        {/* S2: Bento Grid Program Summary */}
        <Overview data={data.s2_overview} />

        {/* S3: O2O interactive Wish Launcher and Minigames */}
        <Minigame data={data.s3_minigame} />

        {/* S4: Adaptive Showcase metallic vouchers rows */}
        <Promo data={data.s4_promo} />

        {/* S5: Split Dashboard Workshop registration pass */}
        <Workshop data={data.s5_workshop} />

        {/* S6: Showroom entry and contact form */}
        <Showroom data={data.s6_showroom} />
      </main>

      {/* Floating Tactical Sidebar Slide Navigator (Standard on high-end portfolios) */}
      <nav className="fixed right-6 top-1/2 -translate-y-1/2 z-[99] hidden md:flex flex-col gap-3.5 items-center">
        {sideNavItems.map((item, idx) => (
          <button
            key={item.id}
            onClick={() => handleSideNavClick(item.id)}
            className="group relative flex items-center justify-center p-2.5 rounded-full bg-matte-titanium/80 border border-white/5 shadow-md hover:border-cyber-cyan/30 text-gray-500 hover:text-cyber-cyan transition-all duration-300 backdrop-blur-md focus:outline-none cursor-pointer"
          >
            {item.icon}
            
            {/* Horizontal tooltips label */}
            <span className="absolute right-12 scale-0 group-hover:scale-100 origin-right duration-250 ease-out transition-all px-3 py-1 rounded bg-[#14141C] border border-white/10 text-[10px] uppercase tracking-wider font-bold text-white font-mono whitespace-nowrap shadow-lg pointer-events-none">
              {item.label}
            </span>
          </button>
        ))}

        {/* Scroll back up bullet spacer */}
        <div className="w-[1px] h-4 bg-white/15 my-1" />
        <button
          onClick={scrollToTop}
          className="p-2.5 rounded-full bg-[#1A1A24]/90 border border-white/10 text-gray-400 hover:text-cyber-cyan hover:border-cyber-cyan transition-all duration-300 shadow-md flex items-center justify-center cursor-pointer"
          aria-label="Scroll back top"
        >
          <ChevronUp className="w-3.5 h-3.5" />
        </button>

        {/* Database admin sync trigger (Visible ONLY to verified Admin mode) */}
        {isAdminMode && (
          <>
            <div className="w-[1px] h-4 bg-white/15 my-1" />
            <button
              onClick={() => setAdminOpen(true)}
              className="group relative p-2.5 rounded-full bg-cyber-cyan/15 hover:bg-cyber-cyan border border-cyber-cyan/35 text-cyber-cyan hover:text-black transition-all duration-300 shadow-glow-cyan flex items-center justify-center cursor-pointer focus:outline-none animate-pulse"
              title="Google Sheets Sync Admin Dashboard"
            >
              <Database className="w-3.5 h-3.5" />
              
              <span className="absolute right-12 scale-0 group-hover:scale-100 origin-right duration-250 ease-out transition-all px-3 py-1 rounded bg-[#14141C] border border-cyber-cyan/30 text-[10px] uppercase tracking-wider font-bold text-cyber-cyan font-mono whitespace-nowrap shadow-lg pointer-events-none">
                Google Sheets Admin
              </span>
            </button>
          </>
        )}
      </nav>

      {/* Premium minimal Footer-gate branding */}
      <footer className="bg-[#050508] border-t border-white/5 py-10 px-4 md:px-8 text-center z-10 relative">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="text-left flex flex-col gap-1">
            <div className="flex flex-wrap items-center gap-2 sm:gap-3">
              <span 
                onClick={handleLogoClick}
                className="font-plus-jakarta text-sm font-extrabold text-white tracking-widest block uppercase select-none active:scale-95 duration-100 transition-transform cursor-pointer hover:text-cyber-cyan/80"
                title="Chạm 5 lần để kích hoạt công cụ Quản Trị Viên"
              >
                DJI ARS VIETNAM
              </span>
              <div className="w-[1px] h-3 bg-white/15 hidden sm:block" />
              <span className="font-plus-jakarta text-xs sm:text-sm font-bold text-white tracking-wider opacity-85 uppercase select-none hover:text-cyber-cyan transition-colors duration-300">
                Global Vision
              </span>
            </div>
            <span className="font-inter text-xs text-gray-500 block mt-1">
              Authorized Retail Store • Saigon Centre Grand Opening Campaign 2026
            </span>
          </div>
          
          <div className="text-right flex flex-col items-end gap-1.5">
            <span className="font-mono text-xs text-slate-500 block">
              DESIGNED IN OBSIDIAN SLATE BY SENIOR UI/UX ENGINEER
            </span>
            <span className="font-inter text-[11px] text-gray-600 block">
              All DJI products, trademarks, and configurations belong to DJI Global & partners.
            </span>
            {isAdminMode && (
              <button
                onClick={() => setAdminOpen(true)}
                className="mt-1 outline-none text-[9px] font-mono font-bold text-cyber-cyan hover:text-white border border-[#E5A93C]/20 bg-[#E5A93C]/5 hover:bg-[#E5A93C]/10 px-2.5 py-1.5 rounded transition-all cursor-pointer flex items-center gap-1 animate-pulse"
              >
                <Database className="w-3 h-3 text-cyber-cyan" />
                BẢNG QUẢN TRỊ ĐỒNG BỘ GOOGLE SHEETS
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Glassmorphic Discreet Admin toast notice */}
      {toastMessage && (
        <div className="fixed bottom-6 left-6 z-[1001] bg-[#111118]/90 border border-cyber-cyan/30 text-cyber-cyan font-mono text-[10px] px-4 py-3 rounded-xl shadow-glow-cyan backdrop-blur-md animate-bounce max-w-sm text-left">
          {toastMessage}
        </div>
      )}

      {/* Admin Dashboard Sidebar drawer component overlay */}
      <AdminConsole isOpen={adminOpen} onClose={() => setAdminOpen(false)} />
    </div>
  );
}

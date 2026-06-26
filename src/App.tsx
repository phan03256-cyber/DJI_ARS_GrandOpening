import { useState, useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Ticket, Star, Layers, Activity, Calendar, Gift, ChevronUp, Database, X } from "lucide-react";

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
  const [activePolicy, setActivePolicy] = useState<"privacy" | "terms" | null>(null);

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
    // Disable default browser scroll restoration so it doesn't fight our programmatic scroll
    if (typeof window !== "undefined" && "scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }

    let isUserInteracting = false;
    
    const handleUserInteraction = () => {
      isUserInteracting = true;
    };

    window.addEventListener("wheel", handleUserInteraction, { passive: true });
    window.addEventListener("touchmove", handleUserInteraction, { passive: true });
    window.addEventListener("pointerdown", handleUserInteraction, { passive: true });

    let lastKnownY = -1;

    const scrollToHash = (smooth: boolean) => {
      if (isUserInteracting) return false;
      
      const hash = window.location.hash;
      if (hash) {
        const id = hash.replace("#", "");
        const el = document.getElementById(id);
        if (el) {
          const yOffset = -80; // height of floating navbar
          const y = el.getBoundingClientRect().top + window.scrollY + yOffset;
          
          // Only scroll if the position has changed by a minimum threshold
          if (Math.abs(y - window.scrollY) > 4 && y !== lastKnownY) {
            lastKnownY = y;
            window.scrollTo({
              top: y,
              behavior: smooth ? "smooth" : "auto"
            });
          }
          return true;
        }
      }
      return false;
    };

    // 1. Scroll immediately on mount (instantly jump)
    scrollToHash(false);

    // 2. Also run once window is fully loaded (images & fonts initialized)
    const handleWindowLoad = () => {
      scrollToHash(false);
    };
    window.addEventListener("load", handleWindowLoad);

    // 3. Scroll when any image loads on the page (since images cause layout/height shifts)
    const handleImageLoad = () => {
      scrollToHash(false);
    };
    
    const images = document.querySelectorAll("img");
    images.forEach(img => {
      if (img.complete) {
        // Already loaded
      } else {
        img.addEventListener("load", handleImageLoad);
      }
    });

    // 4. Handle active hash change (smooth transition when user interacts or clicks links)
    const handleHashChange = () => {
      isUserInteracting = false; // reset interaction state to allow the transition
      scrollToHash(true);
    };
    window.addEventListener("hashchange", handleHashChange);

    // 5. Continually adjust with interval over first 3 seconds to counteract late image loading/GSAP shifts
    let count = 0;
    const scrollInterval = setInterval(() => {
      scrollToHash(false);
      count++;
      if (count >= 15 || isUserInteracting || !window.location.hash) {
        clearInterval(scrollInterval);
      }
    }, 200);

    // 6. Use ResizeObserver to detect layout size mutations and adjust scroll target
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(() => {
        scrollToHash(false);
      });
      resizeObserver.observe(document.body);
    }

    return () => {
      window.removeEventListener("load", handleWindowLoad);
      window.removeEventListener("hashchange", handleHashChange);
      window.removeEventListener("wheel", handleUserInteraction);
      window.removeEventListener("touchmove", handleUserInteraction);
      window.removeEventListener("pointerdown", handleUserInteraction);
      images.forEach(img => img.removeEventListener("load", handleImageLoad));
      clearInterval(scrollInterval);
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
    };
  }, []);

  // ScrollSpy - Updates the browser's address bar URL hash silently as the user scrolls
  useEffect(() => {
    const sections = ["hero", "tong-quan", "minigame", "khuyen-mai", "workshop", "dang-ky"];
    
    const observerOptions = {
      root: null,
      rootMargin: "-20% 0px -60% 0px", // Detect active viewport zone
      threshold: 0
    };

    const observerCallback = (entries: IntersectionObserverEntry[]) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          // Update URL hash silently without triggering scroll or history clutter
          if (id === "hero") {
            window.history.replaceState(null, "", window.location.pathname);
          } else {
            window.history.replaceState(null, "", `#${id}`);
          }
        }
      });
    };

    const observer = new IntersectionObserver(observerCallback, observerOptions);
    
    sections.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });

    return () => {
      observer.disconnect();
    };
  }, []);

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
      <footer className="bg-[#050508] border-t border-white/5 py-12 px-4 md:px-8 text-center z-10 relative">
        <div className="max-w-7xl mx-auto flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 text-left">
          
          <div className="flex flex-col gap-2 max-w-2xl">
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
            
            <p className="font-inter text-xs text-gray-500 leading-relaxed mt-1">
              <strong>Đại lý ủy quyền chính thức DJI (Authorized Retail Store) tại Việt Nam.</strong><br />
              Được vận hành bởi: <strong>Công ty TNHH Thiết bị Công nghệ Global Vision</strong><br />
              Giấy chứng nhận Đăng ký Doanh nghiệp số: 0314283838 do Sở Kế hoạch và Đầu tư TP. Hồ Chí Minh cấp ngày 15/03/2017.<br />
              Địa điểm trải nghiệm: Lầu 4, Saigon Centre, 65 Lê Lợi, Phường Bến Nghé, Quận 1, Thành phố Hồ Chí Minh, Việt Nam.<br />
              Email: info@djivietnam.com.vn • Hotline hỗ trợ: 1900 5555 33
            </p>

            {/* Compliance Links for Meta / Google Ads Approval */}
            <div className="flex flex-wrap gap-4 text-xs font-medium text-gray-400 mt-2 font-inter">
              <button 
                onClick={() => setActivePolicy("privacy")} 
                className="hover:text-cyber-cyan transition-colors duration-200 cursor-pointer underline decoration-white/10 hover:decoration-cyber-cyan"
              >
                Chính sách bảo mật
              </button>
              <span className="text-white/10">•</span>
              <button 
                onClick={() => setActivePolicy("terms")} 
                className="hover:text-cyber-cyan transition-colors duration-200 cursor-pointer underline decoration-white/10 hover:decoration-cyber-cyan"
              >
                Điều khoản dịch vụ
              </button>
            </div>
          </div>
          
          <div className="lg:text-right flex flex-col items-start lg:items-end gap-2 self-stretch lg:self-auto justify-between lg:justify-start">
            <div className="flex flex-col lg:items-end">
              <span className="font-mono text-[10px] text-slate-500 block uppercase tracking-wider">
                DESIGNED BY SENIOR UI/UX ENGINEER
              </span>
              <span className="font-inter text-[11px] text-gray-600 block mt-1 leading-relaxed">
                © 2026 DJI ARS Vietnam. All rights reserved. <br className="hidden lg:block" />
                All DJI products, trademarks, and configurations belong to DJI Global & partners.
              </span>
            </div>
            {isAdminMode && (
              <button
                onClick={() => setAdminOpen(true)}
                className="mt-2 outline-none text-[9px] font-mono font-bold text-cyber-cyan hover:text-white border border-[#E5A93C]/20 bg-[#E5A93C]/5 hover:bg-[#E5A93C]/10 px-2.5 py-1.5 rounded transition-all cursor-pointer flex items-center gap-1 animate-pulse self-start lg:self-auto"
              >
                <Database className="w-3 h-3 text-cyber-cyan" />
                BẢNG QUẢN TRỊ ĐỒNG BỘ GOOGLE SHEETS
              </button>
            )}
          </div>
        </div>
      </footer>

      {/* Compliance Legal Policies Modal (Privacy Policy & Terms of Service) */}
      {activePolicy && (
        <div className="fixed inset-0 z-[2000] bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div 
            className="bg-[#0F0F16] border border-white/10 rounded-2xl w-full max-w-2xl max-h-[80vh] flex flex-col shadow-2xl relative overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="p-6 border-b border-white/5 flex items-center justify-between">
              <h3 className="font-plus-jakarta text-lg font-extrabold text-white uppercase tracking-wider">
                {activePolicy === "privacy" ? "Chính Sách Bảo Mật Thông Tin" : "Điều Khoản Dịch Vụ & Đăng Ký"}
              </h3>
              <button 
                onClick={() => setActivePolicy(null)}
                className="p-1.5 rounded-lg bg-white/5 hover:bg-white/10 text-gray-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Content */}
            <div className="p-6 overflow-y-auto font-inter text-sm text-gray-300 space-y-4 leading-relaxed max-h-[60vh] scrollbar-thin">
              {activePolicy === "privacy" ? (
                <>
                  <p className="font-semibold text-white text-base">1. Mục đích thu thập dữ liệu</p>
                  <p>
                    Để đảm bảo quyền lợi tham gia các chương trình minigame, đăng ký workshop và đăng ký vé VIP tham gia khai trương cửa hàng DJI ARS tại Saigon Centre, chúng tôi chỉ thu thập các thông tin cơ bản bao gồm: Họ và tên, số điện thoại, địa chỉ email, lĩnh vực hoạt động (đối với workshop) và tài khoản mạng xã hội (để đối chiếu kết quả bốc thăm).
                  </p>

                  <p className="font-semibold text-white text-base">2. Phạm vi sử dụng thông tin</p>
                  <p>
                    Thông tin đăng ký được sử dụng hoàn toàn cho mục đích:
                  </p>
                  <ul className="list-disc pl-5 space-y-1">
                    <li>Gửi thư mời điện tử, mã tham gia hoặc vé Priority Pass đến hòm thư email hoặc qua tin nhắn Zalo.</li>
                    <li>Liên hệ xác nhận tư cách tham gia workshop giới hạn số lượng chỗ ngồi.</li>
                    <li>Xác minh danh tính người trúng giải đối với các hoạt động bốc thăm may mắn trong ngày khai trương.</li>
                    <li>Không sử dụng cho mục đích quảng cáo rác (spam) hoặc chuyển giao cho bất kỳ bên thứ ba nào ngoài hệ thống DJI ARS Việt Nam và đối tác vận hành Global Vision.</li>
                  </ul>

                  <p className="font-semibold text-white text-base">3. Thời gian lưu trữ và bảo mật</p>
                  <p>
                    Mọi dữ liệu cá nhân của khách hàng đăng ký trên chiến dịch này sẽ được mã hóa đầu cuối và lưu trữ bảo mật trên cơ sở dữ liệu cloud được bảo vệ nghiêm ngặt của Google Firebase và đồng bộ trực tiếp về hệ thống trang tính bảo mật quản trị nội bộ. Dữ liệu sẽ tự động xóa sạch sau khi kết thúc chiến dịch khai trương 30 ngày.
                  </p>

                  <p className="font-semibold text-white text-base">4. Quyền của chủ thể dữ liệu</p>
                  <p>
                    Khách hàng có quyền yêu cầu kiểm tra, cập nhật, điều chỉnh hoặc hủy bỏ thông tin cá nhân của mình bằng cách liên hệ trực tiếp với DJI ARS Việt Nam thông qua Fanpage chính thức hoặc Hotline hỗ trợ 1900 5555 33.
                  </p>
                </>
              ) : (
                <>
                  <p className="font-semibold text-white text-base">1. Điều kiện tham gia sự kiện</p>
                  <p>
                    Các sự kiện đăng ký thông tin bao gồm: Khai trương showroom (đăng ký sớm nhận mã may mắn) và DJI Creators Workshop (giới hạn không gian).
                  </p>
                  <ul className="list-disc pl-5 space-y-1">
                    <li><strong>Sự kiện Khai trương:</strong> Áp dụng cho mọi khách hàng đăng ký trước và đến tham gia trực tiếp vào ngày 05/07/2026 tại Lầu 4, Saigon Centre, TP.HCM.</li>
                    <li><strong>DJI Creators Workshop:</strong> Do không gian khán phòng có giới hạn, Ban Tổ Chức sẽ tiến hành duyệt hồ sơ đăng ký dựa trên điều kiện ưu tiên (lĩnh vực sáng tạo nội dung, nhiếp ảnh, quay phim) và gửi vé mời điện tử xác nhận chính thức đến khách hàng qua email/Zalo trong vòng 3 ngày làm việc.</li>
                  </ul>

                  <p className="font-semibold text-white text-base">2. Quy định về bốc thăm & quà tặng</p>
                  <p>
                    Các phần quà khuyến mãi, voucher mua hàng sớm và cơ hội bốc thăm may mắn trúng sản phẩm DJI chỉ áp dụng cho người tham gia có mặt trực tiếp tại cửa hàng vào đúng khung giờ quy định trong ngày khai trương. Vé mời và phần quà không có giá trị quy đổi thành tiền mặt.
                  </p>

                  <p className="font-semibold text-white text-base">3. Quyền sở hữu trí tuệ và hình ảnh</p>
                  <p>
                    Bằng việc đồng ý tham gia sự kiện, khách hàng đồng ý cho phép Ban Tổ Chức sử dụng một cách hợp pháp các hình ảnh, video hoạt động trải nghiệm thực tế của mình tại showroom Saigon Centre cho mục đích truyền thông, đưa tin sự kiện khai trương trên các kênh thông tin đại chúng chính thức của DJI Việt Nam.
                  </p>

                  <p className="font-semibold text-white text-base">4. Thay đổi điều khoản</p>
                  <p>
                    Ban Tổ Chức giữ quyền điều chỉnh, bổ sung các thể lệ chương trình quà tặng hoặc workshop trong trường hợp bất khả kháng để đảm bảo công bằng và an toàn cao nhất cho toàn thể quý khách hàng tham gia. mọi thay đổi sẽ được thông báo công khai sớm nhất trên Fanpage DJI ARS Việt Nam.
                  </p>
                </>
              )}
            </div>

            {/* Footer buttons */}
            <div className="p-6 border-t border-white/5 flex justify-end">
              <button 
                onClick={() => setActivePolicy(null)}
                className="px-6 py-2.5 bg-cyber-cyan text-obsidian-black hover:bg-white text-xs font-bold font-inter rounded-xl cursor-pointer transition-colors"
              >
                Tôi đã hiểu và Đồng ý
              </button>
            </div>
          </div>
        </div>
      )}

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

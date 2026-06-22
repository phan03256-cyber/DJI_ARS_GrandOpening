import { useState, useEffect } from "react";
import { motion } from "motion/react";
import { ArrowDown, Calendar, MapPin, ChevronRight } from "lucide-react";
import { HeroData } from "../types";
import SafeImage from "./SafeImage";

interface HeroProps {
  data: HeroData;
}

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export default function Hero({ data }: HeroProps) {
  const [timeLeft, setTimeLeft] = useState<TimeLeft>({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const target = new Date("2026-07-05T12:00:00+07:00").getTime();

    const updateTimer = () => {
      const now = new Date().getTime();
      const difference = target - now;

      if (difference <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }

      const days = Math.floor(difference / (1000 * 60 * 60 * 24));
      const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
      const seconds = Math.floor((difference % (1000 * 60)) / 1000);

      setTimeLeft({ days, hours, minutes, seconds });
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleCtaClick = (id: string) => {
    const targetElement = document.getElementById(id);
    if (targetElement) {
      window.scrollTo({
        top: targetElement.offsetTop - 80,
        behavior: "smooth"
      });
    }
  };

  const formattedNum = (num: number) => String(num).padStart(2, "0");

  return (
    <section 
      id="hero" 
      className="relative min-h-screen flex items-center justify-center overflow-hidden bg-obsidian-black pt-24"
    >
      {/* Background Image with Dark & Neon Cyber Overlays */}
      <div className="absolute inset-0 z-0 overflow-hidden bg-[#0c0d12]">
        <SafeImage 
          src={data.bgImage} 
          alt="DJI Premium Showroom Background" 
          className="w-full h-full object-cover scale-105 filter brightness-[0.7] md:brightness-100 transition-all duration-1000 object-center"
        />
        {/* Soft dark radial overlays to guarantee high contrast and readability on all viewports */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/80 via-black/40 to-[#0c0d12] md:bg-gradient-to-b md:from-black/40 md:via-black/10 md:to-[#0c0d12]/95 pointer-events-none" />
        
        {/* Cyber technical grid pattern overlay */}
        <div className="absolute inset-0 cyber-grid opacity-35 z-2" />
        {/* Abstract cyber linear lighting strip at the edge */}
        <div className="absolute top-1/3 left-1/4 w-[500px] h-[500px] bg-cyber-cyan/10 rounded-full blur-[140px] pointer-events-none z-[3] hidden md:block" />
        <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-anodized-gold/5 rounded-full blur-[120px] pointer-events-none z-[3] hidden md:block" />
      </div>

      {/* Main Hero Container */}
      <div className="relative z-10 max-w-6xl mx-auto px-4 md:px-8 py-16 md:py-24 text-center flex flex-col items-center justify-center w-full grow">
        
        {/* Elegant Header Chain matching ref image */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ 
            opacity: [1, 0.4, 1],
            borderColor: ["rgba(255,255,255,0.2)", "rgba(229,169,60,0.6)", "rgba(255,255,255,0.2)"],
            y: 0 
          }}
          transition={{ 
            y: { duration: 0.8 },
            opacity: { repeat: Infinity, duration: 1.8, ease: "easeInOut" },
            borderColor: { repeat: Infinity, duration: 1.8, ease: "easeInOut" }
          }}
          className="mb-8 px-6 sm:px-10 py-3 sm:py-4 rounded-full border bg-white/5 backdrop-blur-md inline-flex items-center justify-center select-none shadow-glow-gold pointer-events-none"
        >
          <span className="font-montserrat text-sm xs:text-lg sm:text-2xl md:text-3xl lg:text-4xl font-normal tracking-[0.25em] text-anodized-gold uppercase">
            GRAND OPENING
          </span>
        </motion.div>
        
        {/* Standardized DJI multi-line structure as requested */}
        <motion.h1
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="font-montserrat uppercase mb-8 select-none flex flex-col items-center w-full"
        >
          <span className="block text-[20px] xs:text-[24px] sm:text-[40px] md:text-[50px] lg:text-[62px] font-bold tracking-[0.02em] text-metallic-shimmer-silver leading-tight whitespace-nowrap">
            CỬA HÀNG ỦY QUYỀN
          </span>
          <span className="block text-[20px] xs:text-[24px] sm:text-[40px] md:text-[50px] lg:text-[62px] font-bold tracking-[0.02em] text-metallic-shimmer-gold leading-tight whitespace-nowrap mt-1.5 sm:mt-2">
            CHÍNH HÃNG ĐẦU TIÊN
          </span>
          <span className="block text-[20px] xs:text-[24px] sm:text-[40px] md:text-[50px] lg:text-[62px] font-bold tracking-[0.02em] text-metallic-shimmer-silver leading-tight whitespace-nowrap mt-1.5 sm:mt-2">
            TẠI VIỆT NAM
          </span>
        </motion.h1>
 
        {/* 3. Tagline back to Montserrat font style */}
        <motion.h2
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="font-montserrat text-[10px] xs:text-xs sm:text-base md:text-lg lg:text-xl font-light tracking-[0.08em] xs:tracking-[0.18em] sm:tracking-[0.25em] uppercase mb-8 sm:mb-10 select-none flex items-center justify-center gap-1.5 xs:gap-2 sm:gap-3.5 flex-nowrap whitespace-nowrap text-gray-400"
        >
          <span>HÃY SẴN SÀNG</span>
          <span className="text-white/15 select-none font-sans text-xs">•</span>
          <span className="text-anodized-gold font-normal">CHẠM</span>
          <span className="text-white/15 select-none font-sans text-xs">•</span>
          <span className="text-white font-normal">MỞ</span>
          <span className="text-white/15 select-none font-sans text-xs">•</span>
          <span className="text-anodized-gold font-normal">SÁNG TẠO</span>
        </motion.h2>

        {/* Real-time Ticking Countdown Widgets (Days : Hours : Minutes : Seconds) */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="grid grid-cols-4 gap-2 md:gap-6 my-6 md:my-10 max-w-2xl w-full"
        >
          {[
            { label: "Ngày", val: timeLeft.days },
            { label: "Giờ", val: timeLeft.hours },
            { label: "Phút", val: timeLeft.minutes },
            { label: "Giây", val: timeLeft.seconds },
          ].map((item, idx) => (
            <div 
              key={idx} 
              className="relative p-2.5 md:p-5 rounded-2xl bg-matte-titanium/80 border border-white/5 shadow-glow-cyan flex flex-col items-center justify-center backdrop-blur-md overflow-hidden group hover:border-cyber-cyan/35 transition-all duration-300"
            >
              <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-cyber-cyan/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              <span className="font-plus-jakarta text-xl sm:text-4xl md:text-5xl font-bold text-white tracking-tight">
                {formattedNum(item.val)}
              </span>
              <span className="font-mono text-[8px] md:text-xs uppercase font-medium tracking-wider text-gray-400 mt-1">
                {item.label}
              </span>
            </div>
          ))}
        </motion.div>



        {/* Opening metadata footer block (Address & Date) */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.5 }}
          className="flex flex-col sm:flex-row items-center gap-3 md:gap-4 text-gray-300 font-inter text-xs md:text-base border border-white/5 bg-matte-titanium/40 px-4 md:px-6 py-2.5 md:py-3.5 rounded-2xl sm:rounded-full mb-6 md:mb-10 max-w-xl backdrop-blur-xs"
        >
          <div className="flex items-center gap-2">
            <Calendar className="w-4.5 h-4.5 text-anodized-gold shrink-0" />
            <span className="font-semibold text-white">{data.eventDate}</span>
          </div>
          <span className="hidden sm:inline text-white/20">|</span>
          <a 
            href="https://maps.app.goo.gl/iRz7xpd2ayUEmyZk8" 
            target="_blank" 
            rel="noreferrer"
            className="flex items-center gap-2 hover:text-[#00E5FF] transition-colors"
          >
            <MapPin className="w-4.5 h-4.5 text-cyber-cyan shrink-0" />
            <span>{data.location}</span>
          </a>
        </motion.div>

        {/* CTA Campaign Targets */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.6 }}
          className="flex flex-col sm:flex-row items-center gap-4 w-full justify-center max-w-lg mb-12 md:mb-16"
        >
          <button
            onClick={() => handleCtaClick("dang-ky")}
            className="w-full sm:w-auto px-10 py-4 rounded-full font-plus-jakarta font-bold text-xs tracking-widest uppercase text-obsidian-black bg-cyber-cyan hover:bg-white transition-all duration-300 shadow-glow-cyan hover:shadow-white/20 transform hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer focus:outline-none"
          >
            {data.ctaLeft.label}
            <ChevronRight className="w-4 h-4" />
          </button>
        </motion.div>

        {/* Elegant Bottom scroll chevron indicator */}
        <motion.div
          animate={{ y: [0, 8, 0] }}
          transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
          className="absolute bottom-6 flex flex-col items-center gap-1 opacity-60 hover:opacity-100 transition-opacity cursor-pointer z-10"
          onClick={() => handleCtaClick("tong-quan")}
        >
          <span className="font-mono text-[9px] uppercase tracking-widest text-gray-400">KHÁM PHÁ NGAY</span>
          <ArrowDown className="w-4 h-4 text-cyber-cyan" />
        </motion.div>
      </div>
    </section>
  );
}

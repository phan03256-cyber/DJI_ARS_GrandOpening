import { motion } from "motion/react";
import { ArrowUpRight } from "lucide-react";
import { OverviewData } from "../types";
import SafeImage from "./SafeImage";

interface OverviewProps {
  data: OverviewData;
}

export default function Overview({ data }: OverviewProps) {
  const handleCardClick = (link: string) => {
    const sectionId = link.replace("#", "");
    const targetElement = document.getElementById(sectionId);
    if (targetElement) {
      window.scrollTo({
        top: targetElement.offsetTop - 80,
        behavior: "smooth"
      });
    }
  };

  return (
    <section 
      id="tong-quan" 
      className="py-24 px-4 md:px-8 bg-obsidian-black border-b border-white/5 relative overflow-hidden"
    >
      {/* Background decorations for depth */}
      <div className="absolute right-0 top-1/4 w-96 h-96 bg-cyber-cyan/5 rounded-full blur-[120px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto">
        {/* Header Title Grid */}
        <div className="mb-16 text-left max-w-3xl">
          <h2 className="font-plus-jakarta text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white mb-4 sm:whitespace-nowrap uppercase">
            {data.secondaryTitle}
          </h2>
          <p className="text-gray-400 font-inter text-base md:text-lg leading-relaxed">
            {data.description}
          </p>
        </div>

        {/* Bento Grid Concept */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Big Featured Left Column Banner (occupies 5 columns out of 12) */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-5 relative rounded-2xl overflow-hidden min-h-[350px] lg:min-h-full border border-white/10 flex flex-col justify-end p-8 group shadow-lg"
          >
            {/* Background Image of opening crowd */}
            <div className="absolute inset-0 z-0">
              <SafeImage
                src={data.bgBanner}
                alt="Showroom Grand Launch Crowd"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-obsidian-black via-obsidian-black/40 to-transparent z-1" />
            </div>

            <div className="relative z-10">
              <span className="font-mono text-[10px] text-anodized-gold font-bold tracking-widest uppercase mb-1 block">
                {data.bannerSubTitle || "SAIGON CENTRE PREMIUM OPENING"}
              </span>
              <h3 className="font-plus-jakarta text-2xl font-bold text-white tracking-tight mb-3">
                {data.bannerTitle || "Không Gian Trải Nghiệm Công Nghệ Đỉnh Cao"}
              </h3>
              <p className="text-gray-300 font-inter text-sm leading-relaxed mb-6">
                {data.bannerDesc || "Chính thức mở cửa phục vụ cộng đồng chụp ảnh, quay phim, du lịch và đam mê công nghệ thế hệ mới đầu tiên tại trung tâm Sài Gòn."}
              </p>
              <button 
                onClick={() => handleCardClick("#dang-ky")}
                className="inline-flex items-center gap-2 text-cyber-cyan font-mono text-xs font-bold uppercase tracking-wider hover:text-white transition-colors cursor-pointer"
              >
                {data.bannerCta || ">> Đăng ký trải nghiệm ngay!"} <ArrowUpRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>

          {/* Grid Cards Container (occupies 7 columns out of 12, splitting into 2x2 inside) */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6">
            {data.cards.map((card, index) => (
              <motion.div
                key={card.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                onClick={() => handleCardClick(card.link)}
                className="relative rounded-2xl bg-matte-titanium border border-white/10 group hover:border-cyber-cyan/40 cursor-pointer hover:-translate-y-1.5 transition-all duration-300 shadow-lg hover:shadow-[0_20px_40px_rgba(0,0,0,0.6)] flex flex-col justify-between min-h-[260px] overflow-hidden p-6"
              >
                {/* Background Full Cover Image */}
                <div className="absolute inset-0 z-0">
                  <SafeImage
                    src={card.image}
                    alt={card.title}
                    className="w-full h-full object-cover transition-transform duration-750 group-hover:scale-110"
                  />
                </div>

                {/* Top Badge & Floating Action Circle */}
                <div className="flex items-start justify-between relative z-10">
                  <span className="px-3 py-1 rounded-full bg-obsidian-black/75 backdrop-blur-md border border-white/15 text-white font-mono text-[10px] uppercase font-semibold tracking-wider">
                    {card.badge}
                  </span>
                  
                  {/* Floating Action Circle */}
                  <div className="w-9 h-9 rounded-full bg-obsidian-black/75 backdrop-blur-md flex items-center justify-center border border-white/15 text-white group-hover:text-cyber-cyan group-hover:bg-cyber-cyan group-hover:border-cyber-cyan/35 transition-all duration-300">
                    <ArrowUpRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>

                {/* Title & Action Link */}
                <div className="relative z-10 mt-auto pt-16">
                  <h4 className="font-plus-jakarta text-[15px] xs:text-[17px] sm:text-xl font-bold text-white tracking-tight drop-shadow-md group-hover:text-cyber-cyan transition-colors duration-300 whitespace-pre-line">
                    {card.title}
                  </h4>
                  <span className="text-[11px] font-mono font-bold tracking-widest text-cyber-cyan group-hover:text-anodized-gold transition-colors inline-block mt-1 uppercase">
                    KHÁM PHÁ NGAY &gt;
                  </span>
                </div>
              </motion.div>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
}

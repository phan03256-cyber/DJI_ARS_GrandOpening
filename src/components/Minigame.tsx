import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Maximize2, ExternalLink, Trophy, Info, Camera, Calendar } from "lucide-react";
import { MinigameData } from "../types";
import SafeImage from "./SafeImage";

interface MinigameProps {
  data: MinigameData;
}

export default function Minigame({ data }: MinigameProps) {
  const [hoveredHotspot, setHoveredHotspot] = useState<string | null>(null);
  const [clickedHotspot, setClickedHotspot] = useState<string | null>(null);
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Dynamic vote simulations for interactive vibe
  const [simulationVotes, setSimulationVotes] = useState<Record<string, number>>({
    "suc-khoe": 22460,
    "may-man": 21672,
    "thanh-cong": 25741,
    "hanh-phuc": 20285,
    "binh-yen": 20487,
  });

  // Hotspots definitions representing 5 physical hoarding slots
  const hotspots = [
    {
      id: "suc-khoe",
      label: "Sức khỏe",
      title: "Giải Đặc Biệt",
      product: "DJI Lito X1",
      desc: "Kỷ nguyên drone thông minh",
      pdpLink: "https://djivietnam.com.vn/blogs/thong-tin-cong-nghe/ra-mat-dji-lito-x1-dji-lito-1-ky-nguyen-drone-thong-minh?srsltid=AfmBOoqlXGLkgscpWoeb-VLeGVWLATGszyaZYD4YmjQUdw0UYUaJJWwx",
      left: "4.8%",
      width: "15.5%",
      top: "16%",
      height: "70%",
      color: "#E5A93C", // Gold
      glowColor: "rgba(229, 169, 60, 0.45)",
      shadowClass: "shadow-[0_0_20px_rgba(229,169,60,0.4)]",
      borderColor: "border-[#E5A93C]",
      textColored: "text-[#E5A93C]",
      bubbles: ["💛", "⚡", "✨"],
      image: "/assets/Artboard 1.png"
    },
    {
      id: "may-man",
      label: "May mắn",
      title: "Giải Nhất",
      product: "DJI Osmo Action 6",
      desc: "Action camera hành trình thám hiểm thế hệ mới",
      pdpLink: "https://djivietnam.com.vn/products/dji-osmo-action-6?srsltid=AfmBOootZXP0fsYiQ50kjW3Pjw9jGdxzH3ZWsdd7IfKof0rHvWqXeL8-",
      left: "23.8%",
      width: "15.5%",
      top: "16%",
      height: "70%",
      color: "#FF3B30", // Red
      glowColor: "rgba(255, 59, 48, 0.45)",
      shadowClass: "shadow-[0_0_20px_rgba(255,59,48,0.4)]",
      borderColor: "border-[#FF3B30]",
      textColored: "text-[#FF3B30]",
      bubbles: ["🧧", "✨", "💰"],
      image: "/assets/Artboard 2.png"
    },
    {
      id: "thanh-cong",
      label: "Thành công",
      title: "Giải Ba",
      product: "DJI Osmo Pocket 4",
      desc: "Gimbal camera bỏ túi thông minh",
      pdpLink: "https://djivietnam.com.vn/products/dji-osmo-pocket-4",
      left: "42.8%",
      width: "15.5%",
      top: "16%",
      height: "70%",
      color: "#E5A93C", // Gold
      glowColor: "rgba(229, 169, 60, 0.45)",
      shadowClass: "shadow-[0_0_20px_rgba(229,169,60,0.4)]",
      borderColor: "border-[#E5A93C]",
      textColored: "text-[#E5A93C]",
      bubbles: ["🏆", "👑", "⭐"],
      image: "/assets/Artboard 3.png"
    },
    {
      id: "hanh-phuc",
      label: "Hạnh phúc",
      title: "Giải Nhì",
      product: "DJI Osmo Mobile 8P",
      desc: "Gimbal chống rung di động cao cấp",
      pdpLink: "https://djivietnam.com.vn/products/dji-osmo-mobile-8p",
      left: "61.8%",
      width: "15.5%",
      top: "16%",
      height: "70%",
      color: "#FF2D55", // Pink
      glowColor: "rgba(255, 45, 85, 0.45)",
      shadowClass: "shadow-[0_0_20px_rgba(255,45,85,0.4)]",
      borderColor: "border-[#FF2D55]",
      textColored: "text-[#FF2D55]",
      bubbles: ["💖", "🎁", "🎈"],
      image: "/assets/Artboard 4.png"
    },
    {
      id: "binh-yen",
      label: "Bình yên",
      title: "Giải Khuyến Khích",
      product: "DJI Mic Mini 2",
      desc: "Bộ thu âm không dây siêu nhỏ gọn",
      pdpLink: "https://djivietnam.com.vn/products/dji-mic-mini-2",
      left: "80.8%",
      width: "15.5%",
      top: "16%",
      height: "70%",
      color: "#34C759", // Green
      glowColor: "rgba(52, 199, 89, 0.45)",
      shadowClass: "shadow-[0_0_20px_rgba(52,199,89,0.4)]",
      borderColor: "border-[#34C759]",
      textColored: "text-[#34C759]",
      bubbles: ["🕊️", "🧘", "🍃"],
      image: "/assets/Artboard 5.png"
    }
  ];

  const handleHotspotClick = (hId: string, pdpUrl: string) => {
    setSimulationVotes(prev => ({
      ...prev,
      [hId]: prev[hId] + 1
    }));
    setClickedHotspot(hId);
    setTimeout(() => setClickedHotspot(null), 500);
    window.open(pdpUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <section 
      id="minigame" 
      className="pt-20 pb-8 px-4 md:px-8 bg-[#09090E] border-b border-white/5 relative overflow-hidden"
    >
      {/* Background radial soft light */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-cyber-cyan/5 rounded-full blur-[140px] pointer-events-none" />

      <div className="max-w-7xl mx-auto relative z-10">
        
        {/* Module Header */}
        <div className="mb-14 text-left border-l-[3px] border-cyber-cyan pl-6 md:pl-8 py-1">
          <h2 className="font-plus-jakarta text-3xl md:text-5xl font-bold tracking-tight text-white leading-[1.1] mb-4 uppercase">
            {data.primaryTitle || 'Minigame "Chạm Mơ Ước - Rinh Siêu Phẩm"'}
          </h2>
          <div className="flex flex-col md:flex-row md:items-center gap-3 md:gap-4 text-gray-400 font-inter text-sm md:text-base">
            <span className="font-mono font-bold text-anodized-gold uppercase tracking-wider bg-anodized-gold/5 px-3 py-1.5 rounded-lg border border-anodized-gold/15 inline-block w-fit text-sm sm:text-base shrink-0">
              {data.secondaryTitle || 'Từ 13/06 đến 14:00 ngày 29/06/2026'}
            </span>
          </div>
        </div>

        {/* 16:9 Widescreen Landscape Interactive Hoarding Frame */}
        <div className="max-w-6xl mx-auto mb-12">
          <div className="flex items-center justify-between mb-4 px-1">
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyber-cyan opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-cyber-cyan"></span>
              </span>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setIsFullscreen(true)}
                className="px-4 py-2 bg-white/5 hover:bg-[#E5A93C]/10 hover:text-[#E5A93C] border border-white/10 hover:border-[#E5A93C]/20 rounded-xl text-xs font-mono font-bold text-gray-300 transition-all cursor-pointer flex items-center gap-2"
                title="Click để phóng to chế độ rạp hát"
              >
                <Maximize2 className="w-4 h-4" />
                CHẾ ĐỘ TOÀN CẢNH
              </button>

              <div className="px-4 py-2 bg-white/5 border border-white/10 rounded-xl text-xs font-mono font-bold text-anodized-gold flex items-center gap-2 select-none">
                <Calendar className="w-4 h-4 text-anodized-gold" />
                <span>05.07.2026</span>
              </div>
            </div>
          </div>

          {/* Interactive Responsive Box */}
          <div className="relative w-full h-auto aspect-[16/7.7] rounded-2xl border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.7)] group bg-[#09090E] overflow-hidden">
            
            {/* Aspect-ratio coordinates wrapper (always perfect 16:9) to keep hotspot positions absolutely perfect! */}
            <div className="absolute top-0 left-0 w-full aspect-[16/9] origin-top">
              {/* Background 16:9 image wrapper to avoid clipping tooltips */}
              <div className="absolute inset-0 rounded-2xl overflow-hidden z-0">
                <SafeImage 
                  src={data.bgBanner || "./assets/s3_hoarding_mockup_01.jpg"} 
                  alt="DJI Saigon Centre Hoarding"
                  className="w-full h-full object-cover object-top filter brightness-[0.88] contrast-[1.03] transition-all duration-700 select-none pb-0"
                />
                {/* Premium cosmic grid lines overlay for technical mood */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#09090E]/80 via-transparent to-black/30 pointer-events-none" />
              </div>

            {/* Absolute positioning of physical hotspots */}
            {hotspots.map((h) => {
              const itemVotes = simulationVotes[h.id] || 0;
              const formattedVotes = String(itemVotes).padStart(5, "0");
              const isHovered = hoveredHotspot === h.id;
              const isClicked = clickedHotspot === h.id;

              return (
                <div
                  key={h.id}
                  onMouseEnter={() => setHoveredHotspot(h.id)}
                  onMouseLeave={() => setHoveredHotspot(null)}
                  onClick={() => handleHotspotClick(h.id, h.pdpLink)}
                  className="absolute transition-all duration-300 flex flex-col justify-between items-center group/spot cursor-pointer overflow-visible z-10"
                  style={{
                    left: h.left,
                    width: h.width,
                    top: h.top,
                    height: h.height,
                  }}
                >
                  {/* Cyber touch pulsing ring frame */}
                  <div 
                    className={`absolute inset-0 border transition-all duration-500 scale-95 flex flex-col justify-between p-2.5 select-none overflow-hidden rounded-2xl ${
                      isHovered 
                        ? "scale-100 z-20" 
                        : ""
                    }`}
                    style={{
                      borderColor: isHovered ? h.color : "rgba(255,255,255,0.06)",
                      borderWidth: isHovered ? "2px" : "1.2px",
                      backgroundColor: "transparent",
                      boxShadow: isHovered ? `0 8px 25px ${h.color}25` : "none"
                    }}
                  >
                    {/* Embedded Product Mockup Always-on Background Graphic */}
                    <div className="absolute inset-0 z-0 overflow-hidden bg-transparent p-2 md:p-3 flex items-center justify-center">
                      <SafeImage
                        src={h.image}
                        alt={h.product}
                        className="w-full h-full max-h-[85%] object-contain transition-transform duration-700 ease-out group-hover/spot:scale-110 z-0"
                      />
                      {/* Subtly balanced soft gradient map for floating hologram effect and premium vibe */}
                      <div className="absolute inset-0 bg-gradient-to-b from-white/5 via-transparent to-black/5 pointer-events-none z-1" />
                    </div>

                    {/* Glowing LED Counter inside slot replica */}
                    <div className="w-full flex justify-center pt-1 shrink-0 relative z-10">
                      <div className="font-mono text-[9px] md:text-xs tracking-widest bg-black/90 border border-[#E5A93C]/30 font-bold px-1.5 py-0.5 rounded text-cyber-cyan shadow-md text-center select-none" style={{ borderColor: h.color }}>
                        {formattedVotes}
                      </div>
                    </div>

                    {/* Target Circle focal point with ping indicator */}
                    <div className="relative w-7 h-7 md:w-9 opacity-90 group-hover/spot:opacity-100 transition-opacity my-auto flex items-center justify-center relative z-10">
                      <div 
                        className="absolute w-5 h-5 md:w-7 md:h-7 rounded-full border animate-ping"
                        style={{ borderColor: h.color, backgroundColor: `${h.color}15` }}
                      />
                      <div 
                        className="w-2.5 h-2.5 md:w-3.5 md:h-3.5 rounded-full shadow-[0_0_8px_rgba(0,0,0,0.5)]"
                        style={{ backgroundColor: h.color }}
                      />
                    </div>
                  </div>

                  {/* Bubbles float effect */}
                  {isHovered && (
                    <div className="absolute inset-0 pointer-events-none overflow-hidden select-none">
                      {h.bubbles.map((b, bIdx) => (
                        <span
                          key={bIdx}
                          className="absolute text-xs md:text-sm animate-bounce"
                          style={{
                            top: `${20 + bIdx * 20}%`,
                            left: bIdx % 2 === 0 ? "5%" : "80%",
                            animationDelay: `${bIdx * 0.1}s`,
                            opacity: 0.8
                          }}
                        >
                          {b}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Hover interactive card PDP link card preview widget */}
                  <AnimatePresence>
                    {isHovered && (
                      <motion.div
                        initial={{ opacity: 0, y: -12, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: -6, scale: 0.95 }}
                        transition={{ duration: 0.25 }}
                        className="absolute bottom-[104%] left-1/2 -translate-x-1/2 bg-gray-950/95 border border-white/15 p-2.5 rounded-2xl shadow-[0_25px_50px_-12px_rgba(0,0,0,0.8)] w-48 md:w-56 lg:w-64 z-30 pointer-events-none text-left backdrop-blur-md"
                        style={{ borderTopColor: h.color, borderTopWidth: '3px' }}
                      >
                        <div className="relative aspect-[9/16] w-full rounded-xl overflow-hidden border border-white/10 bg-black/40 mb-2 p-4 flex items-center justify-center">
                          <SafeImage
                            src={h.image}
                            alt={h.product}
                            className="w-full h-full object-contain"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                        </div>

                        <div className="flex items-center justify-between gap-1 border-b border-white/5 pb-1 mb-1">
                          <span className="font-mono text-[9px] font-bold uppercase text-gray-300 flex items-center gap-1">
                            <Sparkles className="w-2.5 h-2.5" style={{ color: h.color }} />
                            {h.label}
                          </span>
                          <span className={`text-[8px] font-mono leading-none tracking-widest flex items-center gap-0.5 font-bold shrink-0 ${h.textColored}`}>
                            ĐỒNG BỘ PDP <ExternalLink className="w-2 h-2" />
                          </span>
                        </div>
                        <h5 className="font-plus-jakarta text-xs font-bold text-white leading-snug">
                          {h.product}
                        </h5>
                        <p className="text-gray-400 text-[10px] leading-normal mt-0.5">
                          {h.desc}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
            </div> {/* Closing aspect-ratio coordinates wrapper */}
          </div>
        </div>

        {/* Modular companion metadata block: Mechanics grid beneath widescreen */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch max-w-5xl mx-auto">
          
          {/* Box 1: Offline Check-in step mechanics */}
          <div className="p-4 md:p-5 bg-matte-titanium border border-white/5 rounded-2xl text-left flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Camera className="w-4 h-4 text-cyber-cyan" />
                <h4 className="font-plus-jakarta text-[11px] md:text-xs font-bold text-white tracking-wider uppercase">
                  {data.stepsTitle || "3 Bước Ghi Danh Thực Tế (O2O)"}
                </h4>
              </div>
              <div className="space-y-2 text-xs">
                {data.steps?.map((stepItem, idx) => (
                  <div key={idx} className="flex gap-2.5 items-start bg-white/[0.02] p-2.5 rounded-xl border border-white/[0.03]">
                    <span className="w-4 h-4 rounded-full bg-cyber-cyan/10 border border-cyber-cyan/35 flex items-center justify-center font-mono text-[8.5px] font-bold text-cyber-cyan shrink-0 mt-0.5">
                      {idx + 1}
                    </span>
                    <div>
                      <strong className="text-white text-[11px] block font-bold">{stepItem.label}</strong>
                      <p className="text-gray-400 text-[10px] leading-snug mt-0.5">{stepItem.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Box 2: General Rules & Conditions check */}
          <div className="p-6 bg-matte-titanium border border-white/5 rounded-2xl text-left flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <Info className="w-5 h-5 text-[#34C759]" />
                <h4 className="font-plus-jakarta text-sm font-bold text-white tracking-wide uppercase">
                  {data.termsTitle || "THỜI GIAN QUAY SỐ & THỂ LỆ CHƯƠNG TRÌNH"}
                </h4>
              </div>
              <ul className="space-y-2 text-[11px] text-gray-300 font-inter">
                {data.terms?.slice(0, 2).map((term, idx) => (
                  <li key={idx} className="flex gap-2 items-start leading-relaxed">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#34C759] shrink-0 mt-1.5" />
                    <span>{term}</span>
                  </li>
                ))}
              </ul>
              
              <div className="pt-2">
                <a 
                  href="https://l.facebook.com/l.php?u=https%3A%2F%2Fdocs.google.com%2Fdocument%2Fd%2F1FDBPsjt0kju3yQ-zKdJvsciN2O_VGa8AVrQ4-1iCfT8%2Fedit%3Fusp%3Ddrive_link&h=AUBclfkkUXX3Kvk3iQuTQ7C8SISKTlIFaI_ke4nqzeCFgDCjTG2dp88tcWjpLxKtOjQectlQH7jQSJUSyw0JFhdiwV8k_p3a5VRJDlX5jCPcyd02SUIiO3aMk5UMwLInRXwpkMxxAFv9392X2g&__tn__=-UK-R&c[0]=AUDJKkF2loIyoeXR4E_SO1endKll3kbdTAJSJcCpvlz0eKf2ak5aUDWbrrSnTUJ4jmnL7leMRqKcvkyzof4jVuav5ppf-FtmSgE1iWFj_VtusZkNOUqtiuF1cb9RSknioTWeVva0QHn7ggkDetzkW8EzoVUCg-ur8CM4dPtrD7RSZdoAmefXkj34txTku7Yuylc"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full flex items-center justify-between p-3.5 bg-cyber-cyan/5 hover:bg-cyber-cyan/10 border border-cyber-cyan/20 hover:border-cyber-cyan/40 rounded-xl transition-all group/tc-link cursor-pointer"
                >
                  <div className="flex items-center gap-2">
                    <Info className="w-4 h-4 text-cyber-cyan shrink-0 animate-pulse" />
                    <span className="text-[10px] md:text-xs font-bold text-cyber-cyan uppercase tracking-wide">
                      XEM ĐIỀU KHOẢN & THỂ LỆ CHI TIẾT
                    </span>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-cyber-cyan transition-transform group-hover/tc-link:translate-x-0.5 group-hover/tc-link:-translate-y-0.5" />
                </a>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* Fullscreen Cinematic Widescreen Mode Modal */}
      <AnimatePresence>
        {isFullscreen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/98 backdrop-blur-xl flex items-center justify-center p-4"
          >
            <div className="max-w-6xl w-full bg-[#0E0E14] border border-white/10 rounded-2xl overflow-hidden shadow-2xl relative">
              <div className="p-4 bg-white/5 border-b border-white/5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#E5A93C] animate-ping" />
                  <span className="font-mono text-xs font-bold text-gray-300 uppercase tracking-widest">
                    HOARDING INTERACTIVE LANDSCAPE MAP
                  </span>
                </div>
                <button
                  onClick={() => setIsFullscreen(false)}
                  className="px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-lg text-xs font-mono font-bold text-white cursor-pointer"
                >
                  ĐÓNG [ESC]
                </button>
              </div>

              {/* The Actual 16:9 viewport */}
              <div className="relative w-full h-auto aspect-[16/7.7] bg-black rounded-b-2xl overflow-hidden">
                {/* Aspect-ratio coordinates wrapper (always perfect 16:9) to keep hotspot positions absolutely perfect! */}
                <div className="absolute top-0 left-0 w-full aspect-[16/9] origin-top">
                  <div className="absolute inset-0 rounded-b-2xl overflow-hidden z-0">
                    <SafeImage 
                      src={data.bgBanner || "./assets/s3_hoarding_mockup_01.jpg"} 
                      alt="DJI Saigon Centre Hoarding"
                      className="w-full h-full object-cover object-top filter brightness-95"
                    />
                  </div>
                
                {/* Overlay hotspots */}
                {hotspots.map((h) => {
                  const itemVotes = simulationVotes[h.id] || 0;
                  const formattedVotes = String(itemVotes).padStart(5, "0");
                  const isHovered = hoveredHotspot === h.id;

                  return (
                    <div
                      key={h.id + "-fs"}
                      onMouseEnter={() => setHoveredHotspot(h.id)}
                      onMouseLeave={() => setHoveredHotspot(null)}
                      onClick={() => handleHotspotClick(h.id, h.pdpLink)}
                      className="absolute transition-all duration-300 flex flex-col justify-between items-center cursor-pointer overflow-visible"
                      style={{
                        left: h.left,
                        width: h.width,
                        top: h.top,
                        height: h.height,
                      }}
                    >
                      <div 
                        className={`absolute inset-0 border transition-all duration-500 scale-95 flex flex-col justify-between p-3.5 select-none overflow-hidden rounded-2xl ${
                          isHovered 
                            ? "scale-100 z-20" 
                            : ""
                        }`}
                        style={{
                          borderColor: isHovered ? h.color : "rgba(255,255,255,0.06)",
                          borderWidth: isHovered ? "2px" : "1.2px",
                          backgroundColor: "transparent",
                          boxShadow: isHovered ? `0 8px 25px ${h.color}25` : "none"
                        }}
                      >
                        {/* Embedded Mockup background always visible */}
                        <div className="absolute inset-0 z-0 overflow-hidden bg-transparent p-2 md:p-3 flex items-center justify-center">
                          <SafeImage
                            src={h.image}
                            alt={h.product}
                            className="w-full h-full max-h-[85%] object-contain transition-transform duration-700 ease-out group-hover/spot:scale-110 z-0"
                          />
                          {/* Subtly balanced soft gradient map for floating hologram effect and premium vibe */}
                          <div className="absolute inset-0 bg-gradient-to-b from-white/5 via-transparent to-black/5 pointer-events-none z-1" />
                        </div>

                        <div className="w-full flex justify-center pt-1.5 relative z-10">
                          <div className="font-mono text-[9px] md:text-sm tracking-widest bg-black/90 border border-[#E5A93C]/30 font-bold px-2 py-0.5 rounded text-cyber-cyan shadow-md text-center select-none" style={{ borderColor: h.color }}>
                            {formattedVotes}
                          </div>
                        </div>

                        <div className="relative w-9 h-9 opacity-90 group-hover/spot:opacity-100 transition-opacity my-auto flex items-center justify-center relative z-10">
                          <div 
                            className="absolute w-7 h-7 rounded-full border animate-ping"
                            style={{ borderColor: h.color, backgroundColor: `${h.color}15` }}
                          />
                          <div 
                            className="w-3.5 h-3.5 rounded-full shadow-[0_0_8px_rgba(0,0,0,0.5)]"
                            style={{ backgroundColor: h.color }}
                          />
                        </div>
                      </div>

                      {/* Floating tooltip */}
                      <AnimatePresence>
                        {isHovered && (
                          <motion.div
                            initial={{ opacity: 0, y: -12, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -6, scale: 0.95 }}
                            transition={{ duration: 0.25 }}
                            className="absolute bottom-[104%] left-1/2 -translate-x-1/2 bg-gray-950/95 border border-white/15 p-2.5 rounded-2xl shadow-[0_25px_50px_-12px_rgba(0,0,0,0.8)] w-48 md:w-56 lg:w-64 z-30 pointer-events-none text-left backdrop-blur-md"
                            style={{ borderTopColor: h.color, borderTopWidth: '3px' }}
                          >
                            <div className="relative aspect-[9/16] w-full rounded-xl overflow-hidden border border-white/10 bg-black/40 mb-2 p-4 flex items-center justify-center">
                              <SafeImage
                                src={h.image}
                                alt={h.product}
                                className="w-full h-full object-contain"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent pointer-events-none" />
                            </div>

                            <div className="flex items-center justify-between gap-1 border-b border-white/5 pb-1 mb-1">
                              <span className="font-mono text-[9px] font-bold uppercase text-gray-300 flex items-center gap-1">
                                <Sparkles className="w-2.5 h-2.5" style={{ color: h.color }} />
                                {h.label}
                              </span>
                              <span className={`text-[8px] font-mono leading-none tracking-widest flex items-center gap-0.5 font-bold shrink-0 ${h.textColored}`}>
                                CHI TIẾT ↗
                              </span>
                            </div>
                            <h5 className="font-plus-jakarta text-xs font-bold text-white leading-snug">
                              {h.product}
                            </h5>
                            <p className="text-gray-400 text-[10px] leading-normal mt-0.5">
                              {h.desc}
                            </p>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
                </div> {/* Closing aspect coordinate system wrapper */}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}

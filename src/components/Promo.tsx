import React from "react";
import { PromoData } from "../types";
import SafeImage from "./SafeImage";

interface PromoProps {
  data: PromoData;
}

export default function Promo({ data }: PromoProps) {
  return (
    <section 
      id="khuyen-mai" 
      className="py-24 px-4 md:px-8 bg-[#0B0B0F] border-b border-white/5 relative overflow-hidden"
    >
      {/* Decorative dark background panels */}
      <div className="absolute left-1/3 top-1/4 w-[600px] h-[600px] bg-cyber-cyan/5 rounded-full blur-[140px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto">
        
        {/* Module Header (Adaptive Split layout above) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-16">
          <div className="lg:col-span-8 text-left">
            <h2 className="font-plus-jakarta text-2xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white mb-4 sm:whitespace-nowrap uppercase">
              {data.primaryTitle}
            </h2>
            <p className="text-gray-300 font-inter text-base md:text-lg leading-relaxed text-pretty">
              {data.secondaryTitle} <span className="inline-block whitespace-nowrap">{data.description}</span>
            </p>
          </div>
          
          <div className="lg:col-span-4 text-left lg:text-right">
            <span className="text-xs text-gray-500 font-mono block">
              GRAND OPENING OFFER • 05.07.2026
            </span>
          </div>
        </div>

        {/* Adaptive Showcase layout: Restructured into premium tier rows */}
        <div className="flex flex-col gap-8 w-full max-w-7xl mx-auto">
          
          {/* Row 1: DJI Romo Split & Key Visual (Giảm 40%) - Main Hero card row */}
          {data.vouchers[4] && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 w-full max-w-7xl mx-auto items-stretch">
              {/* Left Column: DJI Romo Voucher Card */}
              {(() => {
                const voucher = data.vouchers[4];
                return (
                  <div
                    className="relative rounded-2xl border border-[#E5A93C]/35 overflow-hidden group bg-gradient-to-br from-[#1F1B12] via-[#0E0E12] to-[#0A0A0E] flex flex-col justify-between p-6 md:p-8 min-h-[400px] md:min-h-[440px] h-full shadow-[0_10px_30px_rgba(229,169,60,0.12)]"
                  >
                    {/* Background Golden Radial Glow (Golden Light Leak behind robot) */}
                    <div className="absolute right-[-10%] bottom-[-10%] w-[75%] h-[95%] rounded-full blur-[65px] pointer-events-none z-0 opacity-80 bg-gradient-to-br from-[#E5A93C]/20 via-[#FF6900]/10 to-transparent" />

                    {/* Full-bleed Product Image */}
                    <div className="absolute inset-0 z-0 select-none pointer-events-none w-full h-full">
                      <SafeImage
                        src={voucher.image}
                        alt="DJI ROMO S"
                        className="w-full h-full object-cover object-right-bottom"
                      />
                      {/* Premium soft dark gradient to ensure high readability of overlay text on left side */}
                      <div className="absolute inset-0 bg-gradient-to-r from-black/95 via-black/60 to-black/10 pointer-events-none" />
                    </div>

                    {/* Content Section */}
                    <div className="relative z-10 w-full h-full flex flex-col justify-between text-left select-none flex-grow gap-4">
                      {/* Top Row: Logo & Tag */}
                      <div className="flex items-center justify-end w-full min-h-[20px]">
                        {/* Special Discount badge removed */}
                      </div>

                      {/* Middle: Promotion info */}
                      <div className="flex flex-col gap-3 pr-[5%] mt-2">
                        <span className="text-[10px] sm:text-xs text-[#E5A93C] font-bold font-mono uppercase tracking-widest">
                          SỰ KIỆN KHAI TRƯƠNG SHOWROOM
                        </span>
                        <h4 className="font-plus-jakarta text-white uppercase leading-none tracking-tight flex flex-col gap-1.5">
                          <span className="text-[10px] md:text-xs font-bold text-gray-400 tracking-widest">
                            CƠ HỘI SỞ HỮU ĐẶC QUYỀN LÊN ĐẾN
                          </span>
                          <span className="flex items-baseline gap-1 mt-1">
                            <span className="text-6xl sm:text-7xl md:text-8xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-[#E5A93C] via-[#FFB800] to-white tracking-tighter filter drop-shadow-[0_4px_20px_rgba(229,169,60,0.35)] leading-none">
                              40%
                            </span>
                          </span>
                        </h4>
                        <p className="text-gray-300 font-inter text-xs md:text-sm mt-1 leading-relaxed max-w-[280px]">
                          Chỉ áp dụng trực tiếp tại cửa hàng
                        </p>
                      </div>

                      {/* Footer Row */}
                      <div className="flex items-center justify-between border-t border-white/10 pt-3 mt-auto w-full">
                        <span className="text-[9px] md:text-[10px] font-mono text-gray-400 uppercase tracking-widest leading-none">
                          05.07.2026 • SAIGON CENTRE
                        </span>
                      </div>
                    </div>

                    {/* Static decorative visual frame */}
                    <div className="absolute inset-0 border border-amber-500/10 rounded-2xl pointer-events-none z-20" />
                  </div>
                );
              })()}

              {/* Right Column: Key Visual */}
              <div className="relative rounded-2xl border border-white/10 overflow-hidden group shadow-2xl bg-[#0B0B0F] min-h-[400px] md:min-h-[440px] flex flex-col justify-end">
                {/* Background image s4_promo_keyvisual_01.jpg.jpg representing DJI Ecosystem */}
                <div className="absolute inset-0 z-0 flex items-center justify-center">
                  <SafeImage
                    src={data.keyVisual}
                    alt="DJI Showcase"
                    className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                  />
                </div>
              </div>
            </div>
          )}

        </div>

      </div>
    </section>
  );
}

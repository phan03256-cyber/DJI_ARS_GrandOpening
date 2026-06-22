import React, { useState } from "react";
import { motion } from "motion/react";
import { Calendar, Sparkles, MapPin, CheckCircle, Share2, Facebook, Users, Globe, ExternalLink, User, Mail, Phone, Briefcase } from "lucide-react";
import { ShowroomData } from "../types";
import { saveRegistrationLocal } from "../lib/registrationsStorage";

interface ShowroomProps {
  data: ShowroomData;
}

export default function Showroom({ data }: ShowroomProps) {
  // Contact Form states
  const [fullname, setFullname] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [socialLink, setSocialLink] = useState<string>("");
  const [occupation, setOccupation] = useState<string>("");
  
  // Registration completed state
  const [registered, setRegistered] = useState<boolean>(false);
  const [verificationCode, setVerificationCode] = useState<string>("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullname || !phone || !email) return;

    // Generate random 6-character hex uppercase claim code
    const randCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    const code = `DJI-PASS-${randCode}`;
    setVerificationCode(code);
    setRegistered(true);

    // Save locally to database for Sheets sync
    saveRegistrationLocal({
      id: code,
      type: "Showroom",
      fullname,
      phone,
      email,
      detail: `Nghề nghiệp / Lĩnh vực: ${occupation || "Không có"} | Khách đăng ký trải nghiệm sớm`,
      socialLink: socialLink || "",
    });
  };

  const handleReset = () => {
    setRegistered(false);
    setFullname("");
    setPhone("");
    setEmail("");
    setSocialLink("");
    setOccupation("");
  };

  return (
    <section 
      id="dang-ky" 
      className="py-24 px-4 md:px-8 bg-[#0B0B0F] relative overflow-hidden"
    >
      {/* Decorative dark vector grid in background */}
      <div className="absolute inset-0 cyber-grid opacity-15 pointer-events-none" />
      <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-cyber-cyan/5 rounded-full blur-[150px] pointer-events-none" />

      <div className="max-w-7xl mx-auto">
        
        {/* Module Header */}
        <div className="mb-14 text-left max-w-3xl">
          <h2 className="font-plus-jakarta text-3xl md:text-5xl font-bold tracking-tight text-white mb-4 uppercase">
            {data.primaryTitle}
          </h2>
          <p className="text-gray-400 font-inter text-base md:text-lg">
            {data.secondaryTitle} • {data.description}
          </p>
        </div>

        {/* Split Dashboard layout (60% Left, 40% Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          
          {/* Left Column details & forms (60% width) */}
          <div className="lg:col-span-7 bg-matte-titanium p-6 md:p-8 rounded-2xl border border-white/5 shadow-md flex flex-col justify-between">
            
            {!registered ? (
              <div>
                {/* Event general schedules */}
                <div className="p-4 bg-obsidian-black/50 border border-white/5 rounded-xl flex flex-col md:flex-row gap-4 items-start md:items-center justify-between mb-8">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-anodized-gold shrink-0" />
                    <div className="text-left font-inter text-sm">
                      <span className="text-xs text-gray-500 block">Thời gian diễn ra lễ đón khách</span>
                      <strong className="text-white">Mở cửa đón khách từ 12:00 ngày 05.07.2026</strong>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-cyber-cyan shrink-0 mt-0.5" />
                    <div className="text-left font-inter text-sm">
                      <span className="text-xs text-gray-500 block">Địa điểm showroom</span>
                      <strong className="text-white block leading-snug">
                        Lầu 4
                        <span className="block text-gray-300 font-normal text-xs mt-0.5">Saigon Centre, TP.HCM</span>
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Form starts */}
                <form onSubmit={handleSubmit} className="space-y-4 text-left">
                  <h5 className="font-plus-jakarta text-sm font-bold text-white mb-2 tracking-wide uppercase">
                    ĐĂNG KÝ VÉ TRẢI NGHIỆM SHOWROOM VIP
                  </h5>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Name */}
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <input
                        type="text"
                        required
                        value={fullname}
                        onChange={(e) => setFullname(e.target.value)}
                        placeholder="Họ và tên *"
                        className="w-full bg-obsidian-black border border-white/5 focus:border-[#E5A93C]/50 focus:ring-1 focus:ring-[#E5A93C] px-11 py-3 text-sm text-white rounded-xl focus:outline-none font-inter"
                      />
                    </div>
                    {/* Phone */}
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <input
                        type="tel"
                        required
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="Số điện thoại *"
                        className="w-full bg-obsidian-black border border-white/5 focus:border-[#E5A93C]/50 focus:ring-1 focus:ring-[#E5A93C] px-11 py-3 text-sm text-white rounded-xl focus:outline-none font-inter"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Email */}
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="Địa chỉ Email *"
                        className="w-full bg-obsidian-black border border-white/5 focus:border-[#E5A93C]/50 focus:ring-1 focus:ring-[#E5A93C] px-11 py-3 text-sm text-white rounded-xl focus:outline-none font-inter"
                      />
                    </div>
                    {/* Occupation input */}
                    <div className="relative">
                      <Briefcase className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                      <input
                        type="text"
                        placeholder="Nghề nghiệp / Lĩnh vực"
                        value={occupation}
                        onChange={(e) => setOccupation(e.target.value)}
                        className="w-full bg-obsidian-black border border-white/5 focus:border-[#E5A93C]/50 focus:ring-1 focus:ring-[#E5A93C] px-11 py-3 text-sm text-white rounded-xl focus:outline-none font-inter"
                      />
                    </div>
                  </div>

                  {/* Social links */}
                  <div className="relative">
                    <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                    <input
                      type="url"
                      value={socialLink}
                      onChange={(e) => setSocialLink(e.target.value)}
                      placeholder="Link kênh truyền thông xã hội (TikTok, Facebook, Youtube, Portfolio nếu có)"
                      className="w-full bg-obsidian-black border border-white/5 focus:border-[#E5A93C]/50 focus:ring-1 focus:ring-[#E5A93C] px-11 py-3 text-sm text-white rounded-xl focus:outline-none font-inter"
                    />
                  </div>

                  <p className="text-[11px] text-gray-500 font-inter pt-2 text-left leading-relaxed">
                    * Bằng cách bấm đăng ký, bạn sẽ nhận được một VIP Code điện tử dùng để xuất trình khi đến trải nghiệm tại DJI ARS Saigon Centre vào ngày 05.07.2026.
                  </p>

                  <button
                    type="submit"
                    className="w-full py-4 rounded-xl font-plus-jakarta font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer transition-all duration-300 mt-6 bg-gradient-to-r from-cyber-cyan to-blue-600 text-obsidian-black hover:from-white hover:to-white shadow-glow-cyan hover:shadow-white/20"
                  >
                    Đăng Ký Trải Nghiệm Ngay →
                  </button>
                </form>
              </div>
            ) : (
              /* Claim box code generated rendering layout */
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-10 text-center space-y-6"
              >
                <div className="w-16 h-16 rounded-full bg-green-500/10 border-2 border-green-400/30 text-green-400 flex items-center justify-center mx-auto shadow-lg animate-bounce">
                  <CheckCircle className="w-8 h-8" />
                </div>

                <div className="max-w-md mx-auto space-y-4">
                  <h4 className="font-plus-jakarta text-2xl font-bold text-white uppercase">
                    ĐẶT LỊCH THÀNH CÔNG!
                  </h4>
                  
                  {/* Prescribed completed registration message */}
                  <div className="p-4 rounded-xl bg-cyber-cyan/5 border border-cyber-cyan/30 text-[#E5A93C] text-sm font-inter leading-relaxed">
                    Cảm ơn bạn đã đăng ký thông tin. DJI Việt Nam rất hân hạnh được chào đón bạn. Hãy đến sớm để nhận đặc quyền và hướng dẫn nhé!
                  </div>

                  <div className="flex justify-center pt-2">
                    <button
                      onClick={handleReset}
                      className="w-full py-3 border border-white/10 hover:border-white/20 text-xs font-semibold text-gray-300 font-inter rounded-xl cursor-pointer"
                    >
                      Đăng ký cho bạn bè
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

          </div>

          {/* Right Column Chào kết (40% width) - Replaces the limited promotional card */}
          <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-[#E5A93C]/20 p-8 flex flex-col justify-between bg-matte-titanium min-h-[450px] lg:min-h-full shadow-glow-gold/10 backdrop-blur-md">
            <div className="absolute inset-0 bg-gradient-to-br from-black/40 via-transparent to-anodized-gold/5 pointer-events-none z-0" />
            


            <div className="relative z-10 my-auto py-6 space-y-4 text-left">
              <h3 className="font-plus-jakarta text-sm sm:text-base md:text-lg lg:text-xl font-bold text-white tracking-tight leading-snug whitespace-pre-line max-w-full lg:max-w-full">
                {(data.closingTitle || "Cảm ơn bạn đã đồng hành cùng DJI Việt Nam\ntrên hành trình khơi nguồn sáng tạo!")
                  .replace(/DJI\s+Việt\s+Nam/g, "DJI\u00a0Việt\u00a0Nam")
                  .replace(/sáng(\s+)tạo!/, "sáng\u00a0tạo!")}
              </h3>
              
              <p className="text-gray-300 font-inter text-xs leading-relaxed max-w-sm">
                {data.closingDesc || "Để không bỏ lỡ bất kỳ cập nhật nào về sự kiện khai trương, các chương trình ưu đãi độc quyền, cũng như các mẹo làm chủ thiết bị từ các chuyên gia, hãy nhấn theo dõi chúng tôi trên các kênh mạng xã hội chính thức nhé."}
              </p>

              {/* Social items Container with nice design */}
              <div className="space-y-3 pt-3">
                <span className="font-sans text-[11px] font-bold text-[#E5A93C] block mb-2">
                  {data.closingConnectLabel || "🌐 Kết nối cùng DJI by Global Vision tại đây:"}
                </span>

                <div className="grid grid-cols-1 gap-2.5">
                  {data.socialLinks?.map((link) => {
                    const getIcon = (id: string) => {
                      if (id === "facebook") return <Facebook className="w-4 h-4 text-[#1877F2]" />;
                      if (id === "community") return <Users className="w-4 h-4 text-cyber-cyan" />;
                      return <Globe className="w-4 h-4 text-[#34C759]" />;
                    };

                    return (
                      <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between p-3 rounded-xl bg-obsidian-black/80 hover:bg-black border border-white/5 hover:border-white/20 transition-all duration-300 group cursor-pointer"
                      >
                        <div className="flex items-center gap-2.5">
                          {getIcon(link.id)}
                          <span className="font-plus-jakarta text-xs font-semibold text-white group-hover:text-cyber-cyan transition-colors">
                            {link.name}
                          </span>
                        </div>
                        <ExternalLink className="w-3.5 h-3.5 text-gray-500 group-hover:text-white transition-colors" />
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="relative z-10 pt-4 border-t border-white/5 text-left">
              <p className="font-plus-jakarta text-lg sm:text-xl text-anodized-gold font-bold tracking-tight leading-snug">
                {data.closingFooter || "Hẹn gặp lại bạn tại DJI ARS Saigon Centre vào ngày 27/06/2026!"}
              </p>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
}

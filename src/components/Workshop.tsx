import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Calendar, User, Mail, Phone, Briefcase, Globe, Check, Star, Download, QrCode, Lock } from "lucide-react";
import { WorkshopData } from "../types";
import SafeImage from "./SafeImage";
import { saveRegistrationLocal } from "../lib/registrationsStorage";

interface WorkshopProps {
  data: WorkshopData;
}

export default function Workshop({ data }: WorkshopProps) {
  const [activeTab, setActiveTab] = useState<string>("d-day");
  
  // Form elements state
  const [fullname, setFullname] = useState<string>("");
  const [phone, setPhone] = useState<string>("");
  const [email, setEmail] = useState<string>("");
  const [occupation, setOccupation] = useState<string>("");
  const [socialLink, setSocialLink] = useState<string>("");
  const [selectedCourse, setSelectedCourse] = useState<string>("");
  
  // Registration complete states
  const [registered, setRegistered] = useState<boolean>(false);
  const [ticketNumber, setTicketNumber] = useState<string>("");

  const selectedClass = data.tabs.find(t => t.id === activeTab) || data.tabs[0];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullname || !phone || !email) return;

    // Generate VIP Serial Number
    const randomHex = Math.floor(1000 + Math.random() * 9000);
    const prefix = activeTab === "d-day" ? "DDAY" : "SERIES";
    const generatedTicket = `DJI-PP-${prefix}-${randomHex}`;
    
    setTicketNumber(generatedTicket);
    setRegistered(true);

    const actualCourse = activeTab === "d-day" 
      ? "Workshop \"DJI Creator Journey\" (19:00 - 20:30)" 
      : "Workshop Series Hằng Tuần (Kỹ Thuật Drone)";

    // Save locally to database for Sheets sync
    saveRegistrationLocal({
      id: generatedTicket,
      type: "Workshop",
      fullname,
      phone,
      email,
      detail: actualCourse,
      socialLink: socialLink || "",
    });
  };

  const handleResetForm = () => {
    setRegistered(false);
    setFullname("");
    setPhone("");
    setEmail("");
    setOccupation("");
    setSocialLink("");
    setSelectedCourse("Workshop DJI Creator Journey (19:00 - 20:30)");
  };

  return (
    <section 
      id="workshop" 
      className="py-24 px-4 md:px-8 bg-[#0E0E14] border-b border-white/5 relative overflow-hidden"
    >
      {/* Visual glowing accents */}
      <div className="absolute right-0 bottom-0 w-[500px] h-[500px] bg-anodized-gold/5 rounded-full blur-[140px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto">
        
        {/* Module Header */}
        <div className="mb-16 text-left max-w-4xl">
          <h2 className="font-plus-jakarta tracking-tight text-white mb-4 leading-tight">
            {data.primaryTitle.includes("\n") ? (
              <>
                <span className="uppercase block font-bold text-white text-xl sm:text-3xl md:text-4xl lg:text-5xl whitespace-normal sm:whitespace-nowrap">
                  {data.primaryTitle.split("\n")[0] === "DJI VIETNAM CREATORS WORKSHOP" ? (
                    <>
                      <span className="hidden sm:inline">DJI VIETNAM CREATORS WORKSHOP</span>
                      <span className="block sm:hidden">
                        DJI VIETNAM<br />CREATORS WORKSHOP
                      </span>
                    </>
                  ) : (
                    data.primaryTitle.split("\n")[0]
                  )}
                </span>
                <span className="uppercase block font-medium text-anodized-gold text-base sm:text-xl md:text-2xl lg:text-3xl mt-2 sm:mt-3 leading-tight">
                  {data.primaryTitle.split("\n")[1]}
                </span>
              </>
            ) : (
              <span className="uppercase text-xl sm:text-3xl md:text-4xl lg:text-5xl font-bold whitespace-normal sm:whitespace-nowrap">{data.primaryTitle}</span>
            )}
          </h2>
          <p className="text-gray-400 font-inter text-sm sm:text-base md:text-lg leading-relaxed max-w-3xl">
            {data.description}
          </p>
        </div>

        {/* Split Dashboard layout (40% Left, 60% Right) - Zig-zag opposite to S3 */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          
          {/* Left Column Image & Ticket graphics (5 columns out of 12) */}
          <div className="lg:col-span-5 relative rounded-2xl overflow-hidden border border-white/10 bg-matte-titanium min-h-[350px] sm:min-h-[450px] lg:min-h-full flex flex-col justify-between">
            
            {/* Background / Tech Product image covering layout on desktop, clean standalone block on mobile */}
            <div className="absolute inset-0 z-0 w-full h-full overflow-hidden">
              <SafeImage
                src={data.banner}
                alt="DJI Creator Journey Workshop"
                className="w-full h-full object-cover filter brightness-[0.95] transition-all duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-matte-titanium via-black/30 to-transparent z-1 pointer-events-none" />
            </div>

            {/* Clear, spacious area on top for product background image to show clearly without any clutter (deskop only) */}
            <div className="hidden md:block flex-grow z-10" />

          </div>

          {/* Right Column Tabs and Register Form (7 columns out of 12) */}
          <div 
            id="dang-ky-form-workshop"
            className="lg:col-span-7 bg-matte-titanium rounded-2xl p-6 md:p-8 border border-white/5 shadow-md flex flex-col justify-between"
          >
            <div>
              {/* Category selector button tabs */}
              <div className="flex items-center gap-2 border-b border-white/5 pb-6 mb-6">
                {data.tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => {
                      setActiveTab(tab.id);
                      if (registered) setRegistered(false); // reset view if they toggle while completed
                    }}
                    className={`px-5 py-2.5 rounded-full font-plus-jakarta text-xs font-bold uppercase tracking-wider transition-all duration-300 cursor-pointer focus:outline-none flex items-center gap-1.5 ${
                      activeTab === tab.id
                        ? "bg-cyber-cyan text-obsidian-black font-bold shadow-glow-cyan"
                        : "bg-obsidian-black/40 text-gray-400 border border-white/5 hover:text-white"
                    }`}
                  >
                    {tab.id === "series" && <Lock className="w-3.5 h-3.5" />}
                    {tab.label}
                  </button>
                ))}
              </div>

              {/* Display details based on active workspace */}
              {!registered ? (
                activeTab === "series" ? (
                  <div className="py-12 px-6 border border-white/5 bg-obsidian-black/45 rounded-2xl flex flex-col items-center justify-center text-center gap-4 relative overflow-hidden backdrop-blur-sm self-stretch my-auto">
                    <div className="absolute inset-0 bg-gradient-to-b from-[#E5A93C]/5 via-transparent to-transparent pointer-events-none" />
                    <div className="w-14 h-14 rounded-full bg-amber-500/10 border border-amber-500/20 text-[#E5A93C] flex items-center justify-center shadow-lg shadow-amber-500/5 transition-transform duration-500 hover:scale-105">
                      <Lock className="w-6 h-6 animate-pulse" />
                    </div>
                    <div className="max-w-md">
                      <span className="text-[10px] font-mono font-bold tracking-widest text-[#E5A93C] uppercase bg-[#E5A93C]/10 px-2.5 py-1 rounded border border-[#E5A93C]/15 mb-2 inline-block">
                        Sắp Có Chủ Đề • Coming Soon
                      </span>
                      <h4 className="font-plus-jakarta text-base font-bold text-white mb-2 uppercase tracking-wide">
                        Cổng đăng ký đang tạm khóa
                      </h4>
                      <p className="text-gray-400 font-inter text-xs leading-relaxed">
                        Chương trình Workshop Series hằng tuần hiện chưa công bố chủ đề chính thức. Ban tổ chức sẽ hiển thị đầy đủ thông tin và mở cổng đăng ký ngay khi chủ đề mới được cập nhật. Hãy đón chờ nhé!
                      </p>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="mb-8 p-5 bg-[#14141E]/40 border border-white/5 rounded-2xl relative overflow-hidden">
                      <span className="absolute top-0 left-0 w-1 h-full bg-cyber-cyan" />
                      
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                        <h4 className="font-plus-jakarta text-lg font-bold text-white">
                          {selectedClass.title}
                        </h4>
                        {activeTab === "d-day" ? (
                          <span className="px-3 py-1 rounded border border-cyber-cyan/80 bg-cyber-cyan/10 text-cyber-cyan font-plus-jakarta text-[10px] font-bold uppercase tracking-wider inline-block text-center sm:text-right h-fit animate-pulse shadow-[0_0_15px_rgba(0,229,255,0.3)]">
                            ĐANG MỞ ĐĂNG KÝ - CHỈ CÒN 30 VÉ
                          </span>
                        ) : (
                          <span className={`px-2.5 py-0.5 rounded font-mono text-[9px] uppercase font-bold tracking-widest inline-block text-center sm:text-right ${
                            selectedClass.status.includes("Còn Nhận") || selectedClass.status.includes("Đang mở")
                              ? "bg-green-500/15 text-green-400 border border-green-500/20"
                              : "bg-gray-500/10 text-gray-400 border border-white/5"
                          }`}>
                            {selectedClass.status}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 text-anodized-gold font-mono text-xs font-semibold mb-3">
                        <Calendar className="w-4 h-4" />
                        <span>{selectedClass.time}</span>
                      </div>

                      <p className="text-gray-300 font-inter text-sm leading-relaxed">
                        {selectedClass.content}
                      </p>
                    </div>

                    {/* VIP Submission Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                      <h5 className="font-plus-jakarta text-sm font-bold text-white mb-2 tracking-wide uppercase">
                        Đăng Ký Vé Priority Pass
                      </h5>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Name input */}
                        <div className="relative">
                          <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                          <input
                            type="text"
                            required
                            placeholder="Họ và tên *"
                            value={fullname}
                            onChange={(e) => setFullname(e.target.value)}
                            className="w-full bg-obsidian-black border border-white/5 focus:border-[#E5A93C]/50 focus:ring-1 focus:ring-[#E5A93C] px-11 py-3 text-sm text-white rounded-xl focus:outline-none font-inter"
                          />
                        </div>

                        {/* Phone Input */}
                        <div className="relative">
                          <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                          <input
                            type="tel"
                            required
                            placeholder="Số điện thoại *"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="w-full bg-obsidian-black border border-white/5 focus:border-[#E5A93C]/50 focus:ring-1 focus:ring-[#E5A93C] px-11 py-3 text-sm text-white rounded-xl focus:outline-none font-inter"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {/* Email input */}
                        <div className="relative">
                          <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                          <input
                            type="email"
                            required
                            placeholder="Địa chỉ Email *"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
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

                      {/* Link social channel input */}
                      <div className="relative">
                        <Globe className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <input
                          type="url"
                          placeholder="Link kênh truyền thông xã hội (TikTok, Facebook, Youtube, Portfolio nếu có)"
                          value={socialLink}
                          onChange={(e) => setSocialLink(e.target.value)}
                          className="w-full bg-obsidian-black border border-white/5 focus:border-[#E5A93C]/50 focus:ring-1 focus:ring-[#E5A93C] px-11 py-3 text-sm text-white rounded-xl focus:outline-none font-inter"
                        />
                      </div>

                      {/* Terms & Conditions Box */}
                      <div className="p-4 rounded-xl bg-obsidian-black/40 border border-white/5 text-left text-xs text-gray-400 space-y-1">
                        <p className="text-anodized-gold font-bold uppercase tracking-wider text-[10px]">ĐIỀU KHOẢN VÀ ĐIỀU KIỆN ĐĂNG KÝ (T&C)</p>
                        <ul className="list-disc pl-4 space-y-1 leading-relaxed">
                          <li>
                            Ưu tiên cho thành viên cộng đồng{" "}
                            <a 
                              href="https://www.facebook.com/groups/djivietnamcreators.byglobalvision" 
                              target="_blank" 
                              rel="noopener noreferrer" 
                              className="text-anodized-gold hover:text-white underline transition-colors font-medium inline-flex items-center gap-0.5"
                            >
                              DJI Vietnam Creators
                            </a>{" "}
                            và các bạn yêu thích/ đang làm việc trong lĩnh vực sáng tạo.
                          </li>
                          <li>Chỉ áp dụng cho cá nhân cư trú tại khu vực TP. Hồ Chí Minh và khu vực lân cận.</li>
                          <li>Cần tham gia nhóm Zalo kết nối trước 3 ngày diễn ra sự kiện để xác nhận hiện diện thực tế.</li>
                        </ul>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-4 rounded-xl font-plus-jakarta font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer transition-all duration-300 mt-6 bg-gradient-to-r from-anodized-gold to-yellow-600 text-obsidian-black hover:from-white hover:to-white shadow-glow-gold hover:shadow-white/20"
                      >
                        ĐĂNG KÝ VÉ PRIORITY PASS →
                      </button>
                    </form>
                  </div>
                )
              ) : (
                /* Ticket success generator render overlay */
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-6 text-center space-y-6"
                >
                  <div className="w-16 h-16 rounded-full bg-green-500/15 border border-green-500/30 text-green-400 flex items-center justify-center mx-auto">
                    <Check className="w-8 h-8" />
                  </div>

                  <div>
                    <h4 className="font-plus-jakarta text-lg sm:text-xl font-bold text-[#E5A93C] uppercase leading-snug">
                      CẢM ƠN BẠN ĐÃ ĐĂNG KÝ THAM GIA WORKSHOP!
                    </h4>
                    
                    <p className="text-gray-200 text-sm font-inter mt-3 leading-relaxed max-w-lg mx-auto">
                      Do workshop có không gian giới hạn, sau khi xác nhận các điều kiện ưu tiên đối với khách đăng ký, Ban Tổ Chức sẽ gửi vé mời chính thức đến bạn qua <span className="text-cyber-cyan font-semibold">email/ Zalo trong vòng 3 ngày làm việc</span>.
                    </p>
                  </div>

                  {/* Physical Priority Pass Card Rendering */}
                  <div className="max-w-md mx-auto rounded-2xl p-6 bg-gradient-to-tr from-[#1B1B26] to-[#252535] border-2 border-anodized-gold shadow-glow-gold relative overflow-hidden text-left">
                    {/* Glowing aesthetic elements */}
                    <span className="absolute -top-16 -right-16 w-32 h-32 bg-anodized-gold/10 rounded-full blur-2xl" />
                    
                    {/* Header bar */}
                    <div className="flex items-center justify-between border-b border-white/5 pb-4 mb-4">
                      <div>
                        <span className="font-plus-jakarta text-sm font-bold text-white block">
                          DJI CREATOR JOURNEY
                        </span>
                        <span className="font-mono text-[9px] text-[#E5A93C] uppercase tracking-wider font-bold">
                          VIP PRIVILEGE ACCESS
                        </span>
                      </div>
                      <div className="w-10 h-10 rounded bg-[#101019] flex items-center justify-center border border-[#E5A93C]/30 text-[#E5A93C]">
                        <Star className="w-5 h-5 fill-current" />
                      </div>
                    </div>

                    {/* Ticket body details */}
                    <div className="space-y-3 font-inter text-xs text-gray-300">
                      <div>
                        <span className="text-gray-400 block font-mono text-[9px] uppercase">Họ và tên khách mời</span>
                        <strong className="text-sm text-white font-medium">{fullname}</strong>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <span className="text-gray-400 block font-mono text-[9px] uppercase">Số điện thoại</span>
                          <span className="text-white font-medium">{phone}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block font-mono text-[9px] uppercase">Lớp học đăng ký</span>
                          <span className="text-cyber-cyan font-bold font-mono truncate block">
                            {selectedCourse || selectedClass.title}
                          </span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-3">
                        <div>
                          <span className="text-gray-400 block font-mono text-[9px] uppercase">Thời gian sự kiện</span>
                          <span className="text-white font-semibold font-mono">{selectedClass.time.split(" ngày")[0]}</span>
                        </div>
                        <div>
                          <span className="text-gray-400 block font-mono text-[9px] uppercase">Lầu / Showroom</span>
                          <span className="text-white font-semibold">L4, Saigon Centre, Q.1</span>
                        </div>
                      </div>
                    </div>


                  </div>

                  <div className="flex justify-center max-w-sm mx-auto pt-4">
                    <button
                      onClick={handleResetForm}
                      className="w-full py-3 rounded-xl border border-white/10 hover:border-white/20 text-xs font-semibold text-gray-300 font-inter cursor-pointer"
                    >
                      Đăng ký cho người khác
                    </button>
                  </div>
                </motion.div>
              )}
            </div>

          </div>

        </div>

      </div>
    </section>
  );
}

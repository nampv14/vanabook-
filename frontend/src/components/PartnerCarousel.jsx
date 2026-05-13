const partners = [
  { name: 'Nhã Nam', emoji: '📘' },
  { name: 'NXB Trẻ', emoji: '🟢' },
  { name: 'Kim Đồng', emoji: '🌟' },
  { name: 'Alpha Books', emoji: '🔷' },
  { name: 'First News', emoji: '📗' },
  { name: 'NXB Tổng Hợp', emoji: '📕' },
  { name: 'Đinh Tị Books', emoji: '📙' },
  { name: 'Thái Hà Books', emoji: '🔶' },
  { name: 'Đông A', emoji: '🌏' },
  { name: 'NXB Hội Nhà Văn', emoji: '✍️' },
  { name: 'Saigon Books', emoji: '🏙️' },
];

export default function PartnerCarousel() {
  return (
    <section className="py-8 border-y border-slate-100 bg-slate-50/60 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest text-center">
          Đối tác xuất bản tin cậy
        </p>
      </div>
      
      {/* Infinite Marquee Container */}
      <div className="relative flex overflow-x-hidden group">
        {/* Gradient overlays for smooth fading edges */}
        <div className="absolute inset-y-0 left-0 w-24 bg-gradient-to-r from-slate-50/60 to-transparent z-10 pointer-events-none"></div>
        <div className="absolute inset-y-0 right-0 w-24 bg-gradient-to-l from-slate-50/60 to-transparent z-10 pointer-events-none"></div>

        <div className="flex animate-marquee group-hover:[animation-play-state:paused] w-max whitespace-nowrap">
          {/* Loop twice for seamless scrolling */}
          {[...partners, ...partners].map((p, i) => (
            <div
              key={i}
              className="flex items-center gap-2 mx-4 px-5 py-2.5 bg-white border border-slate-100 rounded-xl shadow-sm hover:shadow-md hover:border-blue-200 transition-all cursor-pointer"
            >
              <span className="text-lg">{p.emoji}</span>
              <span className="text-sm font-semibold text-slate-700">{p.name}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

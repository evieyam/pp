import React, { useState, useEffect } from "react";
import { DollarSign, Newspaper, TrendingUp, HelpCircle, BookOpen, Clock } from "lucide-react";

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export function Header({ activeTab, setActiveTab }: HeaderProps) {
  const [time, setTime] = useState<string>("");

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toISOString().replace("T", " ").substring(0, 19) + " UTC");
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const menuItems = [
    { id: "news", label: "星級新聞", icon: Newspaper },
    { id: "outlook", label: "大市黃金指引", icon: TrendingUp },
    { id: "ask", label: "達人解惑 Q&A", icon: HelpCircle },
    { id: "notebook", label: "小樂樂投資筆記", icon: BookOpen },
  ];

  return (
    <header className="sticky top-0 z-40 w-full bg-white/90 backdrop-blur-md border-b border-amber-100 shadow-xs px-4 py-3 md:px-8">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Brand Logo & Slogan */}
        <div id="header-brand" className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-400 to-emerald-600 flex items-center justify-center text-white font-black text-2xl shadow-md border-2 border-white shadow-amber-100">
            樂
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-full bg-amber-100 text-amber-900 border border-amber-200">
                PRO 投資達人
              </span>
              <h1 className="text-xl md:text-2xl font-black tracking-tight text-slate-800 font-display">
                小樂樂 <span className="text-emerald-600">每日新聞</span>
              </h1>
            </div>
            <p className="text-xs text-slate-500 font-medium tracking-wide mt-0.5">
              💡 「升市唔使急，跌市唔使泣，跟住小樂樂，投資有得執！」
            </p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav id="header-nav" className="flex items-center flex-wrap gap-2 md:gap-4">
          {menuItems.map((item) => {
            const IconComponent = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                id={`nav-btn-${item.id}`}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-sm font-semibold transition-all duration-200 ${
                  isActive
                    ? "bg-slate-900 text-white shadow-md shadow-slate-900/10 scale-102"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <IconComponent className={`w-4 h-4 ${isActive ? "text-amber-400" : "text-slate-400"}`} />
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Live system clock (provisional info) */}
        <div id="header-clock" className="hidden lg:flex items-center gap-1.5 text-xs font-mono text-slate-500 bg-slate-50 px-2.5 py-1.5 rounded-lg border border-slate-100">
          <Clock className="w-3.5 h-3.5 text-emerald-600" />
          <span>{time}</span>
        </div>

      </div>
    </header>
  );
}

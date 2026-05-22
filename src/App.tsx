/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Navigate, Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "motion/react";
import { 
  Menu, X, Home, Users, Calendar, Settings, 
  LogOut, Plus, ChevronRight, Bell, Search,
  Stethoscope, Activity, FileText, ChevronLeft,
  Clock, MapPin, Phone, CheckCircle, AlertCircle,
  User, Edit2, Printer
} from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const getAvailableDates = (workingDays?: number[]) => {
  const days = (workingDays && workingDays.length > 0) ? workingDays.map(x => Number(x)) : [0, 1, 2, 3, 4];
  const datesList = [];
  const today = new Date();
  for (let i = 1; i <= 30; i++) {
    const d = new Date();
    d.setDate(today.getDate() + i);
    const dayOfWeek = d.getDay();
    if (days.includes(dayOfWeek)) {
      const dayNames = ["الأحد", "الإثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
      const yr = d.getFullYear();
      const mo = String(d.getMonth() + 1).padStart(2, '0');
      const dy = String(d.getDate()).padStart(2, '0');
      const dateString = `${yr}-${mo}-${dy}`;
      datesList.push({
        value: dateString,
        label: `${dayNames[dayOfWeek]} ${dy}/${mo}/${yr}`
      });
    }
  }
  return datesList;
};

const InteractiveCalendar = ({ 
  selectedDate, 
  onSelectDate, 
  workingDays = [0, 1, 2, 3, 4], 
  busySlots = [] 
}: { 
  selectedDate: string; 
  onSelectDate: (d: string) => void; 
  workingDays?: number[]; 
  busySlots?: { date: string; time: string }[] 
}) => {
  const [currentYear, setCurrentYear] = useState(new Date().getFullYear());
  const [currentMonth, setCurrentMonth] = useState(new Date().getMonth()); // 0-indexed

  const monthNamesAr = [
    "جانفي (يناير)", "فيفري (فبراير)", "مارس", "أفريل (أبريل)", 
    "ماي (مايو)", "جوان (يونيو)", "جويلية (يوليو)", "أوت (أغسطس)", 
    "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر"
  ];
  const weekdayNamesAr = ["أم", "إث", "ثل", "أر", "خم", "جم", "سب"];

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay();
  };

  const daysInMonth = getDaysInMonth(currentYear, currentMonth);
  const firstDayIndex = getFirstDayOfMonth(currentYear, currentMonth);

  const daysArray = [];
  // Fill empty slots for days of the previous month
  for (let i = 0; i < firstDayIndex; i++) {
    daysArray.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    daysArray.push(d);
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(currentYear - 1);
    } else {
      setCurrentMonth(currentMonth - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(currentYear + 1);
    } else {
      setCurrentMonth(currentMonth + 1);
    }
  };

  return (
    <div className="bg-white border border-outline-variant/40 rounded-2xl p-4 shadow-sm space-y-3 font-sans" dir="rtl">
      <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
        <span className="text-sm font-extrabold text-primary">
          {monthNamesAr[currentMonth]} {currentYear}
        </span>
        <div className="flex gap-1.5">
          <button 
            type="button" 
            onClick={handlePrevMonth}
            className="w-8 h-8 flex items-center justify-center bg-gray-50 border border-gray-200/50 rounded-lg text-gray-600 hover:bg-gray-100 transition-all cursor-pointer"
          >
            <ChevronRight size={16} />
          </button>
          <button 
            type="button" 
            onClick={handleNextMonth}
            className="w-8 h-8 flex items-center justify-center bg-gray-50 border border-gray-200/50 rounded-lg text-gray-600 hover:bg-gray-100 transition-all cursor-pointer"
          >
            <ChevronLeft size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-gray-400">
        {weekdayNamesAr.map(dayName => (
          <div key={dayName} className="py-1">{dayName}</div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {daysArray.map((day, index) => {
          if (day === null) {
            return <div key={`empty-${index}`} className="p-2"></div>;
          }

          const dateObj = new Date(currentYear, currentMonth, day);
          const yr = dateObj.getFullYear();
          const mo = String(dateObj.getMonth() + 1).padStart(2, '0');
          const dy = String(dateObj.getDate()).padStart(2, '0');
          const dateString = `${yr}-${mo}-${dy}`;

          const dayOfWeek = dateObj.getDay();
          const isWorkingDay = workingDays.includes(dayOfWeek);
          const isPast = dateObj < today;
          const maxFutureDate = new Date();
          maxFutureDate.setDate(today.getDate() + 30);
          const isTooFar = dateObj > maxFutureDate; // Allow next 30 days
          const isDisabled = !isWorkingDay || isPast || isTooFar;
          const isSelected = selectedDate === dateString;

          // Busy slots count on this specific day
          const busySlotsOnDay = busySlots.filter((slot: any) => slot.date === dateString);
          const isFullyBooked = busySlotsOnDay.length >= 13; // 13 slots in workingHours means fully booked

          return (
            <button
              key={`day-${day}`}
              type="button"
              disabled={isDisabled}
              onClick={() => onSelectDate(dateString)}
              className={cn(
                "relative py-1.5 rounded-lg text-xs font-bold transition-all flex flex-col items-center justify-center aspect-square cursor-pointer",
                isSelected 
                  ? "bg-primary text-white shadow-md shadow-primary/20 scale-105"
                  : isDisabled
                    ? "text-gray-300 bg-gray-50/20 cursor-not-allowed border border-dashed border-gray-100/50"
                    : "text-on-surface hover:bg-primary/5 hover:text-primary hover:border-primary/25 border border-transparent",
                isFullyBooked && !isDisabled && "bg-red-50 text-red-500 hover:bg-red-100"
              )}
            >
              <span>{day}</span>
              {!isDisabled && busySlotsOnDay.length > 0 && (
                <span className={cn(
                  "absolute bottom-0.5 w-1 h-1 rounded-full",
                  isSelected 
                    ? "bg-white" 
                    : isFullyBooked 
                      ? "bg-red-500" 
                      : "bg-green-500"
                )}></span>
              )}
            </button>
          );
        })}
      </div>
      
      <div className="flex flex-wrap gap-2 justify-between items-center text-[8px] text-on-surface-variant pt-2 border-t border-gray-100">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-sm bg-gray-50 border border-dashed border-gray-200 block"></span>
          غير متاح
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-sm bg-primary block"></span>
          المختار
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-green-500 block"></span>
          به حجوزات
        </span>
      </div>
    </div>
  );
};

const TimeSlotPicker = ({
  selectedTime,
  onSelectTime,
  selectedDate,
  workingHours = ["09:00", "09:30", "10:00", "10:30", "11:00", "11:30", "13:00", "13:30", "14:00", "14:30", "15:00", "15:30", "16:00"],
  busySlots = []
}: {
  selectedTime: string;
  onSelectTime: (t: string) => void;
  selectedDate: string;
  workingHours?: string[];
  busySlots?: { date: string; time: string }[]
}) => {
  return (
    <div className="space-y-3 font-sans" dir="rtl">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-on-surface-variant flex items-center gap-1.5">
          <Clock size={14} className="text-primary" />
          <span>التوقيت المفضل للمعاينة</span>
        </label>
        {selectedDate && (
          <span className="text-[10px] bg-slate-50 border border-slate-200/60 px-2 py-0.5 rounded-md text-slate-500 font-bold">
            التاريخ: {selectedDate}
          </span>
        )}
      </div>

      {!selectedDate ? (
        <div className="p-6 bg-slate-50 border border-dashed border-gray-200 rounded-2xl text-center text-xs text-on-surface-variant font-medium">
          يرجى اختيار تاريخ الزيارة أولاً من التقويم لعرض الأوقات المتاحة.
        </div>
      ) : (
        <div className="grid grid-cols-3 gap-2">
          {workingHours.map((h) => {
            const isBusy = busySlots.some((slot) => slot.date === selectedDate && slot.time === h);
            const isSelected = selectedTime === h;

            return (
              <button
                key={h}
                type="button"
                disabled={isBusy}
                onClick={() => onSelectTime(h)}
                className={cn(
                  "py-2 rounded-xl text-xs font-extrabold border transition-all relative overflow-hidden flex flex-col items-center justify-center gap-0.5 min-h-[44px] cursor-pointer",
                  isSelected
                    ? "bg-primary border-primary text-white shadow-md scale-[1.03]"
                    : isBusy
                      ? "bg-red-50/40 border-red-100 text-red-400 cursor-not-allowed line-through opacity-70"
                      : "bg-[#F9FBFC] border-outline-variant/30 hover:border-primary/45 hover:bg-primary/5 hover:text-primary text-on-surface"
                )}
              >
                <span>{h}</span>
                <span className={cn(
                  "text-[8px] font-bold block",
                  isSelected 
                    ? "text-white/80" 
                    : isBusy 
                      ? "text-red-400" 
                      : "text-green-600"
                )}>
                  {isBusy ? "محجوز" : "متاح"}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

// --- Components ---

const Sidebar = ({ activePage }: { activePage: string }) => {
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const navItems = [
    { id: "dashboard", icon: Home, label: "الرئيسية", path: "/admin" },
    { id: "patients", icon: Users, label: "المرضى", path: "/admin/patients" },
    { id: "appointments", icon: Calendar, label: "المواعيد", path: "/admin/appointments" },
    { id: "profile", icon: User, label: "الملف الشخصي", path: "/admin/profile" },
    { id: "reports", icon: FileText, label: "التقارير", path: "/admin/reports" },
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  return (
    <>
      {/* Mobile Toggle Trigger */}
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="lg:hidden fixed bottom-6 left-6 w-14 h-14 bg-primary text-white rounded-full flex items-center justify-center shadow-2xl z-50 hover:scale-105 active:scale-95 transition-all"
      >
        {isOpen ? <X size={24} /> : <Menu size={24} />}
      </button>

      {/* Floating Glass Console Capsule */}
      <aside 
        className={cn(
          "fixed right-6 top-6 bottom-6 w-64 bg-white/80 backdrop-blur-lg border border-outline-variant/50 shadow-2xl rounded-[2.5rem] flex flex-col p-6 z-40 transition-all duration-500",
          isOpen ? "translate-x-0" : "max-lg:translate-x-80 max-lg:opacity-0"
        )}
      >
        <div className="flex items-center gap-3 mb-10 mt-2">
          <div className="w-10 h-10 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shrink-0">
            <Stethoscope size={22} className="stroke-[2.5]" />
          </div>
          <div>
            <h2 className="font-extrabold text-on-surface text-sm tracking-tight">عيادة الشفاء</h2>
            <p className="text-[10px] text-primary font-bold">لوحة التحليلات والمراقبة</p>
          </div>
        </div>

        <nav className="flex-1 space-y-2.5">
          {navItems.map((item) => (
            <Link
              key={item.id}
              to={item.path}
              onClick={() => setIsOpen(false)}
              className={cn(
                "flex items-center gap-3 px-4.5 py-3.5 rounded-2xl transition-all duration-300 relative group overflow-hidden",
                activePage === item.id 
                  ? "bg-primary text-white font-bold shadow-lg shadow-primary/20" 
                  : "text-on-surface-variant hover:bg-surface-container/60 hover:text-primary"
              )}
            >
              <item.icon size={18} className="shrink-0 transition-transform group-hover:scale-110" />
              <span className="text-xs font-bold tracking-tight">{item.label}</span>
              {activePage !== item.id && (
                <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary scale-y-0 group-hover:scale-y-100 transition-transform origin-center"></div>
              )}
            </Link>
          ))}
        </nav>

        <div className="mt-auto pt-4 border-t border-outline-variant/30">
          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4.5 py-3.5 text-red-600 hover:bg-red-50/70 rounded-2xl transition-all font-bold text-xs"
          >
            <LogOut size={18} className="shrink-0" />
            <span>تسجيل الخروج</span>
          </button>
        </div>
      </aside>
    </>
  );
};

const Header = ({ title }: { title: string }) => {
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    fetch("/api/profile")
      .then(res => res.json())
      .then(setProfile)
      .catch(err => console.error(err));
  }, []);

  return (
    <header className="bg-white/80 backdrop-blur-md rounded-[2rem] border border-outline-variant/50 shadow-xl px-6 py-4 flex items-center justify-between z-30 mb-6">
      <div className="flex items-center gap-3">
        <div className="w-1.5 h-6 bg-primary rounded-full"></div>
        <h1 className="text-xl font-extrabold text-[#0F2027]">{title}</h1>
      </div>
      
      <div className="flex items-center gap-6">
        <div className="flex items-center gap-4">
          <div className="text-right">
            <p className="text-sm font-black text-primary">{profile?.name || "د. أحمد الهاشمي"}</p>
            <p className="text-[10px] text-on-surface-variant font-medium">{profile?.title || "استشاري الجراحة العامة"}</p>
          </div>
          <img 
            src={profile?.imageUrl || "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=2070&auto=format&fit=crop"} 
            className="w-11 h-11 rounded-3xl object-cover border-2 border-primary/20 shadow-md transform hover:rotate-3 transition-transform"
            alt="Doctor Portrait"
            referrerPolicy="no-referrer"
          />
        </div>
      </div>
    </header>
  );
};

// --- Pages ---

const LandingPage = () => {
    const [profile, setProfile] = useState<any>(null);
    const [timeState, setTimeState] = useState("");
    const [selectedService, setSelectedService] = useState("general");
    
    // Inline booking wizard state inside bento card
    const [bookingStep, setBookingStep] = useState(1);
    const [bookingData, setBookingData] = useState({ name: "", phone: "", date: "", time: "", service: "" });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);
    const [bookingError, setBookingError] = useState("");
    const [busySlots, setBusySlots] = useState<any[]>([]);

    const fetchBusySlots = async () => {
      try {
        const res = await fetch("/api/appointments/busy");
        if (res.ok) {
          const data = await res.json();
          setBusySlots(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        console.error("Error fetching busy slots:", err);
      }
    };

    // Tracking states
    const [activeTab, setActiveTab] = useState<"book" | "track">("book");
    const [trackingPhone, setTrackingPhone] = useState("");
    const [isTracking, setIsTracking] = useState(false);
    const [trackedAppointments, setTrackedAppointments] = useState<any[]>([]);
    const [trackingError, setTrackingError] = useState("");
    const [trackingSuccessMsg, setTrackingSuccessMsg] = useState("");

    const handleTrackAppointments = async (e: React.FormEvent) => {
        e.preventDefault();
        const cleanedStr = trackingPhone.replace(/[^\d]/g, "").trim();
        if (!cleanedStr) {
            setTrackingError("يرجى إدخال رقم الهاتف المسجل بشكل صحيح لإتمام الاستعلام.");
            setTrackedAppointments([]);
            setTrackingSuccessMsg("");
            return;
        }
        setIsTracking(true);
        setTrackingError("");
        setTrackingSuccessMsg("");
        try {
            const res = await fetch(`/api/appointments/track?phone=${encodeURIComponent(cleanedStr)}`);
            if (res.ok) {
                const data = await res.json();
                setTrackedAppointments(data);
                if (!Array.isArray(data) || data.length === 0) {
                    setTrackingError("لم يتم العثور على أي مواعيد مسجلة برقم الهاتف هذا.");
                } else {
                    setTrackingSuccessMsg(`تم العثور على ${data.length} حجز مواعيد مفعل في قاعدة بيانات العيادة.`);
                }
            } else {
                const errData = await res.json().catch(() => ({}));
                setTrackingError(errData.message || "فشل إتمام عملية الاستعلام. يرجى محاولة رقم آخر.");
                setTrackedAppointments([]);
            }
        } catch (err) {
            setTrackingError("حدث خطأ أثناء الاتصال بخوادم المزامنة. يرجى المحاولة لاحقاً.");
            setTrackedAppointments([]);
        } finally {
            setIsTracking(false);
        }
    };

    useEffect(() => {
        fetchBusySlots();
        fetch("/api/profile")
          .then((res) => res.json())
          .then((data) => {
            setProfile(data);
            if (data.themePrimary) {
              document.documentElement.style.setProperty('--color-primary', data.themePrimary);
            }
            if (data.themeSecondary) {
              document.documentElement.style.setProperty('--color-secondary', data.themeSecondary);
            }
          })
          .catch((err) => console.error("Error loading profile:", err));

        // Simple ticker for Algerian Time (UTC+1)
        const updateTime = () => {
          const now = new Date();
          const formatter = new Intl.DateTimeFormat("ar-DZ", {
            timeStyle: "medium",
            hour12: true,
          });
          setTimeState(formatter.format(now));
        };
        updateTime();
        const timer = setInterval(updateTime, 1000);
        return () => clearInterval(timer);
    }, []);

    const handleInlineBookingSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!bookingData.name || !bookingData.phone || !bookingData.date || !bookingData.time || !bookingData.service) {
          setBookingError("يرجى ملء جميع الحقول المطلوبة قبل المتابعة.");
          return;
        }
        setIsSubmitting(true);
        setBookingError("");
        try {
          const res = await fetch("/api/appointments", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(bookingData),
          });
          if (res.ok) {
            setIsSuccess(true);
            setBookingData({ name: "", phone: "", date: "", time: "", service: "" });
            fetchBusySlots();
          } else {
            const errData = await res.json().catch(() => ({}));
            setBookingError(errData.message || "فشل في تسجيل الحجز. يرجى المحاولة لاحقاً.");
          }
        } catch (err) {
          setBookingError("حدث خطأ أثناء الاتصال بالخادم. يرجى المحاولة مجدداً.");
        } finally {
          setIsSubmitting(false);
        }
    };

    const serviceCatalog: Record<string, { title: string; desc: string; duration: string; room: string; docs: string }> = {
      general: {
        title: "الاستشارات العامة",
        desc: "فحص سريري متكامل، تشخيص دقيق للأعراض الطارئة والمزمنة، ووصف الوصفات الطبية الملائمة.",
        duration: "من 20 إلى 30 دقيقة",
        room: "قاعة التشخيص أ-1",
        docs: "تحت إشراف استشاري جراحة عامة"
      },
      cardio: {
        title: "تخطيط وعلاج القلب",
        desc: "مراقبة نشاط عضلة القلب، قراءة رسم القلب الإلكتروني ومتابعة ضغط الدم ومستويات الدهون.",
        duration: "من 30 إلى 45 دقيقة",
        room: "جناح الفحص القلبي ج-2",
        docs: "تجهيزات غرافية متطورة وسريعة"
      },
      lab: {
        title: "التحاليل والتحاليل الطبية",
        desc: "فحوص مخبرية تشمل السكري التراكمي، وظائف الكبد والكلى، وصورة الدم الكاملة بنتائج فورية.",
        duration: "من 15 إلى 25 دقيقة",
        room: "مختبر التحاليل ب-4",
        docs: "دقة وجودة معتمدة وطنياً"
      },
      urgency: {
        title: "الرعاية العاجلة والضماد",
        desc: "علاجات الجروح السطحية والحروق خفيفة الدرجة، إعطاء الحقن والمحاليل الطبية الطارئة.",
        duration: "قيد الاستجابة المباشرة",
        room: "غرفة الإسعافات العاجلة هـ-3",
        docs: "استقبال سريع دون حاجة لانتظار طويل"
      }
    };

    return (
      <div className="min-h-screen bg-[#F0F4F8] text-on-surface flex flex-col font-sans selection:bg-primary selection:text-white p-4 lg:p-6 overflow-x-hidden" dir="rtl">
        
        {/* Immersive Upper Accent Line */}
        <div className="h-1.5 w-full bg-gradient-to-r from-primary via-secondary to-blue-400 rounded-full mb-4 lg:mb-6"></div>

        {/* Modern Compact Floating Desk Console Layout */}
        <div className="max-w-[1600px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch flex-1">
          
          {/* SIDEBAR: Immersive Doctor Polaroid Card Panel & Live Desk Widget */}
          <div className="lg:col-span-4 flex flex-col gap-6 justify-between">
            
            <div className="bg-white rounded-[2rem] border border-outline-variant/60 shadow-xl overflow-hidden p-6 relative flex-1 flex flex-col justify-between">
              
              {/* Upper Logo / Quick Bar */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 bg-primary/10 rounded-2xl flex items-center justify-center text-primary">
                    <Stethoscope size={20} className="stroke-[2.5]" />
                  </div>
                  <span className="font-bold text-lg tracking-tight text-primary">عيادة الشفاء</span>
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-bold border border-green-200/50">
                  <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                  <span>متواجد بالعيادة الآن</span>
                </div>
              </div>

              {/* Aesthetic Graphic Portrait Block */}
              <div className="relative rounded-[1.5rem] overflow-hidden group aspect-[4/3] mb-6">
                <div className="absolute inset-0 bg-gradient-to-t from-primary/80 via-transparent to-transparent z-10 opacity-60 group-hover:opacity-40 transition-all duration-300"></div>
                <img 
                  src={profile?.imageUrl || "https://images.unsplash.com/photo-1612349317150-e413f6a5b16d?q=80&w=2070&auto=format&fit=crop"} 
                  className="w-full h-full object-cover transition-transform duration-700 scale-100 group-hover:scale-[1.05]"
                  alt="Doctor Portrait"
                />
                <div className="absolute bottom-4 right-4 z-20">
                  <span className="px-3 py-1 bg-white/20 backdrop-blur-md rounded-lg text-white font-mono text-xs border border-white/20">
                    {profile?.experience || "15+ سنة خبرة"}
                  </span>
                </div>
              </div>

              {/* Doctor Bio and Credentials */}
              <div className="space-y-4 mb-6">
                <div>
                  <span className="text-xs text-primary font-bold tracking-widest block mb-1">استشاري الجراحة العامة</span>
                  <h1 className="text-3xl font-extrabold text-on-surface tracking-tight leading-none">{profile?.name || "د. أحمد الهاشمي"}</h1>
                  <p className="text-sm text-secondary font-medium mt-1 leading-relaxed">{profile?.specialty || "تخصص جراحة ومتابعة الحالات المعقدة"}</p>
                </div>
                <p className="text-sm text-on-surface-variant leading-relaxed font-normal bg-surface-container/40 p-3 rounded-2xl border border-outline-variant/30">
                  {profile?.bio || "يعد الدكتور من الكفاءات الطبية اللامعة بخبرة تتخطى الخمسة عشر عاماً عيادتنا تجمع الطابع الإنساني والتكنولوجيا الدقيقة لضمان أعلى مستويات الأمان والشفاء."}
                </p>
              </div>

              {/* Footer with contacts */}
              <div className="pt-4 border-t border-outline-variant/50 flex flex-col gap-3">
                <div className="flex items-center gap-3 text-sm">
                  <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary">
                    <MapPin size={16} />
                  </div>
                  <span className="font-medium text-on-surface/90">{profile?.contact?.location || "حي السعادة، الجزائر العاصمة"}</span>
                </div>

                <div className="flex items-center gap-3 text-sm">
                  <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-primary">
                    <Phone size={16} />
                  </div>
                  <span className="font-bold text-on-surface/90" dir="ltr">{profile?.contact?.phone || "021 00 00 00"}</span>
                </div>
              </div>

            </div>

            {/* Secondary Quick-Access Desk Login Controller */}
            <div className="bg-white/60 backdrop-blur-md p-4 rounded-[1.5rem] border border-outline-variant/50 flex items-center justify-between shadow-md">
              <span className="text-xs font-bold text-on-surface-variant">الوصول الخاص بالعيادة والأطباء</span>
              <Link 
                to="/login"
                className="px-4 py-2 bg-primary/15 text-primary hover:bg-primary hover:text-white transition-all duration-300 font-bold rounded-xl text-xs flex items-center gap-1.5"
              >
                دخول الأطباء
                <ChevronLeft size={14} />
              </Link>
            </div>

          </div>

          {/* MAIN PANEL: The Bento Dashboard Grid */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            
            {/* Welcome Dashboard Header */}
            <div className="bg-gradient-to-r from-primary to-secondary text-white rounded-[2rem] p-8 relative overflow-hidden shadow-xl min-h-[180px] flex flex-col justify-between">
              <div className="absolute top-0 left-0 w-80 h-full bg-white opacity-[0.04] rounded-full blur-3xl pointer-events-none"></div>
              
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 z-10">
                <div className="space-y-4">
                  <span className="px-3.5 py-1 bg-white/10 backdrop-blur-md text-white rounded-full text-xs font-bold border border-white/20 tracking-wider">لوحة العيادة الذكية</span>
                  <h2 className="text-3xl md:text-4xl font-extrabold">{profile?.bannerTitle || "لأن صحتكم هي أغلى ما نملك"}</h2>
                  <p className="text-white/80 text-sm max-w-lg">{profile?.bannerDesc || "مرحباً بكم في منصة الشفاء الرقمية. احجز مواعيدك الطبية مباشرةً، واطلع على الخدمات والتقارير بأسهل آلية ممكنة."}</p>
                  
                  {/* CENTRAL ACTION: Booking Button */}
                  <div className="pt-2">
                    <Link 
                      to="/booking"
                      className="inline-flex items-center gap-3 px-8 py-5 bg-white text-primary rounded-2xl font-black text-lg shadow-lg shadow-black/20 hover:scale-[1.05] active:scale-[0.98] transition-all border-2 border-white"
                    >
                      <Calendar size={24} className="animate-pulse" />
                      <span>احجز موعداً طبيًا الآن</span>
                    </Link>
                  </div>
                </div>
                

              </div>
            </div>

            {/* Interactive Core Bento Sub-Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 flex-1">
              
              {/* COLUMN 1: INLINE BOOKING WIZARD */}
              <div className="md:col-span-7 bg-white rounded-[2rem] border border-outline-variant/60 shadow-xl p-6 flex flex-col justify-between">
                
                <div>
                  <div className="flex gap-2 mb-6 bg-[#F5F8FA] p-1.5 rounded-2xl border border-outline-variant/30">
                    <button
                      type="button"
                      onClick={() => setActiveTab("book")}
                      className={cn(
                        "flex-1 py-2.5 rounded-xl text-xs font-black transition-all",
                        activeTab === "book" ? "bg-white text-primary shadow-sm border border-outline-variant/10" : "text-on-surface-variant hover:text-on-surface"
                      )}
                    >
                      حجز موعد جديد
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab("track")}
                      className={cn(
                        "flex-1 py-2.5 rounded-xl text-xs font-black transition-all",
                        activeTab === "track" ? "bg-white text-primary shadow-sm border border-outline-variant/10" : "text-on-surface-variant hover:text-on-surface"
                      )}
                    >
                      تتبع حالة موعدك
                    </button>
                  </div>

                  {activeTab === "book" ? (
                    <>
                      <div className="flex justify-between items-center mb-6">
                        <div>
                          <h3 className="text-xl font-bold text-primary">المكتب الذكي لحجز المواعيد</h3>
                          <p className="text-xs text-on-surface-variant mt-1 font-medium">خطوات يسيرة لتأكيد موعدك مباشرةً</p>
                        </div>
                        {/* Step Indicators */}
                        <div className="flex gap-1">
                          {[1, 2, 3].map((val) => (
                            <div 
                              key={val} 
                              className={cn(
                                "w-5 h-1.5 rounded-full transition-all duration-300", 
                                bookingStep >= val ? "bg-primary" : "bg-surface-container"
                              )}
                            ></div>
                          ))}
                        </div>
                      </div>

                      {isSuccess ? (
                        <motion.div 
                          initial={{ opacity: 0, scale: 0.95 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="text-center py-8 space-y-4"
                        >
                          <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto border border-green-200">
                            <CheckCircle size={32} />
                          </div>
                          <div className="space-y-1">
                            <h4 className="text-lg font-bold text-primary">تم تسجيل حجزك بنجاح!</h4>
                            <p className="text-xs text-on-surface-variant leading-relaxed">سنقوم بالاتصال بك قريباً عبر رقم الهاتف المقدم لتأكيد الموعد النهائي وتثبيت حضورك العيادة.</p>
                          </div>
                          <button 
                            type="button"
                            onClick={() => {
                              setIsSuccess(false);
                              setBookingStep(1);
                            }}
                            className="px-5 py-2 bg-primary/10 text-primary hover:bg-primary hover:text-white transition-all font-bold text-xs rounded-xl"
                          >
                            إجراء حجز موعد جديد
                          </button>
                        </motion.div>
                      ) : (
                        <form onSubmit={handleInlineBookingSubmit} className="space-y-5">
                          {bookingError && (
                            <div className="p-3 bg-red-50 text-red-600 rounded-xl text-xs text-center border border-red-100 flex items-center justify-center gap-1.5">
                              <AlertCircle size={14} />
                              <span>{bookingError}</span>
                            </div>
                          )}

                          {/* STEP 1: Service selection and description update */}
                          {bookingStep === 1 && (
                            <motion.div 
                              initial={{ opacity: 0, x: 20 }}
                              animate={{ opacity: 1, x: 0 }}
                              className="space-y-4"
                            >
                              <div className="space-y-1.5">
                                <label className="text-xs font-bold text-on-surface-variant">الخدمة المطلوبة للحجز</label>
                                <select 
                                  className="w-full p-3 bg-surface-container border border-outline-variant/40 rounded-xl focus:ring-2 focus:ring-primary outline-none text-sm text-right font-medium text-on-surface"
                                  value={bookingData.service}
                                  onChange={(e) => {
                                    setBookingData({ ...bookingData, service: e.target.value });
                                    const matchedKey = e.target.value.toLowerCase();
                                    if (matchedKey in serviceCatalog) {
                                      setSelectedService(matchedKey);
                                    }
                                  }}
                                  required
                                >
                                  <option value="">اختر الخدمة الطبية...</option>
                                  {profile?.services ? (
                                    profile.services.map((serv: string) => (
                                      <option key={serv} value={serv}>{serv}</option>
                                    ))
                                  ) : (
                                    <>
                                      <option value="General">استشارة طبية عامة</option>
                                      <option value="Cardio">تخطيط ومراقبة القلب</option>
                                      <option value="Lab">تحاليل طبية مخبرية</option>
                                      <option value="Urgency">رعاية طبية عاجلة</option>
                                    </>
                                  )}
                                </select>
                              </div>
                              <div className="bg-surface/50 border border-outline-variant/30 p-3 rounded-xl text-xs text-on-surface-variant flex gap-2">
                                <Stethoscope size={16} className="text-primary shrink-0 mt-0.5" />
                                <span>اختيارك للخدمة بشكل سليم يساعد الطاقم الطبي على توفير الأدوات ومكعبات الفحص في الوقت الملائم.</span>
                              </div>
                              <button 
                                type="button" 
                                onClick={() => {
                                  if (!bookingData.service) {
                                    setBookingError("يرجى تحديد الخدمة الطبية أولاً.");
                                  } else {
                                    setBookingError("");
                                    setBookingStep(2);
                                  }
                                }} 
                                className="w-full py-3 bg-primary text-white rounded-xl font-bold text-sm tracking-wide shadow-lg hover:shadow-primary/30 hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-1"
                              >
                                المتابعة لاختيار الموعد
                                <ChevronLeft size={16} />
                              </button>
                            </motion.div>
                          )}

                          {/* STEP 2: Time and Date picker logic */}
                          {bookingStep === 2 && (
                            <motion.div 
                              initial={{ opacity: 0, x: 20 }}
                              animate={{ opacity: 1, x: 0 }}
                              className="space-y-4"
                            >
                              <div className="space-y-4">
                                <div className="space-y-1.5 animate-fade-in">
                                  <label className="text-xs font-bold text-on-surface-variant flex items-center gap-1.5">
                                    <Calendar size={14} className="text-primary" />
                                    <span>اختر تاريخ الزيارة من التقويم</span>
                                  </label>
                                  <InteractiveCalendar
                                    selectedDate={bookingData.date}
                                    onSelectDate={(d) => setBookingData({ ...bookingData, date: d, time: "" })}
                                    workingDays={profile?.workingDays}
                                    busySlots={busySlots}
                                  />
                                </div>
                                <div className="space-y-1.5 animate-fade-in">
                                  <TimeSlotPicker
                                    selectedTime={bookingData.time}
                                    onSelectTime={(t) => setBookingData({ ...bookingData, time: t })}
                                    selectedDate={bookingData.date}
                                    workingHours={profile?.workingHours}
                                    busySlots={busySlots}
                                  />
                                </div>
                              </div>
                              <div className="flex gap-3">
                                <button 
                                  type="button" 
                                  onClick={() => setBookingStep(1)} 
                                  className="flex-1 py-3 border border-outline-variant/60 text-on-surface hover:bg-surface rounded-xl font-bold text-xs transition-all"
                                >
                                  رجوع
                                </button>
                                <button 
                                  type="button" 
                                  onClick={() => {
                                    if (!bookingData.date || !bookingData.time) {
                                      setBookingError("يرجى تعيين التاريخ والوقت المفضل.");
                                    } else {
                                      setBookingError("");
                                      setBookingStep(3);
                                    }
                                  }} 
                                  className="flex-1 py-3 bg-primary text-white rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1"
                                >
                                  المتابعة للبيانات الشخصية
                                  <ChevronLeft size={14} />
                                </button>
                              </div>
                            </motion.div>
                          )}

                          {/* STEP 3: Patient personal data & Confirm */}
                          {bookingStep === 3 && (
                            <motion.div 
                              initial={{ opacity: 0, x: 20 }}
                              animate={{ opacity: 1, x: 0 }}
                              className="space-y-4"
                            >
                              <div className="space-y-3">
                                <div className="space-y-1.5">
                                  <label className="text-xs font-bold text-on-surface-variant">الاسم الكامل للمريض</label>
                                  <input 
                                    type="text" 
                                    required
                                    placeholder="أدخل اسمك أو اسم المريض بالكامل"
                                    className="w-full p-3 bg-surface-container border border-outline-variant/45 rounded-xl focus:ring-2 focus:ring-primary outline-none text-sm"
                                    value={bookingData.name}
                                    onChange={(e) => setBookingData({ ...bookingData, name: e.target.value })}
                                  />
                                </div>
                                <div className="space-y-1.5">
                                  <label className="text-xs font-bold text-on-surface-variant">رقم هاتف المريض</label>
                                  <input 
                                    type="tel" 
                                    required
                                    placeholder="05XXXXXXXX / 06XXXXXXXX"
                                    className="w-full p-3 bg-surface-container border border-outline-variant/45 rounded-xl focus:ring-2 focus:ring-primary outline-none text-sm text-left"
                                    value={bookingData.phone}
                                    onChange={(e) => setBookingData({ ...bookingData, phone: e.target.value })}
                                  />
                                </div>
                              </div>
                              <div className="flex gap-3">
                                <button 
                                  type="button" 
                                  onClick={() => setBookingStep(2)} 
                                  className="flex-1 py-3 border border-outline-variant/60 text-on-surface hover:bg-surface rounded-xl font-bold text-xs"
                                >
                                  رجوع
                                </button>
                                <button 
                                  type="submit"
                                  disabled={isSubmitting} 
                                  className="flex-[2] py-3 bg-primary text-white rounded-xl font-bold text-xs shadow-lg hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-1.5"
                                >
                                  {isSubmitting ? "جاري الإرسال للتسجيل..." : "تأكيد وإرسال الحجز الآن"}
                                  {!isSubmitting && <CheckCircle size={16} />}
                                </button>
                              </div>
                            </motion.div>
                          )}
                        </form>
                      )}
                    </>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-5"
                    >
                      <div className="pb-2">
                        <h3 className="text-lg font-bold text-[#0F2027]">مركز المتابعة والاستعلام الموحد</h3>
                        <p className="text-[11px] text-on-surface-variant mt-0.5 font-medium">أدخل رقم الهاتف للتحقق ومتابعة حالة مواعيدك الطبية مباشرةً</p>
                      </div>

                      <form onSubmit={handleTrackAppointments} className="space-y-4 font-sans">
                        <div className="space-y-1.5">
                          <label className="text-xs font-black text-[#1E3A4C]">رقم هاتف المريض المسجل بالعيادة</label>
                          <div className="relative font-sans">
                            <input 
                              type="text" 
                              placeholder="مثال: 0550123456" 
                              value={trackingPhone}
                              onChange={(e) => setTrackingPhone(e.target.value)}
                              className="w-full bg-[#F5F8FA] border border-outline-variant/50 rounded-2xl py-4 pr-4 pl-32 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-xs font-black text-right"
                            />
                            <button 
                              type="submit"
                              disabled={isTracking}
                              className="absolute left-2.5 top-2.5 bottom-2.5 px-4 bg-primary text-white text-[10px] font-black rounded-xl hover:opacity-95 active:scale-95 transition-all text-center flex items-center justify-center min-w-[100px] shadow-sm"
                            >
                              {isTracking ? "جاري البحث..." : "استعلام ومتابعة"}
                            </button>
                          </div>
                        </div>

                        {trackingError && (
                          <div className="p-3.5 bg-red-50 text-red-600 border border-red-100 rounded-2xl text-[11px] font-semibold text-center flex items-center justify-center gap-1.5 font-sans">
                            <AlertCircle size={14} />
                            <span>{trackingError}</span>
                          </div>
                        )}

                        {trackingSuccessMsg && (
                          <div className="p-3.5 bg-green-50 text-green-700 border border-green-100 rounded-2xl text-[11px] font-semibold text-center flex items-center justify-center gap-1.5 font-sans">
                            <CheckCircle size={14} />
                            <span>{trackingSuccessMsg}</span>
                          </div>
                        )}

                        <div className="space-y-3 max-h-[280px] overflow-y-auto pr-1">
                          {trackedAppointments.map((app, appIdx) => (
                            <div key={app?.id || appIdx} className="p-4 bg-slate-50 border border-outline-variant/30 rounded-2xl flex flex-col sm:flex-row justify-between sm:items-center gap-3 hover:border-primary/20 transition-all font-sans">
                              <div>
                                <p className="text-xs font-black text-[#0F2027]">{app?.name || "مريض كريم"}</p>
                                <div className="flex gap-3 text-[10px] text-on-surface-variant font-bold mt-1">
                                  <span>العيادة: {app?.service || "عام"}</span>
                                  <span>•</span>
                                  <span>{app?.date || "-"} @ {app?.time || "-"}</span>
                                </div>
                              </div>
                              <span className={cn(
                                "px-3 py-1.5 rounded-xl text-[10px] font-black self-start sm:self-auto border",
                                (app?.status || "pending") === "pending" 
                                  ? "bg-amber-50 text-amber-600 border-amber-200" 
                                  : "bg-green-50 text-green-600 border-green-200"
                              )}>
                                {(app?.status || "pending") === "pending" ? "● قيد الانتظار" : "✔ جلسة مؤكدة"}
                              </span>
                            </div>
                          ))}
                        </div>
                      </form>
                    </motion.div>
                  )}
                </div>

                {/* Internal warning notice */}
                <div className="mt-6 pt-4 border-t border-outline-variant/40 flex items-center gap-2.5 text-[10px] text-on-surface-variant">
                  <AlertCircle size={14} className="text-secondary shrink-0" />
                  <span>يرجى الملاحظة أن إلغاء الموعد أو تعديله يكون بالاتصال بالعيادة مباشرة بحد أقصى ساعتين قبل موعد المعاينة.</span>
                </div>

              </div>

              {/* COLUMN 2: SERVICES MOSAIC DECK */}
              <div className="md:col-span-5 flex flex-col gap-6 justify-between">
                
                {/* Mosaic Selection Grid */}
                <div className="bg-white rounded-[2rem] border border-outline-variant/60 shadow-xl p-5 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="mb-4">
                      <h4 className="text-lg font-bold text-primary">المعجم الطبي والتخصصات</h4>
                      <p className="text-[11px] text-on-surface-variant mt-0.5 font-medium">انقر لمطالعة تفاصيل كل عيادة وخدماتنا المعاونة</p>
                    </div>

                    {/* Icon Selectors Deck */}
                    <div className="grid grid-cols-2 gap-2 mb-4 font-sans">
                      {[
                        { id: "general", icon: Stethoscope, title: "الاستشارات" },
                        { id: "cardio", icon: Activity, title: "القلب" },
                        { id: "lab", icon: FileText, title: "المخبر والمختبر" },
                        { id: "urgency", icon: Bell, title: "الإسعاف" }
                      ].map((serv) => (
                        <button
                          key={serv.id}
                          onClick={() => setSelectedService(serv.id)}
                          className={cn(
                            "p-3 rounded-2xl border transition-all duration-300 flex flex-col items-center gap-2 justify-center",
                            selectedService === serv.id
                              ? "bg-primary/10 border-primary text-primary shadow-sm"
                              : "bg-surface-container/60 border-outline-variant/40 hover:bg-surface-container text-on-surface-variant"
                          )}
                        >
                          <serv.icon size={18} className={selectedService === serv.id ? "text-primary" : "text-on-surface-variant"} />
                          <span className="text-[11px] font-bold">{serv.title}</span>
                        </button>
                      ))}
                    </div>

                    {/* Dynamic description bubble */}
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={selectedService}
                        initial={{ opacity: 0, y: 5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        transition={{ duration: 0.15 }}
                        className="bg-surface p-4 rounded-2xl border border-outline-variant/50 space-y-3"
                      >
                        <h5 className="text-xs font-bold text-primary flex items-center gap-1">
                          <span>●</span> {serviceCatalog[selectedService].title}
                        </h5>
                        <p className="text-[11px] text-on-surface-variant leading-relaxed">
                          {serviceCatalog[selectedService].desc}
                        </p>
                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-outline-variant/30 text-[10px] text-on-surface-variant font-medium">
                          <div>
                            <span className="block text-[8px] text-primary/70 uppercase">مدة الزيارة التقريبية</span>
                            <span>{serviceCatalog[selectedService].duration}</span>
                          </div>
                          <div>
                            <span className="block text-[8px] text-primary/70 uppercase">الموقع الداخلي للغرفة</span>
                            <span>{serviceCatalog[selectedService].room}</span>
                          </div>
                        </div>
                      </motion.div>
                    </AnimatePresence>
                  </div>

                  {/* Patient Capacity */}
                  <div className="mt-4 pt-3 border-t border-outline-variant/30 flex justify-between items-center text-[10px] text-on-surface-variant">
                    <span className="flex items-center gap-1 font-bold">
                      <CheckCircle size={12} className="text-secondary" /> غرف مجهزة 100% تعقيم
                    </span>
                    <span>متوسط الانتظار: 10 دقائق</span>
                  </div>

                </div>

                {/* Dynamic Clinic Metrics Tile Pack */}
                <div className="bg-gradient-to-br from-[#0F2027] via-[#203A43] to-[#2C5364] text-white p-5 rounded-[2rem] shadow-xl relative overflow-hidden flex flex-col justify-between min-h-[140px]">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-secondary rounded-full filter blur-2xl opacity-15 pointer-events-none"></div>
                  <div>
                    <span className="text-[10px] text-white/50 tracking-wider font-bold">إحصائيات المرضى والنتائج</span>
                    <div className="grid grid-cols-2 gap-4 mt-2">
                      <div>
                        <span className="text-3xl font-black text-secondary tracking-tight">+1000</span>
                        <p className="text-[9px] text-white/70 mt-1 leading-normal font-medium">حالة مرضية وجراحية تعافت تماماً بفضل الله والخبرة الطبيبة المتراكمة.</p>
                      </div>
                      <div>
                        <span className="text-3xl font-black text-blue-300 tracking-tight">15+</span>
                        <p className="text-[9px] text-white/70 mt-1 leading-normal font-medium">عاماً من الخبرة الجراحية والباطنية المستمرة بالجزائر والمهجر.</p>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

            </div>

          </div>

        </div>

        {/* Floating minimalistic elegant foot console */}
        <footer className="mt-8 pt-4 pb-2 border-t border-outline-variant/40 max-w-[1600px] w-full mx-auto flex flex-col sm:flex-row justify-between items-center text-[11px] text-on-surface-variant gap-4 lg:col-span-12">
          <div className="flex items-center gap-1.5">
            <Stethoscope size={14} className="text-primary" />
            <span className="font-bold text-on-surface">عيادة الشفاء بالجزائر العاصمة</span>
            <span>© 2026</span>
          </div>
          <div className="flex gap-4">
            <a href="#" className="hover:text-primary transition-all">الشروط والأحكام</a>
            <a href="#" className="hover:text-primary transition-all">سياسة خصوصية المريض</a>
            <a href="mailto:support@echifa-clinic.dz" className="hover:text-primary transition-all font-mono">support@echifa-clinic.dz</a>
          </div>
        </footer>

      </div>
    );
};

const LoginPage = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });
      if (res.ok) {
        const data = await res.json();
        localStorage.setItem("token", data.token);
        window.location.href = "/admin";
      } else {
        setError("خطأ في اسم المستخدم أو كلمة المرور");
      }
    } catch (err) {
      setError("حدث خطأ ما، يرجى المحاولة لاحقاً");
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center medical-gradient p-6">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-3xl shadow-2xl p-10 border border-outline-variant"
      >
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center text-white mx-auto mb-4 italic">
            <Stethoscope size={32} />
          </div>
          <h1 className="text-2xl font-bold text-primary">تسجيل دخول الأطباء</h1>
          <p className="text-on-surface-variant text-sm mt-2">مرحباً بك مجدداً في نظام الإدارة</p>
        </div>
        <form className="space-y-6" onSubmit={handleLogin}>
          {error && <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm text-center">{error}</div>}
          <div className="space-y-2">
            <label className="text-sm font-bold text-on-surface">اسم المستخدم</label>
            <input 
              type="text" 
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full p-4 bg-surface-container rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all"
              placeholder="أدخل اسم المستخدم"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-on-surface">كلمة المرور</label>
            <input 
              type="password" 
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full p-4 bg-surface-container rounded-xl focus:ring-2 focus:ring-primary outline-none transition-all"
              placeholder="••••••••"
            />
          </div>
          <button className="w-full py-4 bg-primary text-white rounded-xl shadow-lg font-bold hover:scale-[1.02] active:scale-[0.98] transition-all">
            دخول للنظام
          </button>
        </form>
        <div className="mt-8 text-center bg-gray-50/50 p-3 rounded-2xl border border-dashed border-gray-100/80">
          <Link to="/" className="text-on-surface-variant hover:text-primary text-xs flex items-center justify-center gap-1.5 font-bold">
            <ChevronRight size={14} />
            العودة لصفحة الحجز الرئيسية
          </Link>
        </div>
      </motion.div>
    </div>
  );
};

const BookingPage = () => {
  const [formData, setFormData] = useState({ name: "", phone: "", date: "", time: "", service: "" });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [profile, setProfile] = useState<any>(null);
  const [busySlots, setBusySlots] = useState<any[]>([]);

  const fetchBusySlots = async () => {
    try {
      const res = await fetch("/api/appointments/busy");
      if (res.ok) {
        const data = await res.json();
        setBusySlots(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error("Error fetching busy slots:", err);
    }
  };

  useEffect(() => {
    fetchBusySlots();
    fetch("/api/profile")
      .then((res) => res.json())
      .then((data) => {
        setProfile(data);
        if (data.themePrimary) {
          document.documentElement.style.setProperty('--color-primary', data.themePrimary);
        }
        if (data.themeSecondary) {
          document.documentElement.style.setProperty('--color-secondary', data.themeSecondary);
        }
      })
      .catch((err) => console.error("Error loading profile:", err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.phone || !formData.date || !formData.time || !formData.service) {
      setBookingError("يرجى ملء جميع الحقول المطلوبة.");
      return;
    }
    setIsSubmitting(true);
    setBookingError("");
    try {
      const res = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setIsSuccess(true);
        fetchBusySlots();
      } else {
        const data = await res.json().catch(() => ({}));
        setBookingError(data.message || "فشل تسجيل الموعد، قد يكون الموعد محجوزاً بالفعل.");
      }
    } catch {
      setBookingError("حدث خطأ في الاتصال بالشبكة.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F4F8] py-12 px-4 flex items-center justify-center font-sans animate-fade-in" dir="rtl">
      <motion.div 
        initial={{ opacity: 0, y: 15 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-lg bg-white rounded-[2rem] border border-outline-variant/60 shadow-xl p-8 space-y-6"
      >
        {isSuccess ? (
          <div className="text-center py-8 space-y-4">
            <div className="w-16 h-16 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto border border-green-200">
              <CheckCircle size={32} />
            </div>
            <h2 className="text-2xl font-black text-primary">تم تسجيل حجزك بنجاح!</h2>
            <p className="text-sm text-on-surface-variant leading-relaxed">سنقوم بالاتصال بك قريباً عبر رقم الهاتف المقدم لتأكيد الموعد النهائي وتثبيت حضورك العيادة.</p>
            <Link to="/" className="inline-block px-6 py-2.5 bg-primary text-white text-xs font-bold rounded-xl shadow-md">العودة للرئيسية</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <h2 className="text-2xl font-black text-primary">حجز موعد طبي جديد</h2>
              <p className="text-xs text-on-surface-variant mt-1.5 font-medium">خطوات بسيطة لتأكيد حضورك بالعيادة الطبية</p>
            </div>

            {bookingError && (
              <div className="p-3 bg-red-50 text-red-600 rounded-xl text-xs text-center border border-red-100 flex items-center justify-center gap-1.5 font-bold animate-pulse">
                <AlertCircle size={14} />
                <span>{bookingError}</span>
              </div>
            )}

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-on-surface-variant">الاسم الكامل للمريض</label>
                <input 
                  type="text" 
                  required
                  placeholder="أدخل الاسم بالكامل"
                  className="w-full p-3 bg-surface-container border border-outline-variant/40 rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary focus:bg-white"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-on-surface-variant">رقم الهاتف</label>
                <input 
                  type="tel" 
                  required
                  placeholder="05XXXXXXXX / 06XXXXXXXX"
                  className="w-full p-3 bg-surface-container border border-outline-variant/40 rounded-xl text-sm text-left outline-none focus:ring-2 focus:ring-primary focus:bg-white"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>

              <div className="space-y-4">
                <div className="space-y-1.5 animate-fade-in">
                  <label className="text-xs font-bold text-on-surface-variant flex items-center gap-1.5">
                    <Calendar size={14} className="text-primary" />
                    <span>اختر تاريخ الزيارة من التقويم</span>
                  </label>
                  <InteractiveCalendar
                    selectedDate={formData.date}
                    onSelectDate={(d) => setFormData({ ...formData, date: d, time: "" })}
                    workingDays={profile?.workingDays}
                    busySlots={busySlots}
                  />
                </div>
                <div className="space-y-1.5 animate-fade-in">
                  <TimeSlotPicker
                    selectedTime={formData.time}
                    onSelectTime={(t) => setFormData({ ...formData, time: t })}
                    selectedDate={formData.date}
                    workingHours={profile?.workingHours}
                    busySlots={busySlots}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-on-surface-variant">الخدمة المطلوبة للحجز</label>
                <select 
                  className="w-full p-3 bg-surface-container border border-outline-variant/40 rounded-xl text-sm outline-none focus:ring-2 focus:ring-primary focus:bg-white text-right font-medium text-on-surface"
                  value={formData.service}
                  onChange={(e) => setFormData({ ...formData, service: e.target.value })}
                  required
                >
                  <option value="">اختر الخدمة الطبية...</option>
                  {profile?.services ? (
                    profile.services.map((serv: string) => (
                      <option key={serv} value={serv}>{serv}</option>
                    ))
                  ) : (
                    <>
                      <option value="General">استشارة طبية عامة</option>
                      <option value="Cardio">تخطيط ومراقبة القلب</option>
                      <option value="Lab">تحاليل طبية مخبرية</option>
                      <option value="Urgency">رعاية طبية عاجلة</option>
                    </>
                  )}
                </select>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <Link to="/" className="flex-1 py-3 text-center border border-outline-variant/60 text-on-surface hover:bg-surface rounded-xl font-bold text-xs flex items-center justify-center">إلغاء</Link>
              <button 
                type="submit"
                disabled={isSubmitting}
                className="flex-[2] py-3 bg-primary text-white rounded-xl font-bold text-xs shadow-lg flex items-center justify-center gap-1.5"
              >
                {isSubmitting ? "جاري الإرسال للتسجيل..." : "تأكيد وإرسال الحجز الآن"}
                {!isSubmitting && <CheckCircle size={16} />}
              </button>
            </div>
          </form>
        )}
      </motion.div>
    </div>
  );
};


const AdminDashboard = () => {
  const [stats, setStats] = useState({ totalPatients: 0, todayAppointments: 0, pending: 0, confirmed: 0 });
  const [appointments, setAppointments] = useState<any[]>([]);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        window.location.href = "/login";
        return;
      }
      try {
        const appRes = await fetch("/api/appointments", { headers: { Authorization: `Bearer ${token}` } });
        if (appRes.status === 401 || appRes.status === 403) {
          localStorage.removeItem("token");
          window.location.href = "/login";
          return;
        }
        if (!appRes.ok) {
          throw new Error(`فشل تحميل المواعيد: رمز الحالة ${appRes.status}`);
        }
        const apps = await appRes.json();
        const appsArray = Array.isArray(apps) ? apps : [];
        setAppointments(appsArray);
        
        const patRes = await fetch("/api/patients", { headers: { Authorization: `Bearer ${token}` } });
        if (patRes.status === 401 || patRes.status === 403) {
          localStorage.removeItem("token");
          window.location.href = "/login";
          return;
        }
        if (!patRes.ok) {
          throw new Error(`فشل تحميل المرضى: رمز الحالة ${patRes.status}`);
        }
        const pats = await patRes.json();
        const patsArray = Array.isArray(pats) ? pats : [];
        
        setStats({
          totalPatients: patsArray.length,
          todayAppointments: appsArray.length,
          pending: appsArray.filter((a: any) => a.status === "pending").length,
          confirmed: appsArray.filter((a: any) => a.status === "confirmed").length
        });
        setErrorMsg("");
      } catch (err: any) {
        console.error("Failed to load dashboard statistics", err);
        setErrorMsg(err.message || "فشل الاتصال بخادم عيادة الشفاء لمزامنة البيانات.");
        setAppointments([]);
      }
    };
    fetchData();

    // Dynamically poll every 10 seconds to fetch newly booked appointments in real-time
    const interval = setInterval(fetchData, 10000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-[#F4F7FB] lg:pr-76 p-4 lg:p-8 font-sans selection:bg-primary selection:text-white" dir="rtl">
      <Sidebar activePage="dashboard" />
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <Header title="مركز التحكم والمراقبة" />
          <div className="flex items-center gap-2 px-4 py-2 bg-emerald-50 text-emerald-700 rounded-2xl text-xs font-black border border-emerald-200/50 w-fit self-start">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>مزامنة سريعة نشطة (قاعدة بيانات مخففة)</span>
          </div>
        </div>

        {errorMsg && (
          <div className="p-4 bg-red-50 border border-red-200 rounded-2xl text-red-700 text-xs font-bold leading-relaxed shadow-sm flex items-center gap-3">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500 shrink-0"></span>
            <span>تحذير: {errorMsg} يرجى فحص الاتصال بالشبكة وإعصار تحديث الصفحة.</span>
          </div>
        )}
        
        {/* Modern Bento Widgets Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="p-6 bg-white rounded-[2rem] border border-outline-variant/40 shadow-xl shadow-slate-100 flex items-center justify-between group hover:scale-[1.02] transition-transform"
          >
             <div className="flex items-center gap-4">
               <div className="w-14 h-14 bg-primary/10 text-primary rounded-[1.25rem] flex items-center justify-center shrink-0">
                  <Users size={28} className="stroke-[2.5]" />
               </div>
               <div>
                  <p className="text-xs text-on-surface-variant font-bold">إجمالي المرضى المسجلين</p>
                  <h3 className="text-3xl font-black text-primary mt-1 tracking-tight">{stats.totalPatients}</h3>
               </div>
             </div>
             <div className="w-2 h-10 bg-primary/20 rounded-full group-hover:h-12 transition-all"></div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.1 }}
            className="p-6 bg-white rounded-[2rem] border border-outline-variant/40 shadow-xl shadow-slate-100 flex items-center justify-between group hover:scale-[1.02] transition-transform"
          >
             <div className="flex items-center gap-4">
               <div className="w-14 h-14 bg-emerald-50 text-emerald-600 rounded-[1.25rem] flex items-center justify-center shrink-0">
                  <Calendar size={28} className="stroke-[2.5]" />
               </div>
               <div>
                  <p className="text-xs text-on-surface-variant font-bold">مواعيد اليوم الكلية</p>
                  <h3 className="text-3xl font-black text-emerald-700 mt-1 tracking-tight">{stats.todayAppointments}</h3>
               </div>
             </div>
             <div className="w-2 h-10 bg-emerald-200 rounded-full group-hover:h-12 transition-all"></div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="p-6 bg-white rounded-[2rem] border border-outline-variant/40 shadow-xl shadow-slate-100 flex items-center justify-between group hover:scale-[1.02] transition-transform"
          >
             <div className="flex items-center gap-4">
               <div className="w-14 h-14 bg-amber-50 text-amber-600 rounded-[1.25rem] flex items-center justify-center shrink-0">
                  <Clock size={28} className="stroke-[2.5]" />
               </div>
               <div>
                  <p className="text-xs text-on-surface-variant font-bold">طلبات المواعيد المعلقة</p>
                  <h3 className="text-3xl font-black text-amber-600 mt-1 tracking-tight">{stats.pending}</h3>
               </div>
             </div>
             <div className="w-2 h-10 bg-amber-200 rounded-full group-hover:h-12 transition-all"></div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.3 }}
            className="p-6 bg-white rounded-[2rem] border border-outline-variant/40 shadow-xl shadow-slate-100 flex items-center justify-between group hover:scale-[1.02] transition-transform"
          >
             <div className="flex items-center gap-4">
               <div className="w-14 h-14 bg-sky-50 text-sky-600 rounded-[1.25rem] flex items-center justify-center shrink-0">
                  <CheckCircle size={28} className="stroke-[2.5]" />
               </div>
               <div>
                  <p className="text-xs text-on-surface-variant font-bold">الجلسات المؤكدة المعتمدة</p>
                  <h3 className="text-3xl font-black text-sky-700 mt-1 tracking-tight">{stats.confirmed}</h3>
               </div>
             </div>
             <div className="w-2 h-10 bg-sky-200 rounded-full group-hover:h-12 transition-all"></div>
          </motion.div>
        </div>

        {/* Pending Appointments Section - Highlighted */}
        {appointments.filter((a) => a.status === "pending").length > 0 && (
          <div className="bg-gradient-to-br from-amber-50 to-orange-50 rounded-[2.5rem] border-2 border-amber-200 shadow-xl shadow-amber-100 p-8 space-y-6 relative overflow-hidden">
            <div className="absolute -top-8 -right-8 w-32 h-32 bg-amber-200/20 rounded-full"></div>
            <div className="relative z-10">
              <div className="flex justify-between items-center pb-4 border-b border-amber-200/50">
                <div>
                  <h2 className="text-lg font-black text-amber-900 flex items-center gap-2">
                    <Bell size={20} className="text-amber-600 animate-bounce" />
                    المواعيد المعلقة بانتظار التأكيد
                  </h2>
                  <p className="text-xs text-amber-800 mt-0.5 font-bold">هذه المواعيد تحتاج إلى مراجعة وتأكيد من قبلك</p>
                </div>
                <Link to="/admin/appointments" className="px-4 py-2 bg-amber-600 text-white rounded-xl text-xs font-bold hover:bg-amber-700 transition-all">
                  إدارة كاملة
                </Link>
              </div>
              <div className="space-y-3">
                {appointments
                  .filter((a) => a.status === "pending")
                  .map((app) => (
                    <div 
                      key={app.id}
                      className="p-4 bg-white/80 backdrop-blur rounded-xl border-2 border-amber-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:shadow-md transition-all"
                    >
                      <div className="flex items-center gap-3.5">
                        <div className="w-12 h-12 bg-amber-100 text-amber-700 font-black rounded-xl flex items-center justify-center">
                          {(app?.name || "م").charAt(0)}
                        </div>
                        <div>
                          <h3 className="font-extrabold text-[#0F2027] text-sm">{app?.name || "مريض كريم"}</h3>
                          <p className="text-[11px] text-amber-800 mt-0.5 font-bold flex items-center gap-1.5">
                            <Phone size={12} />
                            {app.phone} | الخدمة: {app.service}
                          </p>
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-3 items-center">
                        <div className="flex items-center gap-1.5 text-xs text-amber-800 font-bold">
                          <Calendar size={14} />
                          {app.date}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-amber-800 font-bold">
                          <Clock size={14} />
                          {app.time}
                        </div>
                        <span className="px-3 py-1.5 bg-amber-600 text-white rounded-lg text-[10px] font-black">قيد الانتظار</span>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </div>
        )}

        {/* Dashboard Dynamic Analytics / Recent Activity Board */}
         <div className="bg-white rounded-[2.5rem] border border-outline-variant/40 shadow-xl shadow-slate-100 p-8 space-y-6">
           <div className="flex justify-between items-center pb-4 border-b border-outline-variant/35">
             <div>
               <h2 className="text-lg font-black text-[#0F2027]">جميع المواعيد المسجلة</h2>
               <p className="text-xs text-on-surface-variant mt-0.5">قائمة شاملة بجميع مواعيد المرضى وحالاتها</p>
             </div>
             <Link to="/admin/appointments" className="px-5 py-2.5 bg-primary/10 text-primary rounded-xl text-xs font-bold hover:bg-primary hover:text-white transition-all">
               عرض وإدارة متقدمة
             </Link>
           </div>

          <div className="space-y-4">
            {appointments.map((app) => (
              <div 
                key={app.id}
                className="p-5 bg-[#F9FBFC] rounded-2xl border border-outline-variant/30 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-primary/35 transition-all"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center border border-outline-variant/40 font-black text-primary text-sm shadow-sm">
                    {(app?.name || "م").charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-extrabold text-[#0F2027] text-sm">{app?.name || "مريض كريم"}</h3>
                    <p className="text-[11px] text-on-surface-variant mt-0.5 flex items-center gap-1.5 font-bold">
                      <span>الخدمة: {app.service}</span>
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-4 items-center">
                  <div className="flex items-center gap-1.5 text-xs text-on-surface-variant font-bold">
                    <Calendar size={14} className="text-primary" />
                    <span>{app.date}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-on-surface-variant font-bold">
                    <Clock size={14} className="text-primary" />
                    <span>{app.time}</span>
                  </div>

                  <span className={cn(
                    "px-3 py-1.5 rounded-xl text-[10px] font-black tracking-wider",
                    app.status === "pending" ? "bg-amber-100 text-amber-700" : "bg-emerald-100 text-emerald-800"
                  )}>
                    {app.status === "pending" ? "قيد الانتظار" : "مؤكد"}
                  </span>
                </div>
              </div>
            ))}

            {appointments.length === 0 && (
              <div className="py-16 text-center text-on-surface-variant font-bold text-sm">
                <AlertCircle className="mx-auto mb-3 text-on-surface-variant/70" size={32} />
                لا توجد طلبات مواعيد مسجلة حالياً في قاعدة البيانات.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const PatientsPage = () => {
  const [patients, setPatients] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  
  // New Patient Form state
  const [newPatientName, setNewPatientName] = useState("");
  const [newPatientPhone, setNewPatientPhone] = useState("");
  const [newPatientGender, setNewPatientGender] = useState("male");
  const [newPatientAge, setNewPatientAge] = useState("");
  const [newPatientNote, setNewPatientNote] = useState("");
  const [formStatus, setFormStatus] = useState("");
  const [selectedPatient, setSelectedPatient] = useState<any | null>(null);
  const [isPatientDrawerOpen, setIsPatientDrawerOpen] = useState(false);
  const [patientViewMode, setPatientViewMode] = useState("record");
  const [patientEditMode, setPatientEditMode] = useState(false);
  const [patientEditData, setPatientEditData] = useState<any>(null);
  const [patientActionStatus, setPatientActionStatus] = useState("");

  const isCriticalPatient = (patient: any) => {
    const notes = Array.isArray(patient?.history) ? patient.history : [];
    const criticalWords = [/حرج/i, /طوارئ/i, /خطير/i, /خطر/i, /حاد/i, /نزيف/i, /إغماء/i, /ألم حاد/i];
    return notes.some(note => criticalWords.some(rx => rx.test(note)));
  };

  const getPatientCondition = (patient: any) => {
    if (!patient) return "غير محددة";
    if (typeof patient.condition === "string" && ["عادية", "حرجة", "صعبة"].includes(patient.condition)) {
      return patient.condition;
    }
    if (isCriticalPatient(patient)) return "حرجة";
    if (Array.isArray(patient.history) && patient.history.length > 0) return "عادية";
    return "غير محددة";
  };

  const extractPatientProblems = (patient: any) => {
    const notes = Array.isArray(patient?.history) ? patient.history : [];
    const keywords = [
      { label: "سكري", patterns: [/سكري/i, /سكر/i] },
      { label: "ضغط الدم", patterns: [/ضغط/i, /ارتفاع فشار/i, /انخفاض ضغط/i] },
      { label: "حساسية", patterns: [/حساسية/i, /أعراض تحسسية/i] },
      { label: "التهاب", patterns: [/التهاب/i, /تورم/i] },
      { label: "ألم مزمن", patterns: [/ألم/i, /صداع/i, /آلام/i] },
      { label: "مشاكل تنفس", patterns: [/ربو/i, /تنفس/i, /ضيق نفس/i, /سعال/i] },
      { label: "مشاكل هضمية", patterns: [/قرحة/i, /حموضة/i, /إسهال/i, /إمساك/i] }
    ];

    const found: string[] = [];
    notes.forEach(note => {
      keywords.forEach(item => {
        if (!found.includes(item.label) && item.patterns.some(rx => rx.test(note))) {
          found.push(item.label);
        }
      });
    });
    return found;
  };

  const openPatientDetails = (patient: any) => {
    setSelectedPatient(patient);
    setPatientEditMode(false);
    setPatientActionStatus("");
    setPatientEditData({
      id: patient.id,
      name: patient.name,
      phone: patient.phone,
      gender: patient.gender,
      age: patient.age,
      condition: patient.condition || getPatientCondition(patient),
      history: Array.isArray(patient.history) ? [...patient.history] : []
    });
    setPatientViewMode("record");
    setIsPatientDrawerOpen(true);
  };

  const closePatientDetails = () => {
    setSelectedPatient(null);
    setPatientEditMode(false);
    setPatientEditData(null);
    setPatientActionStatus("");
    setIsPatientDrawerOpen(false);
  };

  const savePatientUpdate = async () => {
    const patientId = String(patientEditData?.id || selectedPatient?.id || "").trim();
    if (!patientId) {
      setPatientActionStatus("لم يتم العثور على معرف المريض. حاول إعادة فتح سجل المريض.");
      return;
    }
    setPatientActionStatus("جاري حفظ التعديلات...");
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`/api/patients/${encodeURIComponent(patientId)}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          name: patientEditData.name,
          phone: patientEditData.phone,
          gender: patientEditData.gender,
          age: Number(patientEditData.age),
          condition: patientEditData.condition,
          history: patientEditData.history
        })
      });
      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem("token");
        window.location.href = "/login";
        return;
      }
      if (res.status === 404) {
        throw new Error("المريض غير موجود أو تم حذفه.");
      }
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "فشل تحديث الملف.");
      }
      const updated = await res.json();
      setSelectedPatient(updated);
      setPatientEditMode(false);
      setPatientEditData({ ...updated, history: Array.isArray(updated.history) ? [...updated.history] : [] });
      setPatientActionStatus("تم حفظ التغييرات بنجاح!");
      fetchPatients();
      setTimeout(() => setPatientActionStatus(""), 3000);
    } catch (err: any) {
      setPatientActionStatus(err.message || "فشل الاتصال بالخادم.");
    }
  };

  const deletePatient = async () => {
    const patientId = String(selectedPatient?.id || patientEditData?.id || "").trim();
    if (!patientId) {
      setPatientActionStatus("لم يتم العثور على معرف المريض. حاول إعادة فتح سجل المريض.");
      return;
    }
    const confirmDelete = window.confirm("هل أنت متأكد من حذف ملف المريض؟ هذا الإجراء لا يمكن التراجع عنه.");
    if (!confirmDelete) return;
    setPatientActionStatus("جاري حذف الملف...");
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`/api/patients/${encodeURIComponent(patientId)}`, {
        method: "DELETE",
        headers: {
          "Authorization": `Bearer ${token}`
        }
      });
      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem("token");
        window.location.href = "/login";
        return;
      }
      if (res.status === 404) {
        throw new Error("المريض غير موجود أو تم حذفه مسبقاً.");
      }
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "فشل حذف الملف.");
      }
      setPatientActionStatus("تم حذف المريض بنجاح.");
      setTimeout(() => {
        closePatientDetails();
        setPatientActionStatus("");
        fetchPatients();
      }, 1000);
    } catch (err: any) {
      setPatientActionStatus(err.message || "فشل الاتصال بالخادم.");
    }
  };

  const fetchPatients = async () => {
    const token = localStorage.getItem("token");
    if (!token) {
      window.location.href = "/login";
      return;
    }
    try {
      const res = await fetch("/api/patients", { headers: { Authorization: `Bearer ${token}` } });
      if (res.status === 401 || res.status === 403) {
        localStorage.removeItem("token");
        window.location.href = "/login";
        return;
      }
      const data = await res.json();
      setPatients(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error(err);
      setPatients([]);
    }
  };

  useEffect(() => {
    fetchPatients();
    const interval = setInterval(fetchPatients, 10000);
    return () => clearInterval(interval);
  }, []);

  const handleCreatePatient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPatientName || !newPatientPhone || !newPatientAge) {
      setFormStatus("يرجى ملء جميع الحقول الإلزامية.");
      return;
    }

    setFormStatus("جاري إضافة المريض...");
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("/api/patients", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify({
          name: newPatientName,
          phone: newPatientPhone,
          gender: newPatientGender,
          age: parseInt(newPatientAge, 10),
          condition: "عادية",
          history: newPatientNote ? [newPatientNote] : []
        })
      });

      if (res.ok) {
        setFormStatus("تمت إضافة المريض بنجاح!");
        setNewPatientName("");
        setNewPatientPhone("");
        setNewPatientGender("male");
        setNewPatientAge("");
        setNewPatientNote("");
        fetchPatients();
        setTimeout(() => {
          setIsDrawerOpen(false);
          setFormStatus("");
        }, 1000);
      } else {
        const errData = await res.json();
        setFormStatus(errData.message || "فشل تسجيل المريض");
      }
    } catch (err) {
      setFormStatus("خطأ بالاتصال بالخادم الرئيسي.");
    }
  };

  const filteredPatients = patients.filter(p => 
    p.name.includes(searchTerm) || p.phone.includes(searchTerm)
  );

  return (
    <div className="min-h-screen bg-[#F4F7FB] lg:pr-76 p-4 lg:p-8 font-sans relative overflow-x-hidden" dir="rtl">
      <Sidebar activePage="patients" />
      <div className="max-w-6xl mx-auto space-y-8">
        <Header title="إدارة المرضى" />
        
        {/* Dynamic Controls Grid */}
        <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 bg-white p-5 rounded-[2rem] border border-outline-variant/40 shadow-xl shadow-slate-100">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute right-4 top-1/2 -translate-y-1/2 text-on-surface-variant" size={18} />
            <input 
              type="text" 
              placeholder="البحث باسم المريض أو رقم الهاتف..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#F5F8FA] border border-transparent rounded-2xl py-3.5 pr-11 pl-4 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-xs font-bold"
            />
          </div>
          <button 
            onClick={() => setIsDrawerOpen(true)}
            className="flex items-center justify-center gap-2 px-6 py-4 bg-primary text-white rounded-2xl font-black text-xs shadow-lg shadow-primary/25 hover:opacity-90 active:scale-95 transition-all"
          >
            <Plus size={18} />
            تفعيل مريض جديد
          </button>
        </div>

        {/* Dynamic Patient Card Nodes instead of Excel tables */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredPatients.map((p) => (
            <motion.div 
              key={p.id}
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              onClick={() => openPatientDetails(p)}
              className="cursor-pointer p-6 bg-white rounded-[2.5rem] border border-outline-variant/30 shadow-xl shadow-slate-100 flex flex-col justify-between hover:border-primary/45 transition-all relative overflow-hidden"
            >
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 bg-primary/10 text-primary rounded-2xl flex items-center justify-center font-black">
                      {(p?.name || "م").charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-extrabold text-[#0F2027] text-sm">{p?.name || "مريض كريم"}</h3>
                      <p className="text-[10px] text-on-surface-variant font-bold">معرف الملف: {p.id.substring(0, 8)}</p>
                    </div>
                  </div>
                  <span className={cn(
                    "px-3 py-1 rounded-full text-[10px] font-black",
                    p.gender === "male" ? "bg-blue-50 text-blue-700" : "bg-pink-50 text-pink-700"
                  )}>
                    {p.gender === "male" ? "ذكر" : "أنثى"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2">
                  <div className="p-3 bg-[#F8FAFC] rounded-2xl">
                    <p className="text-[10px] text-on-surface-variant font-bold">رقم الهاتف</p>
                    <p className="text-xs font-extrabold text-primary pt-0.5" dir="ltr">{p.phone}</p>
                  </div>
                  <div className="p-3 bg-[#F8FAFC] rounded-2xl">
                    <p className="text-[10px] text-on-surface-variant font-bold">العمر المقيد</p>
                    <p className="text-xs font-extrabold text-on-surface pt-0.5">{p.age} سنة</p>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3 bg-[#F8FAFC] rounded-2xl">
                    <p className="text-[10px] text-on-surface-variant font-bold">عدد الزيارات</p>
                    <p className="text-xs font-extrabold text-primary pt-0.5">{Array.isArray(p.history) ? p.history.length : 0}</p>
                  </div>
                  <div className="p-3 bg-[#F8FAFC] rounded-2xl">
                    <p className="text-[10px] text-on-surface-variant font-bold">الحالة الحالية</p>
                    <p className="text-xs font-extrabold text-on-surface pt-0.5">{getPatientCondition(p)}</p>
                  </div>
                </div>

                {p.history && p.history.length > 0 && (
                  <div className="p-3 bg-primary/5 rounded-2xl border border-primary/10">
                    <p className="text-[10px] text-primary font-black">ملاحظة الكشف الأخيرة</p>
                    <p className="text-xs text-[#1E3A4C] leading-relaxed mt-1 font-medium">{p.history[p.history.length - 1]}</p>
                  </div>
                )}
              </div>
            </motion.div>
          ))}

          {filteredPatients.length === 0 && (
            <div className="col-span-full bg-white rounded-[2.5rem] p-16 text-center text-on-surface-variant border border-outline-variant/40">
              <AlertCircle className="mx-auto mb-3 text-on-surface-variant/70" size={32} />
              <p className="font-bold text-sm">عذراً، لم نجد أي ملفات مريضة مطابقة لاسم البحث الخاص بك.</p>
            </div>
          )}
        </div>
      </div>

      {/* Modern Slide-over Form Drawer for Add Patient */}
      <AnimatePresence>
        {isDrawerOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDrawerOpen(false)}
              className="fixed inset-0 bg-[#0F2027]/40 backdrop-blur-sm z-50"
            />
            <motion.div 
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-2xl z-50 p-6 flex flex-col justify-between overflow-y-auto"
            >
              <div className="space-y-6">
                <div className="flex justify-between items-center pb-4 border-b border-outline-variant/40">
                  <div className="flex items-center gap-2">
                    <Users className="text-primary" size={24} />
                    <h2 className="text-lg font-black text-[#0F2027]">ملف مريض جديد</h2>
                  </div>
                  <button onClick={() => setIsDrawerOpen(false)} className="p-2 hover:bg-slate-100 rounded-full transition-all">
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handleCreatePatient} className="space-y-5">
                  <div className="space-y-2">
                    <label className="text-xs font-black text-on-surface">الاسم الكامل للمريض *</label>
                    <input 
                      type="text"
                      required
                      value={newPatientName}
                      onChange={e => setNewPatientName(e.target.value)}
                      className="w-full bg-[#F5F8FA] border border-transparent rounded-2xl p-4 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-xs font-bold"
                      placeholder="امحمد بوضياف"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black text-on-surface">رقم الهاتف *</label>
                    <input 
                      type="tel"
                      required
                      value={newPatientPhone}
                      onChange={e => setNewPatientPhone(e.target.value)}
                      className="w-full bg-[#F5F8FA] border border-transparent rounded-2xl p-4 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-xs font-bold"
                      placeholder="0550123456"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-black text-on-surface">النوع</label>
                      <select 
                        value={newPatientGender}
                        onChange={e => setNewPatientGender(e.target.value)}
                        className="w-full bg-[#F5F8FA] border border-transparent rounded-2xl p-4 focus:bg-white focus:border-primary outline-none transition-all text-xs font-bold"
                      >
                        <option value="male">ذكر</option>
                        <option value="female">أنثى</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-black text-on-surface">العمر بالسنوات *</label>
                      <input 
                        type="number"
                        required
                        value={newPatientAge}
                        onChange={e => setNewPatientAge(e.target.value)}
                        className="w-full bg-[#F5F8FA] border border-transparent rounded-2xl p-4 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-xs font-bold"
                        placeholder="35"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-black text-on-surface">الملاحظات الطبية أو الشكوى الأولية</label>
                    <textarea 
                      value={newPatientNote}
                      onChange={e => setNewPatientNote(e.target.value)}
                      rows={4}
                      className="w-full bg-[#F5F8FA] border border-transparent rounded-2xl p-4 focus:bg-white focus:border-primary focus:ring-4 focus:ring-primary/10 outline-none transition-all text-xs font-bold h-28"
                      placeholder="الأعراض السريرية، الحساسية الدوائية إن وجدت..."
                    />
                  </div>

                  <button className="w-full py-4 bg-primary text-white rounded-2xl font-black text-xs shadow-lg shadow-primary/20 hover:opacity-90 active:scale-95 transition-all">
                    صياغة وحفظ ملف المريض
                  </button>

                  {formStatus && (
                    <p className="text-sm font-bold text-center text-primary mt-2 animate-pulse">
                      {formStatus}
                    </p>
                  )}
                </form>
              </div>
            </motion.div>
          </>
        )}

        {isPatientDrawerOpen && selectedPatient && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={closePatientDetails}
              className="fixed inset-0 bg-[#0F2027]/40 backdrop-blur-sm z-50"
            />
            <motion.div 
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="fixed right-0 top-0 bottom-0 w-full max-w-xl bg-white shadow-2xl z-50 p-6 flex flex-col justify-between overflow-y-auto"
            >
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-outline-variant/40">
                  <div>
                    <h2 className="text-2xl font-black text-[#0F2027]">ملف المريض الطبي</h2>
                    <p className="text-xs text-on-surface-variant">{selectedPatient.name} · {selectedPatient.gender === "male" ? "ذكر" : "أنثى"} · {selectedPatient.age} سنة</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setPatientEditMode(prev => !prev)}
                      className={cn(
                        "px-4 py-2 rounded-2xl text-xs font-black transition-all",
                        patientEditMode ? "bg-slate-200 text-slate-800" : "bg-primary text-white hover:opacity-90"
                      )}
                    >
                      {patientEditMode ? "إلغاء التحرير" : "تعديل الملف"}
                    </button>
                    <button
                      type="button"
                      onClick={deletePatient}
                      className="px-4 py-2 bg-red-600 text-white text-xs font-black rounded-2xl transition-all hover:bg-red-700"
                    >
                      حذف الملف
                    </button>
                    <button onClick={closePatientDetails} className="p-2 hover:bg-slate-100 rounded-full transition-all">
                      <X size={20} />
                    </button>
                  </div>
                </div>

                {patientActionStatus && (
                  <div className="rounded-3xl border border-primary/20 bg-primary/5 p-4 text-sm font-black text-primary">
                    {patientActionStatus}
                  </div>
                )}

                {patientEditMode && patientEditData ? (
                  <div className="space-y-4 p-4 rounded-3xl bg-[#F8FAFC] border border-primary/10">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-[11px] font-black text-on-surface-variant">الاسم الكامل</label>
                        <input
                          value={patientEditData.name}
                          onChange={e => setPatientEditData({ ...patientEditData, name: e.target.value })}
                          className="w-full rounded-2xl border border-outline-variant/30 p-3 text-xs font-bold outline-none focus:border-primary focus:ring-1 focus:ring-primary/20"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-black text-on-surface-variant">رقم الهاتف</label>
                        <input
                          value={patientEditData.phone}
                          onChange={e => setPatientEditData({ ...patientEditData, phone: e.target.value })}
                          className="w-full rounded-2xl border border-outline-variant/30 p-3 text-xs font-bold outline-none focus:border-primary focus:ring-1 focus:ring-primary/20"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-black text-on-surface-variant">العمر</label>
                        <input
                          type="number"
                          value={patientEditData.age}
                          onChange={e => setPatientEditData({ ...patientEditData, age: Number(e.target.value) })}
                          className="w-full rounded-2xl border border-outline-variant/30 p-3 text-xs font-bold outline-none focus:border-primary focus:ring-1 focus:ring-primary/20"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-[11px] font-black text-on-surface-variant">الجنس</label>
                        <select
                          value={patientEditData.gender}
                          onChange={e => setPatientEditData({ ...patientEditData, gender: e.target.value })}
                          className="w-full rounded-2xl border border-outline-variant/30 p-3 text-xs font-bold outline-none focus:border-primary focus:ring-1 focus:ring-primary/20"
                        >
                          <option value="male">ذكر</option>
                          <option value="female">أنثى</option>
                        </select>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-black text-on-surface-variant">حالة المريض</label>
                      <select
                        value={patientEditData.condition}
                        onChange={e => setPatientEditData({ ...patientEditData, condition: e.target.value })}
                        className="w-full rounded-2xl border border-outline-variant/30 p-3 text-xs font-bold outline-none focus:border-primary focus:ring-1 focus:ring-primary/20"
                      >
                        <option value="عادية">عادية</option>
                        <option value="حرجة">حرجة</option>
                        <option value="صعبة">صعبة</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-[11px] font-black text-on-surface-variant">الملاحظات الطبية الحالية (سطر واحد لكل زيارة)</label>
                      <textarea
                        value={Array.isArray(patientEditData.history) ? patientEditData.history.join("\n") : ""}
                        onChange={e => setPatientEditData({ ...patientEditData, history: e.target.value.split("\n") })}
                        rows={4}
                        className="w-full rounded-3xl border border-outline-variant/30 p-4 text-xs font-bold outline-none focus:border-primary focus:ring-1 focus:ring-primary/20"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={savePatientUpdate}
                      className="w-full py-3 bg-primary text-white rounded-2xl text-xs font-black hover:opacity-90 transition-all"
                    >
                      حفظ التعديلات
                    </button>
                  </div>
                ) : null}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="p-4 rounded-3xl bg-[#F7FBFF] border border-primary/10">
                    <p className="text-[10px] text-on-surface-variant font-black">عدد الزيارات</p>
                    <p className="text-2xl font-black text-primary mt-2">{Array.isArray(selectedPatient.history) ? selectedPatient.history.length : 0}</p>
                  </div>
                  <div className="p-4 rounded-3xl bg-[#EFFDF5] border border-emerald-100">
                    <p className="text-[10px] text-on-surface-variant font-black">الحالة الحالية</p>
                    <p className="text-2xl font-black text-emerald-700 mt-2">{getPatientCondition(selectedPatient)}</p>
                  </div>
                  <div className="p-4 rounded-3xl bg-[#FFF3F3] border border-red-100">
                    <p className="text-[10px] text-on-surface-variant font-black">آخر ملاحظة</p>
                    <p className="text-sm text-[#1E3A4C] mt-2 leading-relaxed">{Array.isArray(selectedPatient.history) && selectedPatient.history.length > 0 ? selectedPatient.history[selectedPatient.history.length - 1] : "لا توجد ملاحظات حتى الآن."}</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setPatientViewMode("record")}
                    className={cn(
                      "w-full py-4 rounded-3xl text-xs font-black transition-all",
                      patientViewMode === "record" ? "bg-primary text-white" : "bg-[#F5F8FA] text-on-surface hover:bg-[#E8EFF6]"
                    )}
                  >
                    عرض السجل الكامل
                  </button>
                  <button
                    type="button"
                    onClick={() => setPatientViewMode("problems")}
                    className={cn(
                      "w-full py-4 rounded-3xl text-xs font-black transition-all",
                      patientViewMode === "problems" ? "bg-secondary text-white" : "bg-[#F5F8FA] text-on-surface hover:bg-[#E8EFF6]"
                    )}
                  >
                    مشكلات المريض الحالية
                  </button>
                </div>

                <div className="space-y-4">
                  {patientViewMode === "record" ? (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-black text-[#0F2027]">سجل الزيارات</h3>
                        <span className="text-[10px] text-on-surface-variant">عرض {Array.isArray(selectedPatient.history) ? selectedPatient.history.length : 0} ملاحظة</span>
                      </div>
                      <div className="space-y-3">
                        {Array.isArray(selectedPatient.history) && selectedPatient.history.length > 0 ? (
                          selectedPatient.history.slice().reverse().map((note: string, index: number) => (
                            <div key={index} className="p-4 bg-[#F9FAFB] rounded-3xl border border-outline-variant/30">
                              <p className="text-[11px] text-on-surface-variant font-black">زيارة #{selectedPatient.history.length - index}</p>
                              <p className="mt-2 text-sm text-[#1E3A4C] leading-relaxed">{note}</p>
                              <span className={cn(
                                "inline-block mt-3 px-3 py-1 rounded-full text-[10px] font-black",
                                /حرج|خطير|خطر|طوارئ/i.test(note) ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-700"
                              )}>
                                {/حرج|خطير|خطر|طوارئ/i.test(note) ? "حرجة" : "عادية"}
                              </span>
                            </div>
                          ))
                        ) : (
                          <div className="p-6 bg-[#F8FAFC] rounded-3xl text-center text-sm text-on-surface-variant">لا يوجد سجل زيارات حتى الآن لهذا المريض.</div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="text-sm font-black text-[#0F2027]">مشكلات المريض</h3>
                        <span className="text-[10px] text-on-surface-variant">تحليل تلقائي من الملاحظات</span>
                      </div>
                      <div className="space-y-3">
                        {extractPatientProblems(selectedPatient).length > 0 ? (
                          extractPatientProblems(selectedPatient).map((problem, index) => (
                            <div key={index} className="p-4 bg-[#FFF9EB] rounded-3xl border border-amber-100">
                              <p className="text-sm font-black text-[#A65900]">{problem}</p>
                              <p className="text-[10px] text-on-surface-variant mt-1">توصية: راجع التاريخ المرضي الأساسي واثبت هذا العرض في الملاحظات</p>
                            </div>
                          ))
                        ) : (
                          <div className="p-6 bg-[#F8FAFC] rounded-3xl text-center text-sm text-on-surface-variant">لم يتم العثور على مشاكل محددة في السجل الحالي.</div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

const AppointmentsPage = () => {
    const [appointments, setAppointments] = useState<any[]>([]);
    const [errorMessage, setErrorMessage] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [filterDate, setFilterDate] = useState("");
    const [filterStatus, setFilterStatus] = useState("all");

    const fetchApps = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        window.location.href = "/login";
        return;
      }
      try {
        const res = await fetch("/api/appointments", { headers: { Authorization: `Bearer ${token}` } });
        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem("token");
          window.location.href = "/login";
          return;
        }
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.message || "فشل الاتصال بقاعدة البيانات.");
        }
        const data = await res.json();
        if (Array.isArray(data)) {
          setAppointments(data);
          setErrorMessage("");
        } else {
          throw new Error("تنسيق البيانات المستلمة غير صالح.");
        }
      } catch (err: any) {
        console.error(err);
        setErrorMessage(err.message || "فشل تحميل قائمة المواعيد من الخادم.");
        setAppointments([]);
      }
    };

    useEffect(() => {
      fetchApps();
      const interval = setInterval(fetchApps, 10000);
      return () => clearInterval(interval);
    }, []);

    const updateStatus = async (id: string, status: string) => {
        const token = localStorage.getItem("token");
        if (!token) {
          window.location.href = "/login";
          return;
        }
        await fetch(`/api/appointments/${encodeURIComponent(id)}`, {
            method: "PATCH",
            headers: { 
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}` 
            },
            body: JSON.stringify({ status })
        });
        setAppointments(appointments.map(a => a.id === id ? { ...a, status } : a));
    };

    const deleteAppointment = async (id: string) => {
      const confirmDelete = window.confirm("هل أنت متأكد من حذف هذا الموعد نهائياً؟");
      if (!confirmDelete) return;

      const token = localStorage.getItem("token");
      if (!token) {
        window.location.href = "/login";
        return;
      }

      try {
        const res = await fetch(`/api/appointments/${encodeURIComponent(id)}`, {
          method: "DELETE",
          headers: {
            "Authorization": `Bearer ${token}`
          }
        });

        if (res.status === 401 || res.status === 403) {
          localStorage.removeItem("token");
          window.location.href = "/login";
          return;
        }

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.message || "فشل حذف الموعد.");
        }

        await fetchApps();
        setErrorMessage("");
      } catch (err: any) {
        setErrorMessage(err.message || "فشل حذف الموعد.");
      }
    };

    const filteredAppointments = appointments.filter(app => {
      const nameMatch = (app?.name || "").toLowerCase().includes(searchTerm.toLowerCase()) || 
                        (app?.phone || "").includes(searchTerm);
      const dateMatch = !filterDate || app?.date === filterDate;
      const statusMatch = filterStatus === "all" || app?.status === filterStatus;
      return nameMatch && dateMatch && statusMatch;
    });

    return (
      <div className="min-h-screen bg-[#F4F7FB] lg:pr-76 p-4 lg:p-8 font-sans" dir="rtl">
        <Sidebar activePage="appointments" />
        <div className="max-w-6xl mx-auto space-y-8">
          <Header title="إدارة المواعيد الطبية" />
          
          <div className="bg-white rounded-[2.5rem] border border-outline-variant/40 shadow-xl shadow-slate-100 p-6 md:p-8 space-y-6">
            <div className="border-b border-outline-variant/30 pb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-lg font-black text-[#0F2027]">سجل المواعيد المفعلة</h2>
                <p className="text-xs text-on-surface-variant mt-0.5">مراجعة مواعيد المرضى والطلبات للقبول أو المتابعة</p>
              </div>
              <span className="px-3.5 py-1.5 bg-primary/10 text-primary rounded-xl text-xs font-black">
                إجمالي المواعيد: {filteredAppointments.length}
              </span>
            </div>

            {/* Robust Dynamic Filter Controls block */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-5 bg-[#F9FBFC] rounded-[1.75rem] border border-outline-variant/20 shadow-inner">
              <div className="space-y-1">
                <label className="text-[10px] font-black text-on-surface-variant block">البحث باسم المريض أو الهاتف</label>
                <div className="relative">
                  <Search className="absolute right-3.5 top-1/2 -translate-y-1/2 text-on-surface-variant" size={16} />
                  <input
                    type="text"
                    placeholder="ابحث هنا..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full pr-10 pl-4 py-3 bg-white border border-outline-variant/60 focus:border-primary focus:ring-1 focus:ring-primary rounded-xl outline-none text-xs font-bold transition-all"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-on-surface-variant block">تصفية المواعيد حسب التاريخ</label>
                <input
                  type="date"
                  value={filterDate}
                  onChange={e => setFilterDate(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-outline-variant/60 focus:border-primary focus:ring-1 focus:ring-primary rounded-xl outline-none text-xs font-bold transition-all"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-on-surface-variant block">حالة استلام المعاينة</label>
                <select
                  value={filterStatus}
                  onChange={e => setFilterStatus(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-outline-variant/60 focus:border-primary focus:ring-1 focus:ring-primary rounded-xl outline-none text-xs font-bold transition-all"
                >
                  <option value="all">كل المواعيد</option>
                  <option value="pending">قيد الانتظار (الطلبات المعلقة)</option>
                  <option value="confirmed">الجلسات المؤكدة</option>
                </select>
              </div>
            </div>

            {errorMessage && (
              <div className="p-4 bg-red-50 text-red-600 rounded-2xl border border-red-100 flex items-center gap-3 text-xs font-bold font-sans">
                <AlertCircle className="shrink-0 text-red-500" size={18} />
                <span>{errorMessage}</span>
              </div>
            )}

            <div className="space-y-4">
              {filteredAppointments.map(app => (
                <div 
                  key={app.id} 
                  className="p-5 bg-[#F9FBFC] rounded-2xl border border-outline-variant/30 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-primary/40 transition-all"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 bg-primary/10 text-primary font-black rounded-xl flex items-center justify-center">
                      {(app?.name || "م").charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-extrabold text-sm text-[#0F2027]">{app?.name || "مريض كريم"}</h3>
                      <div className="flex gap-4 mt-1">
                        <span className="text-[10px] text-on-surface-variant font-bold">هاتف: {app.phone}</span>
                        <span className="text-[10px] text-primary font-black">الخدمة: {app.service}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-4 items-center max-md:w-full max-md:justify-between">
                    <div className="flex items-center gap-1.5 text-xs text-on-surface-variant font-bold">
                      <Calendar size={14} className="text-primary" />
                      <span>{app.date}</span>
                      <Clock size={14} className="text-primary mr-2" />
                      <span>{app.time}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className={cn(
                        "px-3 py-1.5 rounded-xl text-[10px] font-black",
                        app.status === "pending"
                          ? "bg-amber-100 text-amber-700"
                          : app.status === "confirmed"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-red-100 text-red-700"
                      )}>
                        {app.status === "pending" ? "قيد الانتظار" : app.status === "confirmed" ? "جلسة مؤكدة" : "ملغى"}
                      </span>

                      {app.status === "pending" && (
                        <div className="flex flex-wrap gap-2">
                          <button 
                            type="button"
                            onClick={(e) => { e.stopPropagation(); updateStatus(app.id, "confirmed"); }}
                            className="px-4 py-2 bg-primary text-white text-xs font-black rounded-xl shadow-md shadow-primary/10 hover:opacity-90 active:scale-95 transition-all"
                          >
                            تأكيد الموعد
                          </button>
                          <button 
                            type="button"
                            onClick={(e) => { e.stopPropagation(); updateStatus(app.id, "cancelled"); }}
                            className="px-4 py-2 bg-red-600 text-white text-xs font-black rounded-xl shadow-md shadow-red-200 hover:bg-red-700 active:scale-95 transition-all"
                          >
                            إلغاء الموعد
                          </button>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={(e) => { e.stopPropagation(); deleteAppointment(app.id); }}
                        className="px-4 py-2 bg-[#FEE2E2] text-red-700 text-xs font-black rounded-xl border border-red-200 hover:bg-red-100 active:scale-95 transition-all"
                      >
                        حذف الموعد
                      </button>
                    </div>
                  </div>
                </div>
              ))}

              {filteredAppointments.length === 0 && (
                <div className="py-16 text-center text-on-surface-variant">
                  <AlertCircle className="mx-auto mb-3 text-on-surface-variant/70" size={32} />
                  لا توجد مواعيد مضافة حالياً.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
};

const ProfilePage = () => {
    const [profile, setProfile] = useState<any>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [formData, setFormData] = useState<any>(null);
    const [status, setStatus] = useState("");
    
    // Auxiliary state for micro-inputs in lists
    const [newService, setNewService] = useState("");
    const [newHour, setNewHour] = useState("");

    const fetchProfile = () => {
        setStatus("جاري تحميل وتزامن بيانات العيادة المهنية...");
        fetch("/api/profile")
            .then(res => {
                if (!res.ok) {
                    throw new Error(`فشل الاتصال بخادم عيادة الشفاء: حالة الاستجابة ${res.status}`);
                }
                return res.json();
            })
            .then(data => {
                if (!data || data.message || !data.name) {
                    throw new Error("بيانات الطبيب غير مهيأة أو تالفة في قاعدة البيانات.");
                }
                setProfile(data);
                // Ensure array/nested fields exist
                const sanitized = {
                    ...data,
                    services: data.services || [],
                    workingDays: data.workingDays || [0, 1, 2, 3, 4],
                    workingHours: data.workingHours || [],
                    themePrimary: data.themePrimary || "#0c61ad",
                    themeSecondary: data.themeSecondary || "#2ecc71",
                    contact: data.contact || { phone: "", location: "" },
                    bannerTitle: data.bannerTitle || "لأن صحتكم هي أغلى ما نملك",
                    bannerDesc: data.bannerDesc || "مرحباً بكم في منصة الشفاء الرقمية. احجز مواعيدك الطبية مباشرةً، واطلع على الخدمات والتقارير بأسهل آلية ممكنة."
                };
                setFormData(sanitized);
                setStatus("");
            })
            .catch(err => {
                console.error("Profile Fetch issue:", err);
                setStatus(`فشل مزامنة البيانات: ${err.message || err}. يرجى المحاولة لتحديث قاعدة البيانات.`);
            });
    };

    useEffect(() => {
        fetchProfile();
    }, []);

    const handleUpdate = async (e: React.FormEvent) => {
        e.preventDefault();
        setStatus("جاري التحديث...");
        const token = localStorage.getItem("token");
        const res = await fetch("/api/profile", {
            method: "PATCH",
            headers: { 
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}` 
            },
            body: JSON.stringify(formData)
        });
        if (res.ok) {
            const updated = await res.json();
            setProfile(updated);
            setIsEditing(false);
            setStatus("تم التحديث وحفظ التغييرات بنجاح!");
            
            // Apply live dynamic colors instantly to root variables
            document.documentElement.style.setProperty('--color-primary', updated.themePrimary || '#0c61ad');
            document.documentElement.style.setProperty('--color-secondary', updated.themeSecondary || '#2ecc71');
            
            setTimeout(() => setStatus(""), 4000);
        } else {
            setStatus("فشل التحديث. الرجاء التحقق من المدخلات.");
        }
    };

    // Services Mutators
    const addServiceItem = () => {
        const service = String(newService || "").trim();
        if (!service) return;
        setFormData((prev: any) => ({
            ...prev,
            services: [...(Array.isArray(prev?.services) ? prev.services : []), service]
        }));
        setNewService("");
    };

    const removeServiceItem = (indexToRemove: number) => {
        setFormData((prev: any) => ({
            ...prev,
            services: (Array.isArray(prev?.services) ? prev.services : []).filter((_: any, idx: number) => idx !== indexToRemove)
        }));
    };

    // Hours Mutators
    const addHourItem = () => {
        if (!newHour.trim()) return;
        // Keep them sorted
        const list = [...(formData.workingHours || []), newHour.trim()].sort();
        setFormData({
            ...formData,
            workingHours: list
        });
        setNewHour("");
    };

    const removeHourItem = (hourValue: string) => {
        setFormData({
            ...formData,
            workingHours: (formData.workingHours || []).filter((h: string) => h !== hourValue)
        });
    };

    // Days Mutators
    const toggleWorkingDay = (dayNum: number) => {
        const current = (formData.workingDays || []).map((x: any) => Number(x));
        const index = current.indexOf(dayNum);
        let updatedDays = [];
        if (index > -1) {
            updatedDays = current.filter((d: number) => d !== dayNum);
        } else {
            updatedDays = [...current, dayNum].sort();
        }
        setFormData({
            ...formData,
            workingDays: updatedDays
        });
    };

    if (!profile || !formData || !formData.name) {
        return (
            <div className="min-h-screen bg-[#F4F7FB] lg:pr-76 p-4 lg:p-8 font-sans flex items-center justify-center font-bold" dir="rtl">
                <Sidebar activePage="profile" />
                <div className="text-center p-8 bg-white rounded-3xl shadow-xl border border-outline-variant/30 max-w-md space-y-4">
                    <p className="text-sm font-bold text-on-surface-variant">جاري تحميل وتزامن بيانات العيادة المهنية من قاعدة البيانات...</p>
                    {status && <p className="text-xs text-red-500 font-extrabold">{status}</p>}
                    <button 
                      onClick={() => fetchProfile()} 
                      className="px-4 py-2 bg-primary text-white rounded-2xl text-xs hover:brightness-110 active:scale-95 transition-all mt-2"
                    >
                      إعادة المحاولة
                    </button>
                </div>
            </div>
        );
    }

    const weekdayNames = [
        { value: 0, label: "الأحد" },
        { value: 1, label: "الإثنين" },
        { value: 2, label: "الثلاثاء" },
        { value: 3, label: "الأربعاء" },
        { value: 4, label: "الخميس" },
        { value: 5, label: "الجمعة" },
        { value: 6, label: "السبت" }
    ];

    return (
        <div className="min-h-screen bg-[#F4F7FB] lg:pr-76 p-4 lg:p-8 font-sans" dir="rtl">
            <Sidebar activePage="profile" />
            <div className="max-w-4xl mx-auto space-y-8">
                <Header title="لوحة التحكم السريرية وتخصيص المنصة" />
                
                <div className="bg-white rounded-[2.5rem] border border-outline-variant/40 shadow-xl shadow-slate-100 overflow-hidden">
                    <div 
                        className="h-44 relative transition-all duration-300"
                        style={{ backgroundColor: profile.themePrimary || "#0c61ad" }}
                    >
                        <div className="absolute -bottom-14 right-8">
                            <img 
                                src={profile.imageUrl || "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200"} 
                                className="w-28 h-28 rounded-3xl border-4 border-white object-cover shadow-xl bg-white"
                                alt="Doctor profile"
                                referrerPolicy="no-referrer"
                            />
                        </div>
                        <div className="absolute right-40 bottom-4 text-white">
                            <span className="px-2.5 py-0.5 bg-black/25 text-[10px] rounded-full font-bold">نمط الألوان الفعلي للعيادة</span>
                        </div>
                    </div>
                    
                    <div className="pt-20 p-6 md:p-8">
                        <div className="flex flex-col sm:flex-row justify-between items-start gap-4 mb-8 border-b pb-6 border-slate-100">
                            <div>
                                <h1 className="text-2xl font-black text-[#0F2027]">{profile.name}</h1>
                                <p className="text-xs text-primary font-black mt-1">{profile.title}</p>
                            </div>
                            <button 
                                onClick={() => {
                                    if (!isEditing) {
                                        setFormData({
                                            ...profile,
                                            services: profile.services || [],
                                            workingDays: profile.workingDays || [0, 1, 2, 3, 4],
                                            workingHours: profile.workingHours || [],
                                            themePrimary: profile.themePrimary || "#3498db",
                                            themeSecondary: profile.themeSecondary || "#2ecc71",
                                            contact: profile.contact || { phone: "", location: "" }
                                        });
                                    }
                                    setIsEditing(!isEditing);
                                }}
                                className={cn(
                                    "flex items-center gap-2 px-5 py-3 rounded-2xl font-black text-xs transition-all shadow-md",
                                    isEditing ? "bg-slate-100 text-on-surface hover:bg-slate-200" : "bg-primary text-white hover:brightness-110"
                                )}
                            >
                                {isEditing ? "إلغاء وضع التعديل" : "تحديث وتعديل مكونات العيادة"}
                                {!isEditing && <Edit2 size={14} />}
                            </button>
                        </div>

                        {status && (
                            <div className="mb-4 p-4 bg-primary/10 border border-primary/20 text-primary font-bold text-xs rounded-2xl text-center">
                                {status}
                            </div>
                        )}

                        {isEditing ? (
                            <form onSubmit={handleUpdate} className="space-y-8">
                                
                                {/* SECTION 1: Personal & Pro Bio */}
                                <div className="space-y-4">
                                    <h3 className="text-sm font-black text-primary border-r-4 border-primary pr-2.5">البيانات الشخصية والمهنية للطبيب</h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold text-on-surface-variant">الاسم المهني الكامل</label>
                                            <input 
                                                className="w-full p-4 bg-[#F5F8FA] rounded-2xl outline-none border border-transparent focus:bg-white focus:border-primary transition-all text-xs font-bold"
                                                value={formData.name || ""}
                                                onChange={e => setFormData({...formData, name: e.target.value})}
                                                required
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold text-on-surface-variant">المؤهل العلمي والوظيفة</label>
                                            <input 
                                                className="w-full p-4 bg-[#F5F8FA] rounded-2xl outline-none border border-transparent focus:bg-white focus:border-primary transition-all text-xs font-bold"
                                                value={formData.title || ""}
                                                onChange={e => setFormData({...formData, title: e.target.value})}
                                                required
                                            />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold text-on-surface-variant">التخصص الدقيق</label>
                                            <input 
                                                className="w-full p-4 bg-[#F5F8FA] rounded-2xl outline-none border border-transparent focus:bg-white focus:border-primary transition-all text-xs font-bold"
                                                value={formData.specialty || ""}
                                                onChange={e => setFormData({...formData, specialty: e.target.value})}
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold text-on-surface-variant">رابط الصورة الرسمية للطبيب</label>
                                            <input 
                                                className="w-full p-4 bg-[#F5F8FA] rounded-2xl outline-none border border-transparent focus:bg-white focus:border-primary transition-all text-xs font-bold text-left font-mono"
                                                value={formData.imageUrl || ""}
                                                onChange={e => setFormData({...formData, imageUrl: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold text-on-surface-variant">سنوات الخبرة</label>
                                            <input 
                                                className="w-full p-4 bg-[#F5F8FA] rounded-2xl outline-none border border-transparent focus:bg-white focus:border-primary transition-all text-xs font-bold"
                                                value={formData.experience || ""}
                                                onChange={e => setFormData({...formData, experience: e.target.value})}
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold text-on-surface-variant">هاتف التواصل</label>
                                            <input 
                                                className="w-full p-4 bg-[#F5F8FA] rounded-2xl outline-none border border-transparent focus:bg-white focus:border-primary transition-all text-xs font-bold text-left"
                                                value={formData.contact?.phone || ""}
                                                onChange={e => setFormData({
                                                    ...formData,
                                                    contact: { ...(formData.contact || { phone: "", location: "" }), phone: e.target.value }
                                                })}
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold text-on-surface-variant">العنوان والموقع الجغرافي للعيادة</label>
                                            <input 
                                                className="w-full p-4 bg-[#F5F8FA] rounded-2xl outline-none border border-transparent focus:bg-white focus:border-primary transition-all text-xs font-bold"
                                                value={formData.contact?.location || ""}
                                                onChange={e => setFormData({
                                                    ...formData,
                                                    contact: { ...(formData.contact || { phone: "", location: "" }), location: e.target.value }
                                                })}
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1.5">
                                        <label className="text-xs font-bold text-on-surface-variant">نبذة تفصيلية وسيرة الطبيب</label>
                                        <textarea 
                                            className="w-full p-4 bg-[#F5F8FA] text-xs font-bold rounded-2xl outline-none border border-transparent focus:bg-white focus:border-primary transition-all h-28 leading-relaxed"
                                            value={formData.bio || ""}
                                            onChange={e => setFormData({...formData, bio: e.target.value})}
                                        />
                                    </div>
                                </div>

                                {/* SECTION 2: Dynamic Theming and Banner UI Controller */}
                                <div className="space-y-4 pt-4 border-t border-slate-100">
                                    <h3 className="text-sm font-black text-primary border-r-4 border-primary pr-2.5">لوحة التحكم في واجهة الموقع والألوان الرئيسية والفرعية</h3>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold text-on-surface-variant">عنوان واجهة الترحيب الأساسي بالموقع</label>
                                            <input 
                                                className="w-full p-4 bg-[#F5F8FA] rounded-2xl outline-none border border-transparent focus:bg-white focus:border-primary transition-all text-xs font-bold"
                                                value={formData.bannerTitle || ""}
                                                placeholder="مثال: لأن صحتكم هي أغلى ما نملك"
                                                onChange={e => setFormData({...formData, bannerTitle: e.target.value})}
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <label className="text-xs font-bold text-on-surface-variant">نص الوصف الترحيبي لواجهة الموقع</label>
                                            <input 
                                                className="w-full p-4 bg-[#F5F8FA] rounded-2xl outline-none border border-transparent focus:bg-white focus:border-primary transition-all text-xs font-bold"
                                                value={formData.bannerDesc || ""}
                                                placeholder="اكتب وصفاً جذاباً للعيادة ومواضيعها"
                                                onChange={e => setFormData({...formData, bannerDesc: e.target.value})}
                                            />
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div className="p-4 bg-slate-50 rounded-2xl border border-outline-variant/30 flex items-center justify-between">
                                            <div className="space-y-1">
                                                <span className="text-xs font-black block text-on-surface">اللون الرئيسي للهوية (Primary)</span>
                                                <span className="text-[10px] text-on-surface-variant font-mono">{formData.themePrimary}</span>
                                            </div>
                                            <input 
                                                type="color"
                                                className="w-12 h-12 bg-transparent cursor-pointer rounded-lg overflow-hidden border-0"
                                                value={formData.themePrimary}
                                                onChange={e => setFormData({ ...formData, themePrimary: e.target.value })}
                                            />
                                        </div>
                                        <div className="p-4 bg-slate-50 rounded-2xl border border-outline-variant/30 flex items-center justify-between">
                                            <div className="space-y-1">
                                                <span className="text-xs font-black block text-on-surface">اللون الثانوي للهوية (Secondary)</span>
                                                <span className="text-[10px] text-on-surface-variant font-mono">{formData.themeSecondary}</span>
                                            </div>
                                            <input 
                                                type="color"
                                                className="w-12 h-12 bg-transparent cursor-pointer rounded-lg overflow-hidden border-0"
                                                value={formData.themeSecondary}
                                                onChange={e => setFormData({ ...formData, themeSecondary: e.target.value })}
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* SECTION 3: Dynamic Services Array Creator */}
                                <div className="space-y-4 pt-4 border-t border-slate-100">
                                    <h3 className="text-sm font-black text-primary border-r-4 border-primary pr-2.5">إدارة الخدمات الطبية للعيادة (إضافة وحذف وتعديل)</h3>
                                    <div className="space-y-3">
                                        <div className="flex gap-2">
                                            <input 
                                                type="text"
                                                placeholder="أدخل اسم خدمة طبية جديدة..."
                                                className="flex-1 p-4 bg-[#F5F8FA] rounded-2xl outline-none text-xs font-bold border border-transparent focus:bg-white focus:border-primary transition-all"
                                                value={newService}
                                                onChange={e => setNewService(e.target.value)}
                                                onKeyDown={e => {
                                                    if (e.key === "Enter") {
                                                        e.preventDefault();
                                                        addServiceItem();
                                                    }
                                                }}
                                            />
                                            <button 
                                                type="button"
                                                onClick={addServiceItem}
                                                disabled={!newService.trim()}
                                                className={cn(
                                                    "px-6 text-white font-black text-xs rounded-2xl transition-all active:scale-95",
                                                    !newService.trim()
                                                      ? "bg-slate-300 cursor-not-allowed"
                                                      : "bg-secondary hover:brightness-115"
                                                )}
                                            >
                                                إضافة الخدمة
                                            </button>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto p-1 bg-[#F9FBFC] rounded-2xl border border-slate-100">
                                            {formData.services.map((item: string, idx: number) => (
                                                <div key={idx} className="flex justify-between items-center p-3.5 bg-white rounded-xl border border-outline-variant/30 text-xs font-bold shadow-sm">
                                                    <span>{item}</span>
                                                    <button 
                                                        type="button"
                                                        onClick={() => removeServiceItem(idx)}
                                                        className="text-red-500 hover:text-red-700 transition-all font-bold px-2.5 py-1 hover:bg-red-50 rounded-lg"
                                                    >
                                                        حذف
                                                    </button>
                                                </div>
                                            ))}
                                            {formData.services.length === 0 && (
                                                <div className="col-span-2 text-center py-6 text-on-surface-variant text-xs">لا توجد خدمات مضافة. أضف بعض التخصصات أعلاه.</div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* SECTION 4: Schedule Controls (Working Days & Hours) */}
                                <div className="space-y-4 pt-4 border-t border-slate-100">
                                    <h3 className="text-sm font-black text-primary border-r-4 border-primary pr-2.5">إعداد مواعيد وساعات عمل الطبيب</h3>
                                    
                                    <div className="space-y-2">
                                        <label className="text-xs font-bold text-on-surface-variant block">أيام استقبال الحجوزات بالأسبوع</label>
                                        <div className="flex flex-wrap gap-2.5 p-4 bg-[#F5F8FA] rounded-2xl border border-slate-100">
                                            {weekdayNames.map(day => {
                                                const isChecked = formData.workingDays.map((x: any) => Number(x)).includes(day.value);
                                                return (
                                                    <label 
                                                        key={day.value}
                                                        className={cn(
                                                            "flex items-center gap-1.5 px-4 py-2.5 rounded-xl border text-xs font-bold cursor-pointer transition-all select-none",
                                                            isChecked 
                                                                ? "bg-primary/10 border-primary text-primary" 
                                                                : "bg-white border-outline-variant/40 text-on-surface-variant hover:bg-slate-50"
                                                        )}
                                                    >
                                                        <input 
                                                            type="checkbox"
                                                            className="hidden"
                                                            checked={isChecked}
                                                            onChange={() => toggleWorkingDay(day.value)}
                                                        />
                                                        <span>{day.label}</span>
                                                    </label>
                                                );
                                            })}
                                        </div>
                                    </div>

                                    <div className="space-y-3 pt-2">
                                        <label className="text-xs font-bold text-on-surface-variant block">ساعات وفترات المقابلة (حجز الوقت بالساعات)</label>
                                        <div className="flex gap-2">
                                            <input 
                                                type="time" 
                                                className="p-4 bg-[#F5F8FA] rounded-2xl outline-none text-xs font-bold border border-transparent focus:bg-white focus:border-primary transition-all"
                                                value={newHour}
                                                onChange={e => setNewHour(e.target.value)}
                                            />
                                            <button 
                                                type="button"
                                                onClick={addHourItem}
                                                className="px-6 bg-[#0F2027] text-white font-black text-xs rounded-2xl hover:brightness-125 active:scale-95 transition-all"
                                            >
                                                إضافة الساعة
                                            </button>
                                        </div>

                                        <div className="flex flex-wrap gap-2 p-3 bg-[#F9FBFC] rounded-2xl border border-slate-100 max-h-40 overflow-y-auto">
                                            {formData.workingHours.map((hr: string) => (
                                                <div 
                                                    key={hr} 
                                                    className="pl-2 pr-3.5 py-1.5 bg-white rounded-xl border border-outline-variant/30 text-xs font-mono font-bold flex items-center gap-2 shadow-sm"
                                                >
                                                    <span>{hr}</span>
                                                    <button 
                                                        type="button"
                                                        onClick={() => removeHourItem(hr)}
                                                        className="text-red-500 hover:text-red-700 text-[10px] font-black w-4 h-4 bg-red-50 rounded-full flex items-center justify-center hover:bg-red-100"
                                                    >
                                                        ×
                                                    </button>
                                                </div>
                                            ))}
                                            {formData.workingHours.length === 0 && (
                                                <div className="w-full text-center py-4 text-on-surface-variant text-xs">لا توجد ساعات عمل معلنة بعد.</div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-4 pt-4 border-t border-slate-100">
                                    <button className="px-8 py-4 bg-primary text-white rounded-2xl font-black text-xs shadow-lg shadow-primary/25 hover:opacity-95 active:scale-95 transition-all">حفظ وحفظ جميع التعديلات</button>
                                    {status && <span className="text-xs text-on-surface-variant animate-pulse font-bold">{status}</span>}
                                </div>
                            </form>
                        ) : (
                            <div className="space-y-8 animate-fade-in">
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    <div className="p-5 bg-[#F9FBFC] rounded-2xl border border-outline-variant/30 flex items-center gap-4">
                                        <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary shrink-0">
                                            <Activity size={20} />
                                        </div>
                                        <div>
                                            <h3 className="text-[10px] font-bold text-on-surface-variant">سنوات الخبرة</h3>
                                            <p className="text-sm font-black text-[#0F2027]">{profile.experience} سنة في الجزائر والمهجر</p>
                                        </div>
                                    </div>
                                    <div className="p-5 bg-[#F9FBFC] rounded-2xl border border-outline-variant/30 flex items-center gap-4">
                                        <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary shrink-0">
                                            <MapPin size={20} />
                                        </div>
                                        <div>
                                            <h3 className="text-[10px] font-bold text-on-surface-variant">المقر والمدينة</h3>
                                            <p className="text-sm font-black text-[#0F2027]">{profile.contact.location}</p>
                                        </div>
                                    </div>
                                    <div className="p-5 bg-[#F9FBFC] rounded-2xl border border-outline-variant/30 flex items-center gap-4">
                                        <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary shrink-0">
                                            <Phone size={20} />
                                        </div>
                                        <div>
                                            <h3 className="text-[10px] font-bold text-on-surface-variant">هاتف التواصل</h3>
                                            <p className="text-sm font-black text-[#0F2027]" dir="ltr">{profile.contact.phone}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-3.5">
                                    <h3 className="text-base font-black text-primary border-r-4 border-primary pr-2.5">نبذة تفصيلية</h3>
                                    <p className="text-xs text-on-surface-variant leading-relaxed font-semibold">
                                        {profile.bio}
                                    </p>
                                </div>

                                <div className="space-y-3.5 pt-4 border-t border-slate-100">
                                    <h3 className="text-base font-black text-primary border-r-4 border-primary pr-2.5">واجهة الترحيب بالموقع الرئيسي</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5 bg-gradient-to-r from-slate-50 to-[#F9FBFC] p-5 rounded-2xl border border-outline-variant/30 shadow-inner">
                                        <div className="space-y-1">
                                            <span className="text-[10px] font-black text-primary block">عنوان الترحيب الرئيسي (bannerTitle)</span>
                                            <p className="text-xs font-black text-[#0F2027]">{profile.bannerTitle || "لأن صحتكم هي أغلى ما نملك"}</p>
                                        </div>
                                        <div className="space-y-1">
                                            <span className="text-[10px] font-black text-primary block">الوصف الترحيبي الفرعي (bannerDesc)</span>
                                            <p className="text-xs text-on-surface-variant leading-relaxed font-semibold">{profile.bannerDesc || "مرحباً بكم في منصتنا الطبية..."}</p>
                                        </div>
                                    </div>
                                </div>

                                <div className="space-y-3.5">
                                    <h3 className="text-base font-black text-primary border-r-4 border-primary pr-2.5">الخدمات الطبية المعتمدة للجمهور</h3>
                                    <div className="flex flex-wrap gap-2">
                                        {(profile.services || []).map((s: string, i: number) => (
                                            <span key={i} className="px-4 py-2 bg-primary/10 text-primary border border-primary/10 rounded-xl text-xs font-black">
                                                {s}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-slate-100">
                                    <div className="space-y-3">
                                        <h3 className="text-sm font-black text-primary border-r-4 border-primary pr-2.5">أيام الدوام واستقبال الحجوزات</h3>
                                        <div className="flex flex-wrap gap-2">
                                            {weekdayNames
                                                .filter(day => (profile.workingDays || []).map((x: any) => Number(x)).includes(day.value))
                                                .map(day => (
                                                    <span key={day.value} className="px-3 py-1.5 bg-[#EAF2F8] text-primary rounded-lg text-xs font-bold">
                                                        {day.label}
                                                    </span>
                                                ))}
                                        </div>
                                    </div>
                                    <div className="space-y-3">
                                        <h3 className="text-sm font-black text-primary border-r-4 border-primary pr-2.5">ساعات وفترات المعاينة</h3>
                                        <div className="flex flex-wrap gap-2">
                                            {(profile.workingHours || []).map((hr: string) => (
                                                <span key={hr} className="px-2.5 py-1 bg-[#F9FBFC] text-on-surface border rounded-lg text-xs font-mono font-bold">
                                                    {hr}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

const ReportsPage = () => {
  const [patients, setPatients] = useState<any[]>([]);
  const [selectedPatientId, setSelectedPatientId] = useState("");
  const [prescriptionText, setPrescriptionText] = useState("");
  const [templateFileName, setTemplateFileName] = useState("");
  const [reportStatus, setReportStatus] = useState("");
  const [doctorName, setDoctorName] = useState("الطبيب المختص");
  const [clinicName, setClinicName] = useState("عيادة الشفاء");

  const fetchPatients = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;
    try {
      const res = await fetch("/api/patients", { headers: { Authorization: `Bearer ${token}` } });
      if (res.ok) {
        const data = await res.json();
        setPatients(Array.isArray(data) ? data : []);
      }
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchPatients();
  }, []);

  const handleTemplateUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    if (file) {
      setTemplateFileName(file.name);
      setReportStatus(`تم تحميل القالب: ${file.name}`);
    }
  };

  const getSelectedPatient = () => patients.find(p => p.id === selectedPatientId);

  const printPrescription = () => {
    const patient = getSelectedPatient();
    if (!patient) {
      setReportStatus("يرجى اختيار مريض لإنشاء الوصفة.");
      return;
    }
    if (!prescriptionText.trim()) {
      setReportStatus("يرجى كتابة الأدوية والتعليمات قبل الطباعة.");
      return;
    }

    const html = `
      <html dir="rtl" lang="ar">
        <head>
          <title>الوصفة الطبية</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 40px; direction: rtl; text-align: right; }
            .header { border-bottom: 2px solid #0c61ad; padding-bottom: 16px; margin-bottom: 24px; }
            .clinic { color: #0c61ad; font-size: 24px; font-weight: 900; }
            .meta { margin-top: 8px; font-size: 12px; color: #4b5563; }
            .section { margin-top: 24px; }
            .section-title { font-size: 14px; font-weight: 900; margin-bottom: 10px; }
            .box { padding: 18px; border: 1px solid #d1d5db; border-radius: 18px; background: #f8fafc; }
            .prescription { white-space: pre-wrap; line-height: 1.8; }
            .footer { margin-top: 36px; font-size: 12px; color: #6b7280; }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="clinic">${clinicName}</div>
            <div class="meta">الوصفة الطبية الرسمية | ${new Date().toLocaleDateString("ar-EG")}</div>
          </div>
          <div class="section">
            <div class="section-title">بيانات المريض</div>
            <div class="box">
              <div><strong>الاسم:</strong> ${patient.name}</div>
              <div><strong>الهاتف:</strong> ${patient.phone}</div>
              <div><strong>العمر:</strong> ${patient.age} سنة</div>
              <div><strong>الحالة:</strong> ${patient.condition || "غير محددة"}</div>
            </div>
          </div>
          <div class="section">
            <div class="section-title">الوصفة الطبية</div>
            <div class="box prescription">${prescriptionText.replace(/\n/g, "<br />")}</div>
          </div>
          <div class="section">
            <div class="section-title">معلومات الطبيب</div>
            <div class="box">
              <div><strong>العيادة:</strong> ${clinicName}</div>
              <div><strong>الطبيب:</strong> ${doctorName}</div>
            </div>
          </div>
          <div class="footer">يمكنك حفظ هذا الملف كـ PDF أو طباعته مباشرة من نافذة الطباعة.</div>
        </body>
      </html>
    `;

    const printWindow = window.open("", "_blank", "width=900,height=800");
    if (!printWindow) {
      setReportStatus("تعذر فتح نافذة الطباعة.");
      return;
    }
    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
    setReportStatus("تم فتح معاينة الطباعة بنجاح.");
  };

  return (
    <div className="min-h-screen bg-[#F4F7FB] lg:pr-76 p-4 lg:p-8 font-sans" dir="rtl">
      <Sidebar activePage="reports" />
      <div className="max-w-5xl mx-auto space-y-8">
        <Header title="التقارير والوصفات الطبية" />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-[2.5rem] border border-outline-variant/40 shadow-xl shadow-slate-100 p-8 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 flex items-center justify-center rounded-3xl bg-primary/10 text-primary">
                <FileText size={24} />
              </div>
              <div>
                <h2 className="text-lg font-black text-[#0F2027]">إنشاء وصفة طبية قابلة للطباعة</h2>
                <p className="text-xs text-on-surface-variant">اختر المريض، أضف الأدوية والتعليمات، ثم اطبع الوصفة. يمكنك تحميل قالب PDF لاحقاً.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-[11px] font-black text-on-surface-variant">اختر مريض</label>
                <select
                  value={selectedPatientId}
                  onChange={e => setSelectedPatientId(e.target.value)}
                  className="w-full rounded-3xl border border-outline-variant/40 p-4 text-xs font-bold outline-none focus:border-primary focus:ring-primary/10 focus:ring-1"
                >
                  <option value="">-- اختر مريضاً --</option>
                  {patients.map(patient => (
                    <option key={patient.id} value={patient.id}>{patient.name} / {patient.phone}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-black text-on-surface-variant">تحميل قالب PDF (لاحقاً)</label>
                <input
                  type="file"
                  accept="application/pdf"
                  onChange={handleTemplateUpload}
                  className="w-full rounded-3xl border border-outline-variant/40 p-4 text-xs font-bold outline-none file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:bg-primary file:text-white"
                />
                {templateFileName && <p className="text-[11px] text-on-surface-variant">قالب محمل: {templateFileName}</p>}
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-black text-on-surface-variant">نص الوصفة الطبية</label>
              <textarea
                value={prescriptionText}
                onChange={e => setPrescriptionText(e.target.value)}
                rows={8}
                placeholder="أضف الأدوية والجرعات والتعليمات هنا..."
                className="w-full rounded-[2rem] border border-outline-variant/40 p-5 text-xs font-bold outline-none focus:border-primary focus:ring-primary/10 focus:ring-1"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
              <button
                type="button"
                onClick={printPrescription}
                className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-4 bg-primary text-white rounded-2xl font-black text-xs hover:brightness-110 transition-all"
              >
                <Printer size={16} /> طباعة الوصفة
              </button>
              <button
                type="button"
                onClick={() => setReportStatus("")}
                className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-4 bg-slate-100 text-slate-700 rounded-2xl font-black text-xs hover:bg-slate-200 transition-all"
              >
                مسح النموذج
              </button>
            </div>

            {reportStatus && (
              <div className="rounded-3xl border border-primary/20 bg-primary/5 px-4 py-3 text-sm text-primary font-black">
                {reportStatus}
              </div>
            )}
          </div>

          <div className="bg-white rounded-[2.5rem] border border-outline-variant/40 shadow-xl shadow-slate-100 p-8 space-y-5">
            <h3 className="text-sm font-black text-[#0F2027]">ملخص سريع</h3>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              هذه الصفحة تتيح لك إعداد وصفة طبية جاهزة للطباعة. يمكنك لاحقاً ربط ملف PDF فعلي لتصبح الوصفة مبنية على قالب الدواء.
            </p>
            <div className="space-y-3">
              <div className="rounded-3xl border border-outline-variant/40 bg-[#F9FAFB] p-4">
                <p className="text-[11px] text-on-surface-variant">المريض المحدد</p>
                <p className="text-sm font-black mt-2">{getSelectedPatient()?.name || "لم يتم اختيار مريض"}</p>
              </div>
              <div className="rounded-3xl border border-outline-variant/40 bg-[#F9FAFB] p-4">
                <p className="text-[11px] text-on-surface-variant">قالب الوصفة</p>
                <p className="text-sm font-black mt-2">{templateFileName || "لم يتم تحميل قالب بعد"}</p>
              </div>
              <div className="rounded-3xl border border-outline-variant/40 bg-[#F9FAFB] p-4">
                <p className="text-[11px] text-on-surface-variant">عدد الكلمات</p>
                <p className="text-sm font-black mt-2">{prescriptionText.trim().split(/\s+/).filter(Boolean).length} كلمة</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- Main App ---

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsAuthenticated(!!token);
  }, []);

  if (isAuthenticated === null) return null;

  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/booking" element={<BookingPage />} />

        {/* Private Admin Routes */}
        <Route 
          path="/admin" 
          element={isAuthenticated ? <AdminDashboard /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/admin/patients" 
          element={isAuthenticated ? <PatientsPage /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/admin/appointments" 
          element={isAuthenticated ? <AppointmentsPage /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/admin/profile" 
          element={isAuthenticated ? <ProfilePage /> : <Navigate to="/login" />} 
        />
        <Route 
          path="/admin/reports" 
          element={isAuthenticated ? <ReportsPage /> : <Navigate to="/login" />} 
        />

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

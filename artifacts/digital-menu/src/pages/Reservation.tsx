import { useState, useMemo } from 'react';
import { Link } from 'wouter';
import {
  Calendar as CalendarIcon,
  Clock,
  Users,
  User,
  Phone,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  UtensilsCrossed,
  MapPin,
  Accessibility,
  HeartHandshake,
  MessageSquare,
  Globe,
  PhoneCall,
  Check
} from 'lucide-react';
import configData from '@/data/reservationConfig.json';
import { reservationsApi } from '@/lib/reservationsApi';
import type { RestaurantConfig, SeatingPreference, Reservation } from '@/types/reservation';

const config = configData as unknown as RestaurantConfig;

type Lang = 'en' | 'es';

export function formatCanadianPhone(value: string): string {
  let digits = value.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('1')) {
    digits = digits.slice(1);
  }
  digits = digits.slice(0, 10);

  if (digits.length === 0) return '';
  if (digits.length <= 3) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}

export function isValidCanadianPhone(value: string): boolean {
  let digits = value.replace(/\D/g, '');
  if (digits.length === 11 && digits.startsWith('1')) {
    digits = digits.slice(1);
  }
  if (digits.length !== 10) return false;
  if (['0', '1'].includes(digits[0])) return false;
  if (['0', '1'].includes(digits[3])) return false;
  return true;
}

export default function ReservationPage() {
  const [lang, setLang] = useState<Lang>('en');
  const t = config.languages[lang];
  const rules = config.restaurant.reservation;

  // Form State
  const [date, setDate] = useState<string>('');
  const [time, setTime] = useState<string>('');
  const [guests, setGuests] = useState<number>(2);
  const [firstName, setFirstName] = useState<string>('');
  const [lastName, setLastName] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [seating, setSeating] = useState<SeatingPreference>('no-preference');
  const [wheelchair, setWheelchair] = useState<boolean>(false);
  const [hearing, setHearing] = useState<boolean>(false);
  const [blind, setBlind] = useState<boolean>(false);
  const [specialRequests, setSpecialRequests] = useState<string>('');

  // UI / Submission State
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [confirmedReservation, setConfirmedReservation] = useState<Reservation | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Min and Max dates calculated dynamically
  const { minDateStr, maxDateStr } = useMemo(() => {
    const today = new Date();
    
    const minD = new Date(today);
    minD.setDate(minD.getDate() + rules.minDaysAdvance);
    
    const maxD = new Date(today);
    maxD.setDate(maxD.getDate() + rules.maxDaysAdvance);

    const formatYMD = (d: Date) => d.toISOString().split('T')[0];
    return {
      minDateStr: formatYMD(minD),
      maxDateStr: formatYMD(maxD)
    };
  }, [rules]);

  // Day of week operating hours
  const selectedDayInfo = useMemo(() => {
    if (!date) return null;
    const [year, month, day] = date.split('-').map(Number);
    const d = new Date(year, month - 1, day);
    const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'] as const;
    const dayKey = days[d.getDay()];
    const hours = config.restaurant.hours[dayKey];
    
    const dayNamesEn = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    const dayNamesEs = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
    const dayName = lang === 'es' ? dayNamesEs[d.getDay()] : dayNamesEn[d.getDay()];

    return { dayKey, dayName, hours };
  }, [date, lang]);

  // Available Time Slots based on day's open/close hours
  const availableTimeSlots = useMemo(() => {
    if (!selectedDayInfo || !selectedDayInfo.hours || selectedDayInfo.hours.closed) {
      return [];
    }

    const { open, close } = selectedDayInfo.hours;
    const [openH, openM] = open.split(':').map(Number);
    const [closeH, closeM] = close.split(':').map(Number);

    const startMinutes = openH * 60 + openM;
    const endMinutes = closeH * 60 + closeM - 30; // Last booking 30 min before closing
    const interval = rules.timeInterval || 15;

    const slots: string[] = [];
    for (let m = startMinutes; m <= endMinutes; m += interval) {
      const h = Math.floor(m / 60);
      const min = m % 60;
      const formatted = `${h.toString().padStart(2, '0')}:${min.toString().padStart(2, '0')}`;
      slots.push(formatted);
    }
    return slots;
  }, [selectedDayInfo, rules]);

  // Group slots into Lunch & Dinner
  const { lunchSlots, dinnerSlots } = useMemo(() => {
    const lunch = availableTimeSlots.filter((slot) => {
      const [h] = slot.split(':').map(Number);
      return h < 16;
    });
    const dinner = availableTimeSlots.filter((slot) => {
      const [h] = slot.split(':').map(Number);
      return h >= 16;
    });
    return { lunchSlots: lunch, dinnerSlots: dinner };
  }, [availableTimeSlots]);

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!date) {
      newErrors.date = `${t.fields.date} ${t.validation.required}`;
    } else if (date < minDateStr) {
      newErrors.date = t.validation.dateAdvance.replace('{days}', String(rules.minDaysAdvance));
    }

    if (!time) {
      newErrors.time = `${t.fields.time} ${t.validation.required}`;
    }

    if (!firstName.trim()) {
      newErrors.firstName = `${t.fields.firstName} ${t.validation.required}`;
    } else if (!/^[A-Za-zÀ-ÿ\s'-]+$/.test(firstName.trim())) {
      newErrors.firstName = `${t.fields.firstName} ${t.validation.validName}`;
    }

    if (!lastName.trim()) {
      newErrors.lastName = `${t.fields.lastName} ${t.validation.required}`;
    } else if (!/^[A-Za-zÀ-ÿ\s'-]+$/.test(lastName.trim())) {
      newErrors.lastName = `${t.fields.lastName} ${t.validation.validName}`;
    }

    if (!phone.trim()) {
      newErrors.phone = `${t.fields.phone} ${t.validation.required}`;
    } else if (!isValidCanadianPhone(phone)) {
      newErrors.phone = t.validation.validPhone;
    }

    if (guests < rules.minPeople || guests > rules.maxPeople) {
      newErrors.guests = t.validation.peopleRange
        .replace('{min}', String(rules.minPeople))
        .replace('{max}', String(rules.maxPeople));
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setIsSubmitting(true);
    try {
      const res = await reservationsApi.submitReservation({
        reservation: {
          date,
          time,
          numberOfPeople: guests,
          seating
        },
        contact: {
          firstName,
          lastName,
          phone
        },
        preferences: {
          wheelchair,
          hearing,
          blind
        },
        specialRequests
      });

      setConfirmedReservation(res);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      console.error('Reservation error:', err);
      alert(t.error.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setConfirmedReservation(null);
    setDate('');
    setTime('');
    setGuests(2);
    setFirstName('');
    setLastName('');
    setPhone('');
    setSeating('no-preference');
    setWheelchair(false);
    setHearing(false);
    setBlind(false);
    setSpecialRequests('');
    setErrors({});
  };

  const formatDisplayDate = (dStr: string) => {
    if (!dStr) return '';
    const [y, m, d] = dStr.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    return dateObj.toLocaleDateString(lang === 'es' ? 'es-ES' : 'en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  return (
    <div className="min-h-dvh bg-background text-foreground flex flex-col selection:bg-primary/20 pb-16" data-testid="page-reservations">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border shadow-xs px-4 py-3 flex items-center justify-between">
        <Link href="/">
          <button className="flex items-center gap-1.5 text-xs font-semibold text-muted-foreground hover:text-foreground active:scale-95 transition-all">
            <ArrowLeft className="w-4 h-4" />
            <span>{t.buttons.backToMenu}</span>
          </button>
        </Link>

        {/* Brand center badge */}
        <div className="flex items-center gap-2">
          <img src="./InkaLogo.png" alt="El Inka" className="h-7 w-auto object-contain" />
          <span className="font-serif font-bold text-sm text-foreground hidden sm:inline">El Inka</span>
        </div>

        {/* Language Switcher */}
        <div className="flex items-center gap-1 bg-muted/60 p-0.5 rounded-lg border border-border">
          <button
            type="button"
            onClick={() => setLang('en')}
            className={`px-2 py-0.5 text-xs font-bold rounded-md transition-all ${
              lang === 'en' ? 'bg-primary text-primary-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLang('es')}
            className={`px-2 py-0.5 text-xs font-bold rounded-md transition-all ${
              lang === 'es' ? 'bg-primary text-primary-foreground shadow-xs' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            ES
          </button>
        </div>
      </header>

      {/* Main Form or Confirmation View */}
      <main className="flex-1 max-w-2xl w-full mx-auto px-4 pt-6 pb-8">
        {!confirmedReservation ? (
          <div>
            {/* Header Hero */}
            <div className="text-center mb-6">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span className="text-[11px] font-bold uppercase tracking-wider">El Inka Peruvian Cuisine</span>
              </div>
              <h1 className="font-serif font-bold text-2xl sm:text-3xl text-foreground leading-tight">
                {t.title}
              </h1>
              <p className="text-muted-foreground text-xs sm:text-sm mt-1 max-w-md mx-auto">
                {t.subtitle}
              </p>
            </div>

            {/* Reservation Form */}
            <form onSubmit={handleSubmit} className="space-y-5" noValidate>
              {/* Card 1: Party Size, Date & Time */}
              <div className="bg-card rounded-2xl border border-border p-4 sm:p-5 shadow-xs">
                <div className="flex items-center gap-2 mb-4 pb-2 border-b border-border">
                  <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                    <CalendarIcon className="w-4 h-4" />
                  </div>
                  <h2 className="font-serif font-bold text-base text-foreground">
                    {t.sections.dateTime}
                  </h2>
                </div>

                {/* 1. Guests Selector */}
                <div className="mb-4">
                  <label className="block text-xs font-bold text-foreground uppercase tracking-wider mb-2">
                    {t.fields.people}
                  </label>
                  <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                      <button
                        key={num}
                        type="button"
                        onClick={() => setGuests(num)}
                        className={`flex-1 min-w-[42px] h-10 rounded-xl font-bold text-xs sm:text-sm border transition-all active:scale-95 ${
                          guests === num
                            ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                            : 'bg-muted/50 border-border text-muted-foreground hover:border-primary/40 hover:text-foreground'
                        }`}
                      >
                        {num}
                      </button>
                    ))}
                    {/* Custom larger party input */}
                    <div className="flex items-center gap-1 border border-border rounded-xl px-2 h-10 bg-muted/30">
                      <Users className="w-3.5 h-3.5 text-muted-foreground" />
                      <input
                        type="number"
                        min={1}
                        max={20}
                        value={guests}
                        onChange={(e) => setGuests(Math.max(1, Math.min(20, Number(e.target.value) || 1)))}
                        className="w-10 bg-transparent text-center font-bold text-xs sm:text-sm text-foreground focus:outline-none"
                        aria-label="Custom guest count"
                      />
                    </div>
                  </div>
                  {errors.guests && <p className="text-destructive text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.guests}</p>}
                </div>

                {/* 2. Date Input */}
                <div className="mb-4">
                  <label className="block text-xs font-bold text-foreground uppercase tracking-wider mb-1.5">
                    {t.fields.date}
                  </label>
                  <input
                    type="date"
                    min={minDateStr}
                    max={maxDateStr}
                    value={date}
                    onChange={(e) => {
                      setDate(e.target.value);
                      setTime('');
                    }}
                    className={`w-full h-11 px-3.5 rounded-xl border bg-card text-foreground text-sm font-medium focus:ring-1 focus:ring-primary focus:border-primary transition-all ${
                      errors.date ? 'border-destructive' : 'border-border'
                    }`}
                  />
                  {selectedDayInfo && (
                    <div className="mt-1.5 text-xs text-muted-foreground flex items-center justify-between">
                      <span className="font-medium text-foreground">{selectedDayInfo.dayName}</span>
                      <span>
                        {selectedDayInfo.hours.closed
                          ? t.placeholders.restaurantClosed
                          : `${selectedDayInfo.hours.open} – ${selectedDayInfo.hours.close}`}
                      </span>
                    </div>
                  )}
                  {errors.date && <p className="text-destructive text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.date}</p>}
                </div>

                {/* 3. Time Slots */}
                <div>
                  <label className="block text-xs font-bold text-foreground uppercase tracking-wider mb-1.5">
                    {t.fields.time}
                  </label>

                  {!date ? (
                    <div className="p-3.5 bg-muted/40 rounded-xl border border-dashed border-border text-center text-xs text-muted-foreground">
                      {t.placeholders.selectDateFirst}
                    </div>
                  ) : availableTimeSlots.length === 0 ? (
                    <div className="p-3.5 bg-destructive/10 text-destructive rounded-xl border border-destructive/20 text-center text-xs font-medium">
                      {t.placeholders.restaurantClosed}
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {lunchSlots.length > 0 && (
                        <div>
                          <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                            {lang === 'es' ? 'Almuerzo' : 'Lunch'} (11:30 – 16:00)
                          </span>
                          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                            {lunchSlots.map((slot) => (
                              <button
                                key={slot}
                                type="button"
                                onClick={() => setTime(slot)}
                                className={`py-2 rounded-xl text-xs font-semibold border transition-all active:scale-95 ${
                                  time === slot
                                    ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                                    : 'bg-muted/40 border-border/80 text-foreground hover:border-primary/40'
                                }`}
                              >
                                {slot}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      {dinnerSlots.length > 0 && (
                        <div>
                          <span className="text-[11px] font-bold text-muted-foreground uppercase tracking-wider mb-1.5 block">
                            {lang === 'es' ? 'Cena' : 'Dinner'} (16:00 – Close)
                          </span>
                          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
                            {dinnerSlots.map((slot) => (
                              <button
                                key={slot}
                                type="button"
                                onClick={() => setTime(slot)}
                                className={`py-2 rounded-xl text-xs font-semibold border transition-all active:scale-95 ${
                                  time === slot
                                    ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                                    : 'bg-muted/40 border-border/80 text-foreground hover:border-primary/40'
                                }`}
                              >
                                {slot}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                  {errors.time && <p className="text-destructive text-xs mt-1 flex items-center gap-1"><AlertCircle className="w-3 h-3" />{errors.time}</p>}
                </div>
              </div>

              {/* Card 2: Contact Info */}
              <div className="bg-card rounded-2xl border border-border p-4 sm:p-5 shadow-xs">
                <div className="flex items-center gap-2 mb-4 pb-2 border-b border-border">
                  <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                    <User className="w-4 h-4" />
                  </div>
                  <h2 className="font-serif font-bold text-base text-foreground">
                    {t.sections.contact}
                  </h2>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-foreground uppercase tracking-wider mb-1">
                      {t.fields.firstName} *
                    </label>
                    <input
                      type="text"
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="e.g. Carlos"
                      className={`w-full h-11 px-3.5 rounded-xl border bg-card text-foreground text-sm focus:ring-1 focus:ring-primary focus:border-primary transition-all ${
                        errors.firstName ? 'border-destructive' : 'border-border'
                      }`}
                    />
                    {errors.firstName && <p className="text-destructive text-xs mt-1">{errors.firstName}</p>}
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-foreground uppercase tracking-wider mb-1">
                      {t.fields.lastName} *
                    </label>
                    <input
                      type="text"
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="e.g. Mendoza"
                      className={`w-full h-11 px-3.5 rounded-xl border bg-card text-foreground text-sm focus:ring-1 focus:ring-primary focus:border-primary transition-all ${
                        errors.lastName ? 'border-destructive' : 'border-border'
                      }`}
                    />
                    {errors.lastName && <p className="text-destructive text-xs mt-1">{errors.lastName}</p>}
                  </div>

                  {/* Canadian Phone Number Field */}
                  <div className="sm:col-span-2">
                    <div className="flex items-center justify-between mb-1">
                      <label className="block text-xs font-bold text-foreground uppercase tracking-wider">
                        {t.fields.phone} (Canada) *
                      </label>
                      {isValidCanadianPhone(phone) && (
                        <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1">
                          <Check className="w-3.5 h-3.5" />
                          <span>Valid Number</span>
                        </span>
                      )}
                    </div>

                    <div className="relative">
                      <Phone className="w-4 h-4 text-muted-foreground absolute left-3.5 top-3.5" />
                      <input
                        type="tel"
                        maxLength={14}
                        value={phone}
                        onChange={(e) => {
                          const formatted = formatCanadianPhone(e.target.value);
                          setPhone(formatted);
                          if (errors.phone) {
                            setErrors((prev) => {
                              const next = { ...prev };
                              delete next.phone;
                              return next;
                            });
                          }
                        }}
                        placeholder="(416) 555-0123"
                        className={`w-full h-11 pl-10 pr-3.5 rounded-xl border bg-card text-foreground text-sm font-medium focus:ring-1 focus:ring-primary focus:border-primary transition-all ${
                          errors.phone
                            ? 'border-destructive'
                            : isValidCanadianPhone(phone)
                            ? 'border-emerald-500/60 bg-emerald-500/5'
                            : 'border-border'
                        }`}
                      />
                    </div>

                    {/* Helper text under phone field */}
                    <div className="flex items-start gap-1.5 mt-1.5 text-[11px] text-primary font-medium">
                      <PhoneCall className="w-3.5 h-3.5 flex-shrink-0 mt-0.5" />
                      <span>{t.fields.phoneHelper || 'You will receive a confirmation by phone or SMS'}</span>
                    </div>

                    {errors.phone && (
                      <p className="text-destructive text-xs mt-1 flex items-center gap-1">
                        <AlertCircle className="w-3 h-3" />
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Card 3: Seating & Accessibility Preferences */}
              <div className="bg-card rounded-2xl border border-border p-4 sm:p-5 shadow-xs">
                <div className="flex items-center gap-2 mb-4 pb-2 border-b border-border">
                  <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <h2 className="font-serif font-bold text-base text-foreground">
                    {t.sections.preferences}
                  </h2>
                </div>

                {/* Seating */}
                <div className="mb-4">
                  <label className="block text-xs font-bold text-foreground uppercase tracking-wider mb-2">
                    {t.fields.seatingPreference}
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['no-preference', 'inside', 'patio'] as SeatingPreference[]).map((pref) => {
                      const label =
                        pref === 'inside'
                          ? t.options.inside
                          : pref === 'patio'
                          ? t.options.patio
                          : t.options.noPreference;

                      return (
                        <button
                          key={pref}
                          type="button"
                          onClick={() => setSeating(pref)}
                          className={`py-2.5 px-2 rounded-xl text-xs font-semibold border text-center transition-all active:scale-95 ${
                            seating === pref
                              ? 'bg-primary text-primary-foreground border-primary shadow-xs'
                              : 'bg-muted/40 border-border text-foreground hover:border-primary/40'
                          }`}
                        >
                          {label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Accessibility */}
                <div>
                  <label className="block text-xs font-bold text-foreground uppercase tracking-wider mb-2 flex items-center gap-1">
                    <Accessibility className="w-3.5 h-3.5 text-muted-foreground" />
                    <span>{t.fields.accessibility}</span>
                  </label>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2.5 p-2.5 rounded-xl border border-border bg-card cursor-pointer hover:bg-muted/40 transition-colors">
                      <input
                        type="checkbox"
                        checked={wheelchair}
                        onChange={(e) => setWheelchair(e.target.checked)}
                        className="w-4 h-4 text-primary rounded border-border focus:ring-primary"
                      />
                      <span className="text-xs font-medium text-foreground">{t.options.wheelchair}</span>
                    </label>

                    <label className="flex items-center gap-2.5 p-2.5 rounded-xl border border-border bg-card cursor-pointer hover:bg-muted/40 transition-colors">
                      <input
                        type="checkbox"
                        checked={hearing}
                        onChange={(e) => setHearing(e.target.checked)}
                        className="w-4 h-4 text-primary rounded border-border focus:ring-primary"
                      />
                      <span className="text-xs font-medium text-foreground">{t.options.hearing}</span>
                    </label>

                    <label className="flex items-center gap-2.5 p-2.5 rounded-xl border border-border bg-card cursor-pointer hover:bg-muted/40 transition-colors">
                      <input
                        type="checkbox"
                        checked={blind}
                        onChange={(e) => setBlind(e.target.checked)}
                        className="w-4 h-4 text-primary rounded border-border focus:ring-primary"
                      />
                      <span className="text-xs font-medium text-foreground">{t.options.blind}</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Card 4: Special Requests */}
              <div className="bg-card rounded-2xl border border-border p-4 sm:p-5 shadow-xs">
                <div className="flex items-center gap-2 mb-3 pb-2 border-b border-border">
                  <div className="w-7 h-7 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <h2 className="font-serif font-bold text-base text-foreground">
                    {t.sections.specialRequests}
                  </h2>
                </div>

                <textarea
                  rows={3}
                  value={specialRequests}
                  onChange={(e) => setSpecialRequests(e.target.value)}
                  placeholder={t.placeholders.specialRequests}
                  className="w-full p-3 rounded-xl border border-border bg-card text-foreground text-xs sm:text-sm focus:ring-1 focus:ring-primary focus:border-primary transition-all resize-none"
                />
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-6 rounded-2xl bg-primary text-primary-foreground font-bold text-sm sm:text-base shadow-md hover:bg-primary/95 active:scale-[0.99] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isSubmitting ? t.buttons.submitting : t.buttons.submit}</span>
              </button>
            </form>
          </div>
        ) : (
          /* Confirmation Receipt Card */
          <div className="bg-card rounded-3xl border border-border p-6 sm:p-8 shadow-lg text-center animate-in zoom-in-95 duration-200">
            <div className="w-16 h-16 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 className="w-9 h-9" />
            </div>

            <h1 className="font-serif font-bold text-2xl sm:text-3xl text-foreground mb-1">
              {t.success.title}
            </h1>
            <p className="text-muted-foreground text-xs sm:text-sm mb-5 max-w-md mx-auto leading-relaxed">
              {t.success.message}
            </p>

            {/* Phone Confirmation Reassurance Box */}
            <div className="bg-primary/10 border border-primary/20 rounded-2xl p-4 mb-6 text-center">
              <div className="flex items-center justify-center gap-2 text-primary font-bold text-sm mb-1">
                <PhoneCall className="w-4 h-4" />
                <span>{lang === 'es' ? 'Confirmación por teléfono' : 'Phone Confirmation'}</span>
              </div>
              <p className="text-xs text-foreground/85 leading-relaxed">
                {lang === 'es'
                  ? `Nos comunicaremos al ${confirmedReservation.phone_number} para confirmar tu mesa.`
                  : `We will call or text you at ${confirmedReservation.phone_number} to confirm your table.`}
              </p>
            </div>

            {/* Details Summary Box */}
            <div className="bg-muted/40 rounded-2xl border border-border p-4 text-left space-y-2.5 mb-6 text-xs sm:text-sm">
              <div className="flex justify-between border-b border-border/60 pb-2">
                <span className="text-muted-foreground">{t.fields.date}:</span>
                <span className="font-semibold text-foreground">{formatDisplayDate(confirmedReservation.reservation_date)}</span>
              </div>
              <div className="flex justify-between border-b border-border/60 pb-2">
                <span className="text-muted-foreground">{t.fields.time}:</span>
                <span className="font-semibold text-foreground">{confirmedReservation.reservation_time}</span>
              </div>
              <div className="flex justify-between border-b border-border/60 pb-2">
                <span className="text-muted-foreground">{t.fields.people}:</span>
                <span className="font-semibold text-foreground">{confirmedReservation.guests} guests</span>
              </div>
              <div className="flex justify-between border-b border-border/60 pb-2">
                <span className="text-muted-foreground">Guest:</span>
                <span className="font-semibold text-foreground">{confirmedReservation.first_name} {confirmedReservation.last_name}</span>
              </div>
              <div className="flex justify-between border-b border-border/60 pb-2">
                <span className="text-muted-foreground">{t.fields.phone}:</span>
                <span className="font-semibold text-foreground">{confirmedReservation.phone_number}</span>
              </div>
              {confirmedReservation.notes && (
                <div className="pt-1">
                  <span className="text-muted-foreground block mb-1">Notes:</span>
                  <span className="italic text-foreground">{confirmedReservation.notes}</span>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link href="/">
                <button className="w-full sm:w-auto px-6 py-3 rounded-xl bg-primary text-primary-foreground font-bold text-xs sm:text-sm shadow-xs hover:bg-primary/95 active:scale-95 transition-all">
                  {t.buttons.viewMenu}
                </button>
              </Link>
              <button
                type="button"
                onClick={resetForm}
                className="w-full sm:w-auto px-6 py-3 rounded-xl bg-secondary border border-border text-foreground font-bold text-xs sm:text-sm hover:bg-muted active:scale-95 transition-all"
              >
                {t.buttons.bookAnother}
              </button>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

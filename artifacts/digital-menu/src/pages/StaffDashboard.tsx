import { useState, useEffect, useMemo, useCallback } from 'react';
import { Link } from 'wouter';
import {
  Calendar as CalendarIcon,
  Clock,
  Users,
  Phone,
  Search,
  Download,
  RotateCcw,
  Plus,
  Edit2,
  Trash2,
  Lock,
  LogOut,
  ChevronLeft,
  ChevronRight,
  ArrowLeft,
  CheckCircle,
  AlertTriangle,
  MapPin,
  Accessibility,
  MessageSquare,
  Sparkles,
  X,
  UserCheck,
  PhoneCall,
  CalendarCheck,
  CalendarDays,
  Layers
} from 'lucide-react';
import { reservationsApi } from '@/lib/reservationsApi';
import type { Reservation, ReservationStatus, SeatingPreference } from '@/types/reservation';

const STAFF_PIN = '1234';
const AUTH_KEY = 'inka_staff_authenticated_v1';

type PeriodFilter = 'all' | 'lunch' | 'dinner';
type DateFilterMode = 'dining' | 'booked' | 'all';

export default function StaffDashboardPage() {
  // Authentication State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(() => {
    return sessionStorage.getItem(AUTH_KEY) === 'true';
  });
  const [pinInput, setPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string>('');

  // Date Filter Mode: 'dining' vs 'booked' vs 'all'
  const [dateFilterMode, setDateFilterMode] = useState<DateFilterMode>('dining');

  // Selected Date
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    return new Date().toISOString().split('T')[0];
  });

  // Reservations Data
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Filters State
  const [periodFilter, setPeriodFilter] = useState<PeriodFilter>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Modal State
  const [editingItem, setEditingItem] = useState<Reservation | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Load all reservations
  const loadData = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await reservationsApi.getReservations();
      setReservations(data);
    } catch (err) {
      console.error('Failed to load reservations:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;

    loadData();
    const unsubscribe = reservationsApi.subscribeToChanges(() => {
      loadData();
    });

    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [isAuthenticated, loadData]);

  // Handle PIN Login
  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput === STAFF_PIN) {
      sessionStorage.setItem(AUTH_KEY, 'true');
      setIsAuthenticated(true);
      setPinError('');
    } else {
      setPinError('Incorrect PIN. Please try again.');
      setPinInput('');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(AUTH_KEY);
    setIsAuthenticated(false);
    setPinInput('');
  };

  // Date Navigation
  const changeDateBy = (offset: number) => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    dateObj.setDate(dateObj.getDate() + offset);
    setSelectedDate(dateObj.toISOString().split('T')[0]);
  };

  const setDateToToday = () => {
    setSelectedDate(new Date().toISOString().split('T')[0]);
  };

  // Filtered Reservations
  const filteredReservations = useMemo(() => {
    return reservations.filter((r) => {
      // 1. Date Filter Mode
      if (dateFilterMode === 'dining') {
        if (r.reservation_date !== selectedDate) return false;
      } else if (dateFilterMode === 'booked') {
        const createdDate = (r.created_at || '').split('T')[0];
        if (createdDate !== selectedDate) return false;
      }
      // If 'all', include all dates

      // 2. Period filter
      if (periodFilter === 'lunch') {
        const [h] = r.reservation_time.split(':').map(Number);
        if (h >= 16) return false;
      } else if (periodFilter === 'dinner') {
        const [h] = r.reservation_time.split(':').map(Number);
        if (h < 16) return false;
      }

      // 3. Status filter
      if (statusFilter !== 'all' && r.status !== statusFilter) {
        return false;
      }

      // 4. Search filter
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const fullName = (r.first_name + ' ' + r.last_name).toLowerCase();
        const phone = r.phone_number.toLowerCase();
        const notes = (r.notes || '').toLowerCase();
        const id = r.id.toLowerCase();
        if (!fullName.includes(q) && !phone.includes(q) && !notes.includes(q) && !id.includes(q)) {
          return false;
        }
      }

      return true;
    });
  }, [reservations, dateFilterMode, selectedDate, periodFilter, statusFilter, searchQuery]);

  // Daily / View Summary Metrics
  const summary = useMemo(() => {
    const totalGuests = filteredReservations.reduce(
      (acc, curr) => acc + (curr.status !== 'cancelled' ? curr.guests : 0),
      0
    );
    const totalBookings = filteredReservations.length;
    const confirmedCount = filteredReservations.filter((r) => r.status === 'confirmed').length;
    const seatedCount = filteredReservations.filter((r) => r.status === 'seated').length;
    const cancelledCount = filteredReservations.filter((r) => r.status === 'cancelled').length;

    return { totalGuests, totalBookings, confirmedCount, seatedCount, cancelledCount };
  }, [filteredReservations]);

  // Update Status directly
  const handleStatusChange = async (id: string, newStatus: ReservationStatus) => {
    try {
      await reservationsApi.updateReservation(id, { status: newStatus });
      loadData();
    } catch (err) {
      console.error('Error updating status:', err);
    }
  };

  // Delete Reservation
  const handleDelete = async (id: string) => {
    try {
      await reservationsApi.deleteReservation(id);
      setDeletingId(null);
      loadData();
    } catch (err) {
      console.error('Error deleting reservation:', err);
    }
  };

  // Format Date heading
  const displayDateHeading = useMemo(() => {
    if (dateFilterMode === 'all') {
      return 'All Reservations History';
    }

    const [y, m, d] = selectedDate.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    const formatted = dateObj.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    if (dateFilterMode === 'booked') {
      return `Booked On: ${formatted}`;
    }
    return `Dining Date: ${formatted}`;
  }, [selectedDate, dateFilterMode]);

  const formatDateTimeDisplay = (dateStr: string, timeStr: string) => {
    if (!dateStr) return timeStr;
    const [y, m, d] = dateStr.split('-').map(Number);
    const dateObj = new Date(y, m - 1, d);
    const dateFormatted = dateObj.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      weekday: 'short'
    });
    return `${dateFormatted} at ${timeStr}`;
  };

  const formatCreatedAt = (isoString?: string) => {
    if (!isoString) return '';
    const dateObj = new Date(isoString);
    return dateObj.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  // If not authenticated, show PIN gate
  if (!isAuthenticated) {
    return (
      <div className="min-h-dvh bg-background flex flex-col items-center justify-center p-4 selection:bg-primary/20">
        <div className="w-full max-w-sm bg-card rounded-3xl border border-border p-6 sm:p-8 shadow-xl text-center">
          <div className="w-14 h-14 rounded-2xl bg-primary/10 text-primary flex items-center justify-center mx-auto mb-4">
            <Lock className="w-7 h-7" />
          </div>

          <h1 className="font-serif font-bold text-2xl text-foreground mb-1">
            Staff Portal
          </h1>
          <p className="text-muted-foreground text-xs sm:text-sm mb-6">
            Enter the employee access PIN to manage reservations.
          </p>

          <form onSubmit={handlePinSubmit} className="space-y-4">
            <div>
              <input
                type="password"
                maxLength={8}
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  setPinError('');
                }}
                placeholder="Enter PIN (Default: 1234)"
                className="w-full h-12 text-center font-mono font-bold text-lg tracking-[0.3em] rounded-2xl border border-border bg-card text-foreground focus:ring-2 focus:ring-primary focus:border-primary transition-all"
                autoFocus
              />
              {pinError && (
                <p className="text-destructive text-xs mt-2 font-medium flex items-center justify-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {pinError}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="w-full h-12 rounded-2xl bg-primary text-primary-foreground font-bold text-sm shadow-md hover:bg-primary/95 active:scale-98 transition-all flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Unlock Dashboard</span>
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-border/60">
            <Link href="/">
              <button className="text-xs font-semibold text-muted-foreground hover:text-foreground inline-flex items-center gap-1">
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Return to Menu</span>
              </button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-background text-foreground flex flex-col selection:bg-primary/20 pb-16" data-testid="page-staff-dashboard">
      {/* Top Staff Navbar */}
      <header className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border shadow-xs px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/">
            <button className="w-8 h-8 rounded-xl bg-muted/60 border border-border flex items-center justify-center text-muted-foreground hover:text-foreground active:scale-95 transition-all">
              <ArrowLeft className="w-4 h-4" />
            </button>
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-serif font-bold text-base text-foreground leading-none">El Inka</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-primary/15 text-primary border border-primary/25 uppercase">
                Staff Portal
              </span>
            </div>
            <span className="text-[11px] text-muted-foreground">Reservations Management</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={loadData}
            disabled={isLoading}
            className="w-9 h-9 rounded-xl border border-border bg-card flex items-center justify-center text-muted-foreground hover:text-foreground active:scale-95 transition-all"
            title="Refresh list"
          >
            <RotateCcw className={'w-4 h-4 ' + (isLoading ? 'animate-spin text-primary' : '')} />
          </button>

          <button
            type="button"
            onClick={() => reservationsApi.exportCSV(dateFilterMode === 'all' ? undefined : selectedDate)}
            className="hidden sm:inline-flex items-center gap-1.5 h-9 px-3 rounded-xl border border-border bg-card text-xs font-semibold text-foreground hover:bg-muted active:scale-95 transition-all"
            title="Export CSV"
          >
            <Download className="w-3.5 h-3.5 text-primary" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="h-9 px-3 rounded-xl bg-destructive/10 text-destructive border border-destructive/25 text-xs font-bold hover:bg-destructive/20 active:scale-95 transition-all flex items-center gap-1.5"
            title="Lock portal"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-3.5 sm:px-6 pt-5">
        {/* 1. View Mode Selector (Dining Date vs Date Booked vs All) */}
        <div className="bg-card rounded-2xl border border-border p-1.5 mb-3 shadow-xs">
          <div className="flex flex-wrap sm:flex-nowrap gap-1">
            <button
              type="button"
              onClick={() => setDateFilterMode('dining')}
              className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                dateFilterMode === 'dining'
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'bg-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }`}
            >
              <CalendarCheck className="w-3.5 h-3.5" />
              <span>By Dining Date</span>
            </button>

            <button
              type="button"
              onClick={() => setDateFilterMode('booked')}
              className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                dateFilterMode === 'booked'
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'bg-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>By Date Booked (Day Done)</span>
            </button>

            <button
              type="button"
              onClick={() => setDateFilterMode('all')}
              className={`flex-1 py-2 px-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                dateFilterMode === 'all'
                  ? 'bg-primary text-primary-foreground shadow-xs'
                  : 'bg-transparent text-muted-foreground hover:text-foreground hover:bg-muted/50'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>All Bookings ({reservations.length})</span>
            </button>
          </div>
        </div>

        {/* 2. Date Navigator Bar */}
        <div className="bg-card rounded-2xl border border-border p-3 sm:p-4 mb-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
          {dateFilterMode !== 'all' ? (
            <div className="flex items-center gap-1.5 w-full sm:w-auto justify-between sm:justify-start">
              <button
                type="button"
                onClick={() => changeDateBy(-1)}
                className="w-9 h-9 rounded-xl border border-border bg-muted/40 hover:bg-muted flex items-center justify-center text-foreground active:scale-90 transition-all"
                aria-label="Previous day"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={setDateToToday}
                className="px-3 h-9 rounded-xl border border-border bg-muted/40 hover:bg-muted text-xs font-bold text-foreground active:scale-95 transition-all"
              >
                Today
              </button>

              <button
                type="button"
                onClick={() => changeDateBy(1)}
                className="w-9 h-9 rounded-xl border border-border bg-muted/40 hover:bg-muted flex items-center justify-center text-foreground active:scale-90 transition-all"
                aria-label="Next day"
              >
                <ChevronRight className="w-4 h-4" />
              </button>

              {/* Date Picker Input */}
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="h-9 px-3 rounded-xl border border-border bg-card text-xs font-semibold text-foreground focus:ring-1 focus:ring-primary focus:border-primary transition-all"
              />
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-muted-foreground">Showing complete reservations database</span>
            </div>
          )}

          {/* Current Date Display */}
          <div className="text-center sm:text-right">
            <h2 className="font-serif font-bold text-base sm:text-lg text-foreground leading-tight">
              {displayDateHeading}
            </h2>
            <span className="text-[11px] font-medium text-muted-foreground">
              {summary.totalBookings} reservations found
            </span>
          </div>
        </div>

        {/* 2. Metrics KPI Summary Banner */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-4">
          <div className="bg-gradient-to-br from-primary/15 to-primary/5 border border-primary/25 rounded-2xl p-3 shadow-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-primary">Total Guests</span>
              <Users className="w-4 h-4 text-primary" />
            </div>
            <p className="font-serif font-bold text-2xl text-foreground leading-none">{summary.totalGuests}</p>
            <span className="text-[10px] text-muted-foreground mt-1 block">Expected covers</span>
          </div>

          <div className="bg-card border border-border rounded-2xl p-3 shadow-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Bookings</span>
              <CalendarIcon className="w-4 h-4 text-muted-foreground" />
            </div>
            <p className="font-serif font-bold text-2xl text-foreground leading-none">{summary.totalBookings}</p>
            <span className="text-[10px] text-muted-foreground mt-1 block">Total parties</span>
          </div>

          <div className="bg-card border border-border rounded-2xl p-3 shadow-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">Seated</span>
              <UserCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
            </div>
            <p className="font-serif font-bold text-2xl text-emerald-600 dark:text-emerald-400 leading-none">{summary.seatedCount}</p>
            <span className="text-[10px] text-muted-foreground mt-1 block">In dining room</span>
          </div>

          <div className="bg-card border border-border rounded-2xl p-3 shadow-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">Pending</span>
              <Clock className="w-4 h-4 text-amber-600 dark:text-amber-400" />
            </div>
            <p className="font-serif font-bold text-2xl text-amber-600 dark:text-amber-400 leading-none">{summary.confirmedCount}</p>
            <span className="text-[10px] text-muted-foreground mt-1 block">Awaiting arrival</span>
          </div>
        </div>

        {/* 3. Search & Period Filters */}
        <div className="bg-card rounded-2xl border border-border p-3 mb-4 shadow-xs space-y-2.5">
          <div className="flex flex-col sm:flex-row gap-2">
            {/* Search Input */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-muted-foreground absolute left-3 top-2.5" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by guest name, phone, notes..."
                className="w-full h-9 pl-9 pr-8 rounded-xl border border-border bg-card text-xs sm:text-sm text-foreground focus:ring-1 focus:ring-primary focus:border-primary transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-2.5 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            {/* Service Period Switcher */}
            <div className="flex rounded-xl bg-muted/60 p-0.5 border border-border gap-0.5 flex-shrink-0">
              {(['all', 'lunch', 'dinner'] as PeriodFilter[]).map((period) => (
                <button
                  key={period}
                  type="button"
                  onClick={() => setPeriodFilter(period)}
                  className={'px-3 py-1.5 rounded-lg text-xs font-bold capitalize transition-all ' + (
                    periodFilter === period
                      ? 'bg-primary text-primary-foreground shadow-xs'
                      : 'text-muted-foreground hover:text-foreground'
                  )}
                >
                  {period === 'all' ? 'All Day' : period}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* 4. Reservations List / Mobile Cards & Desktop Grid */}
        {filteredReservations.length === 0 ? (
          <div className="bg-card rounded-3xl border border-border p-8 text-center my-6">
            <div className="w-12 h-12 rounded-full bg-muted flex items-center justify-center mx-auto mb-3 text-muted-foreground">
              <CalendarIcon className="w-6 h-6" />
            </div>
            <h3 className="font-serif font-bold text-lg text-foreground mb-1">No reservations found</h3>
            <p className="text-muted-foreground text-xs max-w-xs mx-auto">
              There are no reservations matching your selected date and filter criteria.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredReservations.map((item) => {
              const isSeated = item.status === 'seated';
              const isCancelled = item.status === 'cancelled';

              return (
                <article
                  key={item.id}
                  className={'bg-card rounded-2xl border transition-all p-4 shadow-xs ' + (
                    isSeated
                      ? 'border-emerald-500/30 bg-emerald-500/5'
                      : isCancelled
                      ? 'border-border opacity-60 bg-muted/30'
                      : 'border-border hover:border-primary/40'
                  )}
                >
                  {/* Top line: Dining Date & Time, Guests, Status */}
                  <div className="flex items-start justify-between gap-2 mb-2 pb-2 border-b border-border/60">
                    <div className="flex items-center gap-2 flex-wrap">
                      <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-primary/10 text-primary border border-primary/20 font-bold text-xs sm:text-sm">
                        <Clock className="w-3.5 h-3.5" />
                        <span>{formatDateTimeDisplay(item.reservation_date, item.reservation_time)}</span>
                      </div>

                      <div className="flex items-center gap-1 px-2 py-1 rounded-xl bg-secondary text-secondary-foreground font-bold text-xs">
                        <Users className="w-3.5 h-3.5" />
                        <span>{item.guests} guests</span>
                      </div>
                    </div>

                    {/* Status Pill Switcher */}
                    <div className="flex items-center gap-1">
                      <select
                        value={item.status}
                        onChange={(e) => handleStatusChange(item.id, e.target.value as ReservationStatus)}
                        className={'text-[11px] font-bold py-1 px-2.5 rounded-lg border focus:outline-none cursor-pointer ' + (
                          item.status === 'seated'
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30'
                            : item.status === 'cancelled'
                            ? 'bg-destructive/15 text-destructive border-destructive/30'
                            : 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
                        )}
                      >
                        <option value="confirmed">Confirmed</option>
                        <option value="seated">Seated</option>
                        <option value="cancelled">Cancelled</option>
                        <option value="no-show">No Show</option>
                      </select>
                    </div>
                  </div>

                  {/* Middle Line: Guest info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mb-3">
                    <div>
                      <h4 className="font-serif font-bold text-base text-foreground leading-tight">
                        {item.first_name} {item.last_name}
                      </h4>
                      <a
                        href={'tel:' + item.phone_number}
                        className="inline-flex items-center gap-1.5 text-xs text-primary font-medium mt-0.5 hover:underline"
                      >
                        <PhoneCall className="w-3 h-3" />
                        <span>{item.phone_number}</span>
                      </a>
                    </div>

                    {/* Badges: Seating & Accessibility */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-secondary text-secondary-foreground flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-muted-foreground" />
                        <span className="capitalize">{item.seating === 'inside' ? 'Inside' : item.seating === 'patio' ? 'Patio' : 'No Pref'}</span>
                      </span>

                      {item.wheelchair && (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-blue-500/15 text-blue-700 dark:text-blue-300 flex items-center gap-1">
                          <Accessibility className="w-3 h-3" />
                          <span>Wheelchair</span>
                        </span>
                      )}

                      {item.hearing && (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-purple-500/15 text-purple-700 dark:text-purple-300">
                          Hearing
                        </span>
                      )}

                      {item.blind && (
                        <span className="text-[11px] font-medium px-2 py-0.5 rounded-md bg-teal-500/15 text-teal-700 dark:text-teal-300">
                          Vision
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Notes / Special Requests */}
                  {item.notes && item.notes !== 'No special notes' && (
                    <div className="p-2.5 rounded-xl bg-muted/50 border border-border text-xs text-muted-foreground mb-3 flex items-start gap-2">
                      <MessageSquare className="w-3.5 h-3.5 text-primary flex-shrink-0 mt-0.5" />
                      <span className="leading-relaxed">{item.notes}</span>
                    </div>
                  )}

                  {/* Actions Footer */}
                  <div className="flex items-center justify-between pt-2 border-t border-border/40 text-xs">
                    <span className="text-[11px] text-muted-foreground">
                      Booked {formatCreatedAt(item.created_at)}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingItem(item)}
                        className="px-2.5 py-1 rounded-lg border border-border bg-card hover:bg-muted text-xs font-medium text-foreground flex items-center gap-1 active:scale-95 transition-all"
                      >
                        <Edit2 className="w-3 h-3 text-muted-foreground" />
                        <span>Edit</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeletingId(item.id)}
                        className="px-2.5 py-1 rounded-lg border border-destructive/25 bg-destructive/10 hover:bg-destructive/20 text-xs font-medium text-destructive flex items-center gap-1 active:scale-95 transition-all"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Edit Reservation Modal */}
      {editingItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-card w-full max-w-lg rounded-3xl border border-border p-6 shadow-2xl space-y-4 max-h-[90dvh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-border">
              <h3 className="font-serif font-bold text-xl text-foreground">Edit Reservation</h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="w-8 h-8 rounded-full bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">Date</label>
                <input
                  type="date"
                  value={editingItem.reservation_date}
                  onChange={(e) => setEditingItem({ ...editingItem, reservation_date: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-border bg-card text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">Time</label>
                <input
                  type="time"
                  value={editingItem.reservation_time}
                  onChange={(e) => setEditingItem({ ...editingItem, reservation_time: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-border bg-card text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">Guests</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={editingItem.guests}
                  onChange={(e) => setEditingItem({ ...editingItem, guests: Number(e.target.value) || 1 })}
                  className="w-full h-10 px-3 rounded-xl border border-border bg-card text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">Status</label>
                <select
                  value={editingItem.status}
                  onChange={(e) => setEditingItem({ ...editingItem, status: e.target.value as ReservationStatus })}
                  className="w-full h-10 px-3 rounded-xl border border-border bg-card text-xs font-medium"
                >
                  <option value="confirmed">Confirmed</option>
                  <option value="seated">Seated</option>
                  <option value="cancelled">Cancelled</option>
                  <option value="no-show">No Show</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">First Name</label>
                <input
                  type="text"
                  value={editingItem.first_name}
                  onChange={(e) => setEditingItem({ ...editingItem, first_name: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-border bg-card text-xs font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">Last Name</label>
                <input
                  type="text"
                  value={editingItem.last_name}
                  onChange={(e) => setEditingItem({ ...editingItem, last_name: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-border bg-card text-xs font-medium"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">Phone</label>
                <input
                  type="tel"
                  value={editingItem.phone_number}
                  onChange={(e) => setEditingItem({ ...editingItem, phone_number: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-border bg-card text-xs font-medium"
                />
              </div>

              <div className="col-span-2">
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">Seating</label>
                <select
                  value={editingItem.seating}
                  onChange={(e) => setEditingItem({ ...editingItem, seating: e.target.value as SeatingPreference })}
                  className="w-full h-10 px-3 rounded-xl border border-border bg-card text-xs font-medium"
                >
                  <option value="no-preference">No Preference</option>
                  <option value="inside">Inside Dining Room</option>
                  <option value="patio">Outdoor Patio</option>
                </select>
              </div>

              <div className="col-span-2">
                <label className="block text-xs font-bold text-muted-foreground uppercase mb-1">Special Notes</label>
                <textarea
                  rows={3}
                  value={editingItem.notes}
                  onChange={(e) => setEditingItem({ ...editingItem, notes: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-border bg-card text-xs font-medium resize-none"
                />
              </div>
            </div>

            <div className="flex gap-2 justify-end pt-3 border-t border-border">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="px-4 py-2 rounded-xl bg-secondary text-foreground text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  if (editingItem) {
                    await reservationsApi.updateReservation(editingItem.id, editingItem);
                    setEditingItem(null);
                    loadData();
                  }
                }}
                className="px-5 py-2 rounded-xl bg-primary text-primary-foreground text-xs font-bold shadow-xs"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      {deletingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="bg-card w-full max-w-sm rounded-3xl border border-border p-6 shadow-2xl text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-destructive/10 text-destructive flex items-center justify-center mx-auto">
              <Trash2 className="w-6 h-6" />
            </div>
            <h3 className="font-serif font-bold text-lg text-foreground">Delete Reservation?</h3>
            <p className="text-muted-foreground text-xs">
              Are you sure you want to delete reservation <strong>#{deletingId}</strong>? This action cannot be undone.
            </p>
            <div className="flex gap-2 justify-center pt-2">
              <button
                type="button"
                onClick={() => setDeletingId(null)}
                className="px-4 py-2 rounded-xl bg-secondary text-foreground text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDelete(deletingId)}
                className="px-5 py-2 rounded-xl bg-destructive text-destructive-foreground text-xs font-bold shadow-xs"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

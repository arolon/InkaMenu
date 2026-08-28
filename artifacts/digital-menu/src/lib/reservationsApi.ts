import type { Reservation, ReservationSubmission } from '@/types/reservation';
import { supabase, isSupabaseConfigured } from './supabase';

const STORAGE_KEY = 'inka_reservations_v1';

export function formatNotes(data: ReservationSubmission): string {
  const notes: string[] = [];

  const seating = data.reservation?.seating;
  if (seating && seating !== 'no-preference') {
    notes.push(`Seating: ${seating === 'inside' ? 'Inside dining room' : 'Outdoor patio'}`);
  }

  const accessibility: string[] = [];
  if (data.preferences?.wheelchair) accessibility.push('Wheelchair accessible');
  if (data.preferences?.hearing) accessibility.push('Hearing assistance');
  if (data.preferences?.blind) accessibility.push('Visual assistance');

  if (accessibility.length > 0) {
    notes.push(`Accessibility: ${accessibility.join(', ')}`);
  }

  if (data.specialRequests && data.specialRequests.trim() && data.specialRequests.trim().toLowerCase() !== 'none') {
    notes.push(`Special requests: ${data.specialRequests.trim()}`);
  }

  return notes.length > 0 ? notes.join(' | ') : 'No special notes';
}

function getLocalReservations(): Reservation[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const seeded = generateSeedReservations();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(seeded));
      return seeded;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (err) {
    console.error('Error reading reservations from localStorage:', err);
    return generateSeedReservations();
  }
}

function saveLocalReservations(list: Reservation[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch (err) {
    console.error('Error saving reservations to localStorage:', err);
  }
}

function generateSeedReservations(): Reservation[] {
  const today = new Date();
  const formatDate = (offsetDays: number) => {
    const d = new Date(today);
    d.setDate(d.getDate() + offsetDays);
    return d.toISOString().split('T')[0];
  };

  const day0 = formatDate(0);
  const day1 = formatDate(1);
  const day2 = formatDate(2);
  const day3 = formatDate(3);

  return [
    {
      id: 'INKA-841920',
      reservation_date: day0,
      reservation_time: '12:30',
      guests: 4,
      first_name: 'Carlos',
      last_name: 'Mendoza',
      phone_number: '(555) 234-5678',
      seating: 'patio',
      wheelchair: false,
      hearing: false,
      blind: false,
      special_requests: 'High chair needed for a toddler please.',
      notes: 'Seating: Outdoor patio | Special requests: High chair needed for a toddler please.',
      status: 'confirmed',
      created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
      updated_at: new Date(Date.now() - 3600000 * 24).toISOString()
    },
    {
      id: 'INKA-732109',
      reservation_date: day0,
      reservation_time: '13:15',
      guests: 2,
      first_name: 'Elena',
      last_name: 'Ramos',
      phone_number: '(555) 876-5432',
      seating: 'inside',
      wheelchair: true,
      hearing: false,
      blind: false,
      special_requests: 'Celebrating a graduation anniversary.',
      notes: 'Seating: Inside dining room | Accessibility: Wheelchair accessible | Special requests: Celebrating a graduation anniversary.',
      status: 'seated',
      created_at: new Date(Date.now() - 3600000 * 48).toISOString(),
      updated_at: new Date(Date.now() - 3600000 * 2).toISOString()
    },
    {
      id: 'INKA-918234',
      reservation_date: day0,
      reservation_time: '18:45',
      guests: 6,
      first_name: 'David',
      last_name: 'Chen',
      phone_number: '(555) 345-6789',
      seating: 'inside',
      wheelchair: false,
      hearing: false,
      blind: false,
      special_requests: 'Birthday dinner, would love a quiet corner table.',
      notes: 'Seating: Inside dining room | Special requests: Birthday dinner, would love a quiet corner table.',
      status: 'confirmed',
      created_at: new Date(Date.now() - 3600000 * 36).toISOString(),
      updated_at: new Date(Date.now() - 3600000 * 36).toISOString()
    },
    {
      id: 'INKA-652391',
      reservation_date: day0,
      reservation_time: '19:30',
      guests: 2,
      first_name: 'Sophie',
      last_name: 'Tremblay',
      phone_number: '(555) 456-7890',
      seating: 'patio',
      wheelchair: false,
      hearing: false,
      blind: false,
      special_requests: 'Anniversary celebration!',
      notes: 'Seating: Outdoor patio | Special requests: Anniversary celebration!',
      status: 'confirmed',
      created_at: new Date(Date.now() - 3600000 * 12).toISOString(),
      updated_at: new Date(Date.now() - 3600000 * 12).toISOString()
    },
    {
      id: 'INKA-519283',
      reservation_date: day1,
      reservation_time: '19:00',
      guests: 5,
      first_name: 'Mateo',
      last_name: 'Gutierrez',
      phone_number: '(555) 678-9012',
      seating: 'inside',
      wheelchair: false,
      hearing: false,
      blind: false,
      special_requests: 'Visiting family from Lima, excited to try the Ceviche Trilogia!',
      notes: 'Seating: Inside dining room | Special requests: Visiting family from Lima, excited to try the Ceviche Trilogia!',
      status: 'confirmed',
      created_at: new Date(Date.now() - 3600000 * 20).toISOString(),
      updated_at: new Date(Date.now() - 3600000 * 20).toISOString()
    }
  ];
}

export const reservationsApi = {
  // Submit a new reservation
  async submitReservation(submission: ReservationSubmission): Promise<Reservation> {
    const id = `INKA-${Math.floor(100000 + Math.random() * 900000)}`;
    const now = new Date().toISOString();

    const record: Reservation = {
      id,
      reservation_date: submission.reservation.date,
      reservation_time: submission.reservation.time,
      guests: Number(submission.reservation.numberOfPeople),
      first_name: submission.contact.firstName.trim(),
      last_name: submission.contact.lastName.trim(),
      phone_number: submission.contact.phone.trim(),
      seating: submission.reservation.seating || 'no-preference',
      wheelchair: Boolean(submission.preferences?.wheelchair),
      hearing: Boolean(submission.preferences?.hearing),
      blind: Boolean(submission.preferences?.blind),
      special_requests: submission.specialRequests?.trim() || '',
      notes: formatNotes(submission),
      status: 'confirmed',
      created_at: now,
      updated_at: now
    };

    // If Supabase is connected, insert into Supabase
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase.from('reservations').insert([record]).select().single();
      if (error) {
        console.error('Supabase insert error:', error);
        throw new Error(error.message || 'Failed to submit reservation');
      }
      return data || record;
    }

    // LocalStorage Fallback
    const list = getLocalReservations();
    list.unshift(record);
    saveLocalReservations(list);

    return record;
  },

  // Fetch reservations by date or all
  async getReservations(dateString?: string): Promise<Reservation[]> {
    if (isSupabaseConfigured && supabase) {
      let query = supabase.from('reservations').select('*');
      if (dateString) {
        query = query.eq('reservation_date', dateString);
      }
      query = query.order('reservation_time', { ascending: true });

      const { data, error } = await query;
      if (error) {
        console.error('Supabase fetch error:', error);
        throw new Error(error.message);
      }
      return (data as Reservation[]) || [];
    }

    // LocalStorage Fallback
    let list = getLocalReservations();
    if (dateString) {
      list = list.filter((r) => r.reservation_date === dateString);
    }
    return list.sort((a, b) => a.reservation_time.localeCompare(b.reservation_time));
  },

  // Update existing reservation
  async updateReservation(id: string, updatedData: Partial<Reservation>): Promise<Reservation> {
    if (isSupabaseConfigured && supabase) {
      const { data, error } = await supabase
        .from('reservations')
        .update({
          ...updatedData,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) {
        console.error('Supabase update error:', error);
        throw new Error(error.message);
      }
      return data as Reservation;
    }

    // LocalStorage Fallback
    const list = getLocalReservations();
    const index = list.findIndex((r) => r.id === id);
    if (index === -1) {
      throw new Error(`Reservation with ID ${id} not found`);
    }

    const updated: Reservation = {
      ...list[index],
      ...updatedData,
      updated_at: new Date().toISOString()
    };

    list[index] = updated;
    saveLocalReservations(list);
    return updated;
  },

  // Delete reservation
  async deleteReservation(id: string): Promise<boolean> {
    if (isSupabaseConfigured && supabase) {
      const { error } = await supabase.from('reservations').delete().eq('id', id);
      if (error) {
        console.error('Supabase delete error:', error);
        throw new Error(error.message);
      }
      return true;
    }

    // LocalStorage Fallback
    const list = getLocalReservations();
    const filtered = list.filter((r) => r.id !== id);
    saveLocalReservations(filtered);
    return true;
  },

  // Subscribe to real-time updates across devices
  subscribeToChanges(onUpdate: () => void): (() => void) | null {
    if (!isSupabaseConfigured || !supabase) return null;

    const channel = supabase
      .channel('reservations-realtime')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'reservations' },
        () => {
          onUpdate();
        }
      )
      .subscribe();

    return () => {
      if (supabase) {
        supabase.removeChannel(channel);
      }
    };
  },

  // Export CSV
  async exportCSV(dateString?: string): Promise<void> {
    const list = await this.getReservations(dateString);
    const sorted = list.sort((a, b) =>
      a.reservation_date.localeCompare(b.reservation_date) || a.reservation_time.localeCompare(b.reservation_time)
    );

    const headers = [
      'Confirmation ID',
      'Date',
      'Time',
      'Guests',
      'First Name',
      'Last Name',
      'Phone Number',
      'Seating',
      'Status',
      'Wheelchair',
      'Hearing',
      'Blind',
      'Special Requests',
      'Notes',
      'Created At'
    ];

    const rows = sorted.map((r) => [
      r.id,
      r.reservation_date,
      r.reservation_time,
      r.guests,
      `"${r.first_name.replace(/"/g, '""')}"`,
      `"${r.last_name.replace(/"/g, '""')}"`,
      `"${r.phone_number.replace(/"/g, '""')}"`,
      r.seating,
      r.status,
      r.wheelchair ? 'Yes' : 'No',
      r.hearing ? 'Yes' : 'No',
      r.blind ? 'Yes' : 'No',
      `"${(r.special_requests || '').replace(/"/g, '""')}"`,
      `"${(r.notes || '').replace(/"/g, '""')}"`,
      r.created_at
    ]);

    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `el-inka-reservations-${dateString || 'all'}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }
};

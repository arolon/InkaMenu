import { Router, type Request, type Response } from "express";

interface ReservationRecord {
  id: string;
  reservation_date: string;
  reservation_time: string;
  guests: number;
  first_name: string;
  last_name: string;
  phone_number: string;
  seating: string;
  wheelchair: boolean;
  hearing: boolean;
  blind: boolean;
  special_requests: string;
  notes: string;
  status: string;
  created_at: string;
  updated_at: string;
}

// In-memory backing store for API server
let reservationsStore: ReservationRecord[] = [];

const router = Router();

// GET /api/reservations?date=YYYY-MM-DD
router.get("/api/reservations", (req: Request, res: Response) => {
  const { date } = req.query;
  let results = [...reservationsStore];

  if (typeof date === "string" && date) {
    results = results.filter((r) => r.reservation_date === date);
  }

  results.sort((a, b) => a.reservation_time.localeCompare(b.reservation_time));
  res.json({ success: true, data: results });
});

// POST /api/reservations
router.post("/api/reservations", (req: Request, res: Response) => {
  try {
    const payload = req.body;
    const now = new Date().toISOString();
    const id = payload.id || `INKA-${Math.floor(100000 + Math.random() * 900000)}`;

    const record: ReservationRecord = {
      id,
      reservation_date: payload.reservation_date,
      reservation_time: payload.reservation_time,
      guests: Number(payload.guests) || 2,
      first_name: payload.first_name || '',
      last_name: payload.last_name || '',
      phone_number: payload.phone_number || '',
      seating: payload.seating || 'no-preference',
      wheelchair: Boolean(payload.wheelchair),
      hearing: Boolean(payload.hearing),
      blind: Boolean(payload.blind),
      special_requests: payload.special_requests || '',
      notes: payload.notes || '',
      status: payload.status || 'confirmed',
      created_at: payload.created_at || now,
      updated_at: now
    };

    reservationsStore.unshift(record);
    res.status(201).json({ success: true, data: record });
  } catch (err: any) {
    res.status(400).json({ success: false, error: err.message || 'Failed to submit reservation' });
  }
});

// PUT /api/reservations/:id
router.put("/api/reservations/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  const index = reservationsStore.findIndex((r) => r.id === id);

  if (index === -1) {
    res.status(404).json({ success: false, error: "Reservation not found" });
    return;
  }

  reservationsStore[index] = {
    ...reservationsStore[index],
    ...req.body,
    updated_at: new Date().toISOString()
  };

  res.json({ success: true, data: reservationsStore[index] });
});

// DELETE /api/reservations/:id
router.delete("/api/reservations/:id", (req: Request, res: Response) => {
  const { id } = req.params;
  reservationsStore = reservationsStore.filter((r) => r.id !== id);
  res.json({ success: true, message: "Reservation deleted" });
});

// GET /api/reservations/export
router.get("/api/reservations/export", (req: Request, res: Response) => {
  const { date } = req.query;
  let results = [...reservationsStore];

  if (typeof date === "string" && date) {
    results = results.filter((r) => r.reservation_date === date);
  }

  const headers = [
    'Confirmation ID', 'Date', 'Time', 'Guests', 'First Name', 'Last Name',
    'Phone', 'Seating', 'Status', 'Notes', 'Created At'
  ];

  const rows = results.map(r => [
    r.id, r.reservation_date, r.reservation_time, r.guests,
    `"${r.first_name}"`, `"${r.last_name}"`, `"${r.phone_number}"`,
    r.seating, r.status, `"${r.notes}"`, r.created_at
  ]);

  const csv = [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
  res.setHeader('Content-Type', 'text/csv');
  res.setHeader('Content-Disposition', `attachment; filename=el-inka-reservations-${date || 'all'}.csv`);
  res.send(csv);
});

export default router;

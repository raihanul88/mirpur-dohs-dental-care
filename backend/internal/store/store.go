// Package store is the data-access layer. All SQL is portable between SQLite
// and PostgreSQL: "?" placeholders are rebound per dialect and inserts use
// RETURNING (supported by SQLite >= 3.35 and Postgres).
package store

import (
	"context"
	"database/sql"
	"errors"
	"time"

	"github.com/mdoadc/backend/internal/db"
	"github.com/mdoadc/backend/internal/models"
)

var ErrNotFound = errors.New("not found")

type Store struct {
	db *db.DB
}

func New(d *db.DB) *Store { return &Store{db: d} }

func (s *Store) q(query string) string { return s.db.Rebind(query) }

func (s *Store) Ping(ctx context.Context) error { return s.db.PingContext(ctx) }

// ---------- services ----------

const serviceCols = `id, slug, name, short_description, description, icon, duration_minutes, featured, sort_order`

func scanService(sc interface{ Scan(...any) error }) (models.Service, error) {
	var v models.Service
	err := sc.Scan(&v.ID, &v.Slug, &v.Name, &v.ShortDescription, &v.Description, &v.Icon, &v.DurationMinutes, &v.Featured, &v.SortOrder)
	return v, err
}

func (s *Store) ListServices(ctx context.Context, featuredOnly bool) ([]models.Service, error) {
	query := `SELECT ` + serviceCols + ` FROM services`
	var args []any
	if featuredOnly {
		query += ` WHERE featured = ?`
		args = append(args, true)
	}
	query += ` ORDER BY sort_order, name`
	rows, err := s.db.QueryContext(ctx, s.q(query), args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []models.Service{}
	for rows.Next() {
		v, err := scanService(rows)
		if err != nil {
			return nil, err
		}
		out = append(out, v)
	}
	return out, rows.Err()
}

func (s *Store) GetServiceBySlug(ctx context.Context, slug string) (models.Service, error) {
	v, err := scanService(s.db.QueryRowContext(ctx, s.q(`SELECT `+serviceCols+` FROM services WHERE slug = ?`), slug))
	if errors.Is(err, sql.ErrNoRows) {
		return v, ErrNotFound
	}
	return v, err
}

func (s *Store) ServiceExists(ctx context.Context, id int64) (bool, error) {
	var n int
	err := s.db.QueryRowContext(ctx, s.q(`SELECT COUNT(1) FROM services WHERE id = ?`), id).Scan(&n)
	return n > 0, err
}

func (s *Store) CountServices(ctx context.Context) (int, error) {
	var n int
	err := s.db.QueryRowContext(ctx, `SELECT COUNT(1) FROM services`).Scan(&n)
	return n, err
}

func (s *Store) CreateService(ctx context.Context, v models.Service) (int64, error) {
	var id int64
	err := s.db.QueryRowContext(ctx, s.q(`INSERT INTO services
		(slug, name, short_description, description, icon, duration_minutes, featured, sort_order)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`),
		v.Slug, v.Name, v.ShortDescription, v.Description, v.Icon, v.DurationMinutes, v.Featured, v.SortOrder,
	).Scan(&id)
	return id, err
}

// ---------- appointments ----------

func (s *Store) CreateAppointment(ctx context.Context, a *models.Appointment) error {
	now := time.Now().UTC()
	a.Status = models.StatusPending
	a.CreatedAt, a.UpdatedAt = now, now
	return s.db.QueryRowContext(ctx, s.q(`INSERT INTO appointments
		(name, phone, email, service_id, preferred_date, preferred_slot, message, status, created_at, updated_at)
		VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?) RETURNING id`),
		a.Name, a.Phone, a.Email, a.ServiceID, a.PreferredDate, a.PreferredSlot, a.Message, a.Status, a.CreatedAt, a.UpdatedAt,
	).Scan(&a.ID)
}

type AppointmentFilter struct {
	Status string
	Date   string
	Limit  int
	Offset int
}

func (s *Store) ListAppointments(ctx context.Context, f AppointmentFilter) ([]models.Appointment, int, error) {
	where := ` WHERE 1=1`
	var args []any
	if f.Status != "" {
		where += ` AND a.status = ?`
		args = append(args, f.Status)
	}
	if f.Date != "" {
		where += ` AND a.preferred_date = ?`
		args = append(args, f.Date)
	}

	var total int
	if err := s.db.QueryRowContext(ctx, s.q(`SELECT COUNT(1) FROM appointments a`+where), args...).Scan(&total); err != nil {
		return nil, 0, err
	}

	if f.Limit <= 0 || f.Limit > 200 {
		f.Limit = 50
	}
	rows, err := s.db.QueryContext(ctx, s.q(`SELECT a.id, a.name, a.phone, a.email, a.service_id, COALESCE(sv.name, ''),
			a.preferred_date, a.preferred_slot, a.message, a.status, a.created_at, a.updated_at
		FROM appointments a LEFT JOIN services sv ON sv.id = a.service_id`+where+`
		ORDER BY a.created_at DESC LIMIT ? OFFSET ?`), append(args, f.Limit, f.Offset)...)
	if err != nil {
		return nil, 0, err
	}
	defer rows.Close()
	out := []models.Appointment{}
	for rows.Next() {
		var a models.Appointment
		var sid sql.NullInt64
		if err := rows.Scan(&a.ID, &a.Name, &a.Phone, &a.Email, &sid, &a.ServiceName,
			&a.PreferredDate, &a.PreferredSlot, &a.Message, &a.Status, &a.CreatedAt, &a.UpdatedAt); err != nil {
			return nil, 0, err
		}
		if sid.Valid {
			a.ServiceID = &sid.Int64
		}
		out = append(out, a)
	}
	return out, total, rows.Err()
}

func (s *Store) UpdateAppointmentStatus(ctx context.Context, id int64, status models.AppointmentStatus) error {
	res, err := s.db.ExecContext(ctx, s.q(`UPDATE appointments SET status = ?, updated_at = ? WHERE id = ?`),
		status, time.Now().UTC(), id)
	if err != nil {
		return err
	}
	if n, _ := res.RowsAffected(); n == 0 {
		return ErrNotFound
	}
	return nil
}

type AppointmentStats struct {
	Total     int `json:"total"`
	Pending   int `json:"pending"`
	Confirmed int `json:"confirmed"`
	Today     int `json:"today"`
}

func (s *Store) AppointmentStats(ctx context.Context, today string) (AppointmentStats, error) {
	var st AppointmentStats
	err := s.db.QueryRowContext(ctx, s.q(`SELECT
			COUNT(1),
			COALESCE(SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END), 0),
			COALESCE(SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END), 0),
			COALESCE(SUM(CASE WHEN preferred_date = ? AND status <> 'cancelled' THEN 1 ELSE 0 END), 0)
		FROM appointments`), today).Scan(&st.Total, &st.Pending, &st.Confirmed, &st.Today)
	return st, err
}

// ---------- contact messages ----------

func (s *Store) CreateContactMessage(ctx context.Context, m *models.ContactMessage) error {
	m.CreatedAt = time.Now().UTC()
	return s.db.QueryRowContext(ctx, s.q(`INSERT INTO contact_messages
		(name, phone, email, subject, message, is_read, created_at)
		VALUES (?, ?, ?, ?, ?, ?, ?) RETURNING id`),
		m.Name, m.Phone, m.Email, m.Subject, m.Message, false, m.CreatedAt,
	).Scan(&m.ID)
}

func (s *Store) ListContactMessages(ctx context.Context, limit int) ([]models.ContactMessage, error) {
	if limit <= 0 || limit > 200 {
		limit = 50
	}
	rows, err := s.db.QueryContext(ctx, s.q(`SELECT id, name, phone, email, subject, message, is_read, created_at
		FROM contact_messages ORDER BY created_at DESC LIMIT ?`), limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []models.ContactMessage{}
	for rows.Next() {
		var m models.ContactMessage
		if err := rows.Scan(&m.ID, &m.Name, &m.Phone, &m.Email, &m.Subject, &m.Message, &m.IsRead, &m.CreatedAt); err != nil {
			return nil, err
		}
		out = append(out, m)
	}
	return out, rows.Err()
}

func (s *Store) MarkMessageRead(ctx context.Context, id int64) error {
	res, err := s.db.ExecContext(ctx, s.q(`UPDATE contact_messages SET is_read = ? WHERE id = ?`), true, id)
	if err != nil {
		return err
	}
	if n, _ := res.RowsAffected(); n == 0 {
		return ErrNotFound
	}
	return nil
}

package api

import (
	"errors"
	"net/http"
	"net/mail"
	"regexp"
	"slices"
	"strconv"
	"strings"
	"time"
	"unicode/utf8"

	"github.com/mdoadc/backend/internal/models"
	"github.com/mdoadc/backend/internal/seed"
	"github.com/mdoadc/backend/internal/store"
)

// Bangladeshi mobile numbers: 01XXXXXXXXX, optionally prefixed by +88 / 88.
var bdPhone = regexp.MustCompile(`^(?:\+?88)?01[3-9]\d{8}$`)

func normalizePhone(p string) string {
	return strings.NewReplacer(" ", "", "-", "", "(", "", ")", "").Replace(strings.TrimSpace(p))
}

func (s *Server) today() time.Time {
	now := time.Now().In(s.loc)
	return time.Date(now.Year(), now.Month(), now.Day(), 0, 0, 0, 0, s.loc)
}

// ---------- public ----------

func (s *Server) health(w http.ResponseWriter, r *http.Request) {
	if err := s.store.Ping(r.Context()); err != nil {
		writeError(w, http.StatusServiceUnavailable, "database unavailable")
		return
	}
	writeJSON(w, http.StatusOK, map[string]string{"status": "ok"})
}

func (s *Server) getClinic(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, seed.Clinic)
}

func (s *Server) listServices(w http.ResponseWriter, r *http.Request) {
	list, err := s.store.ListServices(r.Context(), r.URL.Query().Get("featured") == "true")
	if err != nil {
		serverError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, list)
}

func (s *Server) getService(w http.ResponseWriter, r *http.Request) {
	v, err := s.store.GetServiceBySlug(r.Context(), r.PathValue("slug"))
	if errors.Is(err, store.ErrNotFound) {
		writeError(w, http.StatusNotFound, "service not found")
		return
	}
	if err != nil {
		serverError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, v)
}

func (s *Server) listSlots(w http.ResponseWriter, r *http.Request) {
	writeJSON(w, http.StatusOK, map[string]any{
		"slots":   seed.Slots(),
		"today":   s.today().Format(time.DateOnly),
		"maxDays": 60,
	})
}

type appointmentInput struct {
	Name          string `json:"name"`
	Phone         string `json:"phone"`
	Email         string `json:"email"`
	ServiceID     *int64 `json:"serviceId"`
	PreferredDate string `json:"preferredDate"`
	PreferredSlot string `json:"preferredSlot"`
	Message       string `json:"message"`
}

func (s *Server) createAppointment(w http.ResponseWriter, r *http.Request) {
	var in appointmentInput
	if !decodeJSON(w, r, &in) {
		return
	}
	in.Name = strings.TrimSpace(in.Name)
	in.Phone = normalizePhone(in.Phone)
	in.Email = strings.TrimSpace(in.Email)
	in.Message = strings.TrimSpace(in.Message)

	errs := map[string]string{}
	if n := utf8.RuneCountInString(in.Name); n < 2 || n > 80 {
		errs["name"] = "Please enter your full name."
	}
	if !bdPhone.MatchString(in.Phone) {
		errs["phone"] = "Enter a valid Bangladeshi mobile number, e.g. 01712345678."
	}
	if in.Email != "" {
		if _, err := mail.ParseAddress(in.Email); err != nil {
			errs["email"] = "Enter a valid email address."
		}
	}
	if utf8.RuneCountInString(in.Message) > 1000 {
		errs["message"] = "Message is too long (max 1000 characters)."
	}
	d, err := time.ParseInLocation(time.DateOnly, in.PreferredDate, s.loc)
	today := s.today()
	switch {
	case err != nil:
		errs["preferredDate"] = "Choose a date."
	case d.Before(today):
		errs["preferredDate"] = "Date can't be in the past."
	case d.After(today.AddDate(0, 0, 60)):
		errs["preferredDate"] = "Bookings open up to 60 days ahead."
	}
	if !slices.Contains(seed.Slots(), in.PreferredSlot) {
		errs["preferredSlot"] = "Choose a time within consulting hours."
	} else if err == nil && d.Equal(today) {
		slot, _ := time.ParseInLocation("2006-01-02 03:04 PM", in.PreferredDate+" "+in.PreferredSlot, s.loc)
		if slot.Before(time.Now().In(s.loc)) {
			errs["preferredSlot"] = "That time has already passed today."
		}
	}
	if in.ServiceID != nil {
		ok, err := s.store.ServiceExists(r.Context(), *in.ServiceID)
		if err != nil {
			serverError(w, err)
			return
		}
		if !ok {
			errs["serviceId"] = "Unknown service."
		}
	}
	if len(errs) > 0 {
		writeValidation(w, errs)
		return
	}

	a := models.Appointment{
		Name: in.Name, Phone: in.Phone, Email: in.Email, ServiceID: in.ServiceID,
		PreferredDate: in.PreferredDate, PreferredSlot: in.PreferredSlot, Message: in.Message,
	}
	if err := s.store.CreateAppointment(r.Context(), &a); err != nil {
		serverError(w, err)
		return
	}
	writeJSON(w, http.StatusCreated, a)
}

type contactInput struct {
	Name    string `json:"name"`
	Phone   string `json:"phone"`
	Email   string `json:"email"`
	Subject string `json:"subject"`
	Message string `json:"message"`
}

func (s *Server) createContact(w http.ResponseWriter, r *http.Request) {
	var in contactInput
	if !decodeJSON(w, r, &in) {
		return
	}
	in.Name = strings.TrimSpace(in.Name)
	in.Phone = normalizePhone(in.Phone)
	in.Email = strings.TrimSpace(in.Email)
	in.Subject = strings.TrimSpace(in.Subject)
	in.Message = strings.TrimSpace(in.Message)

	errs := map[string]string{}
	if n := utf8.RuneCountInString(in.Name); n < 2 || n > 80 {
		errs["name"] = "Please enter your name."
	}
	if in.Phone == "" && in.Email == "" {
		errs["phone"] = "Give us a phone number or email so we can reply."
	}
	if in.Phone != "" && !bdPhone.MatchString(in.Phone) {
		errs["phone"] = "Enter a valid Bangladeshi mobile number."
	}
	if in.Email != "" {
		if _, err := mail.ParseAddress(in.Email); err != nil {
			errs["email"] = "Enter a valid email address."
		}
	}
	if utf8.RuneCountInString(in.Subject) > 120 {
		errs["subject"] = "Subject is too long."
	}
	if n := utf8.RuneCountInString(in.Message); n < 5 || n > 2000 {
		errs["message"] = "Please write a message (5–2000 characters)."
	}
	if len(errs) > 0 {
		writeValidation(w, errs)
		return
	}
	m := models.ContactMessage{Name: in.Name, Phone: in.Phone, Email: in.Email, Subject: in.Subject, Message: in.Message}
	if err := s.store.CreateContactMessage(r.Context(), &m); err != nil {
		serverError(w, err)
		return
	}
	writeJSON(w, http.StatusCreated, map[string]any{"id": m.ID, "createdAt": m.CreatedAt})
}

// ---------- admin ----------

func (s *Server) adminStats(w http.ResponseWriter, r *http.Request) {
	st, err := s.store.AppointmentStats(r.Context(), s.today().Format(time.DateOnly))
	if err != nil {
		serverError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, st)
}

func (s *Server) adminListAppointments(w http.ResponseWriter, r *http.Request) {
	q := r.URL.Query()
	limit, _ := strconv.Atoi(q.Get("limit"))
	offset, _ := strconv.Atoi(q.Get("offset"))
	list, total, err := s.store.ListAppointments(r.Context(), store.AppointmentFilter{
		Status: q.Get("status"), Date: q.Get("date"), Limit: limit, Offset: offset,
	})
	if err != nil {
		serverError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"items": list, "total": total})
}

func (s *Server) adminUpdateAppointment(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid id")
		return
	}
	var in struct {
		Status models.AppointmentStatus `json:"status"`
	}
	if !decodeJSON(w, r, &in) {
		return
	}
	if !in.Status.Valid() {
		writeValidation(w, map[string]string{"status": "Status must be pending, confirmed, completed or cancelled."})
		return
	}
	if err := s.store.UpdateAppointmentStatus(r.Context(), id, in.Status); errors.Is(err, store.ErrNotFound) {
		writeError(w, http.StatusNotFound, "appointment not found")
		return
	} else if err != nil {
		serverError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"id": id, "status": in.Status})
}

func (s *Server) adminListMessages(w http.ResponseWriter, r *http.Request) {
	limit, _ := strconv.Atoi(r.URL.Query().Get("limit"))
	list, err := s.store.ListContactMessages(r.Context(), limit)
	if err != nil {
		serverError(w, err)
		return
	}
	writeJSON(w, http.StatusOK, list)
}

func (s *Server) adminMarkMessageRead(w http.ResponseWriter, r *http.Request) {
	id, err := strconv.ParseInt(r.PathValue("id"), 10, 64)
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid id")
		return
	}
	if err := s.store.MarkMessageRead(r.Context(), id); errors.Is(err, store.ErrNotFound) {
		writeError(w, http.StatusNotFound, "message not found")
		return
	} else if err != nil {
		serverError(w, err)
		return
	}
	w.WriteHeader(http.StatusNoContent)
}

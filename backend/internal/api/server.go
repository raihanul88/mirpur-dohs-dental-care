// Package api wires HTTP routes, middleware and handlers.
package api

import (
	"net/http"
	"time"

	"github.com/mdoadc/backend/internal/config"
	"github.com/mdoadc/backend/internal/store"
)

type Server struct {
	cfg   config.Config
	store *store.Store
	loc   *time.Location
}

func New(cfg config.Config, st *store.Store) *Server {
	loc, err := time.LoadLocation("Asia/Dhaka")
	if err != nil {
		loc = time.FixedZone("BST", 6*60*60)
	}
	return &Server{cfg: cfg, store: st, loc: loc}
}

func (s *Server) Handler() http.Handler {
	mux := http.NewServeMux()
	writes := newRateLimiter(10, 10*time.Minute)

	// Public
	mux.HandleFunc("GET /api/health", s.health)
	mux.HandleFunc("GET /api/clinic", s.getClinic)
	mux.HandleFunc("GET /api/services", s.listServices)
	mux.HandleFunc("GET /api/services/{slug}", s.getService)
	mux.HandleFunc("GET /api/slots", s.listSlots)
	mux.HandleFunc("POST /api/appointments", writes.wrap(s.createAppointment))
	mux.HandleFunc("POST /api/contact", writes.wrap(s.createContact))

	// Admin (Bearer ADMIN_TOKEN)
	admin := func(h http.HandlerFunc) http.HandlerFunc { return requireAdmin(s.cfg.AdminToken, h) }
	mux.HandleFunc("GET /api/admin/stats", admin(s.adminStats))
	mux.HandleFunc("GET /api/admin/appointments", admin(s.adminListAppointments))
	mux.HandleFunc("PATCH /api/admin/appointments/{id}", admin(s.adminUpdateAppointment))
	mux.HandleFunc("GET /api/admin/messages", admin(s.adminListMessages))
	mux.HandleFunc("PATCH /api/admin/messages/{id}/read", admin(s.adminMarkMessageRead))

	mux.HandleFunc("/", func(w http.ResponseWriter, r *http.Request) {
		writeError(w, http.StatusNotFound, "not found")
	})

	var h http.Handler = mux
	h = cors(s.cfg.CORSOrigins)(h)
	h = securityHeaders(h)
	h = logRequests(h)
	h = recoverPanics(h)
	return h
}

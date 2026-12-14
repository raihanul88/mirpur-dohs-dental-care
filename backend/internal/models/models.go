// Package models holds the domain types shared by the store and HTTP layers.
package models

import "time"

type Service struct {
	ID               int64  `json:"id"`
	Slug             string `json:"slug"`
	Name             string `json:"name"`
	ShortDescription string `json:"shortDescription"`
	Description      string `json:"description"`
	Icon             string `json:"icon"`
	DurationMinutes  int    `json:"durationMinutes"`
	Featured         bool   `json:"featured"`
	SortOrder        int    `json:"sortOrder"`
}

type AppointmentStatus string

const (
	StatusPending   AppointmentStatus = "pending"
	StatusConfirmed AppointmentStatus = "confirmed"
	StatusCompleted AppointmentStatus = "completed"
	StatusCancelled AppointmentStatus = "cancelled"
)

func (s AppointmentStatus) Valid() bool {
	switch s {
	case StatusPending, StatusConfirmed, StatusCompleted, StatusCancelled:
		return true
	}
	return false
}

type Appointment struct {
	ID            int64             `json:"id"`
	Name          string            `json:"name"`
	Phone         string            `json:"phone"`
	Email         string            `json:"email"`
	ServiceID     *int64            `json:"serviceId"`
	ServiceName   string            `json:"serviceName,omitempty"`
	PreferredDate string            `json:"preferredDate"` // YYYY-MM-DD
	PreferredSlot string            `json:"preferredSlot"` // e.g. "04:30 PM"
	Message       string            `json:"message"`
	Status        AppointmentStatus `json:"status"`
	CreatedAt     time.Time         `json:"createdAt"`
	UpdatedAt     time.Time         `json:"updatedAt"`
}

type ContactMessage struct {
	ID        int64     `json:"id"`
	Name      string    `json:"name"`
	Phone     string    `json:"phone"`
	Email     string    `json:"email"`
	Subject   string    `json:"subject"`
	Message   string    `json:"message"`
	IsRead    bool      `json:"isRead"`
	CreatedAt time.Time `json:"createdAt"`
}

// Clinic is static business information served to the frontend.
type Clinic struct {
	Name          string         `json:"name"`
	Tagline       string         `json:"tagline"`
	Address       string         `json:"address"`
	Phone         string         `json:"phone"`
	PhoneIntl     string         `json:"phoneIntl"`
	WhatsApp      string         `json:"whatsapp"`
	Email         string         `json:"email"`
	Facebook      string         `json:"facebook"`
	MapQuery      string         `json:"mapQuery"`
	Followers     string         `json:"followers"`
	RecommendRate int            `json:"recommendRate"`
	ReviewCount   int            `json:"reviewCount"`
	Hours         []HoursSession `json:"hours"`
	HoursNote     string         `json:"hoursNote"`
}

type HoursSession struct {
	Label string `json:"label"`
	Open  string `json:"open"`  // 24h "HH:MM"
	Close string `json:"close"` // 24h "HH:MM"
}

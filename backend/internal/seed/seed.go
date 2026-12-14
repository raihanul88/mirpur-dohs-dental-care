// Package seed holds the clinic's static info and the initial service list.
package seed

import (
	"context"
	"time"

	"github.com/mdoadc/backend/internal/models"
	"github.com/mdoadc/backend/internal/store"
)

// Clinic details taken from the clinic's public Facebook page.
var Clinic = models.Clinic{
	Name:          "Mirpur DOHS Oral and Dental Care",
	Tagline:       "Gentle, modern dentistry for the whole family in Mirpur DOHS.",
	Address:       "House #1117, Road #09, Mirpur DOHS, Mirpur, Dhaka 1216, Bangladesh",
	Phone:         "01768-997949",
	PhoneIntl:     "+8801768997949",
	WhatsApp:      "8801768997949",
	Email:         "mdoadc@gmail.com",
	Facebook:      "https://www.facebook.com/mdoadc",
	MapQuery:      "House 1117, Road 9, Mirpur DOHS, Dhaka 1216",
	Followers:     "37K",
	RecommendRate: 100,
	ReviewCount:   65,
	Hours: []models.HoursSession{
		{Label: "Morning", Open: "11:30", Close: "13:00"},
		{Label: "Evening", Open: "16:00", Close: "22:00"},
	},
	HoursNote: "Open every day. Please call before visiting.",
}

// Slots returns 30-minute appointment start times inside consulting hours,
// formatted like "04:30 PM".
func Slots() []string {
	var out []string
	for _, h := range Clinic.Hours {
		start, _ := time.Parse("15:04", h.Open)
		end, _ := time.Parse("15:04", h.Close)
		for t := start; t.Before(end); t = t.Add(30 * time.Minute) {
			out = append(out, t.Format("03:04 PM"))
		}
	}
	return out
}

var services = []models.Service{
	{Slug: "consultation-checkup", Name: "Consultation & Check-up", Icon: "stethoscope", DurationMinutes: 20, Featured: true,
		ShortDescription: "A thorough oral exam and a clear treatment plan.",
		Description:      "Your visit starts with a detailed examination of teeth, gums and bite. We explain what we find in plain language, take X-rays when needed, and agree on a treatment plan and budget with you before anything begins."},
	{Slug: "scaling-polishing", Name: "Scaling & Polishing", Icon: "sparkles", DurationMinutes: 40, Featured: true,
		ShortDescription: "Remove tartar and stains for fresher, healthier gums.",
		Description:      "Professional cleaning removes hardened plaque (calculus) that brushing cannot, helping prevent gum disease and bad breath. Polishing leaves teeth smooth and bright. Recommended every six months."},
	{Slug: "root-canal-treatment", Name: "Root Canal Treatment", Icon: "tooth", DurationMinutes: 60, Featured: true,
		ShortDescription: "Save an infected tooth and relieve pain comfortably.",
		Description:      "When decay reaches the nerve, root canal treatment cleans and seals the inside of the tooth so you can keep it. Performed under local anaesthesia and usually followed by a crown to protect the tooth."},
	{Slug: "crowns-bridges", Name: "Crowns & Zirconia Bridges", Icon: "crown", DurationMinutes: 60, Featured: true,
		ShortDescription: "Natural-looking zirconia and ceramic restorations.",
		Description:      "Crowns restore broken or heavily filled teeth; bridges replace missing teeth by anchoring to neighbours. We offer metal-free zirconia and ceramic options that match the shade of your natural teeth."},
	{Slug: "dental-implants", Name: "Dental Implants", Icon: "implant", DurationMinutes: 90, Featured: true,
		ShortDescription: "Permanent, stable replacement for missing teeth.",
		Description:      "An implant is a titanium post placed in the jaw that acts as a new root, topped with a lifelike crown. It looks, feels and functions like a natural tooth and protects the surrounding bone."},
	{Slug: "orthodontics-braces", Name: "Orthodontics & Braces", Icon: "braces", DurationMinutes: 45, Featured: true,
		ShortDescription: "Straighten teeth and correct your bite.",
		Description:      "Metal, ceramic and clear-aligner options to straighten crowded or spaced teeth and correct bite problems for children, teens and adults."},
	{Slug: "fillings", Name: "Tooth-coloured Fillings", Icon: "shield", DurationMinutes: 30,
		ShortDescription: "Repair cavities with invisible composite fillings.",
		Description:      "We remove decay and rebuild the tooth with composite resin that bonds to the tooth and matches its colour, so the repair is strong and practically invisible."},
	{Slug: "tooth-extraction", Name: "Tooth Extraction", Icon: "extraction", DurationMinutes: 30,
		ShortDescription: "Gentle extractions, including wisdom teeth.",
		Description:      "When a tooth cannot be saved, or a wisdom tooth is impacted, we remove it gently under local anaesthesia and give you clear after-care instructions for quick healing."},
	{Slug: "teeth-whitening", Name: "Teeth Whitening", Icon: "smile", DurationMinutes: 60,
		ShortDescription: "Brighten your smile safely in a single visit.",
		Description:      "Professional whitening lifts stains from tea, coffee and ageing, safely and evenly, for a noticeably brighter smile."},
	{Slug: "kids-dentistry", Name: "Kids Dentistry", Icon: "baby", DurationMinutes: 30,
		ShortDescription: "Friendly care that keeps little smiles healthy.",
		Description:      "Check-ups, fluoride, fissure sealants and gentle treatment for children in a calm, friendly setting that helps them build good habits early."},
	{Slug: "dentures", Name: "Dentures", Icon: "denture", DurationMinutes: 45,
		ShortDescription: "Comfortable full and partial dentures.",
		Description:      "Custom-made full or partial dentures, including flexible options, designed for comfort, a natural look and confident chewing."},
	{Slug: "gum-treatment", Name: "Gum Treatment", Icon: "heart", DurationMinutes: 45,
		ShortDescription: "Treat bleeding gums and periodontal disease.",
		Description:      "Deep cleaning and periodontal care to treat bleeding, swollen or receding gums and stop gum disease from progressing."},
}

// Run inserts the service list when the table is empty.
func Run(ctx context.Context, st *store.Store) error {
	n, err := st.CountServices(ctx)
	if err != nil || n > 0 {
		return err
	}
	for i, s := range services {
		s.SortOrder = i
		if _, err := st.CreateService(ctx, s); err != nil {
			return err
		}
	}
	return nil
}

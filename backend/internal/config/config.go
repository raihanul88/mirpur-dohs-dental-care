// Package config loads runtime configuration from environment variables.
package config

import (
	"bufio"
	"os"
	"strings"
)

type Config struct {
	Addr        string   // HTTP listen address; ADDR, else ":"+PORT, else ":8090"
	DBDriver    string   // "sqlite" (now) or "postgres" (later)
	DatabaseURL string   // sqlite file path or postgres DSN
	AdminToken  string   // bearer token for /api/admin/*
	CORSOrigins []string // allowed browser origins
	Env         string   // "development" | "production"
}

// Load reads a local .env file (if present) and then the process environment.
func Load() Config {
	loadDotEnv(".env")
	return Config{
		Addr:        get("ADDR", ":"+get("PORT", "8090")),
		DBDriver:    get("DB_DRIVER", "sqlite"),
		DatabaseURL: get("DATABASE_URL", "data/mdoadc.db"),
		AdminToken:  get("ADMIN_TOKEN", "change-me-admin-token"),
		CORSOrigins: split(get("CORS_ORIGINS", "http://localhost:3000")),
		Env:         get("APP_ENV", "development"),
	}
}

func get(key, def string) string {
	if v, ok := os.LookupEnv(key); ok && v != "" {
		return v
	}
	return def
}

func split(s string) []string {
	var out []string
	for _, p := range strings.Split(s, ",") {
		if p = strings.TrimSpace(p); p != "" {
			out = append(out, p)
		}
	}
	return out
}

// loadDotEnv sets variables from a simple KEY=VALUE file without overriding
// variables already present in the environment.
func loadDotEnv(path string) {
	f, err := os.Open(path)
	if err != nil {
		return
	}
	defer f.Close()
	sc := bufio.NewScanner(f)
	for sc.Scan() {
		line := strings.TrimSpace(sc.Text())
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		k, v, ok := strings.Cut(line, "=")
		if !ok {
			continue
		}
		k = strings.TrimSpace(k)
		v = strings.Trim(strings.TrimSpace(v), `"'`)
		if _, exists := os.LookupEnv(k); !exists {
			os.Setenv(k, v)
		}
	}
}

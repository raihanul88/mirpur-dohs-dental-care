// Package db opens the database and applies embedded migrations.
//
// SQLite is used today. To move to PostgreSQL:
//  1. add a driver import (e.g. _ "github.com/jackc/pgx/v5/stdlib") and map
//     "postgres" -> "pgx" in driverName below,
//  2. add migrations/postgres/*.sql mirroring migrations/sqlite,
//  3. set DB_DRIVER=postgres and DATABASE_URL=postgres://...
//
// The store package writes portable SQL with "?" placeholders and rebinds
// them to $1, $2… for Postgres, so no query code needs to change.
package db

import (
	"database/sql"
	"embed"
	"fmt"
	"io/fs"
	"os"
	"path/filepath"
	"sort"
	"strings"
	"time"

	_ "modernc.org/sqlite" // pure-Go SQLite driver (no CGO)
)

//go:embed migrations
var migrationsFS embed.FS

type DB struct {
	*sql.DB
	Dialect string // "sqlite" | "postgres"
}

func Open(dialect, url string) (*DB, error) {
	var driverName, dsn string
	switch dialect {
	case "sqlite":
		if dir := filepath.Dir(url); dir != "." {
			if err := os.MkdirAll(dir, 0o755); err != nil {
				return nil, fmt.Errorf("create db dir: %w", err)
			}
		}
		driverName = "sqlite"
		dsn = "file:" + url + "?_pragma=foreign_keys(1)&_pragma=journal_mode(WAL)&_pragma=busy_timeout(5000)"
	case "postgres":
		return nil, fmt.Errorf("postgres support: register a driver in internal/db/db.go (see package docs)")
	default:
		return nil, fmt.Errorf("unknown DB_DRIVER %q", dialect)
	}

	sqlDB, err := sql.Open(driverName, dsn)
	if err != nil {
		return nil, err
	}
	if dialect == "sqlite" {
		sqlDB.SetMaxOpenConns(1) // SQLite allows one writer; avoids SQLITE_BUSY
	}
	sqlDB.SetConnMaxIdleTime(5 * time.Minute)
	if err := sqlDB.Ping(); err != nil {
		return nil, err
	}
	d := &DB{DB: sqlDB, Dialect: dialect}
	if err := d.migrate(); err != nil {
		return nil, fmt.Errorf("migrate: %w", err)
	}
	return d, nil
}

// migrate applies migrations/<dialect>/*.sql in filename order, once each.
func (d *DB) migrate() error {
	if _, err := d.Exec(`CREATE TABLE IF NOT EXISTS schema_migrations (
		version TEXT PRIMARY KEY,
		applied_at TIMESTAMP NOT NULL
	)`); err != nil {
		return err
	}
	dir := "migrations/" + d.Dialect
	entries, err := fs.ReadDir(migrationsFS, dir)
	if err != nil {
		return err
	}
	sort.Slice(entries, func(i, j int) bool { return entries[i].Name() < entries[j].Name() })

	for _, e := range entries {
		name := e.Name()
		if !strings.HasSuffix(name, ".sql") {
			continue
		}
		var exists int
		if err := d.QueryRow(d.Rebind(`SELECT COUNT(1) FROM schema_migrations WHERE version = ?`), name).Scan(&exists); err != nil {
			return err
		}
		if exists > 0 {
			continue
		}
		body, err := migrationsFS.ReadFile(dir + "/" + name)
		if err != nil {
			return err
		}
		tx, err := d.Begin()
		if err != nil {
			return err
		}
		if _, err := tx.Exec(string(body)); err != nil {
			tx.Rollback()
			return fmt.Errorf("%s: %w", name, err)
		}
		if _, err := tx.Exec(d.Rebind(`INSERT INTO schema_migrations (version, applied_at) VALUES (?, ?)`), name, time.Now().UTC()); err != nil {
			tx.Rollback()
			return err
		}
		if err := tx.Commit(); err != nil {
			return err
		}
	}
	return nil
}

// Rebind converts "?" placeholders to "$n" for PostgreSQL.
func (d *DB) Rebind(q string) string {
	if d.Dialect != "postgres" {
		return q
	}
	var b strings.Builder
	n := 0
	for _, r := range q {
		if r == '?' {
			n++
			fmt.Fprintf(&b, "$%d", n)
			continue
		}
		b.WriteRune(r)
	}
	return b.String()
}

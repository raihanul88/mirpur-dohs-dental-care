CREATE TABLE services (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    slug              TEXT    NOT NULL UNIQUE,
    name              TEXT    NOT NULL,
    short_description TEXT    NOT NULL,
    description       TEXT    NOT NULL,
    icon              TEXT    NOT NULL,
    duration_minutes  INTEGER NOT NULL DEFAULT 30,
    featured          BOOLEAN NOT NULL DEFAULT 0,
    sort_order        INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE appointments (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    name           TEXT      NOT NULL,
    phone          TEXT      NOT NULL,
    email          TEXT      NOT NULL DEFAULT '',
    service_id     INTEGER   REFERENCES services(id) ON DELETE SET NULL,
    preferred_date TEXT      NOT NULL,
    preferred_slot TEXT      NOT NULL,
    message        TEXT      NOT NULL DEFAULT '',
    status         TEXT      NOT NULL DEFAULT 'pending',
    created_at     TIMESTAMP NOT NULL,
    updated_at     TIMESTAMP NOT NULL
);
CREATE INDEX idx_appointments_date   ON appointments (preferred_date);
CREATE INDEX idx_appointments_status ON appointments (status);

CREATE TABLE contact_messages (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT      NOT NULL,
    phone      TEXT      NOT NULL DEFAULT '',
    email      TEXT      NOT NULL DEFAULT '',
    subject    TEXT      NOT NULL DEFAULT '',
    message    TEXT      NOT NULL,
    is_read    BOOLEAN   NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL
);

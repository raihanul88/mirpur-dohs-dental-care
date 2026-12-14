-- PostgreSQL version of the schema, ready for the planned migration.
CREATE TABLE services (
    id                BIGSERIAL PRIMARY KEY,
    slug              TEXT    NOT NULL UNIQUE,
    name              TEXT    NOT NULL,
    short_description TEXT    NOT NULL,
    description       TEXT    NOT NULL,
    icon              TEXT    NOT NULL,
    duration_minutes  INTEGER NOT NULL DEFAULT 30,
    featured          BOOLEAN NOT NULL DEFAULT FALSE,
    sort_order        INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE appointments (
    id             BIGSERIAL PRIMARY KEY,
    name           TEXT        NOT NULL,
    phone          TEXT        NOT NULL,
    email          TEXT        NOT NULL DEFAULT '',
    service_id     BIGINT      REFERENCES services(id) ON DELETE SET NULL,
    preferred_date TEXT        NOT NULL,
    preferred_slot TEXT        NOT NULL,
    message        TEXT        NOT NULL DEFAULT '',
    status         TEXT        NOT NULL DEFAULT 'pending',
    created_at     TIMESTAMPTZ NOT NULL,
    updated_at     TIMESTAMPTZ NOT NULL
);
CREATE INDEX idx_appointments_date   ON appointments (preferred_date);
CREATE INDEX idx_appointments_status ON appointments (status);

CREATE TABLE contact_messages (
    id         BIGSERIAL PRIMARY KEY,
    name       TEXT        NOT NULL,
    phone      TEXT        NOT NULL DEFAULT '',
    email      TEXT        NOT NULL DEFAULT '',
    subject    TEXT        NOT NULL DEFAULT '',
    message    TEXT        NOT NULL,
    is_read    BOOLEAN     NOT NULL DEFAULT FALSE,
    created_at TIMESTAMPTZ NOT NULL
);

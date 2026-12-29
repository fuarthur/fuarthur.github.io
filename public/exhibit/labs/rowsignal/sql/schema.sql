PRAGMA foreign_keys = ON;

CREATE TABLE station (
    code TEXT PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    position INTEGER NOT NULL UNIQUE
) STRICT;

CREATE TABLE raw_trip (
    id INTEGER PRIMARY KEY,
    source TEXT NOT NULL,
    line INTEGER NOT NULL CHECK (line >= 2),
    trip TEXT NOT NULL CHECK (length(trip) > 0),
    origin TEXT NOT NULL,
    destination TEXT NOT NULL,
    start TEXT NOT NULL,
    end TEXT NOT NULL,
    UNIQUE (source, line)
) STRICT;

CREATE TRIGGER reject_changed_line
BEFORE INSERT ON raw_trip
WHEN EXISTS (
    SELECT 1 FROM raw_trip
    WHERE source = NEW.source AND line = NEW.line
      AND (id, trip, origin, destination, start, end) IS NOT
          (NEW.id, NEW.trip, NEW.origin, NEW.destination, NEW.start, NEW.end)
)
BEGIN
    SELECT RAISE(ABORT, 'An existing source line changed.');
END;

CREATE TABLE evidence (
    source TEXT NOT NULL,
    line INTEGER NOT NULL CHECK (line >= 2),
    trip TEXT NOT NULL,
    field TEXT NOT NULL CHECK (field IN ('origin', 'destination', 'start', 'end')),
    observed TEXT NOT NULL,
    value TEXT NOT NULL,
    detail TEXT NOT NULL,
    PRIMARY KEY (source, line)
) STRICT;

CREATE TABLE correction (
    id INTEGER PRIMARY KEY REFERENCES raw_trip(id)
) STRICT;

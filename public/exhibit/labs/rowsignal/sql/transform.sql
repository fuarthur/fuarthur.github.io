CREATE VIEW offered_fix AS
SELECT r.id, e.field, e.value, e.detail
FROM raw_trip AS r
JOIN evidence AS e USING (source, line, trip)
WHERE e.observed = CASE e.field
    WHEN 'origin' THEN r.origin
    WHEN 'destination' THEN r.destination
    WHEN 'start' THEN r.start
    WHEN 'end' THEN r.end
END;

CREATE VIEW effective_trip AS
SELECT r.id, r.source, r.line, r.trip,
       CASE WHEN e.field = 'origin' THEN e.value ELSE r.origin END AS origin,
       CASE WHEN e.field = 'destination' THEN e.value ELSE r.destination END AS destination,
       CASE WHEN e.field = 'start' THEN e.value ELSE r.start END AS start,
       CASE WHEN e.field = 'end' THEN e.value ELSE r.end END AS end,
       c.id IS NOT NULL AS corrected
FROM raw_trip AS r
LEFT JOIN correction AS c ON c.id = r.id
LEFT JOIN offered_fix AS e ON e.id = c.id;

CREATE VIEW checked_trip AS
WITH timed AS (
    SELECT *,
           CASE
             WHEN start GLOB '[0-2][0-9]:[0-5][0-9]' AND start < '24:00'
              AND end GLOB '[0-2][0-9]:[0-5][0-9]' AND end < '24:00'
             THEN (unixepoch(end) - unixepoch(start)) / 60
           END AS elapsed
    FROM effective_trip
)
SELECT *, CASE WHEN elapsed > 0 THEN elapsed END AS minutes,
       CASE
         WHEN origin NOT IN (SELECT code FROM station) THEN 'UNKNOWN_ORIGIN'
         WHEN destination NOT IN (SELECT code FROM station) THEN 'UNKNOWN_DESTINATION'
         WHEN elapsed IS NULL THEN 'INVALID_TIME'
         WHEN elapsed <= 0 THEN 'INVALID_DURATION'
         ELSE ''
       END AS issue
FROM timed;

CREATE VIEW decision AS
WITH canonical AS (
    SELECT trip, min(id) AS first_id
    FROM checked_trip
    WHERE issue = ''
    GROUP BY trip
), classified AS (
    SELECT t.*,
           CASE
             WHEN t.issue <> '' THEN t.issue
             WHEN t.id = c.first_id THEN ''
             WHEN (t.origin, t.destination, t.start, t.end)
                = (f.origin, f.destination, f.start, f.end)
             THEN 'DUPLICATE_TRIP'
             ELSE 'TRIP_CONFLICT'
           END AS code,
           c.first_id
    FROM checked_trip AS t
    LEFT JOIN canonical AS c ON c.trip = t.trip
    LEFT JOIN checked_trip AS f ON f.id = c.first_id
)
SELECT id, source, line, trip, origin, destination, start, end, minutes, corrected, code,
       CASE code
         WHEN '' THEN 'accepted'
         WHEN 'DUPLICATE_TRIP' THEN 'duplicate'
         ELSE 'quarantine'
       END AS status,
       CASE WHEN code = 'DUPLICATE_TRIP' THEN first_id END AS duplicateOf,
       CASE code
         WHEN 'UNKNOWN_ORIGIN' THEN 'No dock matches ' || origin || '.'
         WHEN 'UNKNOWN_DESTINATION' THEN 'No dock matches ' || destination || '.'
         WHEN 'INVALID_TIME' THEN 'Use a valid time in HH:MM format.'
         WHEN 'INVALID_DURATION' THEN 'End time must be after departure.'
         WHEN 'DUPLICATE_TRIP' THEN 'Trip already counted in row ' || first_id || '.'
         WHEN 'TRIP_CONFLICT' THEN 'Trip details differ from row ' || first_id || '.'
         ELSE ''
       END AS reason
FROM classified;

CREATE VIEW by_station AS
SELECT s.code AS id, s.name, count(d.id) AS accepted, coalesce(sum(d.minutes), 0) AS minutes
FROM station AS s
LEFT JOIN decision AS d ON d.origin = s.code AND d.status = 'accepted'
GROUP BY s.code, s.name, s.position
ORDER BY s.position;

CREATE VIEW totals AS
SELECT count(*) AS rows,
       count(*) FILTER (WHERE status = 'accepted') AS accepted,
       count(*) FILTER (WHERE status = 'quarantine') AS quarantine,
       count(*) FILTER (WHERE status = 'duplicate') AS duplicate,
       coalesce(sum(minutes) FILTER (WHERE status = 'accepted'), 0) AS minutes,
       count(*) FILTER (WHERE corrected) AS corrected
FROM decision;

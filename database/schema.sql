CREATE TABLE IF NOT EXISTS public.bookings (
    id BIGSERIAL PRIMARY KEY,
    booking_date DATE NOT NULL UNIQUE,
    name VARCHAR(40) NOT NULL,
    password_hash TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT valid_name CHECK (char_length(btrim(name)) BETWEEN 1 AND 40),
    CONSTRAINT valid_booking_period CHECK (
        booking_date BETWEEN DATE '2026-08-01' AND DATE '2026-12-31'
    ),
    CONSTRAINT sunday_only CHECK (EXTRACT(DOW FROM booking_date) = 0)
);

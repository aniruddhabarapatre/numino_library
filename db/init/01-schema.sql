-- Enable UUID generator
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

------------------------------------------------------------
-- MEMBERS TABLE
------------------------------------------------------------
CREATE TABLE members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  full_name text NOT NULL,
  email text UNIQUE,
  phone text,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

------------------------------------------------------------
-- BOOKS TABLE
------------------------------------------------------------
CREATE TABLE books (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  isbn text UNIQUE,
  genre text,
  publisher text,
  total_copies int NOT NULL DEFAULT 0 CHECK (total_copies >= 0),
  available_copies int NOT NULL DEFAULT 0 CHECK (
    available_copies >= 0 AND available_copies <= total_copies
  ),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

------------------------------------------------------------
-- BORROWING RECORDS TABLE
------------------------------------------------------------
CREATE TABLE borrowing_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  member_id uuid NOT NULL REFERENCES members(id) ON DELETE CASCADE,
  book_id uuid NOT NULL REFERENCES books(id) ON DELETE CASCADE,
  borrowed_at timestamptz NOT NULL DEFAULT now(),
  due_at timestamptz NOT NULL,
  returned_at timestamptz,
  status text NOT NULL DEFAULT 'borrowed',  -- borrowed | returned | overdue
  fine_amount numeric(10,2) DEFAULT 0.00,
  notes text,
  created_at timestamptz NOT NULL DEFAULT now()
);

------------------------------------------------------------
-- INDEXES
------------------------------------------------------------

-- Loans currently active per member
CREATE INDEX idx_borrow_member_active
ON borrowing_records(member_id)
WHERE returned_at IS NULL;

-- Loans currently active per book
CREATE INDEX idx_borrow_book_active
ON borrowing_records(book_id)
WHERE returned_at IS NULL;

-- Overdue lookup optimization
CREATE INDEX idx_borrow_due_at
ON borrowing_records(due_at)
WHERE returned_at IS NULL;

------------------------------------------------------------
-- UPDATED_AT TRIGGERS (OPTIONAL BUT CLEAN)
------------------------------------------------------------

CREATE OR REPLACE FUNCTION trigger_set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER members_set_updated_at
BEFORE UPDATE ON members
FOR EACH ROW EXECUTE PROCEDURE trigger_set_updated_at();

CREATE TRIGGER books_set_updated_at
BEFORE UPDATE ON books
FOR EACH ROW EXECUTE PROCEDURE trigger_set_updated_at();

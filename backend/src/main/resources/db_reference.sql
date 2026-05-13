-- ============================================================
--  Library DB - Table Reference & Sample Data
--  Spring Boot (ddl-auto=update) creates these automatically.
--  Run this ONLY to insert sample test data.
-- ============================================================

USE library_db;

-- ── 1. BOOKS ─────────────────────────────────────────────────
-- Created automatically by Hibernate from Book.java
-- Columns: id (PK), isbn, title, author, price, copy_no (UNIQUE), status, created_at

-- Sample books (insert via Postman POST /api/borrow/add-book, or directly):
INSERT INTO books (isbn, title, author, price, copy_no, status, created_at) VALUES
('978-0-13-235088-4', 'Clean Code',              'Robert C. Martin', 2500.00, 'C001', 'AVAILABLE', NOW()),
('978-0-13-468599-1', 'The Pragmatic Programmer', 'David Thomas',     2200.00, 'C002', 'AVAILABLE', NOW()),
('978-0-13-110362-7', 'The C Programming Language','Brian Kernighan',  1800.00, 'C003', 'AVAILABLE', NOW());

-- ── 2. BORROW_RECORDS ────────────────────────────────────────
-- Created automatically by Hibernate from BorrowRecord.java
-- Columns:
--   id            BIGINT PK AUTO_INCREMENT
--   user_id       BIGINT FK → users(id)
--   book_id       BIGINT FK → books(id)
--   borrow_date   DATE NOT NULL
--   due_date      DATE NOT NULL
--   return_date   DATE (nullable, set on return)
--   borrow_status VARCHAR (BORROWED | OVERDUE | RETURNED)
--   overdue_days  BIGINT NOT NULL DEFAULT 0   ← updated daily by scheduler
--   overdue_amount DOUBLE NOT NULL DEFAULT 0  ← overdue_days * 100, capped at book price
--   created_at    DATETIME

-- Sample: assign book 1 to user 1 with a past due date (already overdue)
-- Use Postman POST /api/borrow/assign instead, but for direct SQL:
INSERT INTO borrow_records (user_id, book_id, borrow_date, due_date, borrow_status, overdue_days, overdue_amount, created_at)
VALUES (1, 1, '2025-06-01', '2025-06-15', 'OVERDUE', 5, 500.00, NOW());

-- ── 3. FINES ─────────────────────────────────────────────────
-- Created automatically by Hibernate from Fine.java
-- Columns:
--   id               BIGINT PK AUTO_INCREMENT   ← student's fine ID (primary key)
--   user_id          BIGINT FK → users(id)       ← student linked by their user ID
--   borrow_record_id BIGINT FK → borrow_records(id)
--   book_id          BIGINT FK → books(id)
--   fine_type        VARCHAR (OVERDUE | MANUAL)
--   amount           DOUBLE NOT NULL
--   reason           VARCHAR
--   note             TEXT
--   fine_status      VARCHAR (PENDING | PAID | WAIVED)
--   created_at       DATETIME
--   updated_at       DATETIME

-- Students start with NO fines. Fines are created automatically when:
--   - Librarian calls POST /api/fines/admin/return (book return at desk)
--   - Daily scheduler marks records OVERDUE (fine created on return)

-- ── USEFUL QUERIES ───────────────────────────────────────────

-- View all students and their pending fines:
SELECT u.id, u.first_name, u.last_name, u.email,
       f.id AS fine_id, f.amount, f.fine_status,
       br.borrow_date, br.due_date, br.overdue_days, br.overdue_amount
FROM users u
LEFT JOIN fines f ON f.user_id = u.id AND f.fine_status = 'PENDING'
LEFT JOIN borrow_records br ON br.id = f.borrow_record_id
ORDER BY u.id;

-- View all active (not returned) borrow records with overdue info:
SELECT br.id, u.first_name, u.last_name, u.email,
       b.title, b.isbn, br.borrow_date, br.due_date,
       br.borrow_status, br.overdue_days, br.overdue_amount
FROM borrow_records br
JOIN users u ON u.id = br.user_id
JOIN books b ON b.id = br.book_id
WHERE br.borrow_status IN ('BORROWED', 'OVERDUE')
ORDER BY br.due_date;

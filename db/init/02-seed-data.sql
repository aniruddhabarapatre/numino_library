-- ==========================================
-- SEED DATA FOR LIBRARY SYSTEM
-- ==========================================

-- Ensure pgcrypto is available for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

------------------------------------------------------------
-- MEMBERS
------------------------------------------------------------
INSERT INTO members (id, full_name, email, phone, is_active)
VALUES
    (gen_random_uuid(), 'Naruto Uzumaki', 'naruto.uzumaki@konoha.com', '+91-9876543210', true),
    (gen_random_uuid(), 'Kakashi Hatake', 'kakashi.hatake@konoha.com', '+91-9823456701', true),
    (gen_random_uuid(), 'Hinata Hyuga', 'hinata.hyuga@konoha.com', '+91-9988776655', true),
    (gen_random_uuid(), 'Temari Nara', 'temari.nara@suna.com', '+91-9933445566', true),
    (gen_random_uuid(), 'Zabuza Momochi', 'zabuza.momochi@kiri.com', '+91-9001122334', true);

------------------------------------------------------------
-- BOOKS
------------------------------------------------------------
INSERT INTO books (id, title, isbn, genre, publisher, total_copies, available_copies)
VALUES
    (gen_random_uuid(), 'The Hobbit', '9780547928227', 'Fantasy', 'HarperCollins', 5, 5),
    (gen_random_uuid(), '1984', '9780451524935', 'Dystopian', 'Penguin Books', 4, 4),
    (gen_random_uuid(), 'Atomic Habits', '9780735211292', 'Self-help', 'Penguin Random House', 6, 6),
    (gen_random_uuid(), 'Sapiens', '9780099590088', 'History', 'Harvill Secker', 3, 3),
    (gen_random_uuid(), 'The Alchemist', '9780061122415', 'Fiction', 'HarperOne', 7, 7),
    (gen_random_uuid(), 'The Pragmatic Programmer', '9780201616224', 'Technology', 'Addison-Wesley', 4, 4),
    (gen_random_uuid(), 'Clean Code', '9780132350884', 'Technology', 'Prentice Hall', 5, 5),
    (gen_random_uuid(), 'Harry Potter and the Philosopher''s Stone', '9780747532743', 'Fantasy', 'Bloomsbury', 8, 8),
    (gen_random_uuid(), 'Deep Work', '9781455586691', 'Productivity', 'Grand Central Publishing', 5, 5),
    (gen_random_uuid(), 'The Psychology of Money', '9780857197689', 'Finance', 'Harriman House', 6, 6);

------------------------------------------------------------
-- CONFIRMATION MESSAGE
------------------------------------------------------------
SELECT 'Seed data inserted successfully!' AS message;

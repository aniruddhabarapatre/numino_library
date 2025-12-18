from exceptions import BookUnavailableError, LoanNotFoundError


async def borrow_book(conn, member_id, book_id, due_at):
    row = await conn.fetchrow(
        """
        UPDATE books
        SET available_copies = available_copies - 1
        WHERE id = $1 AND available_copies > 0
        RETURNING id
        """,
        book_id,
    )

    if not row:
        raise BookUnavailableError()

    loan = await conn.fetchrow(
        """
        INSERT INTO borrowing_records (member_id, book_id, due_at)
        VALUES ($1, $2, $3)
        RETURNING id
        """,
        member_id,
        book_id,
        due_at,
    )

    return loan["id"]


async def return_book(conn, loan_id):
    result = await conn.fetchrow(
        """
        WITH ret AS (
            UPDATE borrowing_records
            SET returned_at = now(), status = 'returned'
            WHERE id = $1 AND returned_at IS NULL
            RETURNING book_id
        )
        UPDATE books
        SET available_copies = available_copies + 1
        WHERE id IN (SELECT book_id FROM ret)
        RETURNING id;
        """,
        loan_id,
    )

    if not result:
        raise LoanNotFoundError()

    return True

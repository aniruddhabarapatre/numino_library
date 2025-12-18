import asyncio
import grpc
import grpc.aio
import asyncpg
import os
from datetime import datetime, timedelta

import library_pb2
import library_pb2_grpc

import logging
from logging_config import setup_logging

setup_logging()
logger = logging.getLogger(__name__)


DB_HOST = os.getenv("DB_HOST", "db")  # docker hostname
DB_PORT = os.getenv("DB_PORT", "5432")
DB_USER = os.getenv("DB_USER", "library")
DB_PASS = os.getenv("DB_PASS", "library")
DB_NAME = os.getenv("DB_NAME", "library")

DB_DSN = f"postgresql://{DB_USER}:{DB_PASS}@{DB_HOST}:{DB_PORT}/{DB_NAME}"

POOL = None


async def init_pool():
    global POOL
    while True:
        try:
            logger.info(f"Connecting to DB at {DB_DSN} ...")
            POOL = await asyncpg.create_pool(dsn=DB_DSN, min_size=1, max_size=4)
            logger.info("Connected to PostgreSQL.")
            return
        except Exception as e:
            logger.error(f"DB connection failed: {e}. Retrying...")
            await asyncio.sleep(2)


class LibraryService(library_pb2_grpc.LibraryServiceServicer):
    async def BorrowBook(self, request, context):
        logger.info(
            "BorrowBook called",
            extra={"member_id": request.member_id, "book_id": request.book_id},
        )

        async with POOL.acquire() as conn:
            try:
                due_date = datetime.utcnow() + timedelta(days=request.days or 14)

                result = await conn.fetchrow(
                    """
                    WITH dec AS (
                        UPDATE books
                        SET available_copies = available_copies - 1
                        WHERE id = $1 AND available_copies > 0
                        RETURNING id
                    )
                    INSERT INTO borrowing_records(member_id, book_id, due_at)
                    SELECT $2, $1, $3
                    FROM dec
                    RETURNING id, borrowed_at, due_at;
                    """,
                    request.book_id,
                    request.member_id,
                    due_date,
                )

                if not result:
                    return library_pb2.BorrowResponse()

                return library_pb2.BorrowResponse(
                    loan_id=str(result["id"]),
                    borrowed_at=str(result["borrowed_at"]),
                    due_at=str(result["due_at"]),
                )

            except Exception as e:
                context.set_details(str(e))
                context.set_code(grpc.StatusCode.INTERNAL)
                return library_pb2.BorrowResponse()

    async def ReturnBook(self, request, context):
        logger.info("ReturnBook called", extra={"loan_id": request.loan_id})

        async with POOL.acquire() as conn:
            try:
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
                    request.loan_id,
                )

                if not result:
                    return library_pb2.ReturnResponse(
                        status="invalid_or_already_returned"
                    )

                return library_pb2.ReturnResponse(status="returned")

            except Exception as e:
                context.set_details(str(e))
                context.set_code(grpc.StatusCode.INTERNAL)
                return library_pb2.ReturnResponse(status="error")

    async def GetActiveLoans(self, request, context):
        logger.info("GetActiveLoans called", extra={"member_id": request.member_id})

        async with POOL.acquire() as conn:
            rows = await conn.fetch(
                """
                SELECT id, book_id, borrowed_at, due_at
                FROM borrowing_records
                WHERE member_id = $1 AND returned_at IS NULL;
                """,
                request.member_id,
            )

        resp = library_pb2.LoanList()
        for r in rows:
            resp.loans.add(
                loan_id=str(r["id"]),
                book_id=str(r["book_id"]),
                borrowed_at=str(r["borrowed_at"]),
                due_at=str(r["due_at"]),
            )
        return resp

    async def ListBooks(self, request, context):
        logger.info("ListBooks called")
        async with POOL.acquire() as conn:
            rows = await conn.fetch(
                """
                SELECT id, title, genre, available_copies
                FROM books
                ORDER BY title;
                """
            )

        resp = library_pb2.BookListResponse()
        for r in rows:
            resp.books.add(
                id=str(r["id"]),
                title=r["title"],
                genre=r["genre"],
                available_copies=r["available_copies"],
            )
        return resp

    async def ListMembers(self, request, context):
        logger.info("ListMembers called")
        async with POOL.acquire() as conn:
            rows = await conn.fetch(
                "SELECT id, full_name FROM members ORDER BY full_name"
            )

        resp = library_pb2.MemberListResponse()
        for r in rows:
            resp.members.add(id=str(r["id"]), full_name=r["full_name"])
        return resp


async def serve():
    await init_pool()

    server = grpc.aio.server()
    library_pb2_grpc.add_LibraryServiceServicer_to_server(LibraryService(), server)
    server.add_insecure_port("0.0.0.0:50051")

    logger.info("gRPC server running on port 50051")
    await server.start()
    await server.wait_for_termination()


if __name__ == "__main__":
    asyncio.run(serve())

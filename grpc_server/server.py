import asyncio
import grpc
import grpc.aio
import asyncpg
import os
from datetime import datetime, timedelta, timezone

import library_pb2
import library_pb2_grpc

import logging
from logging_config import setup_logging
from exceptions import DomainError, BookUnavailableError, LoanNotFoundError
from repository import borrow_book, return_book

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

        # ---- Validation (boundary check) ----
        if not request.member_id or not request.book_id:
            context.set_code(grpc.StatusCode.INVALID_ARGUMENT)
            context.set_details("member_id and book_id are required")
            return library_pb2.BorrowResponse(
                message="member_id and book_id are required"
            )

        if request.days is not None and request.days <= 0:
            context.set_code(grpc.StatusCode.INVALID_ARGUMENT)
            context.set_details("days must be a positive integer")
            return library_pb2.BorrowResponse(message="days must be a positive integer")

        due_date = datetime.now(timezone.utc) + timedelta(days=request.days or 14)

        # ---- Business logic ----
        try:
            async with POOL.acquire() as conn:
                loan_id = await borrow_book(
                    conn,
                    request.member_id,
                    request.book_id,
                    due_date,
                )

            return library_pb2.BorrowResponse(
                loan_id=str(loan_id),
                message="Book borrowed successfully",
            )

        except BookUnavailableError:
            context.set_code(grpc.StatusCode.FAILED_PRECONDITION)
            context.set_details("No available copies for this book")
            return library_pb2.BorrowResponse(
                message="No available copies for this book"
            )

        except DomainError as e:
            context.set_code(grpc.StatusCode.INVALID_ARGUMENT)
            context.set_details(str(e))
            return library_pb2.BorrowResponse(message=str(e))

        except Exception:
            logger.exception("Unexpected error in BorrowBook")
            context.set_code(grpc.StatusCode.INTERNAL)
            context.set_details("Internal server error")
            return library_pb2.BorrowResponse(message="Internal server error")

    async def ReturnBook(self, request, context):
        logger.info("ReturnBook called", extra={"loan_id": request.loan_id})

        if not request.loan_id:
            context.set_code(grpc.StatusCode.INVALID_ARGUMENT)
            context.set_details("loan_id is required")
            return library_pb2.ReturnResponse(message="loan_id is required")

        try:
            async with POOL.acquire() as conn:
                await return_book(conn, request.loan_id)

            return library_pb2.ReturnResponse(message="Book returned successfully")

        except LoanNotFoundError:
            context.set_code(grpc.StatusCode.NOT_FOUND)
            context.set_details("Loan not found or already returned")
            return library_pb2.ReturnResponse(
                message="Loan not found or already returned"
            )

        except DomainError as e:
            context.set_code(grpc.StatusCode.INVALID_ARGUMENT)
            context.set_details(str(e))
            return library_pb2.ReturnResponse(message=str(e))

        except Exception:
            logger.exception("Unexpected error in ReturnBook")
            context.set_code(grpc.StatusCode.INTERNAL)
            context.set_details("Internal server error")
            return library_pb2.ReturnResponse(message="Internal server error")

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

import pytest
from library_pb2 import BorrowRequest
from grpc_server.server import LibraryService
from grpc_server.exceptions import BookUnavailableError


@pytest.mark.asyncio
async def test_borrow_book_missing_member_id(grpc_context):
    service = LibraryService()

    request = BorrowRequest(member_id="", book_id="some-book-id", days=7)

    response = await service.BorrowBook(request, grpc_context)

    assert response.loan_id == ""
    assert "required" in response.message.lower()


@pytest.mark.asyncio
async def test_borrow_book_no_available_copies(grpc_context, mocker):
    service = LibraryService()

    mocker.patch(
        "grpc_server.repository.borrow_book", side_effect=BookUnavailableError()
    )

    request = BorrowRequest(
        member_id="valid-member-id", book_id="valid-book-id", days=7
    )

    response = await service.BorrowBook(request, grpc_context)

    assert response.loan_id == ""
    assert "no available copies" in response.message.lower()

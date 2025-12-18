import pytest
from library_pb2 import ReturnRequest
from grpc_server.server import LibraryService
from grpc_server.exceptions import LoanNotFoundError


@pytest.mark.asyncio
async def test_return_book_missing_loan_id(grpc_context):
    service = LibraryService()

    request = ReturnRequest(loan_id="")

    response = await service.ReturnBook(request, grpc_context)

    assert "required" in response.message.lower()


@pytest.mark.asyncio
async def test_return_book_not_found(grpc_context, mocker):
    service = LibraryService()

    mocker.patch("grpc_server.repository.return_book", side_effect=LoanNotFoundError())

    request = ReturnRequest(loan_id="non-existent-loan")

    response = await service.ReturnBook(request, grpc_context)

    assert "not found" in response.message.lower()

import grpc
import library_pb2
import library_pb2_grpc

channel = grpc.insecure_channel("localhost:50051")
stub = library_pb2_grpc.LibraryServiceStub(channel)

# Insert REAL UUIDs from your DB
member_id = "445011db-68ec-418a-bc6a-28e411fa879a"
book_id = "7b8d00e0-0abb-4be1-ad84-89ca78a064da"

print("\n--- BorrowBook ---")
resp = stub.BorrowBook(
    library_pb2.BorrowRequest(member_id=member_id, book_id=book_id, days=7)
)
print(resp)

print("\n--- GetActiveLoans ---")
resp2 = stub.GetActiveLoans(library_pb2.MemberRequest(member_id=member_id))
print(resp2)

print("\n--- ReturnBook ---")
resp3 = stub.ReturnBook(library_pb2.ReturnRequest(loan_id=resp.loan_id))
print(resp3)

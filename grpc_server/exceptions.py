class DomainError(Exception):
    pass


class BookUnavailableError(DomainError):
    pass


class MemberNotFoundError(DomainError):
    pass


class LoanNotFoundError(DomainError):
    pass

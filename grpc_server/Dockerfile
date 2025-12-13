FROM python:3.12-slim AS builder

WORKDIR /app
RUN pip install uv

COPY pyproject.toml uv.lock .
RUN uv sync --frozen

COPY . .

# Generate protobuf Python files
RUN uv run python -m grpc_tools.protoc -I. --python_out=. --grpc_python_out=. library.proto

FROM python:3.12-slim
WORKDIR /app

COPY --from=builder /app/.venv ./.venv
COPY --from=builder /app ./

ENV PATH="/app/.venv/bin:$PATH"

EXPOSE 50051
CMD ["python", "server.py"]

.PHONY: test coverage lint format check

# Run tests
test:
	uv run pytest

# Run tests with coverage
coverage:
	uv run pytest --cov=app --cov-report=term-missing

# Lint
lint:
	uv run ruff check .

# Format code
format:
	uv run ruff format .

# Run all quality checks
check: lint
	uv run ty check
	uv run pytest
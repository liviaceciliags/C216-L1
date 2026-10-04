import pytest


def divide(a, b):
    if b == 0:
        raise ValueError("Cannot divide by zero")
    return a / b


@pytest.fixture
def base_url():
    return "http://localhost:8000"


def test_base_url_format(base_url):
    assert base_url.startswith("http")


def test_divide_by_zero_error():
    with pytest.raises(ValueError, match="Cannot divide by zero"):
        divide(10, 0)


@pytest.mark.parametrize(
    "a, b, expected",
    [
        (10, 2, 5),
        (9, 3, 3),
        (100, 10, 10),
    ],
)
def test_divide_parametrized(a, b, expected):
    assert divide(a, b) == expected

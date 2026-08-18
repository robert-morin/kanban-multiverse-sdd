import pytest


def pytest_addoption(parser):
    parser.addoption("--backend-url", action="store", default="http://localhost:8080")


@pytest.fixture
def base_url(request):
    return request.config.getoption("--backend-url")

import os


def get_database_url() -> str:
    database_url = os.getenv("DATABASE_URL")
    if not database_url:
        raise RuntimeError("Configure a variável de ambiente DATABASE_URL")
    return database_url

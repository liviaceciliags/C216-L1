from fastapi import Depends, HTTPException, Request
from sqlalchemy.orm import Session

from app.core.security import COOKIE_NAME, hash_token
from app.database import get_db
from app.models.user import User
from app.repositories.users import UserRepository


def current_user(request: Request, db: Session = Depends(get_db)) -> User:
    token = request.cookies.get(COOKIE_NAME)
    user = UserRepository(db).by_token(hash_token(token)) if token else None
    if not user:
        raise HTTPException(401, "Faça login para continuar.")
    return user


def require_role(*roles: str):
    def dependency(user: User = Depends(current_user)) -> User:
        if user.role not in roles:
            raise HTTPException(403, "Você não tem permissão para esta ação.")
        return user

    return dependency

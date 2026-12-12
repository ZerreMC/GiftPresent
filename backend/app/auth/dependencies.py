"""Supabase JWT authentication and transaction-scoped RLS context."""

from __future__ import annotations

import json
from collections.abc import AsyncIterator
from dataclasses import dataclass
from functools import lru_cache
from typing import Annotated
from uuid import UUID

import jwt
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from jwt import PyJWKClient
from jwt.exceptions import PyJWKClientConnectionError, PyJWTError
from psycopg import AsyncConnection
from psycopg.rows import DictRow
from starlette.concurrency import run_in_threadpool

from app.core import Settings
from app.database import get_connection

_bearer_scheme = HTTPBearer(auto_error=False)
_ALLOWED_ASYMMETRIC_ALGORITHMS = {'ES256', 'RS256', 'EdDSA'}


@dataclass(frozen=True, slots=True)
class CurrentUser:
    """Identity extracted from a verified Supabase access token."""

    id: UUID
    email: str | None


@lru_cache(maxsize=4)
def _jwks_client(jwks_url: str) -> PyJWKClient:
    """Reuse PyJWT's JWKS cache across requests."""
    return PyJWKClient(jwks_url, cache_keys=True)


def _decode_access_token(token: str) -> dict[str, object]:
    """Verify signature, issuer, audience and standard time claims."""
    if not Settings.SUPABASE_URL:
        raise RuntimeError('SUPABASE_URL is not configured')

    issuer = f'{Settings.SUPABASE_URL.rstrip("/")}/auth/v1'
    header = jwt.get_unverified_header(token)
    algorithm = header.get('alg')

    if algorithm == 'HS256' and Settings.SUPABASE_JWT_SECRET:
        signing_key: object = Settings.SUPABASE_JWT_SECRET
        algorithms = ['HS256']
    else:
        jwks_url = f'{issuer}/.well-known/jwks.json'
        signing_key_data = _jwks_client(jwks_url).get_signing_key_from_jwt(token)
        algorithm = signing_key_data.algorithm_name
        if algorithm not in _ALLOWED_ASYMMETRIC_ALGORITHMS:
            raise jwt.InvalidAlgorithmError('Unsupported Supabase JWT algorithm')
        signing_key = signing_key_data.key
        algorithms = [algorithm]

    return jwt.decode(
        token,
        signing_key,
        algorithms=algorithms,
        audience=Settings.SUPABASE_JWT_AUDIENCE,
        issuer=issuer,
        options={'require': ['exp', 'iat', 'sub', 'iss', 'aud']},
    )


async def get_current_user(
    credentials: Annotated[
        HTTPAuthorizationCredentials | None,
        Depends(_bearer_scheme),
    ],
) -> CurrentUser:
    """Authenticate a request using its Supabase Bearer access token."""
    if credentials is None or credentials.scheme.lower() != 'bearer':
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail='Bearer access token required',
            headers={'WWW-Authenticate': 'Bearer'},
        )

    if not Settings.SUPABASE_URL:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail='Supabase Auth is not configured',
        )

    try:
        claims = await run_in_threadpool(_decode_access_token, credentials.credentials)
        user_id = UUID(str(claims['sub']))
    except PyJWKClientConnectionError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail='Unable to retrieve Supabase signing keys',
        ) from exc
    except (PyJWTError, KeyError, ValueError, TypeError) as exc:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail='Invalid or expired access token',
            headers={'WWW-Authenticate': 'Bearer'},
        ) from exc
    except RuntimeError as exc:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail='Supabase Auth is not configured',
        ) from exc

    email = claims.get('email')
    return CurrentUser(id=user_id, email=str(email) if email is not None else None)


async def get_user_connection(
    user: Annotated[CurrentUser, Depends(get_current_user)],
    connection: Annotated[AsyncConnection[DictRow], Depends(get_connection)],
) -> AsyncIterator[AsyncConnection[DictRow]]:
    """Install the verified user claims and RLS role for one transaction."""
    async with connection.transaction():
        await connection.execute('SET LOCAL ROLE giftpresent_app')
        await connection.execute(
            "SELECT set_config('request.jwt.claim.sub', %s, true)",
            (str(user.id),),
        )
        claims = json.dumps(
            {
                'sub': str(user.id),
                'role': 'authenticated',
                'aud': Settings.SUPABASE_JWT_AUDIENCE,
            }
        )
        await connection.execute(
            "SELECT set_config('request.jwt.claims', %s, true)",
            (claims,),
        )
        yield connection

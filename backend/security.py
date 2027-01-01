import os

from firebase_admin import auth

from fastapi import Depends, HTTPException

from fastapi.security import HTTPBearer


security = HTTPBearer(auto_error=False)


def require_owner(credentials=Depends(security)):

    # CHECK WHETHER A TOKEN WAS PROVIDED

    if credentials is None:
        raise HTTPException(
            status_code=401,
            detail="Authentication required"
        )


    # VERIFY THE FIREBASE TOKEN

    try:

        decoded_token = auth.verify_id_token(
            credentials.credentials
        )

    except (auth.InvalidIdTokenError, ValueError):

        raise HTTPException(
            status_code=401,
            detail="Invalid or expired login token"
        )


    # READ AUTHORIZED OWNER UID

    owner_uid = os.getenv("NISARGA_OWNER_UID")

    if not owner_uid:

        raise HTTPException(
            status_code=503,
            detail="Owner configuration unavailable"
        )


    # AUTHORIZE ONLY THE SHOP OWNER

    if decoded_token["uid"] != owner_uid:

        raise HTTPException(
            status_code=403,
            detail="Access denied"
        )


    return decoded_token
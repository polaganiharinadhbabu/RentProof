from typing import Optional
from sqlalchemy.orm import Session
from app.models.notification import Notification


def create_notification(
    db: Session,
    user_id: int,
    title: str,
    message: str,
    type: str,
    link: Optional[str] = None
) -> Optional[Notification]:
    """
    Creates and saves an in-app notification for a specified user.
    """
    try:
        notification = Notification(
            user_id=user_id,
            title=title,
            message=message,
            type=type,
            link=link
        )
        db.add(notification)
        db.flush()  # Ensures notification is attached to current transaction
        return notification
    except Exception as e:
        print(f"Error creating notification: {e}")
        return None

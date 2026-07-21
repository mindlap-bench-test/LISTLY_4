from pydantic import BaseModel


class ListOut(BaseModel):
    id: int
    name: str
    is_default: bool
    created_at: str

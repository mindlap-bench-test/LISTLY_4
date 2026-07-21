from typing import Optional

from pydantic import BaseModel, Field, field_validator

PRIORITIES = {"low", "medium", "high"}


def _validate_priority(value: Optional[str]) -> Optional[str]:
    if value is not None and value not in PRIORITIES:
        raise ValueError(f"priority must be one of {sorted(PRIORITIES)}")
    return value


class ListOut(BaseModel):
    id: int
    name: str
    is_default: bool
    created_at: str
    open_task_count: int


class ListCreate(BaseModel):
    name: str = Field(min_length=1)


class ListUpdate(BaseModel):
    name: str = Field(min_length=1)


class TaskOut(BaseModel):
    id: int
    list_id: int
    title: str
    description: Optional[str] = None
    due_date: Optional[str] = None
    priority: str
    done: bool
    created_at: str
    updated_at: str
    tags: list[str] = []


class TaskCreate(BaseModel):
    list_id: int
    title: str = Field(min_length=1)
    description: Optional[str] = None
    due_date: Optional[str] = None
    priority: str = "medium"
    tags: Optional[list[str]] = None  # tag names; sets the task's tag set if provided

    @field_validator("priority")
    @classmethod
    def _check_priority(cls, value: str) -> str:
        return _validate_priority(value)


class TaskUpdate(BaseModel):
    list_id: Optional[int] = None
    title: Optional[str] = Field(default=None, min_length=1)
    description: Optional[str] = None
    due_date: Optional[str] = None
    priority: Optional[str] = None
    done: Optional[bool] = None
    tags: Optional[list[str]] = None  # tag names; replaces the task's tag set if provided

    @field_validator("priority")
    @classmethod
    def _check_priority(cls, value: Optional[str]) -> Optional[str]:
        return _validate_priority(value)


class TagOut(BaseModel):
    id: int
    name: str


class TagCreate(BaseModel):
    name: str = Field(min_length=1)

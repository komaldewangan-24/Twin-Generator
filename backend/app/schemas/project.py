from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, StringConstraints

from app.models.project import ProjectStatus


# Trimmed, 1 to 120 characters (the same limit the dashboard input uses).
ProjectName = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=120)]


class ProjectCreate(BaseModel):
    name: ProjectName


class ProjectUpdate(BaseModel):
    name: ProjectName | None = None


class ProjectResponse(BaseModel):
    id: str
    user_id: str
    name: str
    status: ProjectStatus
    error_message: str | None = None
    scan_date: datetime
    frame_count: int | None = None
    has_video: bool = False
    has_photos: bool = False
    has_preview: bool = False
    has_splat: bool = False
    has_structure: bool = False
    splat_ext: str | None = None

    model_config = {"from_attributes": True}

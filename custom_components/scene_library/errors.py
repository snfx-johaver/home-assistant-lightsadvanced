"""Typed validation failures shared by the integration's API boundaries."""


class ValidationError(ValueError):
    """A validation failure with an explicit Scene Library translation key."""

    def __init__(
        self, message: str, key: str, *, placeholders: dict[str, str] | None = None
    ) -> None:
        super().__init__(message)
        self.translation_key = key
        self.translation_placeholders = placeholders

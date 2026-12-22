"""Shared integration constants."""

DOMAIN = "scene_library"
VERSION = "0.1.40"
DAYLIGHT_SCENE = "daylight-follow"
FIXED_ARTWORK_SCENES = (
    DAYLIGHT_SCENE, "everyday-nightlight",
    "daylight-natural-light", "everyday-energize", "everyday-concentrate",
    "everyday-read", "everyday-relax",
)
DEFAULT_OPTIONS = {
    "require_admin": False,
    "max_commands_per_second": 10,
    "default_transition": 1.0,
    "use_native_effects": False,
    "resume_after_restart": True,
    "starter_set": True,
    "expose_to_assist": True,
}

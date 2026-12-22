from datetime import date
from custom_components.scene_library.catalog import Catalog, in_season, recommend


def test_catalog_is_complete_and_searches_both_languages():
    catalog = Catalog()
    catalog.load()
    assert len(catalog.scenes) == len(catalog.by_id) == 220
    assert len({scene["category"] for scene in catalog.scenes}) == 18
    assert catalog.search("noorderlicht")
    for scene in catalog.scenes:
        if scene["type"] == "palette":
            assert 3 <= len(scene["palette"]) <= 6
        assert 3 <= len(scene["image"]["query"].split()) <= 5


def test_recommendation_penalises_already_added_and_white_rooms_rank_recipes():
    catalog = Catalog()
    catalog.load()
    result = recommend(catalog.scenes, name="Kantoor", colour_lights=0, hour=10)
    assert result[0]["id"] in ("everyday-energize", "everyday-concentrate")
    assert recommend(catalog.scenes, name="Kantoor", added=[result[0]["id"]])[0] != result[0]


def test_nightlight_is_a_static_warm_white_scene_searchable_in_both_languages():
    catalog = Catalog()
    catalog.load()
    nightlight = catalog.by_id["everyday-nightlight"]
    assert catalog.search("Nightlight") == catalog.search("Nachtlicht") == [nightlight]
    assert (nightlight["type"], nightlight["brightness"], nightlight["kelvin"]) == ("white", 1, 1700)
    assert "palette" not in nightlight


def test_season_window_crosses_year():
    assert in_season("12-26/01-02", date(2026,1,1))
    assert not in_season("12-26/01-02", date(2026,6,1))

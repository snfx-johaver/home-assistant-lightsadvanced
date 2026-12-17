import random
import pytest
from custom_components.scene_library.runners.effects import NAMES,sample


@pytest.mark.parametrize("effect", sorted(NAMES))
def test_effects_have_bounded_samples_and_positive_intervals(effect):
    rng = random.Random(42)
    for speed in range(1,6):
        for seconds in range(100):
            intent,interval = sample(effect,seconds,phase=7,rng=rng,speed=speed,brightness=70)
            assert 0 <= intent["brightness"] <= (87.5 if effect=="glisten" else 70)
            assert interval >= .1
            if "rgb" in intent:
                assert all(0 <= channel <= 255 for channel in intent["rgb"])
            if effect=="candle":
                assert 1900 <= intent["kelvin"] <= 2300
                assert .35*70 <= intent["brightness"] <= .75*70


def test_sunrise_and_sleep_are_not_duplicate_effects():
    assert "wake-up" not in NAMES and "wind-down" not in NAMES
    with pytest.raises(ValueError):
        sample("sunrise",0)


@pytest.mark.parametrize("effect",["candle","fireplace","prism","opal","underwater","cosmos","thunderstorm","party-pulse","random"])
def test_base_colour_changes_variant_colour_without_losing_effect_timing(effect):
    plain,_=sample(effect,3,rng=random.Random(3))
    custom,interval=sample(effect,3,rng=random.Random(3),base_colour=(30,230,90))
    assert custom.get("rgb")!=plain.get("rgb")
    assert interval>0

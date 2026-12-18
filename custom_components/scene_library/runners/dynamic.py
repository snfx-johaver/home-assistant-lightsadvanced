"""Smart-shuffle dynamic palette progression."""

from ..engine.distribute import smart_next


def interval(speed):
    return {1:60.,2:40.,3:25.,4:15.,5:8.}[int(speed)]


def next_colours(current, palette, *, spatial=False):
    return {light:smart_next(colour,palette,neighbours=spatial) for light,colour in current.items()}

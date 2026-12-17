"""Lux affects brightness only, with hysteresis and a 5% dead band."""


class LuxCap:
    def __init__(self):
        self.bright = False
        self.last = None

    def apply(self,brightness,lux,low,high,daylight_max):
        if low>=high:
            raise ValueError("low_lux must be below high_lux")
        if lux is None:
            return brightness
        if lux>=high:
            self.bright = True
        elif lux<=low:
            self.bright = False
        desired = min(brightness,daylight_max) if self.bright else brightness
        if self.last is None or abs(desired-self.last)>=5:
            self.last = desired
        return self.last

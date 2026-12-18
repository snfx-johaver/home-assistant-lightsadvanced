import {describe,expect,it} from "vitest";
import {daylightName,daylightValue} from "./i18n";

describe("Daylight translations",()=>{
  it("translates option names and values without changing stored identifiers",()=>{
    expect(daylightName("nl","take_over_control")).toBe("Handmatige bediening detecteren");
    expect(daylightName("en","wake_up")).toBe("Wake up");
    expect(daylightValue("nl","pause_changed")).toBe("Wijzigingen pauzeren");
    expect(daylightValue("en","timeslots")).toBe("Time slots");
  });
});

import {describe,expect,it} from "vitest";
import {daylightName,daylightValue,requestError} from "./i18n";

describe("Request errors",()=>{
  it("shows structured Home Assistant messages and ordinary errors",()=>{
    expect(requestError("en",{code:"unauthorized",message:"Administrator required"})).toBe("Administrator required");
    expect(requestError("en",new Error("Disconnected"))).toBe("Disconnected");
  });
  it("uses a localized fallback when the rejection has no usable message",()=>{
    expect(requestError("nl",{code:"unknown"})).toBe("Scene Library-verzoek mislukt");
    expect(requestError("en",{message:" "})).toBe("Scene Library request failed");
  });
});

describe("Daylight translations",()=>{
  it("translates option names and values without changing stored identifiers",()=>{
    expect(daylightName("nl","take_over_control")).toBe("Handmatige bediening detecteren");
    expect(daylightName("en","wake_up")).toBe("Wake up");
    expect(daylightValue("nl","pause_changed")).toBe("Wijzigingen pauzeren");
    expect(daylightValue("en","timeslots")).toBe("Time slots");
  });
});

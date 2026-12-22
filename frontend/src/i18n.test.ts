import {describe,expect,it,vi} from "vitest";
import {daylightName,daylightValue,localizedRequestError,requestError} from "./i18n";
import type {Hass} from "./types";

describe("Request errors",()=>{
  it("shows structured Home Assistant messages and ordinary errors",()=>{
    expect(requestError("en",{code:"unauthorized",message:"Administrator required"})).toBe("Administrator required");
    expect(requestError("en",new Error("Disconnected"))).toBe("Disconnected");
  });
  it("uses a localized fallback when the rejection has no usable message",()=>{
    expect(requestError("nl",{code:"unknown"})).toBe("Scene Library-verzoek mislukt");
    expect(requestError("en",{message:" "})).toBe("Scene Library request failed");
  });
  it("translates known backend errors outside Daylight without hiding fallback messages",async()=>{
    const localize=vi.fn().mockReturnValueOnce("Onbekende scène").mockImplementation(key=>key);
    const load=vi.fn().mockResolvedValue(localize);
    const hass={locale:{language:"nl"},loadBackendTranslation:load} as unknown as Hass;
    const error={message:"Unknown scene",translation_domain:"scene_library",translation_key:"unknown_scene"};
    expect(await localizedRequestError(hass,error)).toBe("Onbekende scène");
    expect(localize).toHaveBeenCalledWith("component.scene_library.exceptions.unknown_scene.message",undefined);
    expect(await localizedRequestError(hass,error)).toBe("Unknown scene");
    expect(await localizedRequestError(hass,{...error,translation_domain:"light"})).toBe("Unknown scene");
    expect(load).toHaveBeenCalledTimes(2);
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

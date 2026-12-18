import {describe,it,expect} from "vitest";
import {CARD_SCHEMA,PRESETS,resolveConfig,nonDefaults,migrateConfig,unknownKeys,validateConfig,setPath,getPath} from "./card-schema";

describe("schema-driven configuration",()=>{
  it("defines one control, default and EN/NL label for every supported key",()=>{
    expect(new Set(CARD_SCHEMA.map(field=>field.path)).size).toBe(CARD_SCHEMA.length);
    for(const field of CARD_SCHEMA) {
      expect(field.control).toBeTruthy();expect(field.default).not.toBeUndefined();
      expect(field.label.en).toBeTruthy();expect(field.label.nl).toBeTruthy();
    }
  });
  it("round trips twenty meaningful configurations without default expansion",()=>{
    const configs=Object.values(PRESETS).concat(Array.from({length:14},(_,index)=>({
      scenes:{columns:2+index%7},header:{name:`Room ${index}`},access:{read_only:index%2===0},
    })));
    expect(configs).toHaveLength(20);
    for(const config of configs) {
      const resolved=resolveConfig(config);
      expect(resolveConfig(nonDefaults(resolved))).toEqual(resolved);
      expect(validateConfig(resolved)).toEqual([]);
    }
  });
  it("migrates old keys and preserves unused keys",()=>{
    const config=migrateConfig({tabs:["scenes"],columns:6,show_now_playing:true,unrecognised:7});
    expect(getPath(config,"tabs.items")).toEqual(["scenes"]);
    expect(getPath(config,"scenes.columns")).toBe(6);
    expect(unknownKeys(config)).toEqual(["unrecognised"]);
    expect(config.columns).toBeUndefined();
  });
  it("rejects out-of-range values",()=>{
    expect(validateConfig(setPath({},"scenes.columns",9))).toContain("scenes.columns");
  });
});

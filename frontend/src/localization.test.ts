// @vitest-environment jsdom
import {afterEach,describe,expect,it,vi} from "vitest";
import {LightSheet} from "./light-sheet";
import {MigrationView} from "./migration-view";
import type {Hass} from "./types";

afterEach(()=>document.body.replaceChildren());

describe("localized controls",()=>{
  it("shows translated effect variants while sending their stable identifiers",async()=>{
    const callService=vi.fn().mockResolvedValue({});
    const sheet=new LightSheet();
    sheet.hass={
      locale:{language:"nl"},themes:{darkMode:false},callService,
      states:{"light.a":{state:"on",attributes:{supported_color_modes:["rgb"]}}},
    } as unknown as Hass;
    sheet.entity="light.a";
    sheet.effects=[{id:"candle",name:{en:"Candle",nl:"Kaars"},variants:["classic"]}];
    sheet.showEffects=true;
    document.body.append(sheet);
    await sheet.updateComplete;
    const variant=sheet.shadowRoot!.querySelector<HTMLButtonElement>(".effect")!;
    expect(variant.textContent).toBe("Klassiek");
    variant.click();
    await Promise.resolve();
    expect(callService).toHaveBeenCalledWith("scene_library","effect",expect.objectContaining({variant:"classic"}));
  });

  it("translates known migration warnings and preserves unknown warnings",async()=>{
    const view=new MigrationView();
    view.hass={
      locale:{language:"nl"},themes:{darkMode:false},user:{is_admin:true},
      connection:{},callWS:vi.fn().mockReturnValue(new Promise(()=>{})),
    } as unknown as Hass;
    view.entries=[{entry_id:"old",title:"Old",profile:{},disabled:false,unrecognised:[],
      warnings:["Partial control","Future warning"],warning_codes:["migration_partial","future_warning"]}];
    document.body.append(view);
    await view.updateComplete;
    expect(view.shadowRoot!.textContent).toContain("Gedeeltelijke helderheids- en kleurregeling");
    expect(view.shadowRoot!.textContent).toContain("Future warning");
  });
});

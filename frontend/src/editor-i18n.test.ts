// @vitest-environment jsdom
import {afterEach,describe,expect,it,vi} from "vitest";
import {CARD_SCHEMA} from "./card-schema";
import {SL_ACTIONS} from "./actions";
import {choiceName,hasChoiceName} from "./editor-i18n";
import {CardEditor} from "./card-editor";
import type {Hass} from "./types";

afterEach(()=>document.body.replaceChildren());

describe("card editor translations",()=>{
  it("shows a catalogue request failure without disabling the editor",async()=>{
    const editor=new CardEditor();
    editor.hass={locale:{language:"nl"},callWS:vi.fn().mockRejectedValue({code:"unavailable"}),connection:{}} as unknown as Hass;
    document.body.append(editor);
    await vi.waitFor(()=>expect(editor.shadowRoot?.querySelector('[role="alert"]')?.textContent)
      .toBe("Scene Library-verzoek mislukt"));
    expect(editor.shadowRoot?.querySelector("details")).not.toBeNull();
  });

  it("only exposes the localized template editor when the template chip is selected",async()=>{
    const editor=new CardEditor();
    editor.hass={locale:{language:"nl"},callWS:vi.fn().mockResolvedValue([]),connection:{}} as unknown as Hass;
    editor.setConfig({chips:{items:["mode"]}});
    const changed=vi.fn();
    editor.addEventListener("config-changed",changed);
    document.body.append(editor);
    await editor.updateComplete;
    const root=editor.shadowRoot!;
    expect(root.querySelector("textarea")).toBeNull();
    const section=[...root.querySelectorAll("details")].find(item=>item.querySelector("summary")?.textContent==="Chips")!;
    const add=section.querySelector<HTMLSelectElement>('select[aria-label="Toevoegen"]')!;
    add.value="template";
    add.dispatchEvent(new Event("change"));
    await editor.updateComplete;
    const input=section.querySelector("textarea")!;
    expect(input.labels?.[0].textContent).toBe("Sjabloonchip (alleen beheerders, op aanvraag)");
    input.value="{% set name = 'Thuis' %}\n{{ name }}";
    input.dispatchEvent(new Event("change"));
    await vi.waitFor(()=>expect(changed).toHaveBeenLastCalledWith(expect.objectContaining({
      detail:{config:{config_version:2,chips:{items:["mode","template"],template:{content:input.value}}}},
    })));
  });

  it("edits an action chip after adding it to the existing string list",async()=>{
    const editor=new CardEditor();
    editor.hass={locale:{language:"nl"},callWS:vi.fn().mockResolvedValue([]),connection:{}} as unknown as Hass;
    editor.setConfig({chips:{items:["mode","target"]}});
    const changed=vi.fn();
    editor.addEventListener("config-changed",changed);
    document.body.append(editor);
    await editor.updateComplete;
    const section=[...editor.shadowRoot!.querySelectorAll("details")].find(item=>item.querySelector("summary")?.textContent==="Chips")!;
    expect(section.querySelector("fieldset")).toBeNull();
    const add=section.querySelector<HTMLSelectElement>('select[aria-label="Toevoegen"]')!;
    add.value="action";
    add.dispatchEvent(new Event("change"));
    await editor.updateComplete;
    const labelInput=(label:string)=>[...section.querySelectorAll("label")].find(element=>element.textContent===label)!
      .querySelector<HTMLInputElement>("input")!;
    for(const [label,value] of [["Label actiechip","Avond"],["Pictogram actiechip","mdi:moon-waning-crescent"]]) {
      const input=labelInput(label);
      input.value=value;
      input.dispatchEvent(new Event("input"));
    }
    await editor.updateComplete;
    const action=section.querySelector<HTMLSelectElement>('fieldset select[aria-label="Actie"]')!;
    action.value="scene-library";
    action.dispatchEvent(new Event("change"));
    await editor.updateComplete;
    const scene=labelInput("Scène");
    scene.value="daylight-sleep";
    scene.dispatchEvent(new Event("change"));
    await vi.waitFor(()=>expect(changed).toHaveBeenLastCalledWith(expect.objectContaining({
      detail:{config:{config_version:2,chips:{items:["mode","target","action"],action:{
        label:"Avond",icon:"mdi:moon-waning-crescent",tap_action:{action:"scene-library",sl_action:"activate",scene:"daylight-sleep"},
      }}}},
    })));
  });

  it("shows a localized colour picker only for the colour timer action and persists its value",async()=>{
    const editor=new CardEditor();
    editor.hass={locale:{language:"nl"},callWS:vi.fn().mockResolvedValue([]),connection:{}} as unknown as Hass;
    editor.setConfig({timer:{end_action:"off"}});
    const changed=vi.fn();
    editor.addEventListener("config-changed",changed);
    document.body.append(editor);
    await editor.updateComplete;
    const section=[...editor.shadowRoot!.querySelectorAll("details")].find(item=>item.querySelector("summary")?.textContent==="Timer")!;
    expect(section.querySelector('input[type="color"]')).toBeNull();
    const endAction=section.querySelector<HTMLSelectElement>("select")!;
    expect(endAction.querySelector('option[value="colour"]')?.textContent).toBe("Kleur");
    endAction.value="colour";
    endAction.dispatchEvent(new Event("change"));
    await editor.updateComplete;
    const picker=section.querySelector<HTMLInputElement>('input[type="color"]')!;
    expect(picker.labels?.[0].textContent).toBe("Timereindkleur");
    picker.value="#123456";
    picker.dispatchEvent(new Event("change"));
    await vi.waitFor(()=>expect(changed).toHaveBeenCalledWith(expect.objectContaining({
      detail:{config:{config_version:2,timer:{end_action:"colour",colour:"#123456"}}},
    })));
  });

  it("covers every schema choice and Scene Library action",()=>{
    const values=[...CARD_SCHEMA.flatMap(field=>field.options??[]),...SL_ACTIONS];
    expect(values.filter(value=>!hasChoiceName(value))).toEqual([]);
    expect(choiceName("nl","only_on")).toBe("Alleen lampen die aan zijn");
    expect(choiceName("en","only_on")).toBe("Only lights on");
  });

  it.each([
    ["nl","Instellingen","Alleen lampen die aan zijn","Kop"],
    ["en","Settings","Only lights on","Header"],
  ])("renders %s labels while keeping configuration values",async(language,_settings,onlyOn,header)=>{
    const editor=new CardEditor();
    editor.hass={locale:{language},callWS:vi.fn().mockResolvedValue([]),connection:{}} as unknown as Hass;
    editor.setConfig({type:"custom:scene-library-card"});
    document.body.append(editor);
    await editor.updateComplete;
    const root=editor.shadowRoot!;
    expect([...root.querySelectorAll("summary")].some(item=>item.textContent===header)).toBe(true);
    const option=root.querySelector<HTMLOptionElement>('option[value="only_on"]');
    expect(option?.textContent).toBe(onlyOn);
    expect(option?.value).toBe("only_on");
  });
});

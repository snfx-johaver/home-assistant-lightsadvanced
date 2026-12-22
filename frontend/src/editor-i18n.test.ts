// @vitest-environment jsdom
import {afterEach,describe,expect,it,vi} from "vitest";
import {CARD_SCHEMA} from "./card-schema";
import {SL_ACTIONS} from "./actions";
import {choiceName,hasChoiceName} from "./editor-i18n";
import {CardEditor} from "./card-editor";
import type {Hass} from "./types";

afterEach(()=>document.body.replaceChildren());

describe("card editor translations",()=>{
  it("groups room, header content and layout separately and preserves header choices",async()=>{
    const editor=new CardEditor();
    editor.setConfig({type:"custom:scene-library-card",target:{area_id:"office"}});
    const changed=vi.fn();
    editor.addEventListener("config-changed",changed);
    document.body.append(editor);
    await editor.updateComplete;
    const root=editor.shadowRoot!;
    const groups=[...root.querySelectorAll<HTMLDetailsElement>("details.group")];
    expect(groups.map(group=>group.querySelector("summary")?.textContent?.trim())).toEqual([
      "Context","Content","Layout","Controls","Interactions","Advanced",
    ]);
    const [context,content,layout]=groups;
    expect([context.open,content.open,layout.open]).toEqual([true,true,false]);
    expect(context.querySelector("ha-selector.area-picker")).toMatchObject({value:"office"});
    expect(content.querySelector('input[type="text"]')).toBeNull();
    [...content.querySelectorAll("button")].find(button=>button.textContent==="Custom")!.click();
    await editor.updateComplete;
    const name=content.querySelector<HTMLInputElement>('input[type="text"]')!;
    name.value="Evening lights";
    name.dispatchEvent(new Event("input"));
    const primary=[...content.querySelectorAll("ha-selector")].find(picker=>"label" in picker&&picker.label==="Primary information");
    expect(primary).toMatchObject({selector:{select:{mode:"dropdown"}}});
    primary!.dispatchEvent(new CustomEvent("value-changed",{detail:{value:"scene"}}));
    await vi.waitFor(()=>expect(changed).toHaveBeenLastCalledWith(expect.objectContaining({
      detail:{config:expect.objectContaining({target:{area_id:"office"},header:{name:"Evening lights",primary_info:"scene"}})},
    })));
    [...content.querySelectorAll("button")].find(button=>button.textContent==="Composed")!.click();
    await vi.waitFor(()=>expect(changed).toHaveBeenLastCalledWith(expect.objectContaining({
      detail:{config:expect.objectContaining({target:{area_id:"office"},header:{primary_info:"scene"}})},
    })));
  });

  it("offers a single-area dropdown for every Scene Library card variant",async()=>{
    const editor=new CardEditor();
    editor.hass={locale:{language:"nl"},callWS:vi.fn().mockResolvedValue([]),connection:{}} as unknown as Hass;
    document.body.append(editor);
    for(const view of ["full","room","scene","daylight","effects","chips","gallery"]){
      editor.setConfig({view,target:{area_id:["office"]}});
      await editor.updateComplete;
      const picker=editor.shadowRoot!.querySelector("ha-selector.area-picker")!;
      expect(picker).toMatchObject({label:"Kamer",value:"office",selector:{area:{}}});
    }
    const changed=vi.fn();
    editor.addEventListener("config-changed",changed);
    editor.shadowRoot!.querySelector("ha-selector.area-picker")!.dispatchEvent(
      new CustomEvent("value-changed",{detail:{value:"living"}}));
    await vi.waitFor(()=>expect(changed).toHaveBeenLastCalledWith(expect.objectContaining({
      detail:{config:expect.objectContaining({target:{area_id:"living"}})},
    })));
    const root=editor.shadowRoot!;
    const effects=root.querySelector<HTMLInputElement>('input[role="switch"][aria-label="Effecten"]')!;
    effects.click();
    await vi.waitFor(()=>expect(changed).toHaveBeenLastCalledWith(expect.objectContaining({
      detail:{config:expect.objectContaining({target:{area_id:"living"},sections:{effects:false}})},
    })));
  });

  it("shows a catalogue request failure without disabling the editor",async()=>{
    const editor=new CardEditor();
    editor.hass={locale:{language:"nl"},callWS:vi.fn().mockRejectedValue({code:"unavailable"}),connection:{}} as unknown as Hass;
    document.body.append(editor);
    await vi.waitFor(()=>expect(editor.shadowRoot?.querySelector('[role="alert"]')?.textContent)
      .toBe("Scene Library-verzoek mislukt"));
    expect(editor.shadowRoot?.querySelector("details")).not.toBeNull();
  });

  it("edits a random scene source and only shows the category for that source",async()=>{
    const editor=new CardEditor();
    editor.catalog=[{id:"sample",category:"ocean",name:{en:"Ocean",nl:"Oceaan"}}] as typeof editor.catalog;
    editor.setConfig({header:{tap_action:{action:"scene-library",sl_action:"random-scene",from:"favourites"}}});
    document.body.append(editor);
    await editor.updateComplete;
    const root=editor.shadowRoot!;
    const label=(title:string)=>[...root.querySelectorAll("fieldset label")].find(element=>
      [...element.childNodes].some(node=>node.nodeType===Node.TEXT_NODE&&node.textContent?.trim()===title));
    const source=label("Scene source")!.querySelector("select")!;
    expect(source.value).toBe("favourites");
    expect(label("Category")).toBeUndefined();
    source.value="category";
    source.dispatchEvent(new Event("change"));
    await editor.updateComplete;
    const input=label("Category")!.querySelector("select")!;
    input.value="ocean";
    const emitted=vi.fn();
    editor.addEventListener("config-changed",emitted);
    input.dispatchEvent(new Event("change"));
    await vi.waitFor(()=>expect(emitted).toHaveBeenCalledWith(expect.objectContaining({detail:{config:expect.objectContaining({
      header:{tap_action:{action:"scene-library",sl_action:"random-scene",from:"category",category:"ocean"}},
    })}})));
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
    expect(editor.shadowRoot!.querySelector("fieldset select[aria-label='Actie']")?.parentElement?.textContent)
      .not.toContain("Tikactie actiechip");
    const add=section.querySelector<HTMLSelectElement>('select[aria-label="Toevoegen"]')!;
    add.value="action";
    add.dispatchEvent(new Event("change"));
    await editor.updateComplete;
    const input=[...section.querySelectorAll("label")].find(label=>label.textContent==="Label actiechip")!.querySelector("input")!;
    input.value="Avond";
    input.dispatchEvent(new Event("input"));
    section.querySelector("ha-icon-picker")!.dispatchEvent(new CustomEvent("value-changed",{detail:{value:"mdi:moon-waning-crescent"}}));
    await editor.updateComplete;
    const fieldset=[...editor.shadowRoot!.querySelectorAll("fieldset")].find(item=>item.querySelector("legend")?.textContent==="Tikactie actiechip")!;
    const action=fieldset.querySelector<HTMLSelectElement>('select[aria-label="Actie"]')!;
    action.value="scene-library";
    action.dispatchEvent(new Event("change"));
    await editor.updateComplete;
    const scene=fieldset.querySelector("ha-selector")!;
    expect(scene).toMatchObject({selector:{select:{mode:"dropdown",multiple:false}}});
    scene.dispatchEvent(new CustomEvent("value-changed",{detail:{value:"daylight-sleep"}}));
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
    editor.setConfig({type:"custom:scene-library-card",scene:"daylight-sleep"});
    document.body.append(editor);
    await editor.updateComplete;
    const root=editor.shadowRoot!;
    expect([...root.querySelectorAll("summary")].some(item=>item.textContent===header)).toBe(true);
    const option=root.querySelector<HTMLOptionElement>('option[value="only_on"]');
    expect(option?.textContent).toBe(onlyOn);
    expect(option?.value).toBe("only_on");
  });

  it("uses Home Assistant entity selectors for light filters and interaction targets",async()=>{
    const editor=new CardEditor();
    editor.setConfig({lights:{include:["light.first"]},header:{tap_action:{action:"more-info",entity:"sensor.lux"}}});
    document.body.append(editor);
    await editor.updateComplete;
    const pickers=[...editor.shadowRoot!.querySelectorAll("ha-selector")];
    expect(pickers.find(picker=>picker.matches("label ha-selector")&&"value" in picker&&
      Array.isArray(picker.value)&&picker.value.includes("light.first"))).toMatchObject({
      selector:{entity:{multiple:true,filter:[{domain:"light"}]}},value:["light.first"],
    });
    expect(pickers).toContainEqual(expect.objectContaining({selector:{entity:{multiple:false}},value:"sensor.lux"}));
  });
});

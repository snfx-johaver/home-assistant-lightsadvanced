// @vitest-environment jsdom
import {afterEach,describe,expect,it,vi} from "vitest";
import {CARD_SCHEMA} from "./card-schema";
import {SL_ACTIONS} from "./actions";
import {choiceName,hasChoiceName} from "./editor-i18n";
import {CardEditor} from "./card-editor";
import type {Hass} from "./types";

afterEach(()=>document.body.replaceChildren());

describe("card editor translations",()=>{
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

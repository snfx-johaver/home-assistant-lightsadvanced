// @vitest-environment jsdom
import {afterEach,describe,expect,it,vi} from "vitest";
import {SceneLibraryCard} from "./card";
import {CardEditor} from "./card-editor";

afterEach(()=>document.body.replaceChildren());

describe("Scene Library dashboard sizing",()=>{
  it.each(["card","room-card","scene-card","daylight-card","effect-card","chips-card","gallery-card"])(
    "lets %s grow with its content in Sections while retaining a masonry estimate",suffix=>{
      const card=document.createElement(`scene-library-${suffix}`) as SceneLibraryCard;
      expect(card).toBeInstanceOf(SceneLibraryCard);
      card.setConfig({type:`custom:scene-library-${suffix}`});
      expect(Reflect.set(card,"layout","grid")).toBe(true);
      expect(card.getGridOptions().rows).toBe("auto");
      expect(card.getGridOptions()).not.toHaveProperty("min_rows");
      expect(card.getCardSize()).toBeGreaterThan(0);
    },
  );
});

it("shows dashboard appearance defaults in the editor and preserves explicit styles and the room",async()=>{
  const type="custom:scene-library-room-card";
  const card=document.createElement("scene-library-room-card") as SceneLibraryCard;
  const editor=new CardEditor();
  const config={type,target:{area_id:"office"}};
  document.body.append(card,editor);
  const select=(label:string)=>[...editor.shadowRoot!.querySelectorAll<HTMLLabelElement>("label")]
    .find(element=>Array.from(element.childNodes).some(node=>node.nodeType===Node.TEXT_NODE&&node.textContent?.trim()===label))!
    .querySelector("select")!;

  card.setConfig(config);
  editor.setConfig(config);
  await editor.updateComplete;
  expect(editor.config).toEqual(card.config);
  expect(card.config.view).toBe("room");
  expect([...editor.shadowRoot!.querySelectorAll("ha-selector")]).toContainEqual(
    expect.objectContaining({label:"Icon type",value:"icon"}),
  );
  expect(select("Background").value).toBe("none");
  expect(select("Tile style").value).toBe("mushroom");
  expect(select("Slider style").value).toBe("mushroom");

  editor.setConfig({...config,scenes:{tile_style:"round"},header:{background:"gradient"}});
  await editor.updateComplete;
  expect(select("Tile style").value).toBe("round");
  const emit=vi.fn();
  editor.addEventListener("config-changed",emit);
  const background=select("Background");
  background.value="photo";
  background.dispatchEvent(new Event("change"));
  await vi.waitFor(()=>expect(emit).toHaveBeenCalledOnce());
  const saved=emit.mock.calls[0][0].detail.config;
  expect(saved).toMatchObject({...config,scenes:{tile_style:"round"},header:{background:"photo"}});
  expect(saved).not.toHaveProperty("view");
  card.setConfig(saved);
  expect(card.config).toEqual(editor.config);
});

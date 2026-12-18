// @vitest-environment jsdom
import {afterEach,describe,expect,it,vi} from "vitest";
import {CreateView} from "./create-view";
import type {Hass} from "./types";

afterEach(()=>{document.body.replaceChildren();vi.restoreAllMocks();vi.unstubAllGlobals();});

describe("saved scene editor",()=>{
  it("edits name and dynamic without replacing the existing photo",async()=>{
    const hass={locale:{language:"en"},themes:{darkMode:false},states:{},
      connection:{subscribeMessage:vi.fn()},callWS:vi.fn().mockResolvedValue({})} as unknown as Hass;
    const editor=new CreateView();
    editor.hass=hass;
    editor.target={id:"living",name:"Living",target:{area_id:"living"},lights:[]};
    editor.editScene="saved";
    editor.dynamicSupported=true;
    editor.savedScene={id:"saved",scene:"one",target:{area_id:"living"},name:"Old",dynamic:false,
      brightness:45,brightness_mode:"only_on",speed:4};
    document.body.append(editor);
    await editor.updateComplete;
    const name=editor.shadowRoot!.querySelector<HTMLInputElement>('input[name="scene-name"]')!;
    const dynamic=editor.shadowRoot!.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
    const brightness=editor.shadowRoot!.querySelector<HTMLInputElement>('input[type="number"][max="100"]')!;
    const speed=editor.shadowRoot!.querySelector<HTMLInputElement>('input[type="number"][max="5"]')!;
    const mode=editor.shadowRoot!.querySelector<HTMLSelectElement>("select")!;
    expect(name.value).toBe("Old");
    expect(brightness.value).toBe("45");expect(speed.value).toBe("4");expect(mode.value).toBe("only_on");
    name.value="  New  ";name.dispatchEvent(new Event("input",{bubbles:true}));
    dynamic.checked=true;dynamic.dispatchEvent(new Event("change",{bubbles:true}));
    brightness.value="0";brightness.dispatchEvent(new Event("input",{bubbles:true}));
    speed.value="5";speed.dispatchEvent(new Event("input",{bubbles:true}));
    await editor["save"]();
    expect(hass.callWS).toHaveBeenCalledWith({
      type:"scene_library/scene/update",scene:"saved",target:{area_id:"living"},name:"New",dynamic:true,
      brightness:0,brightness_mode:"only_on",speed:5,
    });
    mode.value="keep";mode.dispatchEvent(new Event("change",{bubbles:true}));
    await editor.updateComplete;
    expect(brightness.disabled).toBe(true);
  });

  it("edits custom per-light settings and rejects invalid temperatures",async()=>{
    const hass={locale:{language:"en"},themes:{darkMode:false},states:{"light.a":{state:"on",attributes:{friendly_name:"Lamp"}}},
      connection:{subscribeMessage:vi.fn()},callWS:vi.fn().mockResolvedValue({})} as unknown as Hass;
    const editor=new CreateView();
    editor.hass=hass;
    editor.target={id:"living",name:"Living",target:{area_id:"living"},lights:["light.a"]};
    editor.editScene="saved";
    editor.allowPhoto=false;
    editor.allowEffectsPerLight=false;
    editor.dynamicSupported=true;
    editor.savedScene={id:"saved",scene:"custom-1",target:{area_id:"living"},
      custom:{lights:{"light.a":{colour:"#112233",brightness:45,effect:"candle"}}}};
    document.body.append(editor);
    await editor.updateComplete;
    expect(editor.shadowRoot!.querySelector('input[type="file"], select[aria-label="Effects"]')).toBeNull();
    const brightness=editor.shadowRoot!.querySelector<HTMLInputElement>('.lights input[aria-label="Brightness"]')!;
    expect(brightness.value).toBe("45");
    brightness.value="30";brightness.dispatchEvent(new Event("input",{bubbles:true}));
    await editor["save"]();
    expect(hass.callWS).toHaveBeenCalledWith({
      type:"scene_library/scene/update",scene:"saved",target:{area_id:"living"},name:"",dynamic:false,
      brightness:null,brightness_mode:"scene",speed:3,
      lights:{"light.a":{colour:"#112233",brightness:30,effect:"candle"}},
    });
    const kelvin=editor.shadowRoot!.querySelector<HTMLInputElement>('input[aria-label="Kelvin"]')!;
    kelvin.value="999";kelvin.dispatchEvent(new Event("change",{bubbles:true}));
    await expect(editor["save"]()).rejects.toThrow("Check the per-light");
    expect(hass.callWS).toHaveBeenCalledTimes(1);
  });

  it("adds and removes target light assignments without losing other settings",async()=>{
      const hass={locale:{language:"en"},themes:{darkMode:false},states:{
        "light.a":{state:"on",attributes:{friendly_name:"Desk"}},
        "light.b":{state:"on",attributes:{friendly_name:"Ceiling"}},
        "light.c":{state:"on",attributes:{friendly_name:"Floor"}},
      },connection:{subscribeMessage:vi.fn()},callWS:vi.fn().mockResolvedValue({})} as unknown as Hass;
      const editor=new CreateView();
      editor.hass=hass;
      editor.target={id:"living",name:"Living",target:{area_id:"living"},lights:["light.a","light.b","light.c"]};
      editor.editScene="saved";
      editor.savedScene={id:"saved",scene:"custom-1",target:{area_id:"living"},custom:{lights:{
        "light.a":{brightness:45,colour:"#123456",effect:"candle"},
        "light.b":{brightness:32,kelvin:2700},
      }}};
      document.body.append(editor);
      await editor.updateComplete;
      const root=editor.shadowRoot!;
      root.querySelector<HTMLButtonElement>('[data-add-light="light.c"]')!.click();
      await vi.waitFor(()=>expect(root.querySelector('[data-remove-light="light.c"]')).not.toBeNull());
      expect(root.activeElement?.getAttribute("data-remove-light")).toBe("light.c");
      root.querySelector<HTMLButtonElement>('[data-remove-light="light.a"]')!.click();
      await vi.waitFor(()=>expect(root.querySelector('[data-add-light="light.a"]')).not.toBeNull());
      expect(root.activeElement?.getAttribute("data-add-light")).toBe("light.a");
      root.querySelector<HTMLButtonElement>('[data-add-light="light.a"]')!.click();
      await vi.waitFor(()=>expect(root.querySelector('[data-remove-light="light.a"]')).not.toBeNull());
      root.querySelector<HTMLButtonElement>('[data-remove-light="light.b"]')!.click();
      await vi.waitFor(()=>expect(root.querySelector('[data-add-light="light.b"]')).not.toBeNull());
      await editor["save"]();
      expect(hass.callWS).toHaveBeenCalledWith({
        type:"scene_library/scene/update",scene:"saved",target:{area_id:"living"},name:"",dynamic:false,
        brightness:null,brightness_mode:"scene",
        lights:{"light.a":{brightness:45,colour:"#123456",effect:"candle"},"light.c":{colour:"#ffb880",brightness:70}},
      });
      await expect(editor["addLight"]("light.other")).rejects.toThrow("no longer in this room");
  });

  it("requires an assignment and exposes lights removed from the target for cleanup",async()=>{
      const hass={locale:{language:"en"},themes:{darkMode:false},states:{},
        connection:{subscribeMessage:vi.fn()},callWS:vi.fn().mockResolvedValue({})} as unknown as Hass;
      const editor=new CreateView();
      editor.hass=hass;
      editor.target={id:"living",name:"Living",target:{area_id:"living"},lights:["light.b"]};
      editor.editScene="saved";
      editor.savedScene={id:"saved",scene:"custom-1",target:{area_id:"living"},
        custom:{lights:{"light.a":{brightness:45}}}};
      document.body.append(editor);
      await editor.updateComplete;
      expect(editor.shadowRoot!.querySelector('[role="status"]')?.textContent).toContain("no longer in this room");
      expect(editor.shadowRoot!.querySelector<HTMLButtonElement>('[data-remove-light="light.a"]')?.disabled).toBe(true);
      await editor["addLight"]("light.b");
      await expect(editor["save"]()).rejects.toThrow("no longer in this room");
      await editor["removeLight"]("light.a");
      expect(editor.shadowRoot!.querySelector<HTMLButtonElement>('[data-remove-light="light.b"]')?.disabled).toBe(true);
      await expect(editor["removeLight"]("light.b")).rejects.toThrow("at least one");
      await editor["save"]();
      expect(hass.callWS).toHaveBeenCalledWith(expect.objectContaining({lights:{"light.b":{colour:"#ffb880",brightness:70}}}));
  });

  it("does not rewrite unchanged custom lights and disables unavailable dynamic playback",async()=>{
    const hass={locale:{language:"en"},themes:{darkMode:false},states:{},
      connection:{subscribeMessage:vi.fn()},callWS:vi.fn().mockResolvedValue({})} as unknown as Hass;
    const editor=new CreateView();
    editor.hass=hass;
    editor.target={id:"living",name:"Living",target:{area_id:"living"},lights:["light.a"]};
    editor.editScene="saved";
    editor.savedScene={id:"saved",scene:"custom-1",target:{area_id:"living"},
      custom:{lights:{"light.a":{brightness:45}}}};
    document.body.append(editor);
    await editor.updateComplete;
    expect(editor.shadowRoot!.querySelector<HTMLInputElement>('input[type="checkbox"]')?.disabled).toBe(true);
    await editor["save"]();
    expect(hass.callWS).toHaveBeenCalledWith({
      type:"scene_library/scene/update",scene:"saved",target:{area_id:"living"},name:"",dynamic:false,
      brightness:null,brightness_mode:"scene",
    });
  });

  it("validates playback options and preserves unsupported hidden fields",async()=>{
    const hass={locale:{language:"en"},themes:{darkMode:false},states:{},
      connection:{subscribeMessage:vi.fn()},callWS:vi.fn().mockResolvedValue({})} as unknown as Hass;
    const editor=new CreateView();
    editor.hass=hass;
    editor.target={id:"living",name:"Living",target:{area_id:"living"},lights:[]};
    editor.editScene="saved";
    editor.dynamicSupported=true;
    editor.savedScene={id:"saved",scene:"one",target:{area_id:"living"},brightness:45,brightness_mode:"keep",speed:4};
    document.body.append(editor);
    await editor.updateComplete;
    editor.sceneBrightness=101;
    await expect(editor["save"]()).rejects.toThrow("Check brightness and speed");
    editor.sceneBrightness=0;editor.sceneSpeed=2.5;
    await expect(editor["save"]()).rejects.toThrow("Check brightness and speed");
    expect(hass.callWS).not.toHaveBeenCalled();
    editor.brightnessSupported=false;editor.brightnessModeSupported=false;editor.dynamicSupported=false;
    await editor["save"]();
    expect(hass.callWS).toHaveBeenCalledWith({
      type:"scene_library/scene/update",scene:"saved",target:{area_id:"living"},name:"",dynamic:false,
    });
  });

  it("reorders and copies only the selected saved scene",async()=>{
    const writeText=vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal("navigator",{clipboard:{writeText}});
    const hass={locale:{language:"en"},themes:{darkMode:false},states:{},
      connection:{subscribeMessage:vi.fn()},callWS:vi.fn().mockResolvedValue({})} as unknown as Hass;
    const editor=new CreateView();
    editor.hass=hass;
    editor.target={id:"living",name:"Living",target:{area_id:"living"},lights:[]};
    editor.editScene="saved";
    editor.savedScene={id:"saved",scene:"one",target:{area_id:"living"}};
    editor.sceneIds=["first","saved"];
    document.body.append(editor);
    await editor.updateComplete;
    const buttons=[...editor.shadowRoot!.querySelectorAll<HTMLButtonElement>("button")];
    expect(buttons.find(button=>button.textContent?.trim()==="Move scene down")?.disabled).toBe(true);
    buttons.find(button=>button.textContent?.trim()==="Move scene up")!.click();
    await vi.waitFor(()=>expect(hass.callWS).toHaveBeenCalledWith({
      type:"scene_library/scene/reorder",scene:"saved",target:{area_id:"living"},direction:"up",
    }));
    await vi.waitFor(()=>expect(editor.saving).toBe(false));
    buttons.find(button=>button.textContent?.trim()==="Copy saved action")!.click();
    await vi.waitFor(()=>expect(writeText).toHaveBeenCalledWith(
      'action: scene_library.activate\ntarget: {"area_id":"living"}\ndata:\n  "scene": "saved"\n'));
    await vi.waitFor(()=>expect(editor.saving).toBe(false));
    editor.target={id:"bedroom",name:"Bedroom",target:{area_id:"bedroom"},lights:[]};
    await expect(editor["reorder"]("up")).rejects.toThrow("not saved in the selected room");
    expect(hass.callWS).toHaveBeenCalledTimes(1);
  });

  it("confirms deletion and does not delete after a target change",async()=>{
    const hass={locale:{language:"en"},themes:{darkMode:false},states:{},
      connection:{subscribeMessage:vi.fn()},callWS:vi.fn().mockResolvedValue({})} as unknown as Hass;
    const editor=new CreateView();
    editor.hass=hass;
    editor.target={id:"living",name:"Living",target:{area_id:"living"},lights:[]};
    editor.editScene="saved";
    editor.savedScene={id:"saved",scene:"one",target:{area_id:"living"}};
    document.body.append(editor);
    await editor.updateComplete;
    const confirm=vi.spyOn(window,"confirm").mockReturnValue(false);
    const deleted=vi.fn();editor.addEventListener("scene-deleted",deleted);
    await editor["deleteSaved"]();
    expect(hass.callWS).not.toHaveBeenCalled();
    confirm.mockImplementationOnce(()=>{
      editor.target={id:"bedroom",name:"Bedroom",target:{area_id:"bedroom"},lights:[]};
      return true;
    });
    await expect(editor["deleteSaved"]()).rejects.toThrow();
    expect(hass.callWS).not.toHaveBeenCalled();
    editor.target={id:"living",name:"Living",target:{area_id:"living"},lights:[]};
    confirm.mockReturnValue(true);
    await editor["deleteSaved"]();
    expect(hass.callWS).toHaveBeenCalledWith({
      type:"scene_library/scene/delete",scene:"saved",target:{area_id:"living"},
    });
    expect(deleted).toHaveBeenCalledOnce();
  });

  it("writes both photo sizes to the selected saved scene",async()=>{
    const hass={
      locale:{language:"en"},themes:{darkMode:false},states:{},
      connection:{subscribeMessage:vi.fn()},callWS:vi.fn().mockResolvedValue({}),
      fetchWithAuth:vi.fn().mockImplementation(async(path:string)=>({ok:true,json:async()=>({id:path.endsWith("card")?"card-id":"thumb-id"})})),
    } as unknown as Hass;
    const editor=new CreateView();
    editor.hass=hass;
    editor.target={id:"living",name:"Living",target:{area_id:"living"},lights:[]};
    editor.editScene="saved";
    editor.dynamicSupported=true;
    editor.savedScene={id:"saved",scene:"one",target:{area_id:"living"},name:"Original",dynamic:true};
    document.body.append(editor);
    await editor.updateComplete;
    editor["cropped"]=document.createElement("canvas");
    vi.spyOn(HTMLCanvasElement.prototype,"getContext").mockReturnValue(Object.assign(Object.create(null),{drawImage:vi.fn()}));
    editor["blob"]=async()=>new Blob(["image"]);
    const saved=vi.fn();editor.addEventListener("scene-saved",saved);
    await editor["save"]();
    expect(hass.callWS).toHaveBeenCalledWith({
      type:"scene_library/scene/update",scene:"saved",target:{area_id:"living"},name:"Original",dynamic:true,
      brightness:null,brightness_mode:"scene",speed:3,
      uploads:{card:"card-id",thumb:"thumb-id"},
    });
    expect(saved).toHaveBeenCalledTimes(1);
  });

  it("does not apply an upload after the editor is disconnected",async()=>{
    let finishUpload!:(value:Response)=>void;
    const upload=new Promise<Response>(resolve=>{finishUpload=resolve;});
    const hass={
      locale:{language:"en"},themes:{darkMode:false},states:{},
      connection:{subscribeMessage:vi.fn()},callWS:vi.fn(),fetchWithAuth:vi.fn().mockReturnValue(upload),
    } as unknown as Hass;
    const editor=new CreateView();
    editor.hass=hass;
    editor.target={id:"living",name:"Living",target:{area_id:"living"},lights:[]};
    editor.editScene="saved";
    editor.savedScene={id:"saved",scene:"one",target:{area_id:"living"}};
    document.body.append(editor);
    await editor.updateComplete;
    editor["cropped"]=document.createElement("canvas");
    vi.spyOn(HTMLCanvasElement.prototype,"getContext").mockReturnValue(Object.assign(Object.create(null),{drawImage:vi.fn()}));
    editor["blob"]=async()=>new Blob(["image"]);
    const saving=editor["save"]();
    await vi.waitFor(()=>expect(hass.fetchWithAuth).toHaveBeenCalledTimes(1));
    editor.remove();
    finishUpload({ok:true,json:async()=>({id:"uploaded"})} as Response);
    await expect(saving).rejects.toThrow("Selected room is unavailable");
    expect(hass.fetchWithAuth).toHaveBeenCalledTimes(1);
    expect(hass.callWS).not.toHaveBeenCalled();
  });

  it("saves the existing room-wide distribution setting without saving the scene draft",async()=>{
    const hass={locale:{language:"en"},themes:{darkMode:false},states:{},
      connection:{subscribeMessage:vi.fn()},callWS:vi.fn().mockResolvedValue({})} as unknown as Hass;
    const editor=new CreateView();
    editor.hass=hass;
    editor.target={id:"living",name:"Living",target:{area_id:"living"},lights:[],
      settings:{spatial_spread:false,positions:{"light.a":{x:.2,y:.5,h:.5}}}};
    editor.editScene="saved";
    editor.savedScene={id:"saved",scene:"one",target:{area_id:"living"},name:"Original"};
    editor.spatialSupported=true;editor.shuffleSupported=true;editor.dynamicSupported=true;
    document.body.append(editor);
    await editor.updateComplete;
    const root=editor.shadowRoot!;
    expect(root.textContent).toContain("Smart shuffle is always used");
    expect(root.textContent).toContain("Room-wide setting");
    const checkbox=[...root.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')]
      .find(input=>input.parentElement?.textContent?.includes("Spatial colour spread"))!;
    const save=()=>[...root.querySelectorAll<HTMLButtonElement>("button")]
      .find(button=>button.textContent?.trim()==="Save room distribution")!;
    expect(checkbox.checked).toBe(false);expect(save().disabled).toBe(true);
    editor.name="Unsaved draft";
    checkbox.checked=true;checkbox.dispatchEvent(new Event("change",{bubbles:true}));
    await editor.updateComplete;
    await expect(editor["save"]()).rejects.toThrow("Save or undo the room distribution");
    expect(hass.callWS).not.toHaveBeenCalled();
    save().click();
    await vi.waitFor(()=>expect(hass.callWS).toHaveBeenCalledWith({
      type:"scene_library/target/save",target:{area_id:"living"},spatial_spread:true,
    }));
    await vi.waitFor(()=>expect(save().disabled).toBe(true));
    expect(editor.name).toBe("Unsaved draft");
    expect(hass.callWS).toHaveBeenCalledTimes(1);
    editor.target={id:"bedroom",name:"Bedroom",target:{area_id:"bedroom"},lights:[]};
    await editor.updateComplete;
    await expect(editor["saveSpatial"]()).rejects.toThrow("not saved in the selected room");
  });
});

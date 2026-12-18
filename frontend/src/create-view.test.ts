// @vitest-environment jsdom
import {afterEach,describe,expect,it,vi} from "vitest";
import {CreateView} from "./create-view";
import type {Hass} from "./types";

afterEach(()=>{document.body.replaceChildren();vi.restoreAllMocks();});

describe("saved scene editor",()=>{
  it("edits name and dynamic without replacing the existing photo",async()=>{
    const hass={locale:{language:"en"},themes:{darkMode:false},states:{},
      connection:{subscribeMessage:vi.fn()},callWS:vi.fn().mockResolvedValue({})} as unknown as Hass;
    const editor=new CreateView();
    editor.hass=hass;
    editor.target={id:"living",name:"Living",target:{area_id:"living"},lights:[]};
    editor.editScene="saved";
    editor.dynamicSupported=true;
    editor.savedScene={id:"saved",scene:"one",target:{area_id:"living"},name:"Old",dynamic:false};
    document.body.append(editor);
    await editor.updateComplete;
    const name=editor.shadowRoot!.querySelector<HTMLInputElement>('input[name="scene-name"]')!;
    const dynamic=editor.shadowRoot!.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
    expect(name.value).toBe("Old");
    name.value="  New  ";name.dispatchEvent(new Event("input",{bubbles:true}));
    dynamic.checked=true;dynamic.dispatchEvent(new Event("change",{bubbles:true}));
    await editor["save"]();
    expect(hass.callWS).toHaveBeenCalledWith({
      type:"scene_library/scene/update",scene:"saved",target:{area_id:"living"},name:"New",dynamic:true,
    });
  });

  it("edits custom per-light settings and rejects invalid temperatures",async()=>{
    const hass={locale:{language:"en"},themes:{darkMode:false},states:{"light.a":{state:"on",attributes:{friendly_name:"Lamp"}}},
      connection:{subscribeMessage:vi.fn()},callWS:vi.fn().mockResolvedValue({})} as unknown as Hass;
    const editor=new CreateView();
    editor.hass=hass;
    editor.target={id:"living",name:"Living",target:{area_id:"living"},lights:["light.a"]};
    editor.editScene="saved";
    editor.dynamicSupported=true;
    editor.savedScene={id:"saved",scene:"custom-1",target:{area_id:"living"},
      custom:{lights:{"light.a":{colour:"#112233",brightness:45,effect:"candle"}}}};
    document.body.append(editor);
    await editor.updateComplete;
    const brightness=editor.shadowRoot!.querySelector<HTMLInputElement>('.lights input[aria-label="Brightness"]')!;
    expect(brightness.value).toBe("45");
    brightness.value="30";brightness.dispatchEvent(new Event("input",{bubbles:true}));
    await editor["save"]();
    expect(hass.callWS).toHaveBeenCalledWith({
      type:"scene_library/scene/update",scene:"saved",target:{area_id:"living"},name:"",dynamic:false,
      lights:{"light.a":{colour:"#112233",brightness:30,effect:"candle"}},
    });
    const kelvin=editor.shadowRoot!.querySelector<HTMLInputElement>('input[aria-label="Kelvin"]')!;
    kelvin.value="999";kelvin.dispatchEvent(new Event("change",{bubbles:true}));
    await expect(editor["save"]()).rejects.toThrow("Check the per-light");
    expect(hass.callWS).toHaveBeenCalledTimes(1);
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
    });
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
});

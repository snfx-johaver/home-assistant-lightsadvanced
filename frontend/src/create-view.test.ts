// @vitest-environment jsdom
import {afterEach,describe,expect,it,vi} from "vitest";
import {CreateView} from "./create-view";
import type {Hass} from "./types";

afterEach(()=>{document.body.replaceChildren();vi.restoreAllMocks();});

describe("saved scene photo editor",()=>{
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
    document.body.append(editor);
    await editor.updateComplete;
    editor["cropped"]=document.createElement("canvas");
    vi.spyOn(HTMLCanvasElement.prototype,"getContext").mockReturnValue(Object.assign(Object.create(null),{drawImage:vi.fn()}));
    editor["blob"]=async()=>new Blob(["image"]);
    const saved=vi.fn();editor.addEventListener("scene-saved",saved);
    await editor["save"]();
    expect(hass.callWS).toHaveBeenCalledWith({
      type:"scene_library/scene/image",scene:"saved",uploads:{card:"card-id",thumb:"thumb-id"},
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

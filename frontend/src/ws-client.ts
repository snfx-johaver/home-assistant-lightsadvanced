import type { Hass } from "./types";

export interface Target {
  id: string; name: string; target: Record<string, string>; lights: string[]; picture?: string; icon?: string | null;
  groups?:Pick<Target,"id"|"name"|"lights"|"icon">[];
  settings?:{spatial_spread?:boolean;positions?:Record<string,{x:number;y:number;h:number}>};
}
export function isAllRooms(target?:Record<string,unknown>) {
  return target?.zone_id==="__scene_library_all__";
}
export function targetIcon(target?:Target) {
  return target?.icon || (target?.target.floor_id?"mdi:layers":target?.target.label_id?"mdi:tag":"mdi:home-outline");
}
export interface Snapshot {
  targets: Target[]; savedScenes: Record<string, SavedScene>;
  catalogScenes?:Record<string,import("./catalog-types").CatalogScene>;
  favourites: string[]; runningState: Record<string, { scene: string; target: Record<string,string> }>;
  lightOwner: Record<string, { kind:string; token:string }>;
  timers: Record<string, {target:Record<string,string>;ends_at:string;end_action:string}>;
  daylightProfiles?:Record<string,{target?:Record<string,string>;enabled?:boolean;sleep?:boolean;lux_sensor?:string}>;
  daylightTokens?:Record<string,string>;
  recentColours?:string[];
  recentScenes?:string[];
}
export function targetDaylight(snapshot?:Snapshot,target?:Target) {
  const entry=target&&Object.entries(snapshot?.daylightProfiles??{}).find(([,profile])=>
    profile.target&&Object.keys(profile.target).length===Object.keys(target.target).length
    &&Object.entries(target.target).every(([key,value])=>profile.target?.[key]===value));
  const token=entry&&snapshot?.daylightTokens?.[entry[0]];
  return {profile:entry?.[1],owns:(id:string)=>Boolean(token&&snapshot?.lightOwner[id]?.token===token)};
}
export interface SavedScene {
  id:string; scene:string; target:Record<string,string>; name?:string; dynamic?:boolean;
  brightness?:number; brightness_mode?:"scene"|"keep"|"only_on"; speed?:number; order?:number;
  uploads?:{thumb:string;card:string};
  custom?:{name?:{en:string;nl:string};uploads?:{thumb?:string;card?:string};lights?:Record<string,{colour?:string;kelvin?:number;brightness:number;effect?:string}>};
}

class Client {
  snapshot?: Snapshot;
  private listeners = new Set<(state: Snapshot) => void>();
  private pending?: Promise<() => void>;
  constructor(private hass:Hass) {}
  update(hass:Hass) { this.hass = hass; }
  async subscribe(callback:(state:Snapshot)=>void) {
    this.listeners.add(callback);
    if (this.snapshot) callback(this.snapshot);
    try {
      this.pending ??= this.hass.connection.subscribeMessage<Snapshot>(state => {
        this.snapshot = state;
        this.listeners.forEach(listener => listener(state));
      }, { type:"scene_library/subscribe" });
      await this.pending;
    } catch (error) {
      this.listeners.delete(callback);
      this.pending = undefined;
      throw error;
    }
    return () => this.listeners.delete(callback);
  }
  call<T>(type:string, data:Record<string,unknown> = {}) {
    return this.hass.callWS<T>({ ...data, type:`scene_library/${type}` });
  }
}
const clients = new WeakMap<Hass["connection"], Client>();
export function client(hass:Hass) {
  let value = clients.get(hass.connection);
  if (!value) { value = new Client(hass); clients.set(hass.connection, value); }
  value.update(hass);
  return value;
}

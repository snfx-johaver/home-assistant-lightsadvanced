/** JSON scalar syntax is also valid YAML and avoids quoting/injection ambiguity. */
export function copyAction(service:string,target:Record<string,unknown>,data:Record<string,unknown>) {
  if(!/^[a-z_]+\.[a-z_]+$/.test(service)) throw new Error("Invalid service");
  // Home Assistant's native target block does not support Scene Library zones.
  const usesZone=service.startsWith("scene_library.")&&Object.hasOwn(target,"zone_id");
  const targetLine=usesZone?"":`target: ${JSON.stringify(target)}\n`;
  const payload=usesZone?{...data,target}:data;
  return `action: ${service}\n${targetLine}data:\n${Object.entries(payload).map(([key,value])=>`  ${JSON.stringify(key)}: ${JSON.stringify(value)}`).join("\n")}\n`;
}

export function writeAction(service:string,target:Record<string,unknown>,data:Record<string,unknown>) {
  return navigator.clipboard.writeText(copyAction(service,target,data));
}

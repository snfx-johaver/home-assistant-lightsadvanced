/** JSON scalar syntax is also valid YAML and avoids quoting/injection ambiguity. */
export function copyAction(service:string,target:Record<string,unknown>,data:Record<string,unknown>) {
  if(!/^[a-z_]+\.[a-z_]+$/.test(service)) throw new Error("Invalid service");
  return `action: ${service}\ndata:\n  target: ${JSON.stringify(target)}\n${Object.entries(data).map(([key,value])=>`  ${JSON.stringify(key)}: ${JSON.stringify(value)}`).join("\n")}\n`;
}

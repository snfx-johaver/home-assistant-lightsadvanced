function e(t, i, n) {
  if (!/^[a-z_]+\.[a-z_]+$/.test(t)) throw new Error("Invalid service");
  return `action: ${t}
target: ${JSON.stringify(i)}
data:
${Object.entries(n).map(([r, a]) => `  ${JSON.stringify(r)}: ${JSON.stringify(a)}`).join(`
`)}
`;
}
export {
  e as c
};

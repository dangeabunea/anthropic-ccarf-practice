const stepRenderers = new Set(["evidence", "pr-comment", "dialogue", "decision", "commit", "resolution"]);
const fieldTypes = new Map([
  ["text", value => typeof value === "string" && value.trim().length > 0],
  ["integer", Number.isInteger],
  ["boolean", value => typeof value === "boolean"],
  ["list", value => Array.isArray(value) && value.length > 0],
]);

export function validateSceneReferences(catalog, scenarios) {
  const definitions = new Map();
  for (const scene of catalog.scenes) {
    if (!/^[a-z][a-z0-9-]*$/.test(scene.id ?? "") || definitions.has(scene.id)) {
      throw new Error(`Invalid or duplicate scene ID: ${scene.id}`);
    }
    const supported = scene.use === "step" ? stepRenderers.has(scene.renderer)
      : (scene.use === "file" && scene.renderer === "file") ||
        (scene.use === "evidence" && scene.renderer === "support-ticket");
    if (!supported) throw new Error(`Unsupported scene renderer: ${scene.id}/${scene.renderer}`);
    for (const type of Object.values({ ...scene.fields, ...scene.optionalFields })) {
      if (!fieldTypes.has(type)) throw new Error(`Unknown field type in ${scene.id}: ${type}`);
    }
    definitions.set(scene.id, scene);
  }

  function check(item, use, location) {
    const scene = definitions.get(item.sceneId);
    if (scene?.use !== use) throw new Error(`${location}: invalid ${use} scene ${item.sceneId}`);
    for (const [field, type] of Object.entries(scene.fields)) {
      if (!fieldTypes.get(type)(item[field])) throw new Error(`${location}: expected ${type} for ${field}`);
    }
    for (const [field, type] of Object.entries(scene.optionalFields ?? {})) {
      if (Object.hasOwn(item, field) && !fieldTypes.get(type)(item[field])) throw new Error(`${location}: expected ${type} for ${field}`);
    }
  }

  for (const scenario of scenarios) {
    for (const step of scenario.steps ?? []) {
      if (step.ticket) check({ ...step.ticket, sceneId: "support-ticket" }, "evidence", `${scenario.id}/${step.id}`);
    }
    if (!scenario.terminal) continue;
    for (const step of scenario.terminal.steps) check(step, "step", `${scenario.id}/${step.id}`);
    for (const file of scenario.terminal.files) {
      if (Object.hasOwn(file, "sceneId")) check(file, "file", `${scenario.id}/${file.path}`);
    }
  }
}

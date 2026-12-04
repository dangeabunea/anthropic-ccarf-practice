export function validateEndingArtwork({ width, height, panels }, png, scenarioIds) {
  if (png.length < 24 || png.readUInt32BE(16) !== width || png.readUInt32BE(20) !== height) {
    throw new Error("Ending artwork dimensions do not match the PNG");
  }

  const publishedIds = new Set(scenarioIds);
  for (const [id, panel] of Object.entries(panels)) {
    if (!publishedIds.has(id)) throw new Error(`Unknown challenge in ending artwork: ${id}`);
    if (!Array.isArray(panel) || panel.length !== 4 || !panel.every(Number.isSafeInteger)) {
      throw new Error(`Invalid ending artwork crop: ${id}`);
    }
    const [x, y, panelWidth, panelHeight] = panel;
    if (x < 0 || y < 0 || panelWidth < 1 || panelHeight < 1 || x + panelWidth > width || y + panelHeight > height) {
      throw new Error(`Ending artwork crop exceeds the image: ${id}`);
    }
    publishedIds.delete(id);
  }
  if (publishedIds.size) throw new Error(`Missing ending artwork: ${[...publishedIds].join(", ")}`);
}

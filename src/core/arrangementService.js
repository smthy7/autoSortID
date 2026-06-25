const { app } = require("indesign");
const storageService = require("./storageService");
const Packer = require("./packer");
const GeometryUtil = require("./geometryUtil");

async function runArrangement(settings) {
    const doc = app.activeDocument;
    if (!doc) return { error: "No active document" };

    const page = app.activeWindow.activePage;
    let bounds;

    if (settings.useMargins) {
        const mb = page.marginPreferences;
        const pb = page.bounds; // [t, l, b, r]
        bounds = {
            top: pb[0] + mb.top,
            left: pb[1] + mb.left,
            bottom: pb[2] - mb.bottom,
            right: pb[3] - mb.right
        };
    } else {
        const pb = page.bounds;
        bounds = { top: pb[0], left: pb[1], bottom: pb[2], right: pb[3] };
    }

    const packer = new Packer(bounds, settings.gap, settings.rotation);
    const items = storageService.getItems();
    const itemsToRemove = [];

    for (const item of items) {
        // Place snippet temporarily to get its size
        const tempPlaced = page.place(item.path)[0];

        // Apply random rotation first as it changes the polygon
        const rot = packer.getRandomRotation();
        tempPlaced.rotationAngle = rot;

        const itemPolygon = GeometryUtil.getObjectPolygon(tempPlaced);
        const polyBounds = GeometryUtil.getBounds(itemPolygon);
        const w = polyBounds.width;
        const h = polyBounds.height;

        // Find position using the actual rotated polygon
        const pos = packer.findPosition(itemPolygon, w, h);

        if (pos) {
            // Move to target (compensating for polygon offset)
            const offsetX = pos.x - polyBounds.left;
            const offsetY = pos.y - polyBounds.top;
            tempPlaced.move(undefined, [offsetX, offsetY]); // Relative move

            itemsToRemove.push(item.id);
        } else {
            // Doesn't fit, remove temp placement
            tempPlaced.remove();
            console.log(`Item ${item.id} didn't fit.`);
        }
    }

    // Update storage
    itemsToRemove.forEach(id => storageService.removeItem(id));

    return { success: true, placed: itemsToRemove.length, remaining: storageService.getItems().length };
}

module.exports = { runArrangement };

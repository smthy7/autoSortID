const GeometryUtil = require("./geometryUtil");

class Packer {
    constructor(pageBounds, gap, rotRange) {
        this.pageBounds = pageBounds; // {top, left, bottom, right}
        this.gap = gap;
        this.rotRange = rotRange; // {min, max}
        this.placedItems = []; // List of polygons already placed
    }

    /**
     * Find a position for a new item polygon
     */
    findPosition(itemPolygon, itemWidth, itemHeight) {
        const step = 3; // Precision of search in mm

        // Scan for the first available spot
        for (let y = this.pageBounds.top; y < this.pageBounds.bottom - itemHeight; y += step) {
            for (let x = this.pageBounds.left; x < this.pageBounds.right - itemWidth; x += step) {

                // Translate polygon to current candidate position
                const candidatePoly = itemPolygon.map(p => ({
                    x: p.x + x - this.pageBounds.left,
                    y: p.y + y - this.pageBounds.top
                }));

                // Deep collision check with all placed items
                let collision = false;
                for (const placed of this.placedItems) {
                    if (GeometryUtil.intersects(candidatePoly, placed, this.gap)) {
                        collision = true;
                        break;
                    }
                }

                if (!collision) {
                    this.placedItems.push(candidatePoly);
                    return { x: x, y: y };
                }
            }
        }

        return null; // Doesn't fit
    }

    getRandomRotation() {
        return Math.random() * (this.rotRange.max - this.rotRange.min) + this.rotRange.min;
    }
}

module.exports = Packer;

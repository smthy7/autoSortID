/**
 * Geometry Utility for InDesign paths
 */
class GeometryUtil {
    /**
     * Get the polygon points for an InDesign object
     * We use visibleBounds for a fast approximation,
     * but for the "Perfect" requirement, we will eventually want to traverse pathPoints.
     */
    static getObjectPolygon(item) {
        try {
            // Try to get actual path points for "perfect" collision
            const paths = item.paths;
            if (paths && paths.length > 0) {
                const points = [];
                for (let i = 0; i < paths[0].pathPoints.length; i++) {
                    const pt = paths[0].pathPoints[i].anchor;
                    points.push({ x: pt[0], y: pt[1] });
                }
                return points;
            }
        } catch (e) {
            // Fallback to bounding box if it's a complex group or unsupported
        }

        const bounds = item.visibleBounds;
        return [
            { x: bounds[1], y: bounds[0] },
            { x: bounds[3], y: bounds[0] },
            { x: bounds[3], y: bounds[2] },
            { x: bounds[1], y: bounds[2] }
        ];
    }

    /**
     * Proper Separating Axis Theorem (SAT) for irregular polygons
     */
    static intersects(polyA, polyB, gap) {
        // First check bounding boxes for speed
        const a = this.getBounds(polyA);
        const b = this.getBounds(polyB);

        if (b.left - gap > a.right || b.right + gap < a.left ||
            b.top - gap > a.bottom || b.bottom + gap < a.top) {
            return false;
        }

        // Deep SAT check
        const polygons = [polyA, polyB];
        for (let i = 0; i < polygons.length; i++) {
            const polygon = polygons[i];
            for (let i1 = 0; i1 < polygon.length; i1++) {
                const i2 = (i1 + 1) % polygon.length;
                const p1 = polygon[i1];
                const p2 = polygon[i2];

                const normal = { x: p2.y - p1.y, y: p1.x - p2.x };

                let minA = Infinity, maxA = -Infinity;
                for (const p of polyA) {
                    const projected = normal.x * p.x + normal.y * p.y;
                    if (projected < minA) minA = projected;
                    if (projected > maxA) maxA = projected;
                }

                let minB = Infinity, maxB = -Infinity;
                for (const p of polyB) {
                    const projected = normal.x * p.x + normal.y * p.y;
                    if (projected < minB) minB = projected;
                    if (projected > maxB) maxB = projected;
                }

                // Account for gap in projection
                const gapProj = Math.sqrt(normal.x * normal.x + normal.y * normal.y) * gap;

                if (maxA + gapProj < minB || maxB + gapProj < minA) {
                    return false;
                }
            }
        }
        return true;
    }

    static getBounds(poly) {
        let left = Infinity, right = -Infinity, top = Infinity, bottom = -Infinity;
        for (const p of poly) {
            if (p.x < left) left = p.x;
            if (p.x > right) right = p.x;
            if (p.y < top) top = p.y;
            if (p.y > bottom) bottom = p.y;
        }
        return { left, right, top, bottom, width: right - left, height: bottom - top };
    }

    static rotatePoint(point, center, angle) {
        const rad = (angle * Math.PI) / 180;
        const s = Math.sin(rad);
        const c = Math.cos(rad);

        const px = point.x - center.x;
        const py = point.y - center.y;

        return {
            x: px * c - py * s + center.x,
            y: px * s + py * c + center.y
        };
    }

    static rotatePolygon(poly, angle) {
        const bounds = this.getBounds(poly);
        const center = { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 };
        return poly.map(p => this.rotatePoint(p, center, angle));
    }
}

module.exports = GeometryUtil;

interface Landmark {
  x: number;
  y: number;
  z?: number;
}

interface LandmarksData {
  hands: Landmark[][];
  pose: Landmark[];
}

interface GestureResult {
  instrument: string;
  note: string;
}

// Define instrument zones around the screen edges
interface InstrumentZone {
  instrument: string;
  note: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

const instrumentZones: InstrumentZone[] = [
  // Drum zones - top edge
  { instrument: 'drums', note: 'kick', x: 0.1, y: 0.05, width: 0.15, height: 0.15 },
  { instrument: 'drums', note: 'snare', x: 0.4, y: 0.05, width: 0.2, height: 0.15 },
  { instrument: 'drums', note: 'cymbal', x: 0.75, y: 0.05, width: 0.15, height: 0.15 },
  
  // Piano zones - left edge
  { instrument: 'piano', note: 'C', x: 0.02, y: 0.25, width: 0.12, height: 0.08 },
  { instrument: 'piano', note: 'D', x: 0.02, y: 0.35, width: 0.12, height: 0.08 },
  { instrument: 'piano', note: 'E', x: 0.02, y: 0.45, width: 0.12, height: 0.08 },
  { instrument: 'piano', note: 'F', x: 0.02, y: 0.55, width: 0.12, height: 0.08 },
  { instrument: 'piano', note: 'G', x: 0.02, y: 0.65, width: 0.12, height: 0.08 },
  
  // Guitar zones - right edge
  { instrument: 'guitar', note: 'strum', x: 0.86, y: 0.3, width: 0.12, height: 0.4 },
];

export const COLLISION_PADDING = 0.006;

export function detectGestures(landmarks: LandmarksData): GestureResult[] {
  const collisions = new Map<string, GestureResult>();
  const hands = landmarks.hands || [];
  const fingertipIndices = [4, 8, 12, 16, 20];
  const fingerSegments = [[3, 4], [7, 8], [11, 12], [15, 16], [19, 20]];

  for (const hand of hands) {
    if (!hand || hand.length < 21) continue;
    const landmarksAreValid = hand.slice(0, 21).every(
      (point) => point && Number.isFinite(point.x) && Number.isFinite(point.y)
    );
    if (!landmarksAreValid) continue;

    // The camera preview is mirrored, so collision coordinates must be mirrored too.
    const points = hand.slice(0, 21).map((point) => ({
      x: 1 - point.x,
      y: point.y
    }));

    for (const zone of instrumentZones) {
      const fingertipOverlap = fingertipIndices.some((index) =>
        isPointInZone(points[index], zone)
      );
      const fingerCrossesZone = fingerSegments.some(([start, end]) =>
        segmentIntersectsZone(points[start], points[end], zone)
      );

      if (fingertipOverlap || fingerCrossesZone) {
        const key = `${zone.instrument}:${zone.note}`;
        collisions.set(key, { instrument: zone.instrument, note: zone.note });
      }
    }
  }

  return Array.from(collisions.values());
}

function isPointInZone(point: Landmark, zone: InstrumentZone): boolean {
  return point.x >= zone.x - COLLISION_PADDING &&
    point.x <= zone.x + zone.width + COLLISION_PADDING &&
    point.y >= zone.y - COLLISION_PADDING &&
    point.y <= zone.y + zone.height + COLLISION_PADDING;
}

function segmentIntersectsZone(start: Landmark, end: Landmark, zone: InstrumentZone): boolean {
  const minX = zone.x - COLLISION_PADDING;
  const maxX = zone.x + zone.width + COLLISION_PADDING;
  const minY = zone.y - COLLISION_PADDING;
  const maxY = zone.y + zone.height + COLLISION_PADDING;
  const deltaX = end.x - start.x;
  const deltaY = end.y - start.y;
  let enter = 0;
  let exit = 1;

  const boundaries: Array<[number, number]> = [
    [-deltaX, start.x - minX],
    [deltaX, maxX - start.x],
    [-deltaY, start.y - minY],
    [deltaY, maxY - start.y]
  ];

  for (const [direction, distance] of boundaries) {
    if (Math.abs(direction) < 1e-10) {
      if (distance < 0) return false;
      continue;
    }

    const intersection = distance / direction;
    if (direction < 0) {
      if (intersection > exit) return false;
      enter = Math.max(enter, intersection);
    } else {
      if (intersection < enter) return false;
      exit = Math.min(exit, intersection);
    }
  }

  return enter <= exit;
}

// Export instrument zones for use in other components
export { instrumentZones };

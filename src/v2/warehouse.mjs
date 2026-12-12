import story from './warehouse.json' with {type:'json'};

export function warehouseAt(frame) {
  if (!Number.isInteger(frame) || frame < 0 || frame >= story.frames)
    throw new RangeError('Outside warehouse cut');
  const remaining = story.arrivals.filter(at => frame < at);
  const next = remaining[0];
  const count = story.capacity - remaining.length;
  const order = frame >= story.orderStart && frame < story.reaction;
  return {
    shot: frame < 90 ? 'warehouse' : order ? 'order' : 'actors',
    count, full: count === story.capacity,
    fall: next === undefined ? null : Math.max(0, 1 - (next-frame)/15),
    stamped: order && frame >= story.stamp,
  };
}

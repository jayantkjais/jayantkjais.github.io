// These exercises only read the named samples shipped with the site.
// Recorded FrameAssay decisions for these two files, pinned by content.
// A changed file cannot silently inherit the labels in the comparison.
export const eagle = [
  {
    name: 'eagle.png',
    digest: '1e25d36e93d6bc0fdfd8b19fc3ed7ccd01165d5e7e46338d725494badd1ed567',
    label: 'Signed by Google',
  },
  {
    name: 'eagle-copy.jpg',
    digest: 'ad1817cb36430222e76c2884d6ff444d02de6cc3fef64949448b7eb9087ea6c8',
    label: 'No signed record',
  },
];

export async function digest(bytes) {
  const buffer = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(buffer), byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function sample(name) {
  const res = await fetch(new URL('tools/' + name, import.meta.url), {
    credentials: 'omit', redirect: 'error',
  });
  if (!res.ok) throw new Error('Sample unavailable');
  return res;
}

export async function readPhoto(record, get = sample) {
  const blob = await (await get(record.name)).blob();
  if (await digest(await blob.arrayBuffer()) !== record.digest) {
    throw new Error('This file no longer matches its report.');
  }
  return blob;
}

// The two images have identical dimensions. Brighten small compression changes
// enough to see them. This is a difference map, not a synthetic-image score.
export function brightenChanges(original, copy) {
  if (original.length !== copy.length) throw new Error('Image sizes differ.');
  for (let i = 0; i < copy.length; i++) {
    if (i % 4 !== 3) copy[i] = Math.min(255, 10 * Math.abs(original[i] - copy[i]));
  }
}

export async function inspectBackup(get = sample) {
  const file = async name => (await get(name)).arrayBuffer();
  const [coast, harbour, sail, picture, clip] = await Promise.all(
    ['coast.jpg', 'harbour.jpg', 'sail.jpg', 'departure.png', 'departure.mov'].map(file)
  );
  const text = new TextEncoder();
  const originals = [
    ['Vernazza/Coast.jpg', coast],
    ['Vernazza/Harbour.jpg', harbour],
    ['At sea/Sail.jpg', sail],
    ['Postcards/Departure.png', picture],
    ['Postcards/Departure.mov', clip],
    ['At sea/Sail.jpg.json', text.encode('{"caption":"Fog lifted by noon"}\n')],
  ];
  const drive = [
    originals[0], ['Italy/Marina.jpg', harbour], originals[2], originals[3],
    ['At sea/Sail.jpg.json', text.encode('{"caption":""}\n')],
  ];
  const inventory = entries => Promise.all(entries.map(async ([path, data]) => ({
    path, hash: await digest(data),
  })));
  const [a, b] = await Promise.all([inventory(originals), inventory(drive)]);
  return a.map(({path, hash}) => {
    const match = b.find(row => row.hash === hash);
    if (match) return {path, status: match.path === path ? 'same' : 'renamed', copy: match.path};
    return {path, status: b.some(row => row.path === path) ? 'changed' : 'missing'};
  });
}

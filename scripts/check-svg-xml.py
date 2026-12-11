"""Parse active character SVG layers with the standard library before rendering."""
import json
from pathlib import Path
import sys
import xml.etree.ElementTree as ET


def validate_svg(data):
    if b'<!DOCTYPE' in data.upper() or b'<!ENTITY' in data.upper():
        raise ValueError('DTD/entity declarations are not allowed')
    root = ET.fromstring(data)
    if root.tag != '{http://www.w3.org/2000/svg}svg':
        raise ValueError('Expected SVG root element')


def audit(root):
    public = (root / 'public').resolve()
    count, errors = 0, []
    manifests = sorted((root / 'src/characters').glob('*-manifest.json'))
    if not manifests:
        raise ValueError('No active character manifests')
    sources = {
        file.name: json.loads(file.read_text(encoding='utf-8'))['layers']
        for file in manifests
    }
    faces = root / 'src/characters/batch-face-profiles.json'
    if faces.exists():
        profiles = json.loads(faces.read_text(encoding='utf-8'))
        sources[faces.name] = [profile for views in profiles.values() for profile in views.values()]
    for source, layers in sources.items():
        for layer in layers:
            path = layer['path']
            try:
                file = (public / path).resolve(strict=True)
                if not file.is_relative_to(public) or file.suffix != '.svg':
                    raise ValueError('Invalid SVG asset path')
                validate_svg(file.read_bytes())
                count += 1
            except (OSError, ValueError, ET.ParseError) as exc:
                errors.append(f'{source}: {path}: {exc}')
    return count, errors


def main():
    count, errors = audit(Path(__file__).resolve().parents[1])
    for error in errors:
        print(error, file=sys.stderr)
    print(f'Active SVG XML: {count} valid, {len(errors)} invalid')
    return int(bool(errors))


if __name__ == '__main__':
    sys.exit(main())

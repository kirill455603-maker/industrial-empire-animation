import importlib.util
import json
from pathlib import Path
import tempfile
import unittest
import xml.etree.ElementTree as ET

spec = importlib.util.spec_from_file_location('svgcheck', Path(__file__).resolve().parents[1] / 'scripts/check-svg-xml.py')
m = importlib.util.module_from_spec(spec)
spec.loader.exec_module(m)

GOOD = b'<svg xmlns="http://www.w3.org/2000/svg"><path stroke-width="0"/></svg>'
BAD = b'<svg xmlns="http://www.w3.org/2000/svg"><path stroke-width="3.5" stroke-width="0"/></svg>'


class SVGPreflight(unittest.TestCase):
    def test_valid(self):
        m.validate_svg(GOOD)

    def test_invalid(self):
        for data in (BAD, b'<svg xmlns="http://www.w3.org/2000/svg"><g></svg>', b'<html/>', b'<!DOCTYPE svg><svg xmlns="http://www.w3.org/2000/svg"/>'):
            with self.subTest(data=data), self.assertRaises((ValueError, ET.ParseError)):
                m.validate_svg(data)

    def test_inventory(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            (root / 'public').mkdir()
            (root / 'src/characters').mkdir(parents=True)
            (root / 'public/good.svg').write_bytes(GOOD)
            (root / 'public/bad.svg').write_bytes(BAD)
            (root / 'src/characters/demo-manifest.json').write_text(json.dumps({'layers': [{'path': 'good.svg'}, {'path': 'bad.svg'}, {'path': 'missing.svg'}]}))
            count, errors = m.audit(root)
            self.assertEqual(count, 1)
            self.assertEqual(len(errors), 2)


    def test_motion_face_sources_are_parsed(self):
        with tempfile.TemporaryDirectory() as d:
            root = Path(d)
            (root / 'public').mkdir()
            (root / 'src/characters').mkdir(parents=True)
            (root / 'public/motion.svg').write_bytes(BAD)
            (root / 'src/characters/demo-manifest.json').write_text('{"layers":[]}')
            (root / 'src/characters/batch-face-profiles.json').write_text(
                '{"demo":{"side":{"path":"motion.svg"}}}'
            )
            self.assertEqual(len(m.audit(root)[1]), 1)

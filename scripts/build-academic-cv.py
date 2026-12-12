"""Export the current dated bilingual CV and the stable compatibility links."""
from pathlib import Path
import argparse
import json
import runpy
import shutil

ROOT = Path(__file__).resolve().parents[1]
VERSION = json.loads((ROOT / 'content' / 'site-meta.json').read_text())['cvVersion']
parser = argparse.ArgumentParser()
parser.add_argument('--output-dir', type=Path, default=ROOT / 'public' / 'cv')
parser.add_argument('--date', default=VERSION, choices=[VERSION])
parser.add_argument('--suffix', default='')
args = parser.parse_args()
runpy.run_path(str(ROOT / 'scripts' / 'build-academic-cv-layout.py'), run_name='__main__')
args.output_dir.mkdir(parents=True, exist_ok=True)
for language in ('ZH', 'EN'):
    source = ROOT / 'output' / 'pdf' / f'Xiuling_Wang_CV_{language}_{VERSION}.pdf'
    target = args.output_dir / f'Xiuling_Wang_CV_{language}{args.suffix}.pdf'
    shutil.copy2(source, target)
    shutil.copy2(source, args.output_dir / source.name)
    print(target)

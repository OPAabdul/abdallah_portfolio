"""Export only public stream metadata from the desktop monitor."""
import argparse
from datetime import datetime, timezone
import json
from pathlib import Path
from urllib.request import urlopen


def export(state, observed):
    categories = state.get('categories', {}).values()
    lookup = {(s['platform'], s['channel'].lower()): s for c in categories
              for s in c.get('streams', []) if s.get('channel') and s.get('platform')}
    rows = []
    for worker in state.get('workers', []):
        if worker.get('state') != 'recording':
            continue
        name = worker['channel']
        platform = worker['platform']
        match = lookup.get((platform, name.lower()), {})
        rows.append(dict(channel=name, platform=platform, title=match.get('title'),
                         category=match.get('category') or worker.get('category'),
                         viewers=match.get('viewers'), started=match.get('started_at')))
    return {'observed': observed, 'streams': rows}


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--archive', type=Path)
    parser.add_argument('--output', type=Path, default=Path(__file__).resolve().parents[1] / 'streams.json')
    args = parser.parse_args()
    if args.archive:
        state = json.loads(args.archive.read_text())
        stamp = max(c['updated'] for c in state['categories'].values() if c.get('updated'))
        now = datetime.fromtimestamp(stamp, timezone.utc)
    else:
        with urlopen('http://127.0.0.1:8765/api/state', timeout=10) as response:
            state = json.load(response)
        now = datetime.now(timezone.utc)
    temp = args.output.with_suffix('.tmp')
    temp.write_text(json.dumps(export(state, now.isoformat()), ensure_ascii=False))
    temp.replace(args.output)

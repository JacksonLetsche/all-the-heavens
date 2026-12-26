# Turns gun_plan.py output into site/models/<id>.plan.json and WebP hull views.
# python3 tools/plan-finish.py <raw_dir> <id> [spinal_count]
import sys, json, cv2
raw, ID = sys.argv[1], sys.argv[2]; spinal = int(sys.argv[3]) if len(sys.argv) > 3 else 0
LAB = [('spinal','Spinal gun'),('heavy3','Heavy triple turrets'),('std3','Standard triple turrets'),('heavy2','Heavy twin turrets'),('med2','Medium twin turrets'),
       ('dp','Dual-purpose triple turrets'),('pipl','PIP flare launchers, large mount'),('rotary','Rotary point-defence guns'),('pdquad','Point-defence quad mounts'),('small','Small twin cannon pairs')]
d = json.load(open(f'{raw}/{ID}.plan.raw.json')); c = d.pop('counts'); d.pop('faces', None)
if spinal: c['spinal'] = spinal
for v in d['views']:
    v.pop('cam', None)
    im = cv2.imread(f"{raw}/{ID}-{v['id']}.png", cv2.IMREAD_UNCHANGED)
    cv2.imwrite(f"site/models/plans/{ID}-{v['id']}.webp", im, [cv2.IMWRITE_WEBP_QUALITY, 62]); v['img'] = f"models/plans/{ID}-{v['id']}.webp"
d['types'] = [{'id': k, 'label': l, 'n': c[k], **({'note': 'In the prow'} if k == 'spinal' else {})} for k, l in LAB if c.get(k)]
d['total'] = sum(t['n'] for t in d['types']); d['mirror'] = 'The port broadside mirrors the starboard.'
json.dump(d, open(f'site/models/{ID}.plan.json', 'w'), separators=(',', ':')); print(ID, d['total'], [(t['label'], t['n']) for t in d['types']])

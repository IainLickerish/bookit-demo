import json, glob, os, re, sys, collections
P = json.load(open(os.path.expanduser('~/bookit-trial/zz/factory/config.json')))['prices_usd_per_mtok']
def price(model):
    for k,v in P.items():
        if k.split('-')[1] in model: return v
    return None
def cost_of(path):
    c=0.0; toks=0; seen=set(); unknown=set(); first=None
    for line in open(path, encoding='utf-8'):
        try: e=json.loads(line)
        except: continue
        if first is None and e.get('type')=='user':
            m=e.get('message',{}).get('content'); first = m if isinstance(m,str) else json.dumps(m)
        msg=e.get('message') or {}
        u=msg.get('usage'); mid=msg.get('id')
        if not u or e.get('type')!='assistant' or mid in seen: continue
        seen.add(mid)
        p=price(msg.get('model','')) 
        if not p: unknown.add(msg.get('model')); continue
        cc=u.get('cache_creation') or {}
        w1=cc.get('ephemeral_1h_input_tokens',0); w5=cc.get('ephemeral_5m_input_tokens', u.get('cache_creation_input_tokens',0)-w1)
        t=(u.get('input_tokens',0)*p['input']+u.get('output_tokens',0)*p['output']+w5*p['cache_write_5m']+w1*p['cache_write_1h']+u.get('cache_read_input_tokens',0)*p['cache_read'])/1e6
        c+=t; toks+=u.get('input_tokens',0)+u.get('output_tokens',0)+u.get('cache_read_input_tokens',0)+u.get('cache_creation_input_tokens',0)
    return c,toks,first or '',unknown
base=os.path.expanduser('~/.claude/projects')
out=collections.defaultdict(lambda:[0.0,0])
unk=set()
for f in glob.glob(base+'/C--Users-Iainl-bookit-trial-zz/**/*.jsonl', recursive=True):
    c,t,first,u=cost_of(f); unk|=u
    m=re.search(r'jobs\W{1,4}(\d{3}-[a-z0-9-]+)', first)
    k='zz '+(m.group(1) if m else 'orchestrator')
    out[k][0]+=c; out[k][1]+=t
for d in glob.glob(base+'/C--Users-Iainl-bookit-trial-own*'):
    m=re.search(r'(A-TR-\d-\d)$', d); k='own '+(m.group(1) if m else 'main-checkout')
    for f in glob.glob(d+'/**/*.jsonl', recursive=True):
        c,t,_,u=cost_of(f); unk|=u; out[k][0]+=c; out[k][1]+=t
for k in sorted(out): print(f"{k:45s} ${out[k][0]:7.2f}  {out[k][1]/1e3:8.0f}k tokens")
for side in ('zz','own'): print(side,'total $%.2f'%sum(v[0] for k,v in out.items() if k.startswith(side)))
print('unpriced models:',unk)

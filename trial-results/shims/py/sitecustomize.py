# Trial shim: Windows cannot exec "#!/usr/bin/env python3" scripts directly; run them with this Python.
import subprocess, sys, os
_orig = subprocess.Popen.__init__
def _init(self, args, *a, **kw):
    try:
        if isinstance(args, (list, tuple)) and args and os.path.isfile(str(args[0])) and not str(args[0]).lower().endswith('.exe'):
            with open(str(args[0]), 'rb') as fh:
                first = fh.readline()
            if first.startswith(b'#!') and b'python' in first:
                args = [sys.executable, str(args[0]), *args[1:]]
    except Exception:
        pass
    _orig(self, args, *a, **kw)
subprocess.Popen.__init__ = _init

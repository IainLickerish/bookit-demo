# Trial shim (Windows has no fcntl): flock via msvcrt byte-range locking.
import msvcrt, os, time
LOCK_SH, LOCK_EX, LOCK_NB, LOCK_UN = 1, 2, 4, 8
def flock(f, op):
    fd = f if isinstance(f, int) else f.fileno()
    os.lseek(fd, 0, 0)
    if op & LOCK_UN:
        try: msvcrt.locking(fd, msvcrt.LK_UNLCK, 1)
        except OSError: pass
        return
    while True:
        try:
            msvcrt.locking(fd, msvcrt.LK_NBLCK, 1); return
        except OSError:
            if op & LOCK_NB: raise BlockingIOError("locked")
            time.sleep(0.05)

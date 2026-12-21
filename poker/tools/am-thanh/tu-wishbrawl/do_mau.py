import sys, glob, importlib.util
spec=importlib.util.spec_from_file_location("am","C:/LUMALab/games/Wishbrawl/game/tools/sfx/am_v2_xu_ly.py"); am=importlib.util.module_from_spec(spec); spec.loader.exec_module(am)
np=am.np
def c(x):
    mag=np.abs(np.fft.rfft(x))**2; f=np.fft.rfftfreq(len(x),1/am.SR)
    cen=(mag*f).sum()/mag.sum()
    bands=[(0,200),(200,1000),(1000,4000),(4000,8000),(8000,22050)]
    return f"{cen:5.0f} | "+" ".join(f"{10*np.log10(mag[(f>=a)&(f<b)].sum()/mag.sum()+1e-9):4.0f}" for a,b in bands)
for pat in sys.argv[1:]:
    for p in sorted(glob.glob(pat))[:2]:
        print(p.split("/")[-1][-40:].ljust(40), c(am.read(p,highpass=False)))

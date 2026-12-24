import importlib.util, glob, os, sys
sys.argv=["x","C:/LUMALab/games/Wishbrawl/game"]
src=open("xu_ly.py",encoding="utf-8").read().replace("\nmain()\n","\n")
exec(compile(src,"xu_ly","exec"))
for code in ds.S:
    vals=[]
    for p in sorted(glob.glob(os.path.join(HERE,"goc",code+"_[0-9].flac"))):
        seg,m,reasons,pen=process(code,p)
        vals.append(f"{m['centroid']:.0f}/{m['mid']:.0f}")
    print(code, vals)

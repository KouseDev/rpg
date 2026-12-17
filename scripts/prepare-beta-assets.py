"""Prepare supplied 0.7.1 assets privately; requires Python/Pillow/libarchive.
python scripts/prepare-beta-assets.py /path/to/HouseTexture.rar /path/to/aetherion-adventurer-rig.glb
"""
import ctypes as C, shutil, sys, pathlib, io
from PIL import Image, ImageOps, ImageEnhance
rar,rig=map(pathlib.Path,sys.argv[1:3])
out=pathlib.Path(__file__).resolve().parents[1]/'public/assets'
out.mkdir(parents=True,exist_ok=True);(out/'media').mkdir(exist_ok=True)
if rig.open('rb').read(4)!=b'glTF':raise ValueError('Expected glTF binary')
shutil.copyfile(rig,out/'adventurer.glb')
lib=C.CDLL('libarchive.so.13');p=C.c_void_p
def bind(name,res,args):
 f=getattr(lib,name);f.restype=res;f.argtypes=args;return f
a=bind('archive_read_new',p,[])();bind('archive_read_support_format_all',C.c_int,[p])(a);bind('archive_read_support_filter_all',C.c_int,[p])(a)
assert bind('archive_read_open_filename',C.c_int,[p,C.c_char_p,C.c_size_t])(a,str(rar).encode(),10240)==0
next_entry=bind('archive_read_next_header',C.c_int,[p,C.POINTER(p)]);name=bind('archive_entry_pathname',C.c_char_p,[p]);size=bind('archive_entry_size',C.c_longlong,[p]);read=bind('archive_read_data',C.c_ssize_t,[p,p,C.c_size_t]);skip=bind('archive_read_data_skip',C.c_int,[p]);free=bind('archive_read_free',C.c_int,[p]);e=p();found=set()
try:
 while next_entry(a,C.byref(e))==0:
  nm=name(e).decode();m={'HouseTexture/HouseTexture_Albedo.png':'ruin-stone','HouseTexture/HouseTexture_Normal.png':'ruin-normal'}.get(nm)
  if not m:skip(a);continue
  n=size(e);assert 0<n<10_000_000
  buf=C.create_string_buffer(n);pos=0
  while pos<n:
   r=read(a,C.byref(buf,pos),n-pos);assert r>0;pos+=r
  im=Image.open(io.BytesIO(buf.raw)).convert('RGB');assert im.size==(2048,2048)
  im=im.crop((8,800,144,936)).resize((256,256),Image.Resampling.LANCZOS)
  tile=Image.new('RGB',(512,512));tile.paste(im,(0,0));tile.paste(ImageOps.mirror(im),(256,0));tile.paste(ImageOps.flip(im),(0,256));tile.paste(ImageOps.flip(ImageOps.mirror(im)),(256,256))
  if m=='ruin-stone':tile=ImageEnhance.Brightness(tile).enhance(1.22)
  tile.save(out/'media'/f'{m}.webp',quality=90,method=5);found.add(m)
finally:free(a)
assert found=={'ruin-stone','ruin-normal'}

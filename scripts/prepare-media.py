"""Prepare compact private game assets from supplied original archives. Pillow + libarchive required."""
import ctypes as C, io, re, sys, zipfile, subprocess
from pathlib import Path
from PIL import Image
src=Path(sys.argv[1] if len(sys.argv)>1 else '../upload')
out=Path(__file__).resolve().parents[1]/'public/assets/media'
out.mkdir(parents=True,exist_ok=True)
def png(z,n): return Image.open(io.BytesIO(z.read(n))).convert('RGBA')
with zipfile.ZipFile(src/'30_Enemy_graphic.zip') as z:
    for i in range(1,31):
        im=png(z,f'30_Enemy_graphic/enemy/B_{i}_high_resolution.png')
        im=im.crop(im.getbbox());im.thumbnail((440,440),Image.Resampling.LANCZOS)
        im.save(out/f'creature-{i}.webp',quality=86,method=5)
    for name in ('beach','grave','ranch','throne'):
        im=png(z,f'30_Enemy_graphic/background/{name}.png').convert('RGB'); im.thumbnail((1280,720))
        im.save(out/f'bg-{name}.webp',quality=86,method=5)
# High-res separated body sprites; compare with assembled + original individual frames.
# Use isolated frames for portraits, retain the same character and direction across animations.
with zipfile.ZipFile(src/'Separated_Shadow_Optimized_Spritesheets.zip') as z, zipfile.ZipFile(src/'Assembled_Shadow_Optimized_Spritesheets.zip') as a, zipfile.ZipFile(src/'Assembled_Shadow_Uncompressed_Frames.zip') as f:
    for anim in ('Idle','Walk_Forward','Run','Battlecry','Attack_01','Hit','Death'):
        base=f'x320p_Spritesheets/{anim}/{anim}_Body_000.png'
        sheet=png(z,base); size=320
        assembled=png(a,f'x180p_Spritesheets/{anim}/{anim}_Body_000.png')
        count=len([n for n in f.namelist() if n.startswith(f'Frames_180x180/{anim}/Body/000/') and n.endswith('.png')])
        assert count and count<=sheet.width//size*(sheet.height//size) and count<=assembled.width//180*(assembled.height//180)
        images=[]
        for i in range(0,count,2):
            x=(i%(sheet.width//size))*size;y=(i//(sheet.width//size))*size
            im=sheet.crop((x,y,x+size,y+size))
            if im.getbbox(): images.append(im)
        bounds=[im.getbbox() for im in images]; box=(min(b[0] for b in bounds),min(b[1] for b in bounds),max(b[2] for b in bounds),max(b[3] for b in bounds))
        # fixed crop centered on sprite across the entire animation
        frames=[]
        for im in images:
            im=im.crop(box);im.thumbnail((190,190),Image.Resampling.LANCZOS);canvas=Image.new('RGBA',(192,192));canvas.alpha_composite(im,((192-im.width)//2,192-im.height));frames.append(canvas)
        frames[0].save(out/f'ice-{anim.lower()}.webp',save_all=True,append_images=frames[1:],duration=90,loop=0,quality=82,method=4)
# Copy sound variations without recompression; explicit selection of MP3s only.
lib=C.CDLL('libarchive.so.13')
def bind(name,res,args):
    fun=getattr(lib,name);fun.restype=res;fun.argtypes=args;return fun
p=C.c_void_p; sz=C.c_size_t
new=bind('archive_read_new',p,[]); support=bind('archive_read_support_format_all',C.c_int,[p]); filt=bind('archive_read_support_filter_all',C.c_int,[p]); op=bind('archive_read_open_filename',C.c_int,[p,C.c_char_p,sz]); nxt=bind('archive_read_next_header',C.c_int,[p,C.POINTER(p)]); pname=bind('archive_entry_pathname',C.c_char_p,[p]); psize=bind('archive_entry_size',C.c_longlong,[p]); read=bind('archive_read_data',C.c_ssize_t,[p,p,sz]); skip=bind('archive_read_data_skip',C.c_int,[p]); free=bind('archive_read_free',C.c_int,[p])
ar=new();filt(ar);support(ar);assert op(ar,str(src/'Monsters SFX Vol.1.rar').encode(),10240)==0
entry=p(); sounds=[]
try:
    while nxt(ar,C.byref(entry))==0:
        name=pname(entry).decode();size=psize(entry)
        if re.fullmatch(r'Monsters/[A-Za-z0-9_]+\.mp3',name) or name.endswith('Asset_USAGE.txt'):
            assert 0<size<1_000_000
            b=C.create_string_buffer(size);off=0
            while off<size:
                n=read(ar,C.byref(b,off),size-off);assert n>0;off+=n
            if name.endswith('.mp3'):
                dest='sfx-'+Path(name).name.lower();subprocess.run(['ffmpeg','-hide_banner','-loglevel','error','-y','-i','pipe:0','-t','6','-ac','1','-ar','32000','-b:a','64k',str(out/dest)],input=b.raw,check=True);sounds.append(dest)
            else:
                print('SFX usage:',b.raw.decode(errors='replace'))
        else:skip(ar)
finally:free(ar)
print(len(sounds),'sons',len(list(out.iterdir())),'arquivos')

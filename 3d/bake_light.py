# 昼と夜の光をライトマップに焼いて wabisabizen-site/public/3d/ に書き出す(.blendは保存しない)
# 使い方: blender 3d/kominka-cafe/kominka_cafe.blend --background --python 3d/bake_light.py          (本番: M1・メモリ16GBで約1時間)
#         blender 3d/kominka-cafe/kominka_cafe.blend --background --python 3d/bake_light.py -- fast  (確認用)
#         末尾に room / furn / ext を付けると、その範囲だけ焼き直す(例: -- furn は家具だけ)
# 各ランプの明るさは、オブジェクトのカスタムプロパティ day / night で決まる。
# 形を変えたときは、対象メッシュの2つ目のUV「Lightmap」も展開し直すこと。
import bpy,sys,time,math,os,tempfile
import numpy as np
WEB=os.path.abspath(os.path.join(os.path.dirname(bpy.data.filepath),'..','..','wabisabizen-site','public','3d'))+os.sep; os.makedirs(WEB,exist_ok=True)
OUT=tempfile.mkdtemp()+os.sep; ARGS=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []; FAST='fast' in ARGS; ONLY=[a for a in ARGS if a in('room','furn','ext')] or ['room','furn','ext']
def gpu(S):
    p=bpy.context.preferences.addons['cycles'].preferences
    for t in('METAL','OPTIX','CUDA','HIP'):
        try: p.compute_device_type=t
        except TypeError: continue
        (p.refresh_devices if hasattr(p,'refresh_devices') else p.get_devices)()
        if any(d.type==t for d in p.devices):
            for d in p.devices: d.use=d.type==t
            S.cycles.device='GPU'; return
S=bpy.context.scene; gpu(S); vl=S.view_layers[0]; T0=time.time(); log=lambda *a:print('BAKE',round(time.time()-T0),*a,flush=True)
SC=dict(day=4.,night=1.5)
def mode(m):
    for o in S.objects:
        if o.type=='LIGHT': o.data.energy=o[m]; o.hide_render=o[m]==0
    w=S.world; bg=next(x for x in w.node_tree.nodes if x.type=='BACKGROUND'); v=list(w[m]); bg.inputs[0].default_value=(*v[:3],1); bg.inputs[1].default_value=v[3]
J={}
for g in('room','furn','ext'):
    os_=[o for o in S.objects if o.get('atlas')==g]; bpy.ops.object.select_all(action='DESELECT')
    for o in os_: o.select_set(True)
    vl.objects.active=os_[0]; bpy.ops.object.join(); J[g]=vl.objects.active
log('joined')
B=S.render.bake; B.use_pass_direct=B.use_pass_indirect=True; B.use_pass_color=False; S.cycles.use_denoising=False; S.cycles.diffuse_bounces=5
def denoise(f,im):
    sc=bpy.data.scenes.new('dn'); sc.render.resolution_x,sc.render.resolution_y=im.size; sc.render.resolution_percentage=100
    cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); sc.collection.objects.link(cam); sc.camera=cam; sc.render.engine='CYCLES'; sc.cycles.samples=1
    t=bpy.data.node_groups.new('dn','CompositorNodeTree'); sc.compositing_node_group=t; t.interface.new_socket('Image',in_out='OUTPUT',socket_type='NodeSocketColor')
    a=t.nodes.new('CompositorNodeImage');a.image=im; d=t.nodes.new('CompositorNodeDenoise'); g=t.nodes.new('NodeGroupOutput'); t.links.new(a.outputs[0],d.inputs[0]); t.links.new(d.outputs[0],g.inputs[0])
    sc.render.image_settings.file_format='OPEN_EXR'; sc.render.filepath=f; bpy.ops.render.render(write_still=True,scene=sc.name); bpy.data.scenes.remove(sc)
    r=bpy.data.images.load(f); r.colorspace_settings.name='Non-Color'; w,h=r.size; x=np.empty(w*h*4,'f'); r.pixels.foreach_get(x); return x.reshape(h,w,4)
for g,size,spp in(('room',2048,160),('furn',2048,128),('ext',2048,64)):
    if g not in ONLY: continue
    if FAST: size//=2; spp=24
    o=J[g]; o.data.uv_layers.active=o.data.uv_layers['Lightmap']; img=bpy.data.images.new('LM',size,size,float_buffer=True,alpha=False); img.colorspace_settings.name='Non-Color'
    for s in o.material_slots:
        s.material=s.material.copy(); nt=s.material.node_tree; n=nt.nodes.new('ShaderNodeTexImage'); n.image=img; u=nt.nodes.new('ShaderNodeUVMap'); u.uv_map='Lightmap'; nt.links.new(u.outputs[0],n.inputs[0])
        for t in nt.nodes: t.select=False
        n.select=True; nt.nodes.active=n
    for m in('day','night'):
        mode(m); bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); vl.objects.active=o; S.cycles.samples=spp; S.render.use_persistent_data=False
        bpy.ops.object.bake(type='DIFFUSE',pass_filter={'DIRECT','INDIRECT'},margin=5); f=OUT+f'{g}_{m}.exr'; img.filepath_raw=f; img.file_format='OPEN_EXR'; img.save()
        i2=bpy.data.images.load(f); i2.colorspace_settings.name='Non-Color'; x=denoise(OUT+f'dn_{g}_{m}.exr',i2); log(g,m,'p50/p99',np.percentile(x[...,:3],[50,99]).round(3))
        v=np.nan_to_num(np.clip(x[...,:3]/SC[m],0,1)); y=np.ones((size,size,4),'f'); y[...,:3]=np.where(v<=.0031308,v*12.92,1.055*v**(1/2.4)-.055)
        q=bpy.data.images.new('o',size,size); q.colorspace_settings.name='Non-Color'; q.pixels.foreach_set(y.ravel()); q.filepath_raw=WEB+f'light-{g}-{m}.webp'; q.file_format='WEBP'; q.save(quality=88)
if len(ONLY)<3: sys.exit()
mode('day'); pc=bpy.data.cameras.new('pano'); pc.type='PANO'; pc.panorama_type='EQUIRECTANGULAR'; po=bpy.data.objects.new('pano',pc); S.collection.objects.link(po); po.location=(.5,1.1,1.45); po.rotation_euler=(math.pi/2,0,0); S.camera=po
S.render.resolution_x,S.render.resolution_y=512,256; S.render.resolution_percentage=100; S.cycles.samples=64; S.cycles.use_denoising=True; S.render.image_settings.file_format='HDR'; S.render.filepath=WEB+'env.hdr'; bpy.ops.render.render(write_still=True); log('env done')

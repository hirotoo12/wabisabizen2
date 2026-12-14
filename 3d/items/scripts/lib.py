import bpy,math,random,sys,os
import numpy as np
from math import pi,sin,cos,radians
from mathutils import Vector as V, Matrix as M, noise as N
CAM=(.54,.16,.32); AIM=.103; FH=.325
for c in (bpy.data.objects,bpy.data.meshes,bpy.data.materials,bpy.data.lights,bpy.data.cameras):
    for x in list(c): c.remove(x)
S=bpy.context.scene; COL=bpy.data.collections.new('Drink'); S.collection.children.link(COL)
R=random.Random(7)
def lin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return tuple(x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4 for x in c)
# ---------- mesh
def mesh(name,vs,fs,mat,col=COL,ior=None,smooth=True,sharp=40):
    me=bpy.data.meshes.new(name); me.from_pydata([tuple(v) for v in vs],[],fs); me.update()
    if smooth:
        me.polygons.foreach_set('use_smooth',[True]*len(me.polygons))
        if sharp: me.set_sharp_from_angle(angle=radians(sharp))
    if ior is not None:
        a=me.attributes.new('ior','FLOAT','FACE'); a.data.foreach_set('value',np.asarray(ior,'f'))
    me.materials.append(mat); o=bpy.data.objects.new(name,me); col.objects.link(o); return o
def cr(P,n=8):
    """catmull-rom through P"""
    P=[np.array(p,float) for p in P]; Q=[2*P[0]-P[1]]+P+[2*P[-1]-P[-2]]; out=[]
    for i in range(1,len(Q)-2):
        for k in range(n):
            t=k/n; a,b,c,d=Q[i-1:i+3]; out.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
    out.append(P[-1]); return [tuple(p) for p in out]
def lathe(name,prof,mat,iors=None,seg=160,f=None,col=COL,sharp=40):
    """prof (r,z) bottom->top outside = outward normals. f(th,r,z)->(r,z)"""
    vs=[];fs=[];io=[]; n=len(prof)
    for r,z in prof:
        for j in range(seg):
            t=2*pi*j/seg; rr,zz=(r,z) if f is None else f(t,r,z); vs.append((rr*cos(t),rr*sin(t),zz))
    for i in range(n-1):
        for j in range(seg):
            k=(j+1)%seg; fs.append((i*seg+j,i*seg+k,(i+1)*seg+k,(i+1)*seg+j)); io.append(iors[i] if iors else 1.5)
    o=mesh(name,vs,fs,mat,col,io,sharp=None)
    import bmesh; bm=bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm,verts=[v for v in bm.verts if v.co.xy.length<1e-6],dist=1e-6)
    bm.to_mesh(o.data); bm.free(); o.data.set_sharp_from_angle(angle=radians(sharp)); return o
def rin(prof,z):
    zs=[p[1] for p in prof]; rs=[p[0] for p in prof]; return float(np.interp(z,zs,rs))
def spheres(name,items,mat,sub=2,ior=None,f=None):
    import bmesh; bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=1); bv=np.array([v.co[:] for v in bm.verts]); bf=[[v.index for v in q.verts] for q in bm.faces]; bm.free()
    vs=[];fs=[]
    for p,r in items:
        b=len(vs); vs+=[tuple(x) for x in bv*r+np.array(p)]; fs+=[tuple(i+b for i in q) for q in bf]
    return mesh(name,vs,fs,mat,ior=None if ior is None else [ior]*len(fs),sharp=None)
def box(c,s,rot,bev=.12,seg=3,nz=0,flip=False):
    """rounded cube verts/faces"""
    import bmesh; bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.subdivide_edges(bm,edges=bm.edges[:],cuts=3,use_grid_fill=True)
    bmesh.ops.bevel(bm,geom=[e for e in bm.edges if e.calc_face_angle(0)>1],offset=bev,segments=seg,affect='EDGES',profile=.5)
    if flip: bmesh.ops.reverse_faces(bm,faces=bm.faces[:])
    bm.verts.index_update(); E=rot.to_3x3(); c=V(c); o=V([R.random()*50 for _ in range(3)]); out=[]
    for v in bm.verts:
        p=v.co.copy(); p+=nz*V((N.noise(p*2+o),N.noise(p*2+o+V((9,0,0))),N.noise(p*2+o+V((0,9,0))))); p=V((p.x*s[0],p.y*s[1],p.z*s[2])); out.append(tuple(E@p+c))
    fs=[tuple(v.index for v in q.verts) for q in bm.faces]; bm.free(); return out,fs
def rrot(): return M.Rotation(R.random()*6.28,4,'Z')@M.Rotation(R.random()*6.28,4,'X')@M.Rotation(R.random()*6.28,4,'Y')
def join(parts):
    vs=[];fs=[]
    for a,b in parts: n=len(vs); vs+=a; fs+=[tuple(i+n for i in q) for q in b]
    return vs,fs
def tube(name,pts,rad,mat,seg=14,n=10):
    P=cr(pts,n); rs=np.interp(np.linspace(0,1,len(P)),np.linspace(0,1,len(rad)),rad); vs=[];fs=[]; up=V((.3,.9,.1))
    for i,p in enumerate(P):
        t=(V(P[min(i+1,len(P)-1)])-V(P[max(i-1,0)])).normalized(); a=t.cross(up).normalized(); b=t.cross(a)
        vs+=[tuple(V(p)+float(rs[i])*(a*cos(2*pi*k/seg)+b*sin(2*pi*k/seg))) for k in range(seg)]
    for i in range(len(P)-1):
        for k in range(seg): q=(k+1)%seg; fs.append((i*seg+k,(i+1)*seg+k,(i+1)*seg+q,i*seg+q))
    fs+=[tuple(range(seg)),tuple(range(len(vs)-seg,len(vs)))[::-1]]; return mesh(name,vs,fs,mat,sharp=None)
def remesh(o,vox,smooth=3,dec=None):
    m=o.modifiers.new('r','REMESH'); m.mode='VOXEL'; m.voxel_size=vox; m.use_smooth_shade=True
    if smooth: s=o.modifiers.new('s','SMOOTH'); s.iterations=smooth; s.factor=.5
    dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); o.modifiers.clear(); mt=o.data.materials[0]; o.data=me
    if not me.materials: me.materials.append(mt)
    me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); return o
def disp(o,f):
    me=o.data; nn=[v.normal.copy() for v in me.vertices]
    for v,n in zip(me.vertices,nn): v.co+=n*f(v.co,n)
    me.update(); return o
def xf(o,loc=(0,0,0),rot=None,s=1):
    o.data.transform(M.Translation(loc)@(rot or M())@M.Scale(s,4)); return o
# ---------- materials
def nt(name):
    m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); out=t.nodes.new('ShaderNodeOutputMaterial'); return m,t,out
def nd(t,k,**kw):
    n=t.nodes.new('ShaderNode'+k)
    for a,v in kw.items():
        if a.startswith('i_'): n.inputs[a[2:].replace('_',' ')].default_value=v
        else: setattr(n,a,v)
    return n
def bump(t,scale,dist,detail=4,kind='noise',stretch=None,rough=.55,base=None):
    c=nd(t,'TexCoord'); src=c.outputs['Object']
    if stretch: mp=nd(t,'Mapping'); mp.inputs['Scale'].default_value=stretch; t.links.new(src,mp.inputs[0]); src=mp.outputs[0]
    x=nd(t,'TexNoise') if kind=='noise' else nd(t,'TexVoronoi'); x.inputs['Scale'].default_value=scale
    if kind=='noise': x.inputs['Detail'].default_value=detail; x.inputs['Roughness'].default_value=rough
    b=nd(t,'Bump'); b.inputs['Distance'].default_value=dist; b.inputs['Strength'].default_value=1; t.links.new(src,x.inputs['Vector']); t.links.new(x.outputs[0],b.inputs['Height'])
    if base: t.links.new(base.outputs[0],b.inputs['Normal'])
    return b
def clear(name,T=None,depth=.06,scatter=None,rough=0.,bmp=None,tint=(1,1,1),shadow=1.):
    """物理的な透明体。iorは面属性。T=depthメートル進んだときの透過色"""
    m,t,out=nt(name); a=nd(t,'Attribute',attribute_name='ior'); g=nd(t,'BsdfGlass'); g.inputs['Color'].default_value=(*tint,1); g.inputs['Roughness'].default_value=rough; t.links.new(a.outputs['Fac'],g.inputs['IOR'])
    if bmp: b=bump(t,*bmp); t.links.new(b.outputs[0],g.inputs['Normal'])
    lp=nd(t,'LightPath'); tr=nd(t,'BsdfTransparent'); tr.inputs[0].default_value=(shadow,)*3+(1,); mx=nd(t,'MixShader'); t.links.new(lp.outputs['Is Shadow Ray'],mx.inputs[0]); t.links.new(g.outputs[0],mx.inputs[1]); t.links.new(tr.outputs[0],mx.inputs[2]); t.links.new(mx.outputs[0],out.inputs['Surface'])
    if T:
        sg=[-math.log(max(x,1e-4))/depth for x in T]; d=max(sg)*1.001; ab=nd(t,'VolumeAbsorption'); ab.inputs['Color'].default_value=(*[1-s/d for s in sg],1); ab.inputs['Density'].default_value=d; v=ab
        if scatter: sc=nd(t,'VolumeScatter'); sc.inputs['Color'].default_value=(*scatter[0],1); sc.inputs['Density'].default_value=scatter[1]; sc.inputs['Anisotropy'].default_value=.4; ad=nd(t,'AddShader'); t.links.new(ab.outputs[0],ad.inputs[0]); t.links.new(sc.outputs[0],ad.inputs[1]); v=ad
        t.links.new(v.outputs[0],out.inputs['Volume'])
    return m
def solid(name,col,rough=.5,sss=0,srad=(1,.5,.3),coat=0,metal=0,bmp=None,ramp=None,spec=.5,trans=0,crough=.08,ior=1.45,speck=None):
    """ramp: [(z,color)...] 高さで色が変わる(境目はノイズで揺らす) = (stops, wobble, scale)"""
    m,t,out=nt(name); p=nd(t,'BsdfPrincipled'); I=p.inputs; I['Base Color'].default_value=(*col,1); I['Roughness'].default_value=rough; I['Metallic'].default_value=metal; I['Coat Weight'].default_value=coat; I['Coat Roughness'].default_value=crough; I['Specular IOR Level'].default_value=spec; I['Transmission Weight'].default_value=trans; I['IOR'].default_value=ior
    if sss: I['Subsurface Weight'].default_value=1; I['Subsurface Radius'].default_value=srad; I['Subsurface Scale'].default_value=sss
    if bmp:
        b=None
        for q in(bmp if isinstance(bmp,list) else [bmp]): b=bump(t,*q,base=b)
        t.links.new(b.outputs[0],I['Normal'])
    c=None
    if ramp:
        st,wob,sc=ramp; tc=nd(t,'TexCoord'); sp=nd(t,'SeparateXYZ'); no=nd(t,'TexNoise'); no.inputs['Scale'].default_value=sc; no.inputs['Detail'].default_value=5; t.links.new(tc.outputs['Object'],no.inputs['Vector']); t.links.new(tc.outputs['Object'],sp.inputs[0])
        z0,z1=st[0][0],st[-1][0]; ma=nd(t,'Math',operation='MULTIPLY_ADD'); ma.inputs[1].default_value=wob; ma.inputs[2].default_value=-wob/2; t.links.new(no.outputs[0],ma.inputs[0]); ad=nd(t,'Math',operation='ADD'); t.links.new(ma.outputs[0],ad.inputs[0]); t.links.new(sp.outputs[2],ad.inputs[1])
        mr=nd(t,'MapRange'); mr.inputs['From Min'].default_value=z0; mr.inputs['From Max'].default_value=z1; t.links.new(ad.outputs[0],mr.inputs['Value']); cr_=nd(t,'ValToRGB'); e=cr_.color_ramp.elements
        while len(e)<len(st): e.new(.5)
        for q,(z,k) in zip(e,st): q.position=(z-z0)/(z1-z0)
        for q,(z,k) in zip(e,st): q.color=(*k,1)
        t.links.new(mr.outputs[0],cr_.inputs[0]); c=cr_.outputs[0]
    if speck:
        (sc,th,k)=speck; tc=nd(t,'TexCoord'); no=nd(t,'TexNoise'); no.inputs['Scale'].default_value=sc; no.inputs['Detail'].default_value=2; t.links.new(tc.outputs['Object'],no.inputs['Vector']); mr=nd(t,'MapRange'); mr.inputs['From Min'].default_value=th; mr.inputs['From Max'].default_value=th+.04; t.links.new(no.outputs[0],mr.inputs['Value'])
        mx=nd(t,'Mix',data_type='RGBA'); t.links.new(mr.outputs[0],mx.inputs[0]); mx.inputs[6].default_value=(*col,1); mx.inputs[7].default_value=(*k,1)
        if c: t.links.new(c,mx.inputs[6])
        c=mx.outputs[2]
    if c: t.links.new(c,I['Base Color'])
    t.links.new(p.outputs[0],out.inputs['Surface']); return m
# ---------- 共通パーツ
GLASS=lambda: clear('glass',tint=(.985,.995,.99),shadow=.80)
SUN_O=[(0,.0015),(.024,.0005),(.0285,.001),(.0297,.0028),(.0275,.0043),(.018,.0065),(.0098,.011),(.0070,.017),(.0068,.023),(.0095,.0295),(.0185,.0370),(.0275,.0490),(.0312,.063),(.0308,.078),(.0288,.095),(.0279,.110),(.0288,.130),(.0308,.150),(.0320,.1672)]
SUN_I=[(0,.0405),(.010,.0412),(.0190,.0455),(.0262,.0545),(.0292,.0655),(.0288,.079),(.0269,.096),(.0260,.111),(.0269,.131),(.0289,.151),(.0303,.1672)]
def vessel(o,i,h,mat=None,top=None):
    """外側+乾いた内側。濡れた内側は液体側の面(屈折率比)が受け持つ"""
    O=cr(o,8); I=cr(i,8); a,b=O[-1],I[-1]; w=(a[0]-b[0])/2; c=((a[0]+b[0])/2,a[1]); rim=[(c[0]+w*cos(x),c[1]+w*sin(x)) for x in np.linspace(0,pi,9)[1:-1]]
    dry=[(rin(I,h),h)]+[p for p in I if p[1]>h+1e-5]; return lathe('glass',O+rim+dry[::-1],mat or GLASS(),seg=192),I
def fill(name,I,h,mat,z0=None,gi=1.5,n=1.333,men=.0012):
    """Iに沿う中身。側面はガラスに対する屈折率比、上面は空気に対する屈折率"""
    w=[p for p in I if p[1]<h-1e-5]+[(rin(I,h),h)]
    if z0 is not None: w=[(0,z0),(rin(I,z0),z0)]+[p for p in w if p[1]>z0+1e-5]
    r=w[-1][0]; t=[(r-x,h-men*(1-math.exp(-x/.0012))) for x in(.0004,.0009,.0016,.0026,.004,.007)]+[(r*.4,h-men),(0,h-men)]
    return lathe(name,w+t,mat,[n/gi]*(len(w)-1)+[n]*len(t),seg=192)
def bubbles(I,z0,z1,n,mat,rr=(.00022,.0008),wall=.6):
    L=[]
    for k in range(n):
        z=z0+(z1-z0)*R.random()**.85; q=rr[0]+(rr[1]-rr[0])*R.random()**3; r=rin(I,z)-q*1.15-.00005; a=R.random()*2*pi
        if R.random()>wall: r*=math.sqrt(R.random())
        L.append(((r*cos(a),r*sin(a),z),q))
    return spheres('bubbles',L,mat,2,.75)
def ice(I,z0,z1,n,s,mat):
    P=[];C=[]
    for _ in range(4000):
        if len(C)>=n: break
        z=z0+(z1-z0)*R.random(); rm=rin(I,z)-s*.80; 
        if rm<0: continue
        a=R.random()*6.28; q=rm*math.sqrt(R.random()); c=V((q*cos(a),q*sin(a),z))
        if min(rin(I,z-s*.6),rin(I,z+s*.6))-q<s*.80 or any((c-d).length<s*1.22 for d in C): continue
        C.append(c); P.append(box(c,(s,s*.92,s*.85),rrot(),.16,4,.05))
    vs,fs=join(P); print('ICE',len(C)); return mesh('ice',vs,fs,mat,ior=[.955]*len(fs),sharp=None)
def fbm(p,o=4): return N.fractal(p,1.,2.,o)
def scoop(c,r,mat,seed=3,flat=.93,sub=7):
    import bmesh; bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=r); me=bpy.data.meshes.new('scoop'); bm.to_mesh(me); bm.free(); o=bpy.data.objects.new('scoop',me); COL.objects.link(o); me.materials.append(mat); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); s=V((seed*7.1,seed*3.3,seed)); k=.027/r
    tilt=M.Rotation(.5,3,'X')@M.Rotation(.3,3,'Y')
    def f(p,n):
        q=p*k; w=tilt@q; u=V((math.atan2(w.y,w.x)*1.2,0,w.z*210))+s   # ディッシャーが引いた筋
        d=.0010*fbm(q*55+s)+.0009*N.noise(u)+.0006*N.noise(u*2.3)
        h=N.noise(q*150+s); d-=max(0,h-.30)*.009                     # 気泡・欠け
        d+=.00028*fbm(q*420+s,4)
        z=w.z/.027; k2=N.noise(V((math.atan2(q.y,q.x)*2.2,seed,0))); d+=.0030*math.exp(-((z+.30+.16*k2)/.10)**2)*(1+.8*N.noise(q*160+s))+max(0,-z-.45)*(.002+.005*N.noise(q*120+s))      # 下のはみ出し
        return d/k
    disp(o,f); return xf(o,c,M.Scale(flat,4,(0,0,1)))
def cherry(c,mats,r=.0102,tilt=(0,0),az=0,L=.046):
    vs=[];fs=[]; a,b=48,72
    pr=[]
    for i in range(a+1):
        t=pi*i/a; rr=r*(1+.04*sin(t)**2); d=r*.34*math.exp(-((pi-t)/.34)**2); pr.append((rr*sin(t),-rr*.95*cos(t)-d))
    o=lathe('cherry',pr,mats[0],seg=b,f=lambda th,q,z:(q*(1+.018*cos(2*th+.5)+.012*sin(3*th)),z)); T=M.Rotation(az,4,'Z')@M.Rotation(tilt[0],4,'X')@M.Rotation(tilt[1],4,'Y'); xf(o,c,T)
    z=r*.6; s=tube('stem',[(0,0,z),(.0006,.0004,z+L*.25),(.0030,.0012,z+L*.55),(.0085,.0026,z+L*.83),(.0125,.0034,z+L)],[.00055,.0005,.0005,.0006,.0012],mats[1]); xf(s,c,T)
def cmats(): return solid('cherry',(.50,.0015,.004),.14,sss=.0010,srad=(1,.06,.04),coat=.7,crough=.05,bmp=(260,.00012,3)),solid('stem',(.16,.012,.008),.45,bmp=(500,.0001,3))
def gold(name,pts,mat,s=(.0012,.0034)):
    vs=[];fs=[]
    for p,n in pts:
        n=V(n).normalized(); a=n.orthogonal().normalized(); a.rotate(M.Rotation(R.random()*6.28,3,n)); b=n.cross(a); w=s[0]+(s[1]-s[0])*R.random(); h=w*(.4+.6*R.random()); k=len(vs); o=R.random()*99
        for i in range(5):
            for j in range(5):
                u,v=(i/4-.5),(j/4-.5); e=1+.35*N.noise(V((u*3,v*3,o))); vs.append(tuple(V(p)+a*u*w*e+b*v*h*e+n*(.0004+.28*w*N.noise(V((u*2.4,v*2.4,o+9))))))
        for i in range(4):
            for j in range(4): fs.append((k+i*5+j,k+i*5+5+j,k+i*5+6+j,k+i*5+1+j))
    return mesh(name,vs,fs,mat,sharp=None)
GOLD=lambda: solid('gold',(1.0,.62,.17),.22,metal=1,bmp=(900,.0002,3))
WH={}
def whip(c,R0,H,mat,lobes=7,turn=1.25,depth=.36,seed=0,seg=384,k0=1):
    """星口金: 斜めに流れる深い溝と、重なった段"""
    c=V(c); E=cr([(0,-.06,0),(.74,-.03,0),(1.0,.10,0),(.98,.24,0),(.84,.34,0),(.83,.42,0),(.74,.56,0),(.57,.66,0),(.54,.72,0),(.40,.84,0),(.20,.95,0),(.05,1.04,0),(0,1.07,0)],16); so=V((seed*3.1,2,7))
    def f(t,r,z):
        h=z/H; q=lobes/2*(t+turn*2*pi*.5*h+.25*sin(t+seed)); w=abs(math.sin(q)); k=min(1,r/R0*3)*min(1,max(0,(h+.08)*7)); e=1-k*depth*(1-w**.8)
        n=N.noise(V((cos(t)*1.3,sin(t)*1.3,h*3))+so); return r*e*(1+.07*n),z+k0*(.0011*n+.0016*k*sin(t+h*4)*(1-h))
    o=lathe('whip',[(p[0]*R0,p[1]*H) for p in E],mat,seg=seg,f=f,sharp=179); s_=V((seed+4,2,1)); disp(o,lambda p,q:.00016*k0*fbm(p*260+s_)+.00007*fbm(p*900+s_,2)); WH['o']=o; return xf(o,c)
def onwhip(n,z0=.2,z1=.9):
    me=WH['o'].data; zs=[v.co.z for v in me.vertices]; a,b=min(zs),max(zs); L=[v for v in me.vertices if a+(b-a)*z0<v.co.z<a+(b-a)*z1]; return [(tuple(v.co+v.normal*.0003),tuple(v.normal)) for v in R.sample(L,n)]
CREAM=lambda: solid('cream',lin('#fbf4e6'),.55,sss=.0011,srad=(1,.85,.65),spec=.3,bmp=(1500,.00006,3))
VANILLA=lambda: solid('vanilla',lin('#edd494'),.40,sss=.0010,srad=(1,.8,.5),spec=.45,bmp=[(520,.00055,6),(1700,.00022,4)],speck=(900,.74,(.30,.17,.07)))
# ---------- 場
def stage(slug):
    w=bpy.data.worlds.new('cafe'); S.world=w; w.use_nodes=True; t=w.node_tree; bg=next(n for n in t.nodes if n.type=='BACKGROUND'); e=t.nodes.new('ShaderNodeTexEnvironment'); e.image=bpy.data.images.load(HDR); e.image.pack(); t.links.new(e.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=1.0
    tb=solid('table',lin('#4f9a78'),.42,bmp=(700,.00006,3)); d=lathe('table',[(0,-.02),(.40,-.02),(.40,0),(0,0)],tb,seg=128,col=S.collection,sharp=30); d.is_shadow_catcher=True
    def area(n,p,s,e,c,look=(0,0,.09),cam=True):
        l=bpy.data.lights.new(n,'AREA'); l.shape='RECTANGLE'; l.size,l.size_y=s; l.energy=e; l.color=c; o=bpy.data.objects.new(n,l); S.collection.objects.link(o); o.location=p; o.rotation_euler=(V(look)-V(p)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; return o
    area('window',(-.30,-.40,.98),(.34,.34),LI[0],(.92,.96,1)); area('back',(-.75,.12,.30),(.50,.42),LI[1],(1,.95,.86)); area('strip',(.30,.62,.34),(.07,.50),LI[2],(1,.93,.82)); area('front',(.95,-.35,.75),(.6,.6),LI[3],(1,.95,.88))
    c=bpy.data.cameras.new('cam'); o=bpy.data.objects.new('cam',c); S.collection.objects.link(o); S.camera=o; o.location=CAM; o.rotation_euler=(V((0,0,AIM))-V(CAM)).to_track_quat('-Z','Y').to_euler(); D=(V((0,0,AIM))-V(CAM)).length; c.sensor_fit='VERTICAL'; c.angle=2*math.atan(FH/2/D); c.clip_start=.01
    S.render.engine='CYCLES'; C=S.cycles; C.device='GPU'; C.max_bounces=14; C.transmission_bounces=14; C.transparent_max_bounces=12; C.glossy_bounces=4; C.diffuse_bounces=3; C.volume_bounces=2; C.caustics_reflective=C.caustics_refractive=True; C.blur_glossy=.5; C.sample_clamp_indirect=6; C.use_adaptive_sampling=True; C.adaptive_threshold=.05; C.adaptive_min_samples=16
    S.view_settings.view_transform='AgX'; S.view_settings.look='AgX - Medium High Contrast'; S.view_settings.exposure=EV
    S.render.film_transparent=True; C.film_transparent_glass=False; S.render.filter_size=1.3
LI=[7.6,3.2,.8,1.1]; EV=.6

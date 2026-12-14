exec(open('/private/tmp/claude-501/s/421301430040/scratchpad/dr/lib.py').read())
SLUG=sys.argv[sys.argv.index('--')+1]; HDR=os.path.expanduser('~/Desktop/wabisabizen2/3d/items/cafe-table.hdr')
def soda(T,zfoam,foam,scat=None,nb=700,ni=6,foamh=.012):
    top=zfoam+foamh if foam else zfoam
    g,I=vessel(SUN_O,SUN_I,top); liq=clear('liquid',T,.055,scat); fill('liquid',I,zfoam,liq,men=0 if foam else .0012)
    bub=clear('bubble',shadow=1.); ice(I,.052,zfoam-.010,ni,.0195,clear('ice',bmp=(170,.0006,4))); bubbles(I,.043,zfoam-.001,nb,bub,(.00025,.0011),.72)
    if foam: fill('foam',I,top,foam,z0=zfoam-.0004,n=1.333); 
    return I,top
def melon_soda():
    fm=solid('foam',lin('#bfe89a'),.5,sss=.004,srad=(.8,1,.5),bmp=[(1100,.0006,2,'vor'),(420,.0008,3)],ramp=([(.139,lin('#6fd43e')),(.146,lin('#b4e88c')),(.155,lin('#eaf3cf'))],.006,160))
    soda((.11,.68,.026),.140,fm,scat=((.75,1,.45),5),nb=900); scoop((.001,0,.170),.0262,VANILLA()); cherry((.006,-.004,.2015),cmats(),tilt=(.1,.14),az=.6)
def matcha_soda():
    I,t=soda((.15,.31,.014),.150,solid('foam',lin('#a3b862'),.55,sss=.003,srad=(.8,1,.4),bmp=[(1100,.0006,2,'vor'),(420,.0006,3)]),scat=((.66,.80,.28),13),nb=950,ni=6,foamh=.005)
    cherry((.010,-.009,.1595),cmats(),tilt=(.25,.35),az=-.5)
def cola_float():
    fm=solid('foam',lin('#d9b98a'),.5,sss=.004,srad=(1,.6,.3),bmp=[(1100,.0007,2,'vor'),(420,.0008,3)],ramp=([(.141,lin('#8a5a2c')),(.148,lin('#cfa56e')),(.158,lin('#f0dcb6'))],.007,160))
    soda((.145,.029,.0055),.142,fm,nb=1900); scoop((-.003,.003,.169),.0252,VANILLA(),seed=5); cherry((.017,-.015,.1755),cmats(),tilt=(.3,.3),az=-.4)
    gold('gold',[((-.003+.021*cos(a)*sin(b),.003+.021*sin(a)*sin(b),.169+.0245*cos(b)),(cos(a)*sin(b),sin(a)*sin(b),cos(b))) for a,b in [(R.random()*6.28,.25+R.random()*.75) for _ in range(9)]],GOLD())

ROCK_O=[(0,.0004),(.026,.0002),(.0325,.0012),(.0343,.0042),(.0350,.012),(.0368,.035),(.0388,.062),(.0405,.0885)]
ROCK_I=[(0,.0098),(.022,.0100),(.0295,.0112),(.0322,.0150),(.0330,.022),(.0348,.040),(.0368,.063),(.0385,.0885)]
def powder(pts,mat,name='powder'): return spheres(name,pts,mat,1)
def gauss(s): 
    a=R.random()*6.283; q=s*math.sqrt(-2*math.log(1-R.random()*.97)); return q*cos(a),q*sin(a)
def gold_matcha_milk():
    h=.0835; g,I=vessel(ROCK_O,ROCK_I,h)
    body=solid('latte',(1,1,1),.42,sss=.0022,srad=(1,.85,.5),spec=.4,bmp=(700,.00010,3),ramp=([(.010,lin('#efe3c4')),(.028,lin('#e3d9a9')),(.037,lin('#bdbc86')),(.050,lin('#76824a')),(.060,lin('#465a26')),(.0700,lin('#516f2a')),(.0730,lin('#8ba350')),(.084,lin('#8a9f4c'))],.010,95))
    fill('body',I,h,body,men=.0010); f=solid('froth',lin('#7f9545'),.6,sss=.001,srad=(.8,1,.4)); L=[]
    for _ in range(420): a=R.random()*6.28; q=rin(I,h)*(1-.35*R.random()**2.2)-.0012; L.append(((q*cos(a),q*sin(a),h-.0009),.00025+.0006*R.random()**2))
    spheres('froth',L,f,2); P=[]
    for _ in range(520): x,y=gauss(.0105); P.append(((x,y,h-.0009+.0002*R.random()),(R.random()*.6-.3,R.random()*.6-.3,1)))
    gold('gold',P,GOLD(),(.0004,.0017)); P=[]
    for _ in range(8): x,y=gauss(.009); P.append(((x,y,h-.0002),(R.random()-.5,R.random()-.5,1)))
    gold('gold2',P,GOLD(),(.002,.0042))
def strawberry_matcha():
    h=.0840; g,I=vessel(ROCK_O,ROCK_I,h); SM=12
    # 底のいちごソース(ガラス越しに透ける)と果肉
    zb=.030; vb=solid('berry',lin('#b3121f'),.22,sss=.0025,srad=(1,.12,.10),coat=.5,bmp=[(330,.0007,4)],ramp=([(.010,lin('#7d0712')),(.022,lin('#b0101f')),(.034,lin('#c9283a'))],.010,130))
    mk=solid('milk',(1,1,1),.42,sss=.0024,srad=(1,.6,.55),bmp=(600,.0001,3),ramp=([(.0225,lin('#b81a2a')),(.0265,lin('#dd8f96')),(.032,lin('#eec3c3')),(.046,lin('#f0d3d0')),(.0535,lin('#efdcd2')),(.0565,lin('#cfdca6')),(.068,lin('#a9bd72')),(.084,lin('#a8bd74'))],.011,75))
    fill('body',I,h,mk,men=.0008); L=[]
    ch=solid('chunk',lin('#c4182a'),.38,spec=.3,bmp=[(180,.0003,3)]); P=[]
    for k in range(26):
        a=k*2.4+R.random(); z=.0135+.0135*R.random(); q=rin(I,z)-.0030; P.append(box((q*cos(a),q*sin(a),z),(.013+.007*R.random(),.011,.009+.005*R.random()),rrot(),.36,4,.16))
    vs,fs=join(P); im=[]                          # ガラスの内壁からはみ出さない
    for x,y,z in vs: rr=math.hypot(x,y); z=max(z,.0102); m=rin(I,z)+.00028; im.append((x*min(1,m/rr),y*min(1,m/rr),z))
    mesh('chunks',im,fs,ch,sharp=None)
    f=solid('froth',lin('#c2d295'),.55,sss=.0015,srad=(.8,1,.5)); L=[]
    for _ in range(360): a=R.random()*6.28; q=rin(I,h)*(1-.3*R.random()**2.4)-.0012; L.append(((q*cos(a),q*sin(a),h-.0008),.00022+.0005*R.random()**2))
    spheres('froth',L,f,2); pw=solid('matcha',lin('#4c6a1c'),.95,spec=.1); P=[]
    for _ in range(2600): x,y=gauss(.0062); P.append(((x*1.25,y*.8,h-.0008+max(0,.0011-.10*math.hypot(x,y))*R.random()),.00010+.00022*R.random()**2))
    powder(P,pw)
SILVER=lambda: solid('silver',(.78,.78,.77),.15,metal=1,bmp=(60,.0002,2))
def nihonkai_jelly():
    ag=SILVER()
    prof=cr([(0,.0012),(.030,.0006),(.0385,.0010),(.0398,.0030),(.0380,.0048),(.030,.0075),(.018,.0120),(.0098,.0175),(.0072,.0235),(.0095,.0270),(.0100,.0292),(.0078,.0318),(.0085,.0350),(.0160,.0385),(.0330,.0440),(.0500,.0520),(.0640,.0625),(.0715,.0715)],7)
    inn=cr([(.0712,.0727),(.0620,.0640),(.0490,.0545),(.0320,.0468),(.0150,.0425),(0,.0415)],7); lathe('compote',prof+[(.0722,.0722)]+inn,ag,seg=192)
    n=92; spheres('beads',[((.0718*cos(2*pi*k/n),.0718*sin(2*pi*k/n),.0722),.00235) for k in range(n)],ag,3); spheres('beads2',[((.0392*cos(2*pi*k/64),.0392*sin(2*pi*k/64),.0036),.0016) for k in range(64)],ag,2)
    jl=clear('jelly',(.030,.40,.60),.050,((.45,.9,1),9),bmp=(45,.0006,2),shadow=.95); jp=cr([(0,.0440),(.030,.0462),(.0475,.0545),(.0560,.0625),(.0568,.0670),(.0535,.0755),(.0455,.0838),(.0330,.0900),(.0170,.0925),(0,.0930)],9)
    def fl(t,r,z): k=min(1,max(0,(r-.016)/.030)); w=abs(math.sin(6.5*t)); return r*(1-k*.085*(1-w**.55)),z-(.0016*k*(1-w**.55) if z>.07 else 0)
    lathe('jelly',jp,jl,[1.36]*(len(jp)-1),seg=312,f=fl,sharp=80)
    nat=solid('nata',lin('#ffffff'),.2,sss=.004,srad=(.9,1,1),trans=.08,ior=1.04,bmp=(300,.0002,3)); P=[]
    for k,(a,q,z) in enumerate([(.15,.040,.0660),(1.0,.037,.0640),(1.75,.041,.0655),(2.6,.038,.0650),(3.4,.040,.0665),(4.15,.037,.0640),(4.9,.041,.0660),(5.6,.039,.0650),(.6,.026,.076),(2.2,.025,.077),(3.8,.026,.076),(5.2,.025,.077)]): P.append(box((q*cos(a),q*sin(a),z),(.0105,.0105,.0100),M.Rotation(a+.4*R.random(),4,'Z')@M.Rotation(.5*R.random(),4,'X'),.10,3,.04))
    vs,fs=join(P); mesh('nata',vs,fs,nat,sharp=None)
    whip((0,0,.0895),.0285,.0330,CREAM()); cherry((.0025,-.001,.1285),cmats(),tilt=(.16,.22),az=.9)
    gd=GOLD(); gold('gold',[((.0405*cos(a),.0405*sin(a),.0864),(cos(a)*.6,sin(a)*.6,.8)) for a in [R.random()*6.28 for _ in range(16)]],gd,(.0018,.0040))
    gold('gold2',onwhip(22),gd,(.0016,.0036))

def fluted(n,k0=.085,r0=.016,r1=.030,p=.55):
    def f(t,r,z): k=min(1,max(0,(r-r0)/r1)); w=abs(math.sin(n/2*t)); return r*(1-k*k0*(1-w**p)),z
    return f
def coffee_jelly():
    out=[(0,.0012),(.026,.0005),(.0365,.0010),(.0380,.0032),(.0355,.0050),(.024,.0075),(.0125,.0115),(.0082,.0170),(.0110,.0215),(.0078,.0260),(.0100,.0315),(.0230,.0365),(.0430,.0400),(.0570,.0440),(.0625,.0515),(.0640,.0620),(.0655,.0750),(.0668,.0875)]
    inn=[(0,.0425),(.030,.0430),(.0500,.0455),(.0575,.0500),(.0598,.0580),(.0612,.0700),(.0636,.0875)]
    h=.0590; g,I=vessel(out,inn,h); me=g.data                           # カットガラスの縦溝
    for v in me.vertices:
        q=math.hypot(v.co.x,v.co.y); z=v.co.z
        if .046<z<.0825 and q>rin(I,z)+.0012:
            t=math.atan2(v.co.y,v.co.x); w=abs(math.sin(22*t)); e=min(1,(z-.046)/.004,(.0825-z)/.003); d=1-e*.0016*(1-w)**1.0/q; v.co.x*=d; v.co.y*=d
        if .0008<z<.0052 and q>.012:
            t=math.atan2(v.co.y,v.co.x); v.co.z+=.0005*abs(math.sin(14*t))*(z>.004)
    g.data.set_sharp_from_angle(angle=radians(22))
    fill('milk',I,h,solid('milk',lin('#f6efdf'),.22,sss=.0025,srad=(1,.8,.6),bmp=(90,.0004,2)),men=.0010)
    jl=clear('jelly',(.16,.040,.006),.010,bmp=(45,.0005,2),shadow=.5); jp=cr([(0,.0450),(.036,.0460),(.0445,.0530),(.0462,.0590),(.0440,.0680),(.0370,.0755),(.0250,.0800),(.011,.0818),(0,.0820)],9); lathe('jelly',jp,jl,[1.36]*(len(jp)-1),seg=312,f=fluted(12,.10),sharp=80)
    scoop((0,0,.0850),.0270,VANILLA(),seed=8,flat=.74); whip((0,0,.0985),.0240,.0290,CREAM(),seed=2); cherry((-.001,.001,.1325),cmats(),tilt=(.05,-.12),az=1.4)
def showa_pudding():
    ag=SILVER(); prof=cr([(0,.0012),(.028,.0006),(.0360,.0010),(.0372,.0030),(.0350,.0046),(.0240,.0070),(.0110,.0110),(.0062,.0180),(.0052,.0300),(.0060,.0400),(.0105,.0455),(.0260,.0500),(.0430,.0570),(.0540,.0660),(.0592,.0745)],8)
    lathe('coupe',prof+[(.0600,.0752),(.0596,.0762)]+cr([(.0580,.0752),(.0528,.0672),(.0420,.0590),(.0255,.0522),(.0100,.0492),(0,.0488)],8),ag,seg=192)
    z0=.0575; H=.0370; pd=solid('pudding',(1,1,1),.30,sss=.0016,srad=(1,.8,.4),spec=.45,coat=.2,crough=.15,bmp=[(240,.00022,4),(900,.00008,3)],ramp=([(z0,lin('#e6c67a')),(z0+.026,lin('#e6c67c')),(z0+.0315,lin('#c98f3c')),(z0+.0345,lin('#8a3d10')),(z0+H,lin('#5a1f07'))],.006,120),speck=(620,.70,lin('#8f5a1c')))
    P=cr([(0,z0-.004),(.0365,z0-.004),(.0400,z0-.001),(.0398,z0+.004),(.0372,z0+.016),(.0345,z0+.028),(.0333,z0+.0340),(.0315,z0+.0364),(.0285,z0+H),(.014,z0+H-.0002),(0,z0+H-.0002)],10); lathe('pudding',P,pd,seg=224,f=lambda t,r,z:(r*(1+.006*N.noise(V((cos(t)*2,sin(t)*2,z*60)))),z),sharp=80)
    ca=clear('caramel',(.42,.11,.012),.004,shadow=.8); dr=[(.5,.008),(1.6,.003),(2.5,.011),(3.9,.006),(5.2,.004)]
    def cf(t,r,z):                                                     # 縁から垂れるカラメル
        if z>z0+H-.0030: return r,z
        L=.0022+sum(d*math.exp(-(((t-a+pi)%(2*pi)-pi)/.13)**2) for a,d in dr); k=(z0+H-.003-z)/.030; zz=z0+H-.003-k*L; b=float(np.interp(zz,[z0,z0+.016,z0+.028,z0+.034,z0+.0364],[.0402,.0373,.0346,.0334,.0318])); return b+.0010*(1-k**4)+.0003,zz
    C=[(0,z0+H+.0012),(.014,z0+H+.0012),(.0275,z0+H+.0011),(.0310,z0+H+.0003),(.0332,z0+H-.0015)]+[(.0345,z0+H-.003-.030*x) for x in np.linspace(.02,1,18)]; lathe('caramel',C[::-1],ca,[1.42]*30,seg=320,f=cf,sharp=80)
    pool=lathe('pool',cr([(.034,.0590),(.0440,.0597),(.0462,.0606)],5),solid('syrup',lin('#5a1e06'),.06,coat=1,spec=.6),seg=96)
    whip((0,0,z0+H-.0010),.0215,.0265,CREAM(),seed=5); cherry((.001,.001,z0+H+.0305),cmats(),tilt=(.15,.28),az=.2)
def streak(m,col,scale,lo,hi,amt):
    t=m.node_tree; p=next(n for n in t.nodes if n.type=='BSDF_PRINCIPLED'); src=p.inputs['Base Color'].links[0].from_socket; tc=nd(t,'TexCoord'); mp=nd(t,'Mapping'); mp.inputs['Scale'].default_value=scale; no=nd(t,'TexNoise'); no.inputs['Scale'].default_value=1; no.inputs['Detail'].default_value=5; no.inputs['Distortion'].default_value=1.2; mr=nd(t,'MapRange'); mr.inputs['From Min'].default_value=lo; mr.inputs['From Max'].default_value=hi; mr.inputs['To Max'].default_value=amt; mx=nd(t,'Mix',data_type='RGBA'); mx.inputs[7].default_value=(*col,1)
    t.links.new(tc.outputs['Object'],mp.inputs[0]); t.links.new(mp.outputs[0],no.inputs['Vector']); t.links.new(no.outputs[0],mr.inputs['Value']); t.links.new(mr.outputs[0],mx.inputs[0]); t.links.new(src,mx.inputs[6]); t.links.new(mx.outputs[2],p.inputs['Base Color'])
def warabimochi_latte():
    pl=clear('plastic',tint=(.99,.99,.99),shadow=.92); o=[(0,.0030),(.022,.0030),(.0255,.0005),(.0283,.0004),(.0292,.0030),(.0305,.0180),(.0335,.0520),(.0368,.0900),(.0392,.1150)]; i_=[(0,.0038),(.022,.0038),(.0262,.0034),(.0284,.0050),(.0297,.0180),(.0327,.0520),(.0360,.0900),(.0384,.1150)]
    h=.1060; g,I=vessel(o,i_,h,pl); bd=solid('latte',(1,1,1),.4,sss=.0022,srad=(1,.75,.45),ramp=([(.004,lin('#2c1207')),(.024,lin('#5c3418')),(.032,lin('#b18a5e')),(.046,lin('#eadfc9')),(.080,lin('#e4d2b2')),(.106,lin('#cfb48c'))],.016,60)); streak(bd,lin('#8d4d1b'),(75,75,15),.50,.66,.85); fill('body',I,h,bd,n=1.333,gi=1.46)
    mo=solid('mochi',lin('#5a2c12'),.12,sss=.002,srad=(1,.5,.25),coat=.8,crough=.05,bmp=(160,.0004,3)); P=[]
    for k in range(34):
        a=k*2.39996; z=.0075+.0185*((k*.618)%1); q=rin(I,z)-.0046; P.append(box((q*cos(a),q*sin(a),z),(.0115,.0105,.0100),rrot(),.42,4,.10))
    vs,fs=join(P); im=[]
    for x,y,z in vs: rr=math.hypot(x,y); z=max(z,.0042); m=rin(I,z)+.00028; e=min(1,m/rr); im.append((x*e,y*e,z))
    mesh('mochi',im,fs,mo,sharp=None)
    ki=solid('kinako',lin('#c2a472'),1.0,spec=.05,bmp=[(900,.0009,6),(2600,.0004,4)]); P=[]
    for (x,y,z,s) in [(.014,.004,.1085,.0190),(-.009,.015,.1085,.0180),(-.012,-.011,.1085,.0190),(.010,-.016,.1085,.0175),(.001,.001,.1210,.0185)]: P.append(box((x,y,z),(s,s*.95,s*.74),M.Rotation(R.random()*6,4,'Z')@M.Rotation(.25*R.random(),4,'X'),.24,5,.06))
    vs,fs=join(P); om=mesh('kinako',vs,fs,ki,sharp=None); su=om.modifiers.new('s','SUBSURF'); su.levels=su.render_levels=2; dg=bpy.context.evaluated_depsgraph_get(); om.data=bpy.data.meshes.new_from_object(om.evaluated_get(dg)); om.modifiers.clear(); disp(om,lambda p,n:.0005*fbm(p*260)+.0004*fbm(p*800,3))
    P=[]
    for _ in range(2600): x,y=gauss(.017); q=math.hypot(x,y); P+= [((x,y,h-.0010+.0003*R.random()),.00012+.00035*R.random()**2)] if q<.036 else []
    powder(P,ki)
    ks=solid('kuromitsu',lin('#1d0a04'),.05,coat=1,spec=.6); tube('drip',[(-.016,.004,.1165),(-.006,.005,.1275),(.004,-.003,.1290),(.011,-.004,.1235),(.0155,-.004,.1165),(.017,-.005,.1085)],[.0009,.0016,.0019,.0015,.0012,.0021],ks,16,14); tube('drip2',[(.003,.009,.1270),(.001,.0,.1295),(-.002,-.008,.1265),(-.004,-.0125,.1190),(-.010,-.018,.1150)],[.0010,.0017,.0016,.0011,.0015],ks,16,14)
    # ドーム蓋
    A=[(.0388,.1105),(.0412,.1108),(.0418,.1130),(.0414,.1160),(.0395,.1172),(.0388,.1185)]+[(.0385*cos(x),.1190+.0345*sin(x)) for x in np.linspace(.04,1.30,22)]; B=[(q-.0006*cos(k),z-.0006) for k,(q,z) in zip(np.linspace(0,1.3,len(A)),A)]; lathe('lid',A+[(A[-1][0]-.0007,A[-1][1]+.0002)]+B[::-1]+[A[0]],pl,[1.46]*99,seg=192,sharp=50)
    # 松の円ロゴ
    m,t,ou=nt('logo'); im=bpy.data.images.load(os.path.expanduser('~/Desktop/wabisabizen-site/public/logo-mark.png')); im.pack(); tx=nd(t,'TexImage'); tx.image=im; p=nd(t,'BsdfPrincipled'); p.inputs['Roughness'].default_value=.38; t.links.new(tx.outputs[0],p.inputs['Base Color']); t.links.new(p.outputs[0],ou.inputs['Surface'])
    me=[];uv=[];fs=[]; rs,sg=14,96; zc,rr=.0610,.0190; OO=cr(o,8)
    for a in range(rs+1):
        for b in range(sg): q=rr*a/rs; u,v=q*cos(2*pi*b/sg),q*sin(2*pi*b/sg); z=zc+v; R_=rin(OO,z)+.00015; th=.288+u/R_; me.append((R_*cos(th),R_*sin(th),z)); uv.append((.5+.5*u/rr*.985,.5+.5*v/rr*.985))
    for a in range(rs):
        for b in range(sg): c=(b+1)%sg; fs.append((a*sg+b,(a+1)*sg+b,(a+1)*sg+c,a*sg+c))
    ob=mesh('logo',me,fs,m,sharp=None); ul=ob.data.uv_layers.new(name='UV')
    for l in ob.data.loops: ul.data[l.index].uv=uv[l.vertex_index]
def dango():
    import bmesh; sl=solid('slate',lin('#4b4649'),.62,spec=.35,bmp=[(38,.0016,7),(420,.0003,4)]); W,D,T=.170,.088,.0055; n,m_=90,48; vs=[];fs=[]
    def e(a,s): return .0016*N.noise(V((a*55,s,0)))+.0009*N.noise(V((a*210,s,3)))
    for k,z in enumerate((T,0)):
        for j in range(m_+1):
            for i in range(n+1):
                x=(i/n-.5)*W; y=(j/m_-.5)*D; bx=abs(i/n-.5)*2; by=abs(j/m_-.5)*2; x+=e(y,1+(x>0))*bx**8*(1 if x>0 else -1); y+=e(x,5+(y>0))*by**8*(1 if y>0 else -1); vs.append((x,y,z+(.00055*fbm(V((x*28,y*60,1)),5) if z else 0)-(.0007*max(bx,by)**40 if z else 0)))
    N2=(n+1)*(m_+1); ix=lambda i,j,k:k*N2+j*(n+1)+i
    for j in range(m_):
        for i in range(n): fs+=[(ix(i,j,0),ix(i+1,j,0),ix(i+1,j+1,0),ix(i,j+1,0)),(ix(i,j,1),ix(i,j+1,1),ix(i+1,j+1,1),ix(i+1,j,1))]
    for i in range(n): fs+=[(ix(i,0,1),ix(i+1,0,1),ix(i+1,0,0),ix(i,0,0)),(ix(i+1,m_,1),ix(i,m_,1),ix(i,m_,0),ix(i+1,m_,0))]
    for j in range(m_): fs+=[(ix(0,j+1,1),ix(0,j,1),ix(0,j,0),ix(0,j+1,0)),(ix(n,j,1),ix(n,j+1,1),ix(n,j+1,0),ix(n,j,0))]
    mesh('slate',vs,fs,sl,sharp=35)
    mo=solid('mochi',lin('#f1ece0'),.26,sss=.0035,srad=(1,.85,.65),coat=.25,crough=.12,bmp=(300,.00012,3)); an=solid('anko',lin('#6a3034'),.52,spec=.35,bmp=[(800,.0004,5)]); gr=solid('matcha-an',lin('#98a436'),.58,spec=.3,bmp=[(800,.0004,5)]); st=solid('take',lin('#d9b878'),.5,bmp=(500,.0002,4)); Z=T+.0108
    for s,(y,mt,sk) in enumerate([(-.0160,an,-.05),(.0155,gr,.045)]):
        q=M.Translation((-.004,y,0))@M.Rotation(sk,4,'Z'); r=.0120
        for k in range(4):
            x=-.0345+k*.0222; o=scoop((0,0,0),r,mo,seed=k+5*s,sub=5); bpy.data.objects.remove(o)
            b=lathe('dango',[(r*1.02*sin(a),-r*.93*cos(a)) for a in np.linspace(0,pi,40)],mo,seg=72,f=lambda t,rr,z,k=k:(rr*(1+.03*N.noise(V((cos(t)*1.2,sin(t)*1.2,z*90+k*3)))),max(z,-r*.86)),sharp=80); xf(b,q@V((x,0,Z)))
            o=whip((0,0,0),.0124,.0118,mt,lobes=8,turn=.55,depth=.40,seed=k*1.7+s,seg=168,k0=.35); xf(o,q@V((x,0,Z+.0066)),M.Rotation((R.random()-.5)*.25,4,'Y'))
        c=tube('stick',[(-.046,0,Z),(.0,0,Z),(.060,0,Z-.001),(.092,0,Z-.003)],[.0007,.0014,.0014,.0014],st,12,6); c.data.transform(q)
    for o in COL.objects: o.data.transform(M.Scale(1.12,4))
DO=dict([(f.__name__.replace('_','-'),f) for f in(melon_soda,matcha_soda,cola_float,gold_matcha_milk,strawberry_matcha,nihonkai_jelly,coffee_jelly,showa_pudding,warabimochi_latte,dango)]); DO[SLUG]()
stage(SLUG); bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=os.path.expanduser(f'~/Desktop/wabisabizen2/3d/items/{SLUG}.blend'),compress=True); print('SAVED',SLUG,sum(len(o.data.polygons) for o in COL.objects))

import sys
from PIL import Image
im=Image.open(sys.argv[1]).convert('RGB'); k=im.size[0]/1414
crops={
 'logo':(880,52,1160,138),
 'edlyn':(293,1688,548,1897),'ikhsan':(592,1688,831,1897),'lucky':(877,1688,1128,1897),
 'f_monitor':(272,355,450,470),'f_water':(500,355,648,470),'f_toggle':(300,550,425,656),'f_tele':(485,545,670,660),
 'a_soil':(295,850,345,935),'a_dht':(298,965,342,1030),'a_float':(298,1060,345,1112),'a_esp':(435,895,548,1030),
 'a_relay':(612,960,698,1008),'a_pump':(455,1058,535,1110),'a_mqtt':(860,855,945,915),'a_server':(1052,855,1125,930),
 'a_broker':(835,1000,975,1065),'a_node':(1058,990,1115,1065),
 'plant_r':(1100,1080,1204,1230),'plant_r2':(1100,1500,1204,1630),'plant_top':(1100,776,1204,860),
}
for n,b in crops.items():
  im.crop(tuple(int(v*k) for v in b)).save(f'/home/user/assets/{n}.png')
import numpy as np
for n,b in {'edlyn':(298,1693,543,1892),'ikhsan':(597,1693,826,1892),'lucky':(882,1693,1123,1892),
            'plant_r':(1118,1088,1204,1228),'plant_r2':(1114,1530,1204,1628)}.items():
  im.crop(tuple(int(v*k) for v in b)).save(f'/home/user/assets/{n}.png')
def key(n, lo=28, hi=60):
  a=np.asarray(Image.open(f'/home/user/assets/{n}.png').convert('RGB')).astype(np.int16)
  border=np.concatenate([a[0],a[-1],a[:,0],a[:,-1]])
  bg=np.median(border,axis=0)
  # local bg varies: use per-pixel distance to bg but also teal-ness
  d=np.sqrt(((a-bg)**2).sum(-1))
  alpha=np.clip((d-lo)/(hi-lo),0,1)
  out=np.dstack([a.astype(np.uint8),(alpha*255).astype(np.uint8)])
  Image.fromarray(out,'RGBA').save(f'/home/user/assets/{n}_t.png')
for n in ['a_soil','a_dht','a_float','a_esp','a_relay','a_pump','a_mqtt','a_server','a_broker','a_node','f_monitor','f_water','f_toggle','f_tele','logo','plant_r','plant_r2','plant_top']:
  key(n)

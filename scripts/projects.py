"""Generate deterministic, extension-free Scratch 3 projects for each unit."""
import hashlib, json, pathlib, zipfile
ROOT=pathlib.Path(__file__).resolve().parents[1]
DEST=ROOT/'docs'/'practice'
DEST.mkdir(parents=True, exist_ok=True)
def num(v):return [1,[4,str(v)]]
def txt(v):return [1,[10,str(v)]]
def ref(kind,name,id):return [3,[kind,name,id],[10,'']]
def field(name,id=None):return [name,id]
class Sprite:
 def __init__(self,name='案内ロボット',x=-120,y=0,board=False):
  self.name=name;self.x=x;self.y=y;self.blocks={};self.i=0;self.board=board;self.stack=0
 def b(self,opcode,inputs=None,fields=None,top=False,shadow=False,mutation=None):
  self.i+=1;k='b'+str(self.i);b={'opcode':opcode,'next':None,'parent':None,'inputs':inputs or {},'fields':fields or {},'shadow':shadow,'topLevel':top}
  if top:b.update(x=40+(self.stack//3)*410,y=40+(self.stack%3)*270);self.stack+=1
  if mutation:b['mutation']=mutation
  self.blocks[k]=b
  for val in b['inputs'].values():
   for item in val[1:]:
    if isinstance(item,str) and item in self.blocks:self.blocks[item]['parent']=k
  return k
 def chain(self,*ids):
  ids=[i for i in ids if i]
  for a,b in zip(ids,ids[1:]):self.blocks[a]['next']=b;self.blocks[b]['parent']=a
  return ids[0] if ids else None
 def hat(self,*commands,kind='event_whenflagclicked',fields=None):
  return self.chain(self.b(kind,fields=fields,top=True),*commands)
 def key(self,key,*cmd):return self.hat(*cmd,kind='event_whenkeypressed',fields={'KEY_OPTION':field(key)})
 def click(self,*cmd):return self.hat(*cmd,kind='event_whenthisspriteclicked')
 def move(self,v):return self.b('motion_movesteps',{'STEPS':num(v) if not isinstance(v,list) else v})
 def xy(self,x=-120,y=0):return self.b('motion_gotoxy',{'X':num(x),'Y':num(y)})
 def direction(self,v=90):return self.b('motion_pointindirection',{'DIRECTION':[1,[8,str(v)]]})
 def change_x(self,v):return self.b('motion_changexby',{'DX':num(v)})
 def say(self,s,t=1):return self.b('looks_sayforsecs',{'MESSAGE':txt(s) if not isinstance(s,list) else s,'SECS':num(t)})
 def saynow(self,s):return self.b('looks_say',{'MESSAGE':txt(s)})
 def wait(self,t):return self.b('control_wait',{'DURATION':num(t)})
 def setv(self,n,v):return self.b('data_setvariableto',{'VALUE':num(v)},{'VARIABLE':field(n,vid(n))})
 def changev(self,n,v):return self.b('data_changevariableby',{'VALUE':num(v)},{'VARIABLE':field(n,vid(n))})
 def cmp(self,op,a,b):return [2,self.b('operator_'+op,{'OPERAND1':a,'OPERAND2':b})]
 def logic(self,op,a,b=None):return [2,self.b('operator_'+op,{'OPERAND':a} if b is None else {'OPERAND1':a,'OPERAND2':b})]
 def loop(self,op,body,**ins):return self.b('control_'+op,{**ins,'SUBSTACK':[2,self.chain(*body)]})
 def condition(self,c,yes,no=None):
  ins={'CONDITION':c,'SUBSTACK':[2,self.chain(*yes)]}
  if no is not None:ins['SUBSTACK2']=[2,self.chain(*no)]
  return self.b('control_if_else' if no is not None else 'control_if',ins)
 def broadcast(self,name):return self.b('event_broadcast',{'BROADCAST_INPUT':[1,[11,name,'msg-'+name]]})
 def receive(self,name,*cmd):return self.hat(*cmd,kind='event_whenbroadcastreceived',fields={'BROADCAST_OPTION':field(name,'msg-'+name)})
 def add(self,v):return self.b('data_addtolist',{'ITEM':txt(v)},{'LIST':field('訪問記録','visits')})
 def length(self):return [3,self.b('data_lengthoflist',fields={'LIST':field('訪問記録','visits')}),[4,'0']]
 def clear(self):return self.b('data_deletealloflist',fields={'LIST':field('訪問記録','visits')})
 def item(self):return [3,self.b('data_itemoflist',{'INDEX':[1,[7,'1']]},{'LIST':field('訪問記録','visits')}),[10,'']]
 def define(self,name,argument=False):
  code=name+(' %s' if argument else '')
  ids=['distance'] if argument else []; mut={'tagName':'mutation','children':[],'proccode':code,'argumentids':json.dumps(ids),'argumentnames':json.dumps(['距離'] if argument else [],ensure_ascii=False),'argumentdefaults':json.dumps([''] if argument else []),'warp':'false'}
  args={}
  if argument:args['distance']=[1,self.b('argument_reporter_string_number',fields={'VALUE':field('距離')},shadow=True)]
  proto=self.b('procedures_prototype',args,shadow=True,mutation=mut)
  defn=self.b('procedures_definition',{'custom_block':[1,proto]},top=True)
  val=[3,self.b('argument_reporter_string_number',fields={'VALUE':field('距離')}),[4,'30']] if argument else 30
  self.chain(defn,self.move(val),None if argument else self.say('こちらです'))
  return lambda v=0:self.b('procedures_call',{'distance':num(v)} if argument else {},mutation={'tagName':'mutation','children':[],'proccode':code,'argumentids':json.dumps(ids),'warp':'false'})
def vid(n):return 'var-'+n
def var(n):return ref(12,n,vid(n))
def target(name,isstage,asset,blocks=None,**kw):
 digest=hashlib.md5(asset.encode()).hexdigest()
 t={'isStage':isstage,'name':name,'variables':{},'lists':{},'broadcasts':{},'blocks':blocks or {},'comments':{},'currentCostume':0,'costumes':[{'assetId':digest,'name':'背景' if isstage else name,'md5ext':digest+'.svg','dataFormat':'svg','rotationCenterX':240 if isstage else 36,'rotationCenterY':180 if isstage else 36,'bitmapResolution':1}],'sounds':[],'volume':100,'layerOrder':0,**kw}
 return t,digest+'.svg',asset
BACK='<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360"><rect width="480" height="360" fill="#f5f9fc"/><path d="M240 0V360M0 180H480" stroke="#bacad7" stroke-dasharray="5 5"/><path d="M15 270H465" stroke="#dbe6ed" stroke-width="18"/><rect x="390" y="20" width="65" height="48" rx="8" fill="#e1f1e7" stroke="#629a7c"/><path d="M402 48l15-16 18 17" fill="none" stroke="#629a7c" stroke-width="4"/></svg>'
ROBOT='<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72" viewBox="0 0 72 72"><rect x="13" y="18" width="46" height="38" rx="10" fill="#2563a6" stroke="#163e69" stroke-width="2"/><path d="M36 18V8" stroke="#163e69" stroke-width="3"/><circle cx="36" cy="8" r="4" fill="#f1b650"/><rect x="20" y="26" width="32" height="20" rx="6" fill="#ddecf8"/><circle cx="29" cy="36" r="3" fill="#173853"/><circle cx="43" cy="36" r="3" fill="#173853"/><path d="M24 56v8m24-8v8m-35-27H5m54 0h8" stroke="#163e69" stroke-width="5" stroke-linecap="round"/></svg>'
BOARD='<svg xmlns="http://www.w3.org/2000/svg" width="72" height="72"><rect x="6" y="5" width="60" height="42" rx="6" fill="#e4f4e9" stroke="#47865f" stroke-width="3"/><path d="M20 26h31m-11-9 11 9-11 9M36 47v22" fill="none" stroke="#47865f" stroke-width="4" stroke-linecap="round"/></svg>'
def output(path, sprites, variables=(),lists=False,msgs=()):
 stage,name,asset=target('Stage',True,BACK,tempo=60,videoTransparency=50,videoState='on',textToSpeechLanguage=None)
 stage['variables']={vid(n):[n,0] for n in variables};stage['lists']={'visits':['訪問記録',[]]} if lists else {};stage['broadcasts']={'msg-'+n:n for n in msgs}
 files={name:asset};ts=[stage];mon=[]
 for i,s in enumerate(sprites):
  t,n,a=target(s.name,False,BOARD if s.board else ROBOT,s.blocks,x=s.x,y=s.y,size=75,direction=90,visible=True,draggable=True,rotationStyle='all around')
  t['layerOrder']=i+1;ts.append(t);files[n]=a
 for i,n in enumerate(variables):
  mon.append({'id':vid(n),'mode':'default','opcode':'data_variable','params':{'VARIABLE':n},'spriteName':None,'value':0,'width':0,'height':0,'x':5,'y':5+27*i,'visible':True,'sliderMin':0,'sliderMax':100,'isDiscrete':True})
 if lists:mon.append({'id':'visits','mode':'list','opcode':'data_listcontents','params':{'LIST':'訪問記録'},'spriteName':None,'value':[],'width':112,'height':120,'x':5,'y':5,'visible':True})
 files['project.json']=json.dumps({'targets':ts,'monitors':mon,'extensions':[],'meta':{'semver':'3.0.0','vm':'11.0.0','agent':'Pura Moko Programming Basics'}},ensure_ascii=False,separators=(',',':'))
 with zipfile.ZipFile(path,'w',zipfile.ZIP_DEFLATED) as z:
  for n,a in files.items():
   zi=zipfile.ZipInfo(n,(1980,1,1,0,0,0));zi.compress_type=zipfile.ZIP_DEFLATED;z.writestr(zi,a)
def make(i,starter=False):
 r=Sprite();sp=[r];vs=[];ls=False;ms=[]
 start=lambda:r.hat(r.xy(),r.direction())
 if i==1:
  if not starter:r.hat(r.say('こんにちは',2),r.move(30))
 elif i==2:
  if starter:r.hat(r.move(30))
  else:r.hat(r.xy(),r.direction(),r.move(30))
 elif i==3:
  start()
  if not starter:r.key('right arrow',r.change_x(30));r.key('left arrow',r.change_x(-30));r.click(r.say('案内します'))
 elif i==4:
  if starter:r.hat(r.xy(),r.direction(),r.move(20),r.wait(.3),r.move(20),r.wait(.3),r.move(20),r.wait(.3),r.move(20),r.wait(.3))
  else:r.hat(r.xy(),r.direction(),r.loop('repeat',[r.move(20),r.wait(.3)],TIMES=[1,[6,'4']]))
 elif i==5:
  if starter:r.hat(r.say('駅はこちら'),r.say('公園はこちら'))
  else:r.hat(r.loop('forever',[r.say('駅はこちら'),r.say('公園はこちら')]))
 elif i==6:
  start()
  if not starter:
   c=r.cmp('gt',[3,r.b('motion_xposition'),[4,'0']],num(0));r.click(r.condition(c,[r.say('東側です')],[r.say('中央・西側です')]))
 elif i==7:
  if starter:start()
  else:
   vs=['案内回数'];r.hat(r.setv(vs[0],0),r.xy());r.click(r.changev(vs[0],1))
 elif i==8:
  vs=['案内回数','中止'];v,c=vs
  if starter:r.hat(r.setv(v,0),r.setv(c,0));r.click(r.changev(v,1))
  else:
   end=r.logic('or',r.cmp('equals',var(v),num(3)),r.cmp('equals',var(c),num(1)))
   r.hat(r.setv(v,0),r.setv(c,0),r.saynow('クリックで案内・スペースで中止'),r.loop('repeat_until',[r.wait(.2)],CONDITION=end),r.saynow('案内終了'))
   r.click(r.condition(r.logic('and',r.cmp('lt',var(v),num(3)),r.logic('not',r.cmp('equals',var(c),num(1)))),[r.changev(v,1)]));r.key('space',r.setv(c,1))
 elif i==9:
  start();b=Sprite('案内板',110,30,True);sp.append(b);b.hat(b.xy(110,30))
  if not starter:ms=['案内'];r.click(r.broadcast('案内'));b.receive('案内',b.say('駅は右です',2))
 elif i==10:
  if starter:start()
  else:ls=True;r.hat(r.clear());r.click(r.add('駅'),r.say(r.item()));r.key('right arrow',r.add('公園'),r.say(r.item()));r.key('space',r.condition(r.cmp('gt',r.length(),num(0)),[r.say(r.item())],[r.say('記録なし')]))
 elif i==11:
  if starter:r.hat(r.xy(),r.direction(),r.move(30),r.say('こちらです'));r.click(r.move(30),r.say('こちらです'))
  else:f=r.define('少し進んで案内');r.hat(r.xy(),r.direction(),f());r.click(f())
 elif i==12:
  if starter:f=r.define('少し進んで案内');r.hat(r.xy(),r.direction(),f());r.click(f())
  else:f=r.define('進む',True);r.hat(r.xy(),r.direction(),f(20));r.click(f(50))
 elif i==13:
  vs=['案内回数'];r.hat(r.xy(),None if starter else r.setv(vs[0],0));r.click(r.changev(vs[0],1))
 elif i==14:
  # An optional planning reference: one input and one response, not a completed capstone.
  if not starter:start();r.click(r.say('入力：クリック → 結果：案内'))
 elif i>=15:
  if i==15 and starter:pass
  else:
   improved=i==16 and not starter
   vs=['案内回数'];v=vs[0];f=r.define('進む',True)
   r.hat(r.xy(),r.direction(),r.setv(v,0),r.say('クリックで案内を3回',2) if improved else r.say('クリックで案内'))
   r.click(r.condition(r.cmp('lt',var(v),num(3)),[r.changev(v,1),r.loop('repeat',[f(15),r.wait(.2)],TIMES=[1,[6,'2']]),r.say('こちらです')],[r.say('終了。旗で再開' if improved else '終了')]))
 return sp,vs,ls,ms
if __name__=='__main__':
 units=json.loads((ROOT/'story'/'units.json').read_text())
 for i,u in enumerate(units,1):
  for starter in [True,False]:output(DEST/(u[0]+('-start' if starter else '-example')+'.sb3'),*make(i,starter))

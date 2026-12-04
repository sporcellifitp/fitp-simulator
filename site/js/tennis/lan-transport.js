// LAN signaling stays on the desktop. Gameplay and sensors travel over DTLS/SCTP WebRTC.
export const isLanMode = () => new URLSearchParams(globalThis.location?.search || '').get('lan') === '1';
// B98.15 · Super Shot su Windows (decisione dell'utente del 04/12: «internet di base, rete di casa come riserva»): il gioco
// resta servito in LAN (?lan=1) ma con «tel=internet» il TELEFONO passa da internet (pagina pubblica nel QR, ?phone=…,
// e PeerJS): niente certificato da accettare né firewall. Il telecomando resta in LAN. La sfida tra computer restava in LAN
// (invito con l'indirizzo di rete locale: solo nella stessa casa); dall'audit per il lancio, con internet e un sito pubblico
// passa dal collegamento diretto via internet (sitoPubblico qui sotto, natpf_p2p.sfidaViaInternet).
export const telefonoViaInternet = (search = globalThis.location?.search || '') => new URLSearchParams(search).get('tel') === 'internet';
export const isPhoneLanMode = (search = globalThis.location?.search || '') => new URLSearchParams(search).get('lan') === '1' && !telefonoViaInternet(search);
// Audit per il lancio (docs/audit-lancio) · sito pubblico del prodotto, dall'indirizzo della pagina del telefono che il
// programma Windows mette in «phone=» quando ha internet («tel=internet»): https://sito. null senza internet, senza
// sito o con un indirizzo non https. Serve alla sfida tra due case: l'invito deve portare a un indirizzo che l'amico
// può aprire da casa sua, non all'indirizzo di rete locale di questo computer.
export function sitoPubblico(search = globalThis.location?.search || ''){
  if (!telefonoViaInternet(search)) return null;
  let u = null; try { u = new URL(new URLSearchParams(search).get('phone') || ''); } catch { return null; }
  return u.protocol === 'https:' ? u.origin : null;
}
class Events {
  constructor(){this.events={};}
  on(name,fn){(this.events[name] ||= []).push(fn);return this;}
  emit(name,value){for(const fn of this.events[name] || [])fn(value);}
}
export class LanConnection extends Events {
  constructor(owner,remote,offerer,id){
    super();this.id=id||crypto.randomUUID();this.localCandidates=[];this.signaled=false;this.owner=owner;this.peer=remote;this.open=false;this.closed=false;this.pending=[];
    this.pc=new RTCPeerConnection({iceServers:[],iceTransportPolicy:'all'});
    this.pc.onicecandidate=e=>{if(e.candidate){const candidate=e.candidate.toJSON();if(this.signaled)this.signal({candidate});else this.localCandidates.push(candidate);}};
    // (failed: la strada diretta data per persa dal browser; B45.1, per il motivo della caduta: link-life.closeMotivo)
    this.pc.onconnectionstatechange=()=>{if(['failed','closed'].includes(this.pc.connectionState)){this.failed=this.pc.connectionState==='failed';this.close();}};
    // stato della strada diretta, come l'evento di PeerJS: il telefono lo usa per dire perché il collegamento non riesce
    // (netWhy). Prima in LAN restava 'new' e diceva «inquadra di nuovo il QR» anche quando era la rete a bloccare
    this.pc.oniceconnectionstatechange=()=>this.emit('iceStateChanged',this.pc.iceConnectionState);
    this.pc.ondatachannel=e=>this.attach(e.channel);
    if(offerer){this.attach(this.pc.createDataChannel('control',{ordered:true}));this.attach(this.pc.createDataChannel('motion',{ordered:false,maxRetransmits:0}));}
  }
  attach(channel){
    if(!['control','motion'].includes(channel.label)||this[channel.label]){channel.close();return;}
    channel.binaryType='arraybuffer';this[channel.label]=channel;
    channel.onopen=()=>{if(channel.label==='control'){this.open=true;this.emit('open');}};
    channel.onclose=()=>{if(channel.label==='control')this.close();};
    channel.onerror=e=>this.emit('error',e);
    channel.onmessage=e=>{
      // canale dei sensori: pacchetti binari e, in JSON, i messaggi che contano solo se arrivano subito (copie dei colpi,
      // piatto, campioni della diagnostica: niente ritrasmissioni, un pacchetto perso non ferma quelli dopo)
      if(channel.label==='motion'){if(e.data instanceof ArrayBuffer)this.emit('motion',e.data);else if(typeof e.data==='string'&&e.data.length<=8192){try{this.emit('fast',JSON.parse(e.data));}catch{}}return;}
      if(typeof e.data!=='string'||e.data.length>32768)return;
      try{this.emit('data',JSON.parse(e.data));}catch{}
    };
  }
  signal(payload){this.owner.signal(this.peer,{...payload,id:this.id});}
  announce(){this.signal({description:this.pc.localDescription});this.signaled=true;for(const candidate of this.localCandidates.splice(0))this.signal({candidate});}
  async offer(){try{await this.pc.setLocalDescription(await this.pc.createOffer());this.announce();}catch(e){this.emit('error',e);this.close();}}
  async receive(message){
    try{
      if(message.description){await this.pc.setRemoteDescription(message.description);for(const c of this.pending.splice(0))await this.pc.addIceCandidate(c);if(message.description.type==='offer'){await this.pc.setLocalDescription(await this.pc.createAnswer());this.announce();}}
      else if(message.candidate){if(this.pc.remoteDescription)await this.pc.addIceCandidate(message.candidate);else this.pending.push(message.candidate);}
    }catch(e){this.emit('error',e);this.close();}
  }
  send(data){if(this.control?.readyState==='open'&&this.control.bufferedAmount<65536)this.control.send(JSON.stringify(data));}
  sendFast(data){const c=this.motion;if(c?.readyState!=='open'||c.bufferedAmount>16384)return false;try{c.send(JSON.stringify(data));return true;}catch{return false;}}
  sendMotion(buffer){const c=this.motion;if(c?.readyState!=='open'||c.bufferedAmount>2048||!(buffer instanceof ArrayBuffer))return false;try{c.send(buffer);return true;}catch{return false;}}
  close(){if(this.closed)return;this.closed=true;this.open=false;this.pc.close();if(this.owner.connections.get(this.peer)===this)this.owner.connections.delete(this.peer);this.emit('close');}
}
export class LanPeer extends Events {
  constructor(id){super();this.id=typeof id==='string'?id:`phone-${crypto.randomUUID()}`;this.destroyed=false;this.connections=new Map();this.reconnect();}
  reconnect(){
    if(this.destroyed||this.ws&&this.ws.readyState<2)return;
    const endpoint=new URL('/lan-signal',location.href);endpoint.protocol=location.protocol==='https:'?'wss:':'ws:';
    this.ws=new WebSocket(endpoint);
    this.ws.onopen=()=>this.ws.send(JSON.stringify({t:'register',id:this.id}));
    this.ws.onmessage=event=>{
      let message;try{message=JSON.parse(event.data);}catch{return;}
      if(message.t==='registered'){this.emit('open',this.id);return;}
      // id ancora registrato dal socket di prima (il server lo libera entro due ping): si chiude questo socket, e il
      // ritentativo di chi usa il Peer ('disconnected', dopo 1,5 s) riprova finché l'id non torna libero. Prima la
      // registrazione restava muta per sempre e i segnali verso questo id finivano nel socket morto
      if(message.t==='error'){this.emit('error',{type:message.why});if(message.why==='id-unavailable')this.ws?.close();return;}
      if(message.t!=='signal'||typeof message.from!=='string')return;
      if(typeof message.payload?.id!=='string'||message.payload.id.length>64)return;
      let c=this.connections.get(message.from);
      if(c&&c.id!==message.payload.id){if(message.payload.description?.type!=='offer')return;c.close();c=null;}
      if(!c){if(message.payload?.description?.type!=='offer')return;c=new LanConnection(this,message.from,false,message.payload.id);this.connections.set(message.from,c);this.emit('connection',c);}
      c.receive(message.payload);
    };
    this.ws.onerror=()=>this.emit('error',{type:'lan-signaling'});
    this.ws.onclose=()=>{if(!this.destroyed)this.emit('disconnected');};
  }
  signal(to,payload){if(this.ws?.readyState===1)this.ws.send(JSON.stringify({t:'signal',to,payload}));}
  connect(remote){const previous=this.connections.get(remote);previous?.close();const c=new LanConnection(this,remote,true);this.connections.set(remote,c);c.offer();return c;}
  destroy(){if(this.destroyed)return;this.destroyed=true;for(const c of [...this.connections.values()])c.close();this.ws?.close();}
}

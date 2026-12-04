// Tabella compatta dai JSON di sim.mjs: node tabella.mjs out/*.json
import fs from 'node:fs';
const g = (o, p) => p.split('.').reduce((a, k) => a?.[k], o);
const COLS = [['vmaxCfg','vmax'],['vel.p90','v90'],['vel.max','vmax!'],['vel.tempoOltre7','>7%'],['acc.p90mov','a90'],['acc.max','amax'],['acc.tempoOltre12','a>12%'],
 ['finePunto.fermatiOltre2','frz>2%'],['finePunto.max','frzMax'],['saltoAlServizio.p50','snap50'],['saltoAlServizio.max','snapMax'],
 ['pallaInArrivo.reazione_p50','rea50'],['pallaInArrivo.cambiBersaglio_p90','tgt90'],['pallaInArrivo.conCambioVerso','rev1%'],['pallaInArrivo.con2CambiVerso','rev2%'],
 ['colpi.attesaFermo_p50','wait50'],['colpi.attesaFermo_p90','wait90'],['colpi.nonArrivato','late%'],['colpi.inCorsaOltre2','run%'],['colpi.velAlColpo_max','vHitMax'],
 ['colpi.lato_p50','lat50'],['colpi.lato_max','latMax'],['colpi.davanti_p50','dz50'],['colpi.davanti_min','dzMin'],['colpi.dietroIlCorpo','behind%'],['colpi.dist2D_p90','d90'],['colpi.dist2D_max','dMax'],['colpi.dist2DOltre1_5','d>1.5%'],
 ['dopoIlColpo.vel_0_2s_p50','v+.2'],['dopoIlColpo.metriNelloSwing_p50','mSwing'],['teletrasporti','tp'],['cambiVersoX_alSec','rev/s'],['partenzeFermate_alSec','ss/s'],['spostamentiMinimi','micro%'],['campo.minDallaRete','zmin'],['campo.maxDallaRete','zmax'],['campo.maxLato','xmax']];
const only = process.env.COLS ? process.env.COLS.split(',') : null, C = only ? COLS.filter(c => only.includes(c[1])) : COLS;
console.log(['config/livello/attore'.padEnd(46), ...C.map(c => c[1].padStart(7))].join(' '));
for (const f of process.argv.slice(2)){
  const J = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const [lv, R] of Object.entries(J.livelli)) for (const [k, a] of Object.entries(R.attori)){
    if (process.env.ATT && !process.env.ATT.split(',').includes(k)) continue;
    if (process.env.LIV && !process.env.LIV.split(',').includes(lv)) continue;
    console.log([`${J.edizione.slice(0,6)}/${J.formato.slice(0,3)}/${J.fps}/${lv}/${k}`.padEnd(46), ...C.map(c => String(g(a, c[0]) ?? '-').padStart(7))].join(' '));
  }
}

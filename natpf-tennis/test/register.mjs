// B79: le prove di sempre girano con il pacchetto della fiera acceso (src/natpf/natpf_edition.js); quelle del generico
// lo dicono loro (impostaEdizione('generico'))
process.env.NATPF_EDIZIONE ||= 'torino-2026';
import { register } from 'node:module';
register('./alias-hooks.mjs', import.meta.url);

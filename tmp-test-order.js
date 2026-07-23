function generarNumerosUnicos(min,max,cantidad){
    const numeros=[];
    for(let i=min;i<=max;i++) numeros.push(i);
    for(let i=numeros.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [numeros[i],numeros[j]]=[numeros[j],numeros[i]];
    }
    return numeros.slice(0,cantidad);
}
function mezclarArray(array){
    for(let i=array.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [array[i],array[j]]=[array[j],array[i]];
    }
    return array;
}
function construirPreguntasOrdenadas(tablas,tablaPreguntasMap){
    const tablasConGrupos = tablas.map(tabla => {
        const valores = tablaPreguntasMap[tabla].slice();
        const grupos = [];
        for (let i = 0; i < valores.length; i += 2) {
            const par = valores.slice(i, i + 2);
            mezclarArray(par);
            grupos.push(par);
        }
        return { tabla, grupos };
    });

    const ciclos = Math.max(...tablasConGrupos.map(item => item.grupos.length));
    const orden = [];

    for (let ciclo = 0; ciclo < ciclos; ciclo += 1) {
        tablasConGrupos.forEach(item => {
            const grupo = item.grupos[ciclo] || [];
            grupo.forEach(valor => {
                orden.push({ tabla: item.tabla, valor });
            });
        });
    }

    return orden;
}

const tablasSeleccionadas = [2,3,4];
const tablaPreguntas = {};
for(const tabla of tablasSeleccionadas){
    tablaPreguntas[tabla] = generarNumerosUnicos(1,12,12);
}
const orden = construirPreguntasOrdenadas(tablasSeleccionadas, tablaPreguntas);
const byTabla = {};
for(const tabla of tablasSeleccionadas){ byTabla[tabla] = new Set(); }
let currentTabla = null;
let count = 0;
let ok=true;
for(let i=0;i<orden.length;i++){
    const item = orden[i];
    byTabla[item.tabla].add(item.valor);
    const prevTabla = currentTabla;
    currentTabla = item.tabla;
    if (prevTabla === currentTabla) count++; else count = 1;
    if (count > 2) {
        console.error('ERR: more than 2 consecutive for table', item.tabla, 'at pos', i);
        ok=false;
    }
    if (i>0 && item.tabla===orden[i-1].tabla && count===2 && (i+1<orden.length && orden[i+1].tabla===item.tabla)) {
        console.error('ERR: would make 3 in a row for table', item.tabla, 'at pos', i);
        ok=false;
    }
}
for(const tabla of tablasSeleccionadas){
    if(byTabla[tabla].size !== 12){
        console.error('ERR: tabla incomplete', tabla, byTabla[tabla].size);
        ok=false;
    }
}
if(ok){
    console.log('OK', orden.length, 'questions');
    console.log(orden.slice(0,18).map(o=>`${o.tabla}x${o.valor}`).join(', '));
} else {
    process.exit(1);
}

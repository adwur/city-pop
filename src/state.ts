import type { Filters } from './engine';
import {guides} from './guide';

export type Scope = 'guide' | 'all';
export interface State extends Filters {
    view: string;
    selected: string;
    theme: string;
    depth: number;
    hub: string;
    pins: string[];
    scope: Scope;
}
export const views: Record<string,string> = {quadrant:'听感地图',graph:'幕后关系',timeline:'音乐年表',matrix:'流行反差'};
export const initial: State = {
    view:'quadrant',year:2025,kind:'',branch:'',query:'',certainty:'',selected:'for-you',theme:'paper',depth:1,hub:'',pins:[],scope:'guide'
};
export function decode(hash: string): State {
    const p=new URLSearchParams(hash.replace(/^#/, ''));
    const s:State={...initial,pins:[]};
    if (Object.hasOwn(views,p.get('view')??'')) s.view=p.get('view')!;
    const legacy=p.size>0&&!p.has('scope');
    s.scope=p.get('scope')==='all'||legacy?'all':'guide';
    s.selected=legacy?'tatsuro':guides[s.view].selected;
    for (const key of ['kind','branch','query','selected','hub','certainty'] as const) {
        if (p.has(key)) s[key]=p.get(key)!;
    }
    if (p.get('theme')==='slate') s.theme='slate';
    const y=Number(p.get('year'));
    if (p.has('year')&&Number.isFinite(y)) s.year=Math.max(1970,Math.min(2025,Math.round(y)));
    if (['0','1','2'].includes(p.get('depth')??'')) s.depth=Number(p.get('depth'));
    s.pins=[...new Set((p.get('pins')??'').split(',').filter(Boolean))].slice(0,2);
    return s;
}
export function pin(ids:string[],id:string) {
    return ids.includes(id)?ids.filter(x=>x!==id):[...ids,id].slice(-2);
}
export function encode(s:State) {
    const p=new URLSearchParams({scope:s.scope});
    for (const [k,v] of Object.entries(s)) {
        if(k==='scope'||k==='pins'||k==='selected') continue;
        if(v!==initial[k as keyof State]) p.set(k,String(v));
    }
    if(s.selected!==guides[s.view].selected) p.set('selected',s.selected);
    if(s.pins.length) p.set('pins',s.pins.join(','));
    return '#'+p;
}

import type {Edge} from './data/model';
export const creditRoles=new Set(['lyrics','composition','arrangement','production','bass','guitar','drums']);
export function hubEdges(edges:Edge[],id:string){return edges.filter(e=>e.from===id&&creditRoles.has(e.role));}
export function neighbors(start:string,edges:Edge[],depth:number,allowed:Set<string>){
 const found=new Set<string>();if(!allowed.has(start))return found;
 found.add(start);let front=[start];
 for(let i=0;i<depth;i++){const next=new Set<string>();for(const id of front)for(const e of edges){const v=e.from===id?e.to:e.to===id?e.from:'';if(allowed.has(v)&&!found.has(v)){found.add(v);next.add(v);}}front=[...next];}
 return found;
}

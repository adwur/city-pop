import type {AtlasNode} from './data/model';
import {editions} from './data/listening-index';
import {esc as html} from './ui/helpers';
import {norm} from './engine';

// Search aliases can denote collaborators and associated records. Only spellings of
// the actual performer can resolve a published track credit to an artist file.
const creditVariants:Record<string,readonly string[]> = {
    onuki:['Taeko Ohnuki'], 'hiroshi-sato':['Hiroshi Satoh'], 'momoko-kikuchi':['Kikuchi Momoko'],
    shambara:['シャンバラ'], takanaka:['Masayoshi Takanaka'], ohtaki:['Eiichi Ohtaki'],
};
function artistNames(nodes: AtlasNode[]) {
    const byName = new Map<string, AtlasNode[]>();
    for (const n of nodes.filter(n=>n.kind==='artist')) {
        for (const name of new Set([n.zh,n.ja,n.en,...(creditVariants[n.id]??[])].map(norm))) {
            const hits = byName.get(name) ?? [];
            hits.push(n);
            byName.set(name,hits);
        }
    }
    return byName;
}
function creditedArtists(credit:string, aliases:Map<string,AtlasNode[]>) {
    const names = [credit, ...credit.split(/,\s+|\s+&\s+|／/)];
    const result = new Set<AtlasNode>();
    for (const name of names) {
        const matches = aliases.get(norm(name));
        if (matches?.length === 1) result.add(matches[0]);
    }
    return [...result];
}
export const trackCount = editions.reduce((sum, edition)=>sum+edition.tracks.length,0);

export function directory(nodes:AtlasNode[], term:string) {
    const aliases = artistNames(nodes), query = norm(term.trim());
    let matches=0;
    const markup=editions.map(edition=>{
        const items=edition.tracks.flatMap(([credit,title],i)=>{
            const artists=creditedArtists(credit,aliases);
            const names=[credit,title,edition.name,edition.label,edition.catalog,...artists.flatMap(n=>[n.zh,n.ja,n.en,...n.aliases])];
            if (query && !names.some(name=>norm(name).includes(query))) return [];
            matches++;
            const links=artists.map(n=>'<button type="button" data-node="'+html(n.id)+'" aria-label="查看'+html(n.zh)+'的音乐人档案">'+html(n.zh)+'</button>').join('');
            return '<li value="'+(i+1)+'"><div><strong>'+html(title)+'</strong><span>'+html(credit)+'</span></div>'+links+'</li>';
        });
        if (!items.length) return '';
        const first=edition.tracks[0];
        const preview=query?'':'<small class="edition-preview">首曲　'+html(first[1])+' <span>／ '+html(first[0])+'</span></small>';
        return '<details class="edition"'+(query?' open':'')+'><summary><b>'+html(edition.name)+'</b><span class="edition-count">'+edition.year+' · '+edition.tracks.length+' 曲</span>'+preview+'</summary>'+
            '<p>'+html(edition.label)+' · '+html(edition.catalog)+'　<a href="'+html(edition.source)+'" target="_blank" rel="noreferrer">'+(edition.trackSource?'厂牌版本信息':'厂牌曲目表')+' ↗</a>' +
            (edition.trackSource?'　<a href="'+html(edition.trackSource)+'" target="_blank" rel="noreferrer">核对 LP 曲序 ↗</a>':'')+'</p><ol>'+items.join('')+'</ol></details>';
    }).join('');
    return {matches,markup};
}

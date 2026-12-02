import {editions} from './listening-index';
import type {AtlasNode,Edge} from './model';

// These label catalogues also supply the full track listings in the listening directory.
const selections = [
    {catalog:'VICL-65779', id:'cmt-signal', note:'Victor 的选曲把饭岛真理的《シグナル》和 SUBLIMINAL CALM 的《かすかなしるし》放在同一张唱片上。',
        featured:[['mari-iijima','饭岛真理的《シグナル》']]},
    {catalog:'UICZ-8216', id:'cmt-corner', note:'Universal Music Japan 的版本注明 SHAMBARA《Aquariumの都会》及村田有美《不思議起きて》的原专辑和录音署名。',
        featured:[['shambara','SHAMBARA 的《Aquariumの都会》']]},
    {catalog:'COCP-42054', id:'cmt-multiple', note:'日本 Columbia 从自家目录编选。木村惠子的《電話しないで》和佐藤博的《F.W.Y.》同列其中。',
        featured:[['keiko-kimura','木村惠子的《電話しないで》'],['hiroshi-sato','佐藤博的《F.W.Y.》']]},
    {catalog:'VICL-66104', id:'cmt-first-suspicion', note:'Victor 以 2025 年重制母带发行，曲目连接日本爵士、配乐和流线形与一十三十一合作的《タリオのテーマ》。',
        featured:[['sadao-watanabe','渡边贞夫的《ナイス・ショット》'],['talio','流线形与一十三十一的《タリオのテーマ》']]}
];
export const domesticEvents:AtlasNode[]=[];
export const domesticEdges:Edge[]=[];
for (const entry of selections) {
    const edition=editions.find(e=>e.catalog===entry.catalog)!;
    const name=edition.name;
    domesticEvents.push({id:entry.id,kind:'event',zh:name,ja:name,en:name,year:edition.year,
        aliases:['日本选集','日本','クニモンド瀧口',entry.catalog],branch:'网络再发现',x:0,y:0,confidence:'verified',
        source:edition.source,musicology_note:entry.note+' 这份发行目录包含 '+edition.tracks.length+' 首曲目。'});
    domesticEdges.push({from:'cunimondo',to:entry.id,role:'curation',year:edition.year,
        weight:1,confidence:'verified',source:edition.source,musicology_note:entry.id==='cmt-first-suspicion'?
        'Victor 将这辑的企划、监修和解说署名给库尼蒙多泷口。':'厂牌将这辑选集的企划或选曲署名给库尼蒙多泷口。'});
    for(const [id,credit] of entry.featured) domesticEdges.push({from:id,to:entry.id,role:'inclusion',year:edition.year,
        weight:1,confidence:'verified',source:edition.source,musicology_note:'厂牌曲目表收录了'+credit+'。'});
}

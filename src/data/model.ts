export type Confidence = 'verified'|'consensus'|'debatable';
export type Market = 'unknown'|'limited'|'medium'|'high'|'exceptional';
export const missingMarketNote = '缺少可核对的日本发行期专辑成绩与整张专辑的再发现记录。';
export type RevivalBasis = 'unknown'|'reissue'|'collecting'|'reception'|'tribute';
export const revivalLabels:Record<RevivalBasis,string> = {
    unknown:'资料不足',reissue:'海外整碟再版',collecting:'海外收藏记录',reception:'专辑评论与重听',tribute:'整碟致敬'
};
export type Role = 'artist'|'member'|'lyrics'|'composition'|'arrangement'|'production'|'bass'|'guitar'|'drums'|'influence'|'style'|'revival'|'curation'|'inclusion'|'adaptation';
export interface AtlasNode {
  id:string; kind:'artist'|'album'|'genre'|'event'; zh:string; ja:string; en:string; aliases:string[];
  year:number; branch:string; x:number; y:number; confidence:Confidence; musicology_note:string; source:string;
  platform_audience?: {band:'limited'|'medium'|'high'; observed_on:string; source:string};
  hub?:boolean; commercial?:Market; revival?:Market; revival_basis?:RevivalBasis; market_note?:string; market_source?:string; commercial_source?:string;
}
export interface AlbumCover {image:string; source:string; spotlight?:string;}
export interface AlbumListenLinks {
  youtubeMusic?: string;
  spotify?: string;
  apple?: string;
  appleJpOnly?: boolean;
  discogs?: string;
  note?: string;
}
export interface Edge {from:string; to:string; role:Role; year:number; weight:number; confidence:Confidence; musicology_note:string; source:string}
export const branches = ['民谣与新音乐','海岸与度假','都会与律动','融合与器乐','歌谣与主流','涩谷与独立','网络再发现','海外创作与转译'];
export const roles:Record<Role,string> = {artist:'主艺人',member:'团员',lyrics:'作词',composition:'作曲',arrangement:'编曲',production:'制作',bass:'贝斯',guitar:'吉他',drums:'鼓',influence:'影响',style:'风格关联',revival:'再发现',curation:'编选',inclusion:'选曲收录',adaptation:'翻唱与改编'};
export const markets:Record<Market,string>={unknown:'资料不足',limited:'有限',medium:'中等',high:'高',exceptional:'现象级'};

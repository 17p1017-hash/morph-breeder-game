// ダブルホモ接合：2種類の劣性形質がそれぞれ2コピーになった個体を判定。
// 一部の著名な組み合わせには定着した通称を表示。
const DOUBLE_HOMO_NAMES={
 'アザンティック|モンスーン':'アザンティックモンスーン',
 'TSKアザンティック|モンスーン':'TSKアザンティックモンスーン',
 'アザンティック|アルビノ':'スノー',
 'アルビノ|パイド':'アルビノパイド',
 'クラウン|パイド':'クラウンパイド',
 'クラウン|デザートゴースト':'デザートゴーストクラウン',
 'クラウン|ゴースト':'ゴーストクラウン',
 'デザートゴースト|パイド':'デザートゴーストパイド',
 'アザンティック|パイド':'アザンティックパイド',
 'アザンティック|クラウン':'アザンティッククラウン',
 'アルビノ|クラウン':'アルビノクラウン',
 'ゴースト|パイド':'ゴーストパイド',
 'パイド|ラベンダーアルビノ':'ドリームシクル'
};
function sameGenePair(key,genes){const parts=key.split('|');return parts.length===2&&genes.length===2&&parts.every(k=>genes.includes(k));}
function homoRecessiveGenes(g){return Object.keys(g).filter(k=>GENES[k]==='rec'&&g[k]===2).sort((a,b)=>a.localeCompare(b,'ja'));}
function doubleHomoMatches(g){
 const r=homoRecessiveGenes(g),matches=[];
 for(let i=0;i<r.length;i++)for(let j=i+1;j<r.length;j++){
  const genes=[r[i],r[j]];
  const key=genes.slice().sort().join('|');
  const registered=Object.keys(DOUBLE_HOMO_NAMES).find(k=>sameGenePair(k,genes));
  matches.push({key,genes,name:registered?DOUBLE_HOMO_NAMES[registered]:genes.join(' × '),named:!!registered});
 }
 return matches;
}
function primaryDoubleHomo(g){const arr=doubleHomoMatches(g);return arr.find(x=>x.named)||arr[0]||null;}
// 有名コンボ名。遺伝子構成が完全一致したときだけ固有名を表示する。
// レッサー/モハベのBELはBELコンプレックスの代表的な組み合わせのみを収録。
const NAMED_COMBOS=[
 {name:'スーパーファイア',genes:{'ファイア':2}},
 {name:'バンブルビー',genes:{'パステル':1,'スパイダー':1}},
 {name:'バットマン',genes:{'レオパード':1,'スポットノーズ':1,'クラウン':2}},
 {name:'ブルーアイリューシスティック（BEL）',genes:{'レッサー':2}},
 {name:'ブルーアイリューシスティック（BEL）',genes:{'モハベ':1,'レッサー':1}},
 {name:'ハイウェイ',genes:{'イエローベリー':1,'グラベル':1}},
 {name:'フリーウェイ',genes:{'イエローベリー':1,'アスファルト':1}},
 {name:'パンダパイド',genes:{'ブラックパステル':2,'パイド':2}},
 {name:'レモンブラスト',genes:{'パステル':1,'ピンストライプ':1}},
 {name:'ファイアフライ',genes:{'ファイア':1,'パステル':1}},
 {name:'ピューター',genes:{'パステル':1,'シナモン':1}},
 {name:'パープルパッション',genes:{'モハベ':1,'ファントム':1}},
 {name:'キラークラウン',genes:{'パステル':2,'クラウン':2}}
];
function nameOf(g){
 const visible=Object.keys(g).filter(k=>GENES[k]==='dom'?g[k]>=1:g[k]===2);
 if(!visible.length)return 'ノーマル';
 const exact=Object.fromEntries(visible.map(k=>[k,g[k]]));
 const named=NAMED_COMBOS.find(item=>sameGenotype(item.genes,exact));
 if(named)return named.name;
 const special=primaryDoubleHomo(g);
 if(!special)return visible.map(k=>(GENES[k]==='dom'&&g[k]===2?'スーパー':'')+k).join(' × ');
 const rest=visible.filter(k=>!special.genes.includes(k));
 return [special.name,...rest.map(k=>(GENES[k]==='dom'&&g[k]===2?'スーパー':'')+k)].join(' × ');
}
const SPECIAL_PHOTOS={
  normal:'https://nwreptiles.com/images/xm295/Normal-Ball-Python.jpg',
  superPastel:'https://cdn11.bigcommerce.com/s-g64jf8ws/images/stencil/1280x1280/products/552/2465/SUPER_PASTEL__40444.1573564352.jpg?c=2',
  yellowBellyFire:'https://d20zyr0oabjxc2.cloudfront.net/variants/media/raw_images/jbaud/2023/05/20230529193702.400-IMG_0569-1500x1500s-1.jpeg?signature=C4E865145FC2249DF3989EC91E0F0DE65990D607EE06361DB9CF6FE85043023A'
};
function placeholderPhoto(label='画像未登録'){
 const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="600" height="450" viewBox="0 0 600 450"><rect width="600" height="450" fill="#203233"/><rect x="18" y="18" width="564" height="414" rx="24" fill="#2f494b" stroke="#7fb5a3" stroke-width="4"/><text x="300" y="200" text-anchor="middle" font-size="30" fill="#eef5ef" font-family="sans-serif">${label}</text><text x="300" y="245" text-anchor="middle" font-size="20" fill="#d7e7da" font-family="sans-serif">一致する複合モルフ写真がありません</text></svg>`;
 return 'data:image/svg+xml;charset=UTF-8,'+encodeURIComponent(svg);
}
// 登録済みの複合モルフ画像を遺伝子名・コピー数で厳密照合。
function visibleGenes(g){return Object.fromEntries(Object.entries(g).filter(([k,v])=>GENES[k]==='rec'?v===2:v>=1));}
function sameGenotype(a,b){const ka=Object.keys(a).sort(),kb=Object.keys(b).sort();return ka.length===kb.length&&ka.every((k,i)=>k===kb[i]&&a[k]===b[k]);}
// 利用者提供の実写写真。外部検索より優先して表示する。
const USER_MORPH_PHOTOS={
 'シナモン':'cinnamon.jpeg','ブラックパステル':'black_pastel.jpeg',
 'ピンストライプ':'pinstripe.jpeg','レッサー':'lesser.jpeg',
 'スポットノーズ':'spotnose.jpeg','バンブー':'bamboo.jpeg',
 'ラベンダーアルビノ':'lavender_albino.jpeg',
 'ジェネティックストライプ':'genetic_stripe.jpeg',
 'サンセット':'sunset.jpeg','アシッド':'acid.jpeg',
 'グラベル':'gravel.jpeg','アスファルト':'asphalt.jpeg',
 'パズル':'puzzle.jpeg','TSKアザンティック':'tsk_axanthic.jpeg','モンスーン':'monsoon.jpeg','ハリケーン':'hurricane.jpeg'
};
// ユーザー提供の有名コンボ写真。NAMED_COMBOS と同じ遺伝子構成で厳密照合。
const USER_NAMED_COMBO_PHOTOS={
 'ブルーアイリューシスティック（BEL）':'bel.jpeg',
 'ハイウェイ':'highway.jpeg','フリーウェイ':'freeway.jpeg',
 'パンダパイド':'panda_pied.jpeg','レモンブラスト':'lemon_blast.jpeg',
 'ファイアフライ':'firefly.jpeg','ピューター':'pewter.jpeg',
 'パープルパッション':'purple_passion.jpeg','キラークラウン':'killer_clown.jpeg','バンブルビー':'bumblebee.jpeg','バットマン':'batman.jpeg'
};
// 提供写真：2種類の劣性遺伝子がともに2コピーの場合のみ適用。
const USER_DOUBLE_HOMO_PHOTOS=[
 {genes:['アザンティック','モンスーン'],file:'axanthic_monsoon.jpeg',name:'アザンティックモンスーン'},
 {genes:['TSKアザンティック','モンスーン'],file:'tsk_axanthic_monsoon.webp',name:'TSKアザンティックモンスーン'},
 {genes:['ラベンダーアルビノ','パイド'],file:'dreamsicle.jpeg',name:'ドリームシクル'},
 {genes:['アルビノ','パイド'],file:'albino_pied.jpeg',name:'アルビノパイド'},
 {genes:['アザンティック','パイド'],file:'axanthic_pied.jpeg',name:'アザンティックパイド'},
 {genes:['アルビノ','クラウン'],file:'albino_clown.jpeg',name:'アルビノクラウン'},
 {genes:['アザンティック','クラウン'],file:'axanthic_clown.jpeg',name:'アザンティッククラウン'}
];
function userDoubleHomoPhoto(g){
 const v=visibleGenes(g);
 const match=USER_DOUBLE_HOMO_PHOTOS.find(item=>sameGenotype(v,Object.fromEntries(item.genes.map(k=>[k,2]))));
 return match?{src:'assets/user_double_homo/'+match.file,reference:false,exact:true,label:match.name+'の登録写真'}:null;
}
function userNamedComboPhoto(g){
 const v=visibleGenes(g);
 const match=NAMED_COMBOS.find(item=>sameGenotype(item.genes,v));
 if(!match)return null;
 const filename=USER_NAMED_COMBO_PHOTOS[match.name];
 return filename?{src:'assets/user_combos/'+filename,reference:false,exact:true,label:match.name+'の登録写真'}:null;
}
function userMorphPhoto(g){
 const v=visibleGenes(g),keys=Object.keys(v);
 if(keys.length===1&&v['ハリケーン']===2)
  return {src:'assets/user_morphs/super_hurricane.jpeg',reference:false,exact:true,label:'スーパーハリケーンの登録写真'};
 if(keys.length===1&&v['ファイア']===2)
  return {src:'assets/user_morphs/super_fire.jpeg',reference:false,exact:true,label:'スーパーファイアの登録写真'};
 if(keys.length===2&&v['アルビノ']===2&&v['アザンティック']===2)
  return {src:'assets/user_morphs/snow.webp',reference:false,exact:true,label:'スノーの登録写真'};
 if(keys.length!==1)return null;
 const k=keys[0];
 if(v[k] !== (GENES[k]==='rec'?2:1))return null;
 const filename=USER_MORPH_PHOTOS[k];
 return filename?{src:'assets/user_morphs/'+filename,reference:false,exact:true,label:k+'の登録写真'}:null;
}
// DEU Reptiles掲載写真（教育目的での使用許諾についてユーザーから申告あり）。
// URL直参照のため、オフラインでは表示できません。遺伝子構成が完全一致する場合のみ採用。
const DEU_REMOTE_PHOTOS=[
 {genes:{'モンスーン':2},url:'https://deu-reptiles.com/wp-content/uploads/2024/11/3-3.png',page:'https://deu-reptiles.com/20241111-1/',name:'モンスーン'},
 {genes:{'ハリケーン':2},url:'https://deu-reptiles.com/wp-content/uploads/2023/09/1-4.png',page:'https://deu-reptiles.com/202300920-1/',name:'スーパーハリケーン'}
];
function deuRemotePhoto(g){
 const visible=visibleGenes(g),found=DEU_REMOTE_PHOTOS.find(p=>sameGenotype(p.genes,visible));
 return found?{src:found.url,reference:false,exact:true,label:found.name+'のDEU Reptiles掲載写真（外部参照）',credit:'DEU Reptiles',detail:found.page}:null;
}
function photoOf(g){
 const supplied=userDoubleHomoPhoto(g)||userNamedComboPhoto(g)||userMorphPhoto(g)||deuRemotePhoto(g);if(supplied)return supplied;
 const visible=visibleGenes(g); const genes=Object.keys(visible);
 const cached=window.EXTERNAL_PHOTO_CACHE?.[photoGeneKey(g)];
 if(cached && cached.url)return {src:cached.url,reference:false,exact:true,label:'実在する複合モルフの写真（外部参照）',credit:cached.credit||'',detail:cached.page||'',fallback:cached.fallback||''};
 const exact=COMBO_CATALOG.find(item=>item.image&&sameGenotype(item.genes,visible));
 if(exact)return {src:exact.image,reference:false,exact:true,label:exact.name+'の登録写真',credit:exact.credit||'',detail:exact.page||''};
 if(!genes.length)return {src:SPECIAL_PHOTOS.normal,reference:false,exact:true,label:'ノーマルの参考写真'};
 if(genes.length===1&&genes[0]==='パステル'&&g['パステル']===2)return {src:SPECIAL_PHOTOS.superPastel,reference:false,exact:true,label:'スーパーパステルの参考写真'};
 if(genes.length===2&&genes.includes('イエローベリー')&&genes.includes('ファイア')&&g['イエローベリー']===1&&g['ファイア']===1)return {src:SPECIAL_PHOTOS.yellowBellyFire,reference:false,exact:true,label:'イエローベリー×ファイアの参考写真'};
 if(genes.length===1&&g[genes[0]]===(GENES[genes[0]]==='rec'?2:1)&&PHOTO[genes[0]])return {src:PHOTO[genes[0]],reference:false,exact:true,label:genes[0]+'の参考写真'};
 // 2遺伝子以上の複合モルフは、完全一致の実写写真がなければ代用しない。
 return {src:placeholderPhoto('画像未登録'),reference:true,exact:false,label:'複合モルフの画像未登録'};
}
function photoCaption(g){return photoOf(g).label;}

// 外部参照の候補を検索するためのURL生成（画面上には表示しない）
function imageSearchUrl(g){
 const traits=Object.entries(g).filter(([k,v])=>GENES[k]==='rec'?v===2:v>0).map(([k,v])=>((GENES[k]!=='rec'&&v===2)?'super ':'')+({GHI:'GHI','アザンティック':'axanthic','ヒドゥンジンウォマ':'hidden gene woma','コンヒュージョン':'confusion','レッドストライプ':'red stripe','イエローベリー':'yellow belly','デザートゴースト':'desert ghost','オレンジドリーム':'orange dream','ファイア':'fire','モハベ':'mojave','エンチ':'enchi','パステル':'pastel','バナナ':'banana','アルビノ':'albino','パイド':'pied','スパーク':'spark','ゴースト':'ghost','クラウン':'clown','レオパード':'leopard','ファントム':'phantom','スパイダー':'spider','レース':'lace','シャンパン':'champagne','シナモン':'cinnamon','ブラックパステル':'black pastel','ピンストライプ':'pinstripe','レッサー':'lesser','スポットノーズ':'spotnose','バンブー':'bamboo','ラベンダーアルビノ':'lavender albino','ジェネティックストライプ':'genetic stripe','サンセット':'sunset','アシッド':'acid','グラベル':'gravel','アスファルト':'asphalt','パズル':'puzzle','TSKアザンティック':'TSK axanthic','モンスーン':'monsoon','ハリケーン':'hurricane'}[k]||k));
 const query=(traits.length?traits.join(' '):'normal')+' ball python morph';
 return 'https://www.google.com/search?tbm=isch&q='+encodeURIComponent(query);
}
function geneDetails(g){
 const entries=Object.entries(g).filter(([_,v])=>v>0);
 if(!entries.length)return 'ノーマル（登録された変異遺伝子なし）';
 return entries.map(([k,v])=>`<span class="gene-tag">${k}：${v}コピー${GENES[k]==='rec'?(v===1?'（ヘテロ）':'（発現）'):(v===2?'（スーパー）':'')}</span>`).join('');
}
function offspringDetails(a,b){
 let genes=[...new Set([...Object.keys(a),...Object.keys(b)])];
 if(!genes.length)return '登録された変異形質はありません。';
 return '<b>子に受け継がれる確率（遺伝子コピー数）</b><p class="muted">各遺伝子座を独立とした学習用の簡略計算です。複数遺伝子の同時出現率ではありません。</p>'+genes.map(k=>{
  const x=(a[k]||0)/2,y=(b[k]||0)/2;
  const p0=(1-x)*(1-y),p2=x*y,p1=1-p0-p2;
  const fmt=v=>Math.round(v*100)+'%';
  return `<div class="offspring-gene"><strong>${k}</strong>：0コピー ${fmt(p0)} ／ 1コピー ${fmt(p1)} ／ 2コピー ${fmt(p2)}</div>`;
 }).join('');
}

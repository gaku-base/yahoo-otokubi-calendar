const assert=require('assert');const c=require('../docs/core.js');
assert.equal(c.slugFromInput('https://store.shopping.yahoo.co.jp/tplink/abc.html'),'tplink');assert.equal(c.slugFromInput('TP-Link公式ダイレクト'),'');
const day={status:'ok',stores:[{name:'TP-Link公式ダイレクト',slug:'tplink',rate:5},{name:'TP-Link公式ダイレクト',slug:'tplink',rate:10}]};
assert.equal(c.shopRate(day,'https://store.shopping.yahoo.co.jp/tplink/').rate,10);assert.equal(c.shopRate(day,'TP-Link公式ダイレクト').rate,10);assert.equal(c.shopRate(day,'TP-Link').rate,10);assert.equal(c.shopRate(day,'不存在').state,'not_found');assert.equal(c.shopRate({...day,status:'partial'},'不存在').state,'uncertain');assert.equal(c.shopRate(null,'TP-Link').state,'missing');
const amb={status:'ok',stores:[{name:'ABC公式店',slug:'abc1',rate:5},{name:'ABCアウトレット店',slug:'abc2',rate:10}]};assert.equal(c.shopRate(amb,'ABC').state,'ambiguous');
const catalog=[['TP-Link公式ダイレクト','tplink'],['ABC公式店','abc1'],['ABCアウトレット店','abc2'],['Joshin web','joshin'],['ヤマダデンキ Yahoo!店','yamada-denki'],['ヤマダ興業ストア','ymdkgstore']],indexed={status:'ok',offers:[[0,5],[1,5],[2,10],[3,5],[4,5],[5,5]]};
assert.equal(c.shopRate(indexed,'https://store.shopping.yahoo.co.jp/tplink/',catalog).rate,5);assert.equal(c.shopRate(indexed,'TP-Link公式ダイレクト',catalog).rate,5);assert.equal(c.shopRate(indexed,'TP-Link',catalog).rate,5);assert.equal(c.shopRate(indexed,'ABC',catalog).state,'ambiguous');assert.equal(c.shopRate({...indexed,status:'partial'},'不存在',catalog).state,'uncertain');
assert.equal(c.shopRate(indexed,'Joshin',catalog).store.slug,'joshin');assert.equal(c.shopRate(indexed,'ジョーシン',catalog).store.slug,'joshin');assert.equal(c.shopRate(indexed,'上新電機',catalog).store.slug,'joshin');assert.equal(c.shopRate(indexed,'ヤマダ電機',catalog).store.slug,'yamada-denki');assert.equal(c.shopRate(indexed,'ヤマダ',catalog).state,'ambiguous');
let found=c.searchCatalog(catalog,'ジョーシン',8);assert.equal(found.length,1);assert.equal(found[0].slug,'joshin');assert(found[0].score>=98);found=c.searchCatalog(catalog,'ヤマダ電機',8);assert.equal(found[0].slug,'yamada-denki');assert(found[0].score>=98);found=c.searchCatalog(catalog,'ヤマダ',8);assert(found.some(x=>x.slug==='yamada-denki'));assert(found.some(x=>x.slug==='ymdkgstore'));found=c.searchCatalog(catalog,'https://store.shopping.yahoo.co.jp/joshin/',8);assert.equal(found[0].slug,'joshin');assert.equal(found[0].score,120);
assert(c.safeCampaignTitle('プレミアムな日曜日'));assert(!c.safeCampaignTitle('Brand Weekクーポン'));assert(!c.safeCampaignTitle('ボーナスストアPlusのお買い物で引けるくじ'));assert(!c.safeCampaignTitle('対象商品購入で最大+15%'));
let ev=c.eventsFor('2026-08-25',{source:'official',campaigns:[{title:'Brand Week',dates:['2026-08-25'],rate:null,rate_label:'最大25%',is_total:true,entry_required:true,target_store_limited:true,conditions:['要エントリー 対象ストア限定']},{title:'Brand Weekクーポン',dates:['2026-08-25'],rate:99}]});
assert.equal(ev[0].title,'5のつく日');assert.equal(ev[0].rate,4);assert.equal(ev[0].rate_label,'+4%');const bw=ev.find(x=>x.title==='Brand Week');assert(bw);assert.equal(bw.rate,null);assert.equal(bw.rate_label,'最大25%');assert.equal(bw.is_total,true);assert.equal(bw.entry_required,true);assert.equal(bw.target_store_limited,true);assert.deepEqual(bw.conditions,['要エントリー 対象ストア限定']);assert(!ev.some(x=>x.title.includes('クーポン')));
ev=c.eventsFor('2026-08-22',{campaigns:[{title:'ヤフショ感謝デー',dates:['2026-08-22'],rate:5,rate_label:'最大+5%',is_max:true}]});assert.equal(ev[0].rate_label,'最大+5%');assert.equal(ev[0].is_max,true);
ev=c.eventsFor('2026-09-01',{campaigns:[]});const fd=ev.find(x=>x.title==='ファーストデイ');assert(fd);assert.equal(fd.rate,3);assert.equal(fd.rate_label,'+3%');
ev=c.eventsFor('2026-11-01',{campaigns:[{title:'Brand Week',dates:['2026-11-01'],rate_label:'最大25%',is_total:true}]});assert(!ev.some(x=>x.title==='ファーストデイ'));
assert.deepEqual(c.bonusCapInfo(10,{}),{known:true,cap:10000,source:'legacy'});assert.deepEqual(c.bonusCapInfo(5,{}),{known:true,cap:5000,source:'legacy'});assert.deepEqual(c.bonusCapInfo(9,{}),{known:false,cap:null,source:'unknown'});assert.deepEqual(c.bonusCapInfo(4,{}),{known:false,cap:null,source:'unknown'});assert.deepEqual(c.bonusCapInfo(9,{rate_caps:{'9':12000}}),{known:true,cap:12000,source:'official'});assert.deepEqual(c.bonusCapInfo(4,{rate_caps:{'4':4500}}),{known:true,cap:4500,source:'official'});

const mobileSlug='mobilestation',mobileUrl='https://store.shopping.yahoo.co.jp/mobilestation/';
for(const q of ['モバステ','モバイルステーション','Mobile Station',mobileSlug,mobileUrl,mobileUrl+'item.html']){
  const matches=c.searchCatalog([],q);assert.equal(matches.length,1);assert.equal(matches[0].slug,mobileSlug);assert.equal(matches[0].id,-1);
}
const mobileCatalog=[['旧店舗名',mobileSlug]];
assert.equal(c.searchCatalog(mobileCatalog,'モバステ').length,1);
assert.equal(c.searchCatalog(mobileCatalog,'モバステ')[0].id,0);
assert.equal(c.shopRate({status:'ok',offers:[[0,5]]},'モバステ',mobileCatalog).rate,5);
assert.equal(c.shopRate({status:'ok',offers:[]},mobileUrl,[]).state,'not_found');
assert.equal(c.shopRate({status:'partial',offers:[]},mobileUrl,[]).state,'uncertain');
assert.equal(c.shopRate(null,mobileUrl,[]).state,'missing');
assert.equal(c.searchCatalog([], '架空の店舗名').length,0);
const absent={rate:0,state:'not_found'};
assert.equal(c.guardBonusAbsence(absent,{selected:true,stale:false}).state,'not_found');
assert.equal(c.guardBonusAbsence(absent,{selected:true,stale:true}).reason,'stale_data');
assert.equal(c.guardBonusAbsence(absent,{selected:false,stale:false}).reason,'shop_not_selected');
assert.equal(c.guardBonusAbsence({rate:5,state:'match'},{selected:true,stale:true}).state,'match');
assert.equal(c.bonusStatusLabel(absent,'モバステ'),'BONUS+ 対象外');
assert.equal(c.bonusStatusLabel({state:'uncertain'},'モバステ'),'BONUS+ 判定保留');
assert.equal(c.bonusStatusLabel({state:'missing'},'モバステ'),'BONUS+ 未取得');
assert.equal(c.bonusStatusLabel({state:'error'},'モバステ'),'BONUS+ 取得エラー');
assert.equal(c.bonusStatusLabel(absent,''),'');
const janparaUrl='https://store.shopping.yahoo.co.jp/janpara/';
for(const q of ['じゃんぱら','ジャンパラ','janpara','じゃんぱら Yahoo!店',janparaUrl,janparaUrl+'item.html']){
  const matches=c.searchCatalog([],q);assert.equal(matches.length,1);assert.equal(matches[0].slug,'janpara');assert.equal(matches[0].id,-1);
}
const janparaCatalog=[['別表記','janpara']];
assert.equal(c.searchCatalog(janparaCatalog,'じゃんぱら').length,1);
assert.equal(c.searchCatalog(janparaCatalog,'じゃんぱら')[0].id,0);
assert.equal(c.shopRate({status:'ok',offers:[[0,5]]},'じゃんぱら',janparaCatalog).rate,5);
assert.equal(c.shopRate({status:'ok',offers:[]},janparaUrl,[]).state,'not_found');
assert.equal(c.shopRate({status:'partial',offers:[]},janparaUrl,[]).state,'uncertain');
assert.equal(c.shopRate(null,janparaUrl,[]).state,'missing');
const chillUrl='https://store.shopping.yahoo.co.jp/k-create/';
for(const q of ['ChillCamping STORE','Chill Camping','チルキャンピング','チルキャンピングストア','k-create',chillUrl,chillUrl+'info.html']){
  const matches=c.searchCatalog([],q);assert.equal(matches.length,1);assert.equal(matches[0].slug,'k-create');assert.equal(matches[0].id,-1);
}
const chillCatalog=[['別表記','k-create']];
assert.equal(c.searchCatalog(chillCatalog,'ChillCamping STORE').length,1);
assert.equal(c.searchCatalog(chillCatalog,'ChillCamping STORE')[0].id,0);
assert.equal(c.shopRate({status:'ok',offers:[[0,5]]},'チルキャンピング',chillCatalog).rate,5);
assert.equal(c.shopRate({status:'ok',offers:[]},chillUrl,[]).state,'not_found');
assert.equal(c.shopRate({status:'partial',offers:[]},chillUrl,[]).state,'uncertain');
console.log('frontend core tests: PASS');

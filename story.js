'use strict';
/* ===== story.js: 喜剧剧情 — NPC 对白与任务文本（粤/普/英混合）===== */
/* 对白格式： "说话人|台词" 会覆盖对话框名字 */
const F_=()=>P.flags;
const prog=()=>['q_chief','q_bamboo','q_sect','q_grave'].filter(done).length;

/* ---- extra NPC specs ---- */
Object.assign(NPCS,{
 john:{n:'John 约翰',spec:H({robe:'#3a5a8a',robeShade:'#2a4268',trim:'#e8d8a0',hair:'#d8b060',hairHi:'#f0d890',skin:'#f6d2c0',skinShade:'#e4b4a0',pants:'#4a3a2a'},'none','none',{cape:'#6a2a2a'}),
  idle:()=>done('q_john')?['John|My friend! Still no idea where I am. But everybody is so kind. And the food — wow. What is this “stinky tofu”? I love it. I hate it. I love it.','John|你好! 谢谢! 唔该! 三个字，我行遍天下。']:['John|Hello! 你好! Nice weather. Is it always this… sword-y?','John|I am looking for “the East”. Everybody says: “you are in the East”. I say: “where is the East?” They say: “here”. Confusing!']},
 afu:{n:'Peddler Afu 秘笈阿福',spec:H({robe:'#a08a50',robeShade:'#806a34',trim:'#6a3a1a',hair:'#3a2a1a',skin:'#e8c098'},'straw','none'),
  idle:()=>['阿福|绝世武功秘笈，一蚊一本！唔啱包退，退咗仲送你一本！','阿福|我同你讲，呢本《一指禅（附指甲钳）》，我自己都练咗十年，现在——（伸出手指，指头弯咗）……再练多十年。'],
  extra:()=>[{t:'买秘笈 Buy a manual · 1 coin',fn:buyManual}]},
 marco:{n:'Brother Marco 马可修士',spec:H({robe:'#6a4a2a',robeShade:'#4a3018',trim:'#eeeeee',skin:'#f6d8c4',skinShade:'#e4b8a0'},'bald','none'),
  idle:()=>['Marco|Peace be with you. Or, as you say here: Amitabha! Same thing. Probably.','Marco|I came from Rome to study Buddhism. I got lost. For three years. Now I live here. Nobody told me I could leave.','Marco|The abbot says I have “great potential”. I think he means “great appetite”. Do you have pizza? No? …Dumplings? Okay. Dumplings are close.']},
 crow:{n:'Shen Han 沈寒 夜鸦',spec:H({robe:'#16161e',robeShade:'#0e0e14',trim:'#8a1a1a',hair:'#222',skin:'#e8cbb0',eye:'#a02020'},'none','blade',{cape:'#0a0a10'}),
  idle:()=>F_().crowAlly?['沈寒|……师父真系冇死？你仲系咁笃定？（别过脸）我先唔信。…但如果佢冇死，我会打佢一顿。','沈寒|喂，（细声）你上次翻滚个动作，真系难睇。教你：脚尖点地，唔好似个冬瓜咁滚。']:['沈寒|……你又嚟做咩。','沈寒|除非你有嘢证明师父唔系偏心。否则，免谈。'],
  extra:()=>(F_().letter&&!F_().crowAlly)?[{t:'把遗书给他看 Show him the letter',fn:()=>showLetter()}]:[]}
});
/* names with Cantonese flavour for existing NPCs */
NPCS.mei.n='Innkeeper Mei 梅姨';NPCS.drunk.n='Tipsy Guest 醉客';NPCS.elder.n='Town Elder 老村长';

/* ---- 梅姨 ---- */
NPCS.mei.idle=()=>{const F=F_();
  if(F.ending)return['梅姨|客栈永远有你一间房。今次真系免租。…下个月先收。'];
  if(F.scripture)return['梅姨|四页都齐晒啦？…点解最后一页系白嘅？','梅姨|算啦，江湖啲嘢，睇真啲，系白嘅。'];
  if(done('q_street'))return['梅姨|老铁喺隔离铁匠铺，你去问佢。佢认得黑风寨主把刀。','梅姨|仲有，唔好同醉客斗酒。佢饮咗三十年，我哋啲酒桶都识佢。'];
  return['梅姨|后生仔，入嚟饮茶定系打尖？打尖要先俾钱。','梅姨|我间客栈有三条规矩：一，唔好打烂嘢；二，唔好打烂嘢；三……都系唔好打烂嘢。'];};
NPCS.mei.extra=()=>[{t:'问租金 Ask about rent',fn:()=>{say(['你|梅姨，我想问下……租金点计？','梅姨|（缓缓转头，拖鞋拎喺手）……你讲咩？','梅姨|边——个——同——你——讲——我——收——租——㗎？？？'],()=>{toast('⚡ 河东狮吼功！','gold',2600);shake(.9);SFX.boom();AUD.roar();hitStop=.2;
    setTimeout(()=>say(['梅姨|（回复正常）哎呀，吓親你啦？我平时好斯文㗎。','你|（耳仔嗡嗡声）……我听到。','梅姨|总之，唔好再问。呢句系为你好。'],null,'梅姨'),400)},'梅姨')}}];

/* ---- 醉客 = 林沧海 ---- */
NPCS.drunk.idle=()=>{const F=F_();
  if(F.ending)return['醉客|（举杯）嗝。'];
  if(done('q_chief'))return['醉客|嗝……四块残卷，一块喺山贼腰带度，一块喺竹仔入面，仲有啲喺山上、地底、机关里面……','醉客|你听得明？我都唔明。我嘅意思系，（打咗个酒嗝）去做啦，后生仔。','醉客|翻滚用Ctrl，轻功用Space。记住——跳完要落地，唔好浪漫喺半空。'];
  return['醉客|嗝……后生仔，你背把剑，行路好似冇食饭噉。','醉客|青石镇嘅酒，冇毒。有毒嘅系老板娘个眼神。','醉客|听我讲：先去揾梅姨。佢凶，但系佢好。…佢凶，系因为佢好。'];};
NPCS.drunk.extra=()=>[{t:'请他饮一杯 Buy him a drink · 10 coins',fn:buyWine}];

/* ---- 老铁 ---- */
NPCS.tie.idle=()=>{const F=F_();
  if(F.ending)return['老铁|新剑打好啦。唔收钱——今次。'];
  if(done('q_chief'))return['老铁|你用嗰条禅杖，顺手唔顺手？好钢只系一半，招式先系另一半。','老铁|翻滚之后接一拳，佢哋防唔到。你师父以前成日讲：「滚完再打，先叫有头有尾。」'];
  return['老铁|火太旺，钢太软。点解我今日咁多问题——（挥锤）……唔好意思，我讲嘢习惯带锤。','老铁|想揾我就先去帮梅姨清街。我唔喜欢同未食饱嘅人傾偈。'];};

/* ---- 华大夫、竹隐、老吴、慧明、守墓人、村民、村长 ---- */
NPCS.hua.idle=()=>['华大夫|打坐，调息，吐纳。你睇我，每日打坐三个钟，所以我从来唔迟到——因为我唔出门。','华大夫|药丸补真气，草药补血。咁多种，贵嘅系包装。'];
NPCS.zhu.idle=()=>{const F=F_();
  if(done('q_bamboo'))return['竹隐|第二块残卷你拎咗？好。其实我一直想问……你师父欠我嘅三壶酒，几时还？','竹隐|慧明方丈喺深山古寺，你去揾佢。佢好慈悲，但系食素食到眼神带杀气。'];
  return['竹隐|竹林会讲嘢。你要静，要听。','竹隐|（压低声音）……我讲嘅系竹，唔系你。你唔使咁紧张。'];};
NPCS.wu.idle=()=>['老吴|林入面有狼，河边有蛇，山上有虎。我呢，有一间屋。','老吴|过水要慢，或者直接跳过去——但系你跳落水，我唔负责打捞。'];
NPCS.huiming.idle=()=>{if(done('q_sect'))return['慧明|阿弥陀佛，第三块残卷，现在系你嘅。','慧明|施主，出家人不打诳语：我今早偷食咗一只叉烧包。'];
  return['慧明|阿弥陀佛。山有耳，风有嘴，所以我从来唔喺山入面讲秘密。','慧明|（压低）我喺厕所讲。'];};
NPCS.gravekeeper.idle=()=>['守墓人|死人唔恐怖，恐怖嘅系月底交租。','守墓人|地宫入面啲刺会升降，节奏好稳。你滚，或者你跳。我呢个人唔识飞。'];
NPCS.villager.idle=()=>['村民|听讲有个后生仔喺度打听老林先生……唔系你呀嘛？','村民|客栈、铁匠铺、回春堂——有红色「入」字嘅门口，行近按E就入得。','村民|我话你知，铁匠铺嘅老铁，其实好怕老婆。佢话唔系，佢只系「好尊重」。'];
NPCS.elder.idle=()=>{const F=F_(),p=prog();
  if(F.ending)return['（村长位置，空空如也。）'];
  if(p===0)return['村长|青石镇好，山好水好，除咗强盗多，茅厕少，乜都好。','村长|后生仔，我睇你好有慧根。有冇兴趣买块地？'];
  if(p===1)return['村长|第一块残卷？咳咳！恭喜恭喜！','村长|（连忙补充）我……我系话，老夫耳朵仲灵光，所以听到街上啲人讲。仲有，你唔使咁急，慢慢嚟。'];
  if(p===2)return['村长|第二块都有？你行得好快喎……','村长|（捋须）老人家话你知，行得太快，会跌亲。'];
  return['村长|三块！四块！…你唔好咁勤力。','村长|（细声）我一把年纪，经不起折腾。你去歇歇啦，去客栈饮茶，好冇？'];};
NPCS.elder.extra=()=>(prog()>=2?[{t:'怀疑地望住他 Eye him suspiciously',fn:()=>{F_().suspectElder=1;say(['你|（眯起眼睛，上下打量）','村长|你……你做乜望住我？我脸上有饭粒？','村长|（摸摸脸）……冇啊。','村长|（咳嗽）老夫去买药。（行得好快，一点都唔似老人家）','旁白|你觉得有啲嘢唔对路。'],null,'村长')}}]:[]);

function buyManual(){if(P.coins<1){toast('Not enough coins 钱唔够','bad');return}P.coins--;
  const pool=['《铁头功入门（附头盔）》：第一页写住「先买头盔」。','《轻功速成班》：第一课——「跳高啲」。','《一阳指》：封底写住「唔包治疗」。','《如何成为武林盟主（初级）》：全书得一句：「先要有人推荐你」。','《七十二变》：内容系七十二个借口。','《降龙十八掌（盗版）》：第一掌打错咗，所以得十七掌。'];
  const t=pool[Math.floor(Math.random()*pool.length)];toast('阿福：「'+t+'」','',5200);gainExp(6);P.manuals=(P.manuals||0)+1;
  if(P.manuals===5){P.flags.manualMaster=1;toast('你读完五本秘笈：「我好似明白咗啲咩。」 EXP +60','gold',4500);gainExp(60)}}
function buyWine(){if(P.coins<10){toast('Not enough coins 钱唔够','bad');return}P.coins-=10;const F=F_();F.wine=(F.wine||0)+1;SFX.pick();
  const n=F.wine;
  if(n===1)say(['醉客|嗝！好酒！你个后生仔，识做人。','醉客|（凑近）呢个世界有三种人：识打嘅，识跑嘅，同识饮嘅。你要做第四种——食饱先打。','你|……咩意思？','醉客|意思系：HP低就唔好硬撑，饮药。'],null,'醉客');
  else if(n===2)say(['醉客|再嚟一杯？好！','醉客|我识个人，成日话：「徒弟入面，最细个嗰个最蠢，但系蠢嘅人，行路最稳。」','你|……你识边个？','醉客|（灌酒）乜都唔识。我系醉汉。'],null,'醉客');
  else if(n===3)say(['醉客|（酒杯放低，眼神一刹那好清）','醉客|听住，我只讲一次。去到最后一关，撞到边个扮老嘢……唔好惊。','醉客|仲有，你个沈师兄，哭起上嚟好大声㗎——嗝！','你|……你点知佢系我师兄？','醉客|（马上变回醉相）嗝？我点知？我唔知。我醉㗎。'],()=>{toast('醉客似乎知道好多嘢……','good',3800)},'醉客');
  else say([['醉客|嗝！再饮再饮！','醉客|我同你讲，呢个世界冇嘢系喝酒解决唔到嘅。如果有，就再饮多杯。','醉客|无极？无极就系……（睡着）'][n%3]],null,'醉客');}

/* ======== 任务文本（改写，含搞笑）======== */
Object.assign(QUESTS.q_street,{
 offer:['梅姨|你块木牌……你系老林嘅徒弟？','梅姨|（手上嘅拖鞋跌咗落地）咳，我系话：欢迎光临。','梅姨|老林死咗之后，黑风寨嘅山贼成日喺街度收保护费，我间铺头啲租客走晒。','梅姨|你帮我打走五个，我就话你知老林临走之前去咗边。','梅姨|对啦，打嘢嗰阵睇住啲飞镖，插中你，我唔包医㗎。'],
 doing:['梅姨|五个呀，后生仔。街上面打，唔好打入我间铺。'],
 done:['梅姨|唔错喎！比老林当年仲叻。…（细声）呢句唔好畀佢听到。','梅姨|黑风寨主身上有半块玉环，仲有一页老林嘅残卷。去铁匠铺揾老铁，佢识把刀。','梅姨|茶钱我记低咗，等你有钱再算。…开玩笑啫。（瞪眼）……你信唔信？']});
Object.assign(QUESTS.q_herb,{
 offer:['华大夫|唉，药柜见底。伤风感冒跌打风湿，全部靠一个字：等。','华大夫|你出去打架，打赢嗰啲会掉草药。帮我拎三棵返嚟，我教你一招调息。','华大夫|记住，要新鲜，唔好拎街边嗰啲「药材」。嗰啲系青草。'],
 doing:['华大夫|三棵草药，绿色发光嗰啲。唔好食，我会生气。'],
 done:['华大夫|好，好！呢本调息心法你拎去。（细声）其实我自己都未读完。']});
Object.assign(QUESTS.q_chief,{
 offer:['老铁|梅姨叫你嚟？哦，老林嘅徒弟……（放低锤）','老铁|寨主把刀，系我打嘅。（拍额）我当时收咗三十两，谂住佢系做护院……我而家想哭。','老铁|佢喺北面屋后面，西北。你打赢佢，拎返信物，我送你把好嘢。','老铁|仲有，（低头）我对唔住你师父。呢句，我讲咗三个月，今日先敢讲出口。'],
 doing:['老铁|寨主喺西北屋后面。带够草药，佢把刀系我打嘅，所以我知佢有几硬。'],
 done:['老铁|无极心经嘅残页……系老林嘅字，（手有啲震）我认得。第一块，四分之一。','老铁|呢条禅杖拎去，扫一圈，扫晒。仲有，竹隐喺西面竹林，佢系老林嘅师兄。','老铁|（细声）呢次，我想帮到手，唔想再当一个帮凶。']});
Object.assign(QUESTS.q_bamboo,{
 offer:['竹隐|老林嘅徒弟……我感觉到残卷喺三个晚上前郁过。','竹隐|竹剑圣拎咗第二块，用竹林嚟护身。你要先清走林入面嘅游侠同飞镖客，六个，再同佢斗。','竹隐|佢嘅剑快，你唔好同佢硬碰。滚入佢个影，再出手。','竹隐|仲有……（低声）如果你见到一个酒葫芦，唔好拎，嗰个系我嘅。'],
 doing:['竹隐|六个游侠，然后竹剑圣。听住钢声，唔好用眼睇。'],
 done:['竹隐|第二块残卷……你都拎到喇。竹林终于静返。','竹隐|呢杆枪你拎去。去深山古寺揾慧明方丈，佢嘅眼神好慈悲，但系你要小心佢嘅眼神。','竹隐|（压低声音）因为我哋入面，有人一直报信。']});
Object.assign(QUESTS.q_wolves,{
 offer:['老吴|啲狼成日拖我啲陷阱，啲野猪更加过分，拱我啲树根。','老吴|五只狼，三头猪，打完请你食饭。我煮嘅，你想清楚。'],doing:['老吴|先打狼，再打猪。河东面多。'],
 done:['老吴|好手段！呢把铁扇你拎去，系以前一个卖艺佬留低嘅。','老吴|佢话下次返嚟交租。我而家都未见佢。']});
Object.assign(QUESTS.q_tiger,{
 offer:['老吴|东北边有只山君，行过嘅人冇一个返嚟。','老吴|（拍膊头）你打死佢，我送你张虎皮，仲有……林先生嘅半块玉佩，喺虎洞旁边捡到嘅。'],doing:['老吴|东北小径，佢冲得好快，你计好时间滚。'],
 done:['老吴|虎皮拎去，唔好问我点解仲有味。','老吴|玉佩我收好，将来你用得着。']});
Object.assign(QUESTS.q_sect,{
 offer:['慧明|阿弥陀佛。天罗邪派霸咗山头，掌门拎住第三块残卷。','慧明|你先收拾五个弟子或者恶僧，再同掌门过招。佢一倒，地宫大门嘅封印就自己松。','慧明|（压低声音）出家人唔打诳语：寺里面，有人一直向山下报信。你每行一步，都有人睇住。'],
 doing:['慧明|五个弟子，然后掌门。佢喺寺东面。'],
 done:['慧明|第三块残卷，现在系你嘅。地宫封印亦已松动。','慧明|地宫尽头有尸王，守墓人会带你入去。','慧明|最后，老衲有一事相求：下次，唔好同老衲讲「我今日食咗肉」——佢哋会误会。']});
Object.assign(QUESTS.q_grave,{
 offer:['守墓人|我喺度睇咗三十年坟，唔怕鬼，最怕……（左右望）鬼唔肯收工。','守墓人|尸王将啲死人弄醒咗。你打八只，再打尸王。打完，我带你入密道。','守墓人|仲有，（拿出一个信封）我留咗件嘢，系你师父交畀我嘅。等你打完尸王，我再畀你。'],
 doing:['守墓人|八只，然后尸王。地刺会升降，滚过去或者跳过去。'],
 done:['守墓人|尸王死咗，墙上嘅铜封印松咗。密道开啦，另一个门在丛林北面。','守墓人|仲有，呢封信，系你师父亲笔。（递过去，手有啲抖）佢叫我，「等我个小徒弟打到呢度，先交畀佢」。','守墓人|（感叹）老林写信，一向好短，但今次，写咗三页。'],reward:{exp:1200,pts:3,flag:'letter',flag2:'passageOpen',ch:['第四章','Chapter IV — The Corpse King']}});
Object.assign(QUESTS.q_master,{
 steps:[{k:'kill',m:['b_yun3'],n:1,txt:'Defeat the one behind it all — in the Secret Passage'}],
 offer:['守墓人|密道尽头，就系最后一块残卷。机关宗师嘅名头，其实……（欲言又止）','守墓人|去之前，睇清楚封信。仲有，唔好信任何嘢——包括你睇到嘅。','守墓人|（小声）连我都唔太信自己。'],
 doing:['守墓人|密道喺地宫东面，或者丛林北面。里面啲机关，你一定行得过。'],done:['（结局由终章战斗触发）'],reward:{exp:2000,pts:4,flag:'frag4',ch:['终章','Finale — The One Behind It All']}});

/* ======== 新支线 ======== */
Object.assign(QUESTS,{
 q_gourd:{t:'Hermit’s Gourd 竹隐嘅酒葫芦',giver:'zhu',turn:'zhu',req:()=>done('q_chief'),steps:[{k:'kill',m:['viper'],n:3,z:'bamboo',txt:'Defeat 3 Bamboo Vipers who stole the gourd (bamboo grove)'}],
  offer:['竹隐|我个酒葫芦喺竹叶青度失咗。唔系我贪杯，系个葫芦太靓。','竹隐|三条蛇，打赢佢哋，葫芦自然出现。我保证。…唔太保证。'],doing:['竹隐|竹叶青，三条，行路睇下面。'],
  done:['竹隐|葫芦……呃，空嘅。','竹隐|（凝视远方）……蛇饮咗。呢个道理，系「无常」。','竹隐|算啦，呢个竹叶镖配方送你。其实我都唔会用。'],reward:{exp:150,coins:90}},
 q_forge:{t:'Tie’s Penance 老铁赎罪',giver:'tie',turn:'tie',req:()=>done('q_sect'),steps:[{k:'kill',m:['skeleton','jiangshi'],n:4,z:'dungeon',txt:'Collect bone and corpse-iron from 4 undead (Forgotten Dungeon)'}],
  offer:['老铁|我想用地宫嘅尸铁打一把新刀，赎返我以前嘅罪。','老铁|你替我打四只骷髅或者僵尸，拎啲骨渣返嚟。','老铁|（挠头）我呢个人，除咗打铁，乜都唔识。连赎罪都要揾人帮手。'],doing:['老铁|四只，地宫度。多谢。'],
  done:['老铁|成啦！把刀……好冷。','老铁|（轻声）如果我早啲打呢把，你师父可能唔使死。','老铁|算啦，你拎去，当我嘅一份心意。'],reward:{exp:300,pts:1,coins:150}},
 q_letter:{t:'Mei’s Letter 梅姨嘅信',giver:'mei',turn:'huiming',req:()=>done('q_bamboo'),steps:[{k:'go',z:'in_temple',txt:'Deliver Mei’s letter to Abbot Huiming (Cloud-Rest Temple, mountains)'}],
  offer:['梅姨|帮我送封信畀慧明方丈，喺深山古寺。','梅姨|（压低声音）信封入面有咩，你唔好开。你开咗，我会知。','梅姨|我知，我有狮吼功。点解知？……因为我有狮吼功。'],doing:['梅姨|信送咗未？唔好偷睇。'],
  done:['慧明|阿弥陀佛，梅施主嘅信。……（拆开）','慧明|「请你叫小沙弥唔好再偷食我藏喺柜底嘅饼干」。','慧明|……出家人无欲，但系佢条友真系偷食咗。多谢施主。'],reward:{exp:200,coins:120}},
 q_novice:{t:'Lost Novice 迷路小沙弥',giver:'huiming',turn:'huiming',req:()=>done('q_bamboo'),steps:[{k:'kill',m:['ape'],n:3,z:'mountain',txt:'Drive off 3 Mountain Apes who stole the novice’s bun (mountains)'}],
  offer:['慧明|小沙弥落山买包子，俾三只山魈抢咗。','慧明|你打走佢哋，我教你一招内功。其实我自己都唔识，不过我知边个识。'],doing:['慧明|三只山魈，山里面。小心佢哋嘅爪。'],
  done:['慧明|多谢，小沙弥好感动。佢话：「师父，我想要包子。」','慧明|……出家人，唔好执着。好，我哋再买。'],reward:{exp:260,pts:1}},
 q_lamps:{t:'Lamps for the Dead 长明灯',giver:'gravekeeper',turn:'gravekeeper',req:()=>done('q_sect'),steps:[{k:'kill',m:['ghost'],n:5,z:'dungeon',txt:'Quiet 5 Wailing Spirits so the lamps can burn (dungeon)'}],
  offer:['守墓人|地宫入面啲灯，每次一点着，就俾怨灵吹灭。','守墓人|你帮我收拾五只，我送你一瓶解毒酒。','守墓人|其实嗰瓶，系我平时饮嘅。'],doing:['守墓人|五只怨灵，地宫入面。慢慢嚟，唔使赶。'],
  done:['守墓人|灯亮咗！睇到冇？好靓。','守墓人|……（盯住灯火，良久）我谂起我老婆。佢好惊黑。','守墓人|多谢你，后生仔。'],reward:{exp:380,coins:100}},
 q_john:{t:'John’s Compass 约翰嘅指南针',giver:'john',turn:'john',req:()=>true,steps:[{k:'kill',m:['thug'],n:4,z:'town',txt:'Defeat 4 street thugs who took John’s compass (town)'}],
  offer:['John|Hello! My compass is gone! Four thugs took it. I counted. I count everything.','John|I would fight, but I only know the “Queensbury rules”. They did not read them.','John|Please! I will give you… a very lucky coin.'],doing:['John|Four thugs. In the town. They are the ones with sticks.'],
  done:['John|My compass! Oh thank you! It still points… to the inn. Always the inn.','John|Take this: a lucky coin. It is just a coin. But — lucky!'],reward:{exp:120,coins:60}},
 q_crow:{t:'Crow’s Medicine 夜鸦嘅伤药',giver:'crow',turn:'crow',req:()=>(F_().crowMet||0)>=2,steps:[{k:'herb',n:2,txt:'Gather 2 healing herbs for Shen Han'}],
  offer:['沈寒|……我内伤未好。唔系因为你，系因为我自己跌落屋顶。','沈寒|帮我揾两棵草药。唔好话畀人知，我嘅「夜鸦」名声要紧。'],doing:['沈寒|两棵草药。快啲。（咳）'],
  done:['沈寒|多谢。……（别过脸）我唔会话多谢第二次。','沈寒|你师父嘅事，我会查清楚。你……小心村长。'],reward:{exp:200,pts:1}}
});

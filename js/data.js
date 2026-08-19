/* ============================================================
   幻想郷 電子小神社 — 数据文件
   所有签文 / 幸运角色 / 判词均为提前写好的固定内容，
   运行时只用 Math.random() 本地随机，绝不调用任何 AI API。

   角色头像字段说明：
   hair/hairHi  发色 / 发色高光
   eye          瞳色
   acc          饰品类型（ribbon/hairpin/bow/witchhat/maid/cap/judge/wings/fox/cat/bunny/horns/flower/leaf/crystal/kanzashi/none）
   long         长发（头发垂到肩侧）
   color        角色代表色（头像衣服 & 幸运色徽章用）
   ============================================================ */
window.DATA = {

  /* 抽签等级权重（共 100） */
  FORTUNE_WEIGHTS: [
    ['大吉', 8],
    ['吉',   18],
    ['中吉', 22],
    ['小吉', 20],
    ['末吉', 18],
    ['凶',   14]
  ],

  /* 御神签（26 签，全部预写） */
  FORTUNES: [
    { no:1,  rank:'大吉', wish:'心想事成，万事如意', study:'考试超常发挥', health:'精神饱满，百病不侵', rel:'良缘将至，喜事将近', color:{name:'山吹色', hex:'#F8B500'}, msg:'今日是难得的大好日子，放心大胆地向前走吧。' },
    { no:2,  rank:'大吉', wish:'所求之事皆有回音', study:'难题迎刃而解', health:'身心轻盈，睡个好觉', rel:'与重要的人和好如初', color:{name:'茜色', hex:'#B7282E'}, msg:'幸运女神今天站在你这边。' },
    { no:3,  rank:'大吉', wish:'梦想的种子开始发芽', study:'灵感源源不断', health:'胃口大开，吃嘛嘛香', rel:'被温柔以待，遇见善意', color:{name:'萌葱色', hex:'#006E54'}, msg:'抓住眼前的机遇，不要犹豫。' },
    { no:4,  rank:'吉', wish:'小有所成，稳步前进', study:'保持节奏即可', health:'精神不错，别贪凉', rel:'朋友带来好消息', color:{name:'若草色', hex:'#C3D825'}, msg:'不必着急，水到渠成。' },
    { no:5,  rank:'吉', wish:'意外之喜可能降临', study:'复习方向正确', health:'适合散步晒太阳', rel:'误会将自然化解', color:{name:'空色', hex:'#A0D8EF'}, msg:'偶然的相遇会带来好运。' },
    { no:6,  rank:'吉', wish:'心愿虽迟但到', study:'静下心就能看懂', health:'多喝水，少熬夜', rel:'温柔的话最能打动人', color:{name:'藤色', hex:'#BBBCDE'}, msg:'好事多磨，耐心一点。' },
    { no:7,  rank:'吉', wish:'努力会被人看见', study:'笔记是最大的助力', health:'舒展身体，神清气爽', rel:'主动打招呼会有回应', color:{name:'東雲色', hex:'#F19072'}, msg:'今天的你，比昨天更好。' },
    { no:8,  rank:'吉', wish:'小愿望会先实现', study:'问问同学有收获', health:'胃口不错，别吃太快', rel:'缘分会从日常中生长', color:{name:'薄桜', hex:'#FDEFF2'}, msg:'细小的幸福也值得庆祝。' },
    { no:9,  rank:'吉', wish:'旅途顺遂，出门见喜', study:'换个地方学习效率高', health:'精神焕发，脚步轻快', rel:'远方的思念会传来', color:{name:'黄檗', hex:'#F9BF45'}, msg:'向前走，风景会替你加油。' },
    { no:10, rank:'中吉', wish:'平常心对待，结果不差', study:'先易后难，稳扎稳打', health:'注意肩颈放松', rel:'有话好好说', color:{name:'浅葱', hex:'#33A6B8'}, msg:'今天的中吉，是明天的吉。' },
    { no:11, rank:'中吉', wish:'所求一半靠努力，一半靠时机', study:'别钻牛角尖', health:'早睡一次，胜过补药', rel:'玩笑要适可而止', color:{name:'若紫', hex:'#86528B'}, msg:'慢一点，也是一种前进。' },
    { no:12, rank:'中吉', wish:'会有转机，别灰心', study:'错题是宝藏', health:'小心着凉', rel:'坦率一次，关系更近', color:{name:'鳩羽色', hex:'#95859C'}, msg:'低谷是为了更好地起跳。' },
    { no:13, rank:'中吉', wish:'计划有变，但未必是坏事', study:'跟着兴趣走', health:'甜食适量', rel:'旧友重逢', color:{name:'芥子色', hex:'#D9A62E'}, msg:'顺其自然，自有安排。' },
    { no:14, rank:'中吉', wish:'需要多一点耐心', study:'基础再巩固一遍', health:'记得按时吃饭', rel:'倾听比说话更重要', color:{name:'梅鼠', hex:'#997170'}, msg:'细水长流，来日方长。' },
    { no:15, rank:'中吉', wish:'有贵人相助的迹象', study:'请教老师效果佳', health:'晨间锻炼有益', rel:'一句谢谢能暖很久', color:{name:'青丹', hex:'#B0603C'}, msg:'常怀感激，好运自来。' },
    { no:16, rank:'小吉', wish:'小小愿望今天能成', study:'抓紧碎片时间', health:'别喝太多冷饮', rel:'微笑是最简单的魔法', color:{name:'白鼠', hex:'#BDC0BA'}, msg:'小吉也是吉，知足常乐。' },
    { no:17, rank:'小吉', wish:'结果比想象中好一点', study:'看一遍错题就够', health:'眼睛累了就看看远方', rel:'顺其自然地聊天', color:{name:'松葉色', hex:'#839B5C'}, msg:'今天的云很好看，记得抬头。' },
    { no:18, rank:'小吉', wish:'推迟不等于落空', study:'劳逸结合', health:'泡泡脚，睡得香', rel:'主动一点，关系会暖', color:{name:'朽葉', hex:'#917347'}, msg:'好事不怕晚。' },
    { no:19, rank:'小吉', wish:'有惊喜，但别贪心', study:'心态放平', health:'小心磕碰', rel:'别急着下结论', color:{name:'蘇芳', hex:'#9E3B35'}, msg:'慢慢来，比较快。' },
    { no:20, rank:'末吉', wish:'尚需时日，莫要强求', study:'再坚持一下', health:'注意休息', rel:'缘分需要等待', color:{name:'藍色', hex:'#165E83'}, msg:'末吉之后，便是上坡路。' },
    { no:21, rank:'末吉', wish:'转机在黄昏之后', study:'别和别人比较', health:'小睡一下也好', rel:'把话说开', color:{name:'群青', hex:'#4C6CB3'}, msg:'夜晚会带来新的答案。' },
    { no:22, rank:'末吉', wish:'有意外的岔路', study:'换种方法试试', health:'别硬撑', rel:'保持距离也是温柔', color:{name:'紺', hex:'#1B315B'}, msg:'绕路的地方，也有风景。' },
    { no:23, rank:'末吉', wish:'愿望还差最后一步', study:'收尾阶段别松懈', health:'早点休息', rel:'一句晚安就够了', color:{name:'墨色', hex:'#595857'}, msg:'再走十里，就是春天。' },
    { no:24, rank:'凶', wish:'今日诸事缓一缓', study:'避开难题，先做会做的', health:'谨防小病', rel:'少说两句', color:{name:'臙脂', hex:'#B94047'}, msg:'凶签不是坏消息，是提醒：今天温柔待自己。' },
    { no:25, rank:'凶', wish:'不宜冒险', study:'今天状态平平，别自责', health:'早睡为上', rel:'独处也不错', color:{name:'瑠璃', hex:'#1E50A2'}, msg:'凶日宜静不宜动，躲进被窝也没关系。' },
    { no:26, rank:'凶', wish:'计划容易被打乱', study:'准备充分些', health:'注意饮食卫生', rel:'别赌气', color:{name:'代赭', hex:'#B4532A'}, msg:'凶签是神社温柔的提醒：今天请多照顾自己。' }
  ],

  /* 今日の幸運人物（东方 Project 角色）
     item 为角色代表物（见 sprites.js makeItem） */
  CHARACTERS: [
    { name:'博麗霊夢', title:'紅白の巫女', color:'#d22f3c', item:'yinyang', line:'今天的幸运，由巫女大人来守护。' },
    { name:'霧雨魔理沙', title:'普通の魔法使い', color:'#d9a441', item:'broom', line:'魔法是努力换来的，你也是。' },
    { name:'十六夜咲夜', title:'紅魔館のメイド', color:'#4a6bb0', item:'knives', line:'时间会为你让路，别浪费。' },
    { name:'レミリア・スカーレット', title:'紅い悪魔', color:'#c8402f', item:'wings', line:'夜晚属于你，但请早点睡。' },
    { name:'フランドール・スカーレット', title:'悪魔の妹', color:'#a03a7a', item:'crystalwing', line:'小心，幸运有时候会爆炸哦。' },
    { name:'チルノ', title:'氷の妖精', color:'#7fd0e8', item:'ice', line:'⑨分之一的幸运，也是幸运！' },
    { name:'アリス・マーガトロイド', title:'七色の人形使い', color:'#e89bb0', item:'doll', line:'温柔地对待玩偶，也温柔地对待自己。' },
    { name:'パチュリー・ノーレッジ', title:'動かない大図書館', color:'#8a6bb8', item:'book', line:'书里藏着今天的答案。' },
    { name:'魂魄妖夢', title:'半人半霊', color:'#8fa8b8', item:'sword', line:'斩断烦恼，也请斩断熬夜。' },
    { name:'西行寺幽々子', title:'幽雅な亡霊', color:'#f4b8c4', item:'butterfly', line:'睡个好觉，梦里有好吃的。' },
    { name:'射命丸文', title:'鴉天狗', color:'#44628f', item:'feather', line:'今天的新闻头条是你！' },
    { name:'東風谷早苗', title:'現人神の巫女', color:'#4a9a5c', item:'frog', line:'奇迹，是可以努力实现的。' },
    { name:'八坂神奈子', title:'山の神', color:'#2f6f8f', item:'shimenawa', line:'风调雨顺，心想事成。' },
    { name:'洩矢諏訪子', title:'土着の神', color:'#7aa03a', item:'froghat', line:'土地会记得你的愿望。' },
    { name:'八雲紫', title:'境界の妖怪', color:'#9a5f8a', item:'gap', line:'跨越边界之前，先吃口饭。' },
    { name:'八雲藍', title:'九尾の狐', color:'#d9a03a', item:'tail', line:'尾巴再多，也要按点睡觉。' },
    { name:'橙', title:'すりぬけの猫又', color:'#e88a3a', item:'paw', line:'今天的幸运，像猫一样不请自来。' },
    { name:'上白沢慧音', title:'知識と歴史の半獣', color:'#7a7a98', item:'scroll', line:'把今天好好写进历史吧。' },
    { name:'藤原妹紅', title:'蓬莱の人形', color:'#d97a5a', item:'flame', line:'千年不死的耐心，你也有一点点。' },
    { name:'八意永琳', title:'月の頭脳', color:'#6a8ab8', item:'potion', line:'药方：早睡、喝水、放轻松。' },
    { name:'蓬莱山輝夜', title:'永遠と須臾の姫', color:'#c898c8', item:'bamboo', line:'永远的公主，祝你今晚好梦。' },
    { name:'鈴仙・優曇華院・イナバ', title:'狂気の月の兎', color:'#c8588a', item:'rabbit', line:'别怕，幸运不会咬人。' },
    { name:'伊吹萃香', title:'萃まる夢、幻と百鬼夜行', color:'#8a6a55', item:'gourd', line:'干杯——以水代酒，敬今天。' },
    { name:'紅美鈴', title:'華人小娘', color:'#3a8a4a', item:'knot', line:'深呼吸，然后利落地向前走。' }
  ],

  /* 四季映姫（判決页代表物用） */
  SHIKIEIKI: {
    name:'四季映姫・ヤマザナドゥ',
    title:'閻魔',
    color:'#4a6bb0',
    item:'rod',
    line:'運命は、あなた自身が作るものです。'
  },

  /* 四季映姫「今日の判決」判词（26 条，全部预写） */
  VERDICTS: [
    { crime:'熬夜到凌晨三点。', verdict:'有罪', note:'今晚早点睡，可以减刑。' },
    { crime:'今天什么都不想做。', verdict:'无罪', note:'本庭准许休息一天。' },
    { crime:'又买了喜欢的东西。', verdict:'证据不足', note:'本庭不予追究。' },
    { crime:'对着镜子练习自拍。', verdict:'无罪', note:'爱美之心，天经地义。' },
    { crime:'把袜子乱丢在房间角落。', verdict:'有罪', note:'罚你叠好一整周的衣服。' },
    { crime:'偷偷吃掉了别人的点心。', verdict:'有罪', note:'明天买一份赔给人家。' },
    { crime:'下雨天没带伞。', verdict:'无罪', note:'淋雨也是一种修行。' },
    { crime:'在深夜点开外卖。', verdict:'证据不足', note:'本庭假装没看见。' },
    { crime:'对毛茸茸的东西毫无抵抗力。', verdict:'无罪', note:'这是天性，无需反省。' },
    { crime:'一边充电一边玩手机。', verdict:'有罪', note:'罚手机面壁充电一小时。' },
    { crime:'想太多，睡太晚。', verdict:'有罪', note:'从今晚十点开始闭目养神。' },
    { crime:'错过了末班车。', verdict:'无罪', note:'走路回家顺便看看月亮。' },
    { crime:'买了书却一直没翻开。', verdict:'有罪', note:'罚本周读完前三章。' },
    { crime:'和猫抢太阳晒。', verdict:'有罪', note:'把窗边最暖的位置让给它。' },
    { crime:'今天又忘记喝水。', verdict:'有罪', note:'罚你现在立刻喝一杯水。' },
    { crime:'赖床到中午。', verdict:'证据不足', note:'被子太暖和，情有可原。' },
    { crime:'把愿望寄托给神社。', verdict:'无罪', note:'本庭愿祝你心想事成。' },
    { crime:'反复刷新同一件事的结果。', verdict:'有罪', note:'已发生之事，多看无益。' },
    { crime:'认真吃饭，好好睡觉。', verdict:'无罪', note:'做得很好，继续保持。' },
    { crime:'在神社里偷偷许了三个愿。', verdict:'证据不足', note:'贪心，但可以原谅。' },
    { crime:'把烦恼留到明天。', verdict:'无罪', note:'今天的烦恼，明天自有答案。' },
    { crime:'盯着天空发呆。', verdict:'无罪', note:'云是免费的，发呆无罪。' },
    { crime:'不肯原谅自己。', verdict:'有罪', note:'本庭判你从今天起对自己温柔一点。' },
    { crime:'在回忆里迷路。', verdict:'无罪', note:'记得回来，饭要趁热吃。' },
    { crime:'把开心的事记在小本子上。', verdict:'无罪', note:'本庭嘉奖这种行为。' },
    { crime:'熬夜看完了整本书。', verdict:'有罪', note:'好看，但下次请早睡。' }
  ]

};

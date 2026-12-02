(() => {
  'use strict';

  const $ = s => document.querySelector(s);
  const $$ = s => [...document.querySelectorAll(s)];

  const canvas = $('#dog');
  const stage = $('.playground');
  const cursor = $('#touch-cursor');
  const W = 1000, H = 640, TAU = Math.PI * 2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* =========================================================
     COMPANION ARCHIVE (8 Photorealistic Companions)
     ========================================================= */
  const palettes = {
    gold: {
      num: '01',
      name: '松饼',
      breed: '金毛',
      fullBreed: '金毛寻回犬',
      latin: 'CANIS · GOLDEN RETRIEVER',
      coatGroup: 'long',
      coatColor: '蜂蜜暖金色',
      swatch: 'radial-gradient(at 30% 25%, #f6dca4, #b97f3f)',
      desc: '温柔的大暖男',
      feel: '细软长毛',
      softness: 1.0,
      softnessLabel: '1.00 · 丝绸波浪',
      sweetSpot: '垂耳后侧与头顶',
      habit: '把下巴轻轻搭在你膝盖上',
      favTreat: 'biscuit',
      favTreatName: '手工黄油曲奇',
      motto: '只要你坐在地板上，我的下巴就有了最安心的落脚处。',
      story: '松饼总喜欢挑客厅里最暖和的那一块阳光趴下。它从不催促你做任何决定，只在你敲键盘累了、或是盯着窗外发呆的时候，悄悄把毛茸茸的脑袋凑到你手边，用沉稳的呼吸提醒你：慢一点也没关系。',
      quirks: [
        '听到拆零食袋的细微声响，耳朵会比身体早半秒钟竖起来。',
        '每次顺毛经过耳根后面，都会满足地发出一声很轻的叹息。',
        '如果窗外下雨，它会主动把整个身子往你脚边再挪近两寸。'
      ],
      traits: [
        { label: '柔软指数', val: 94 },
        { label: '粘人指数', val: 92 },
        { label: '治愈指数', val: 98 },
        { label: '贪吃指数', val: 88 }
      ],
      notes: [
        '今天不用急着变厉害，先在暖和的地方待一会儿吧。',
        '就算今天什么也没做成，你回来摸摸我，我就觉得是很棒的一天。',
        '把肩膀放低一点，把呼吸放慢一点，剩下的烦恼明天再说。',
        '阳光每天都会重新照进客厅，好心情也会的。'
      ],
      zones: {
        head: '耳根后面最舒服了……手别停呀。',
        nose: '唔！偷点我温热的鼻头，要赔一块曲奇哦。',
        body: '顺着长毛慢慢滑下去，感觉整个人都要融化了。',
        tail: '尾巴已经自己摇起来啦，藏都藏不住。'
      }
    },
    cream: {
      num: '02',
      name: '奶盖',
      breed: '萨摩耶',
      fullBreed: '萨摩耶犬',
      latin: 'CANIS · SAMOYED',
      coatGroup: 'long',
      coatColor: '初雪奶油白',
      swatch: 'radial-gradient(at 30% 25%, #fffef7, #d8cbb3)',
      desc: '一朵会微笑的云',
      feel: '蓬松双层毛',
      softness: 1.15,
      softnessLabel: '1.15 · 云朵绒雾',
      sweetSpot: '蓬松围脖与脸颊两侧',
      habit: '连打瞌睡时嘴角也微微上扬',
      favTreat: 'apple',
      favTreatName: '清甜苹果脆片',
      motto: '如果今天乌云有点厚，那我就替你做一朵软绵绵的晴天白云。',
      story: '奶盖像刚打发好的海盐芝士奶盖，指尖陷进它厚实蓬松的双层长毛里时，仿佛伸手抱住了一团有体温的云。它是客厅里天生的乐观派，只要你抬头看它，它永远用弯弯的笑眼回望你。',
      quirks: [
        '最喜欢你用木梳把它的白围脖梳得蓬蓬松松。',
        '吃苹果脆片时会发出清脆的“咔嚓”声，自己都会听得很开心。',
        '稍微降温的傍晚精力最好，喜欢把头埋进你的掌心里撒娇。'
      ],
      traits: [
        { label: '柔软指数', val: 99 },
        { label: '粘人指数', val: 89 },
        { label: '治愈指数', val: 97 },
        { label: '贪吃指数', val: 82 }
      ],
      notes: [
        '你看，对着我笑一下，嘴角是不是立刻轻松了一点？',
        '如果觉得世界太吵，就把脸埋进我蓬松的毛里躲三分钟。',
        '所有云朵都会散开，但我的微笑会一直留在这里。',
        '今天也辛苦啦，奖励自己一杯热饮和一次长长的伸懒腰吧。'
      ],
      zones: {
        head: '揉揉两只尖尖的雪白耳朵，好痒好喜欢！',
        nose: '黑豆鼻头被你点到啦，今天的幸运值加满！',
        body: '陷进双层绒毛里了吧？是不是像摸到了一团云？',
        tail: '毛茸茸的大尾巴扫来扫去，替你把烦恼扫掉～'
      }
    },
    cocoa: {
      num: '03',
      name: '可可',
      breed: '拉布拉多',
      fullBreed: '巧克力色拉布拉多',
      latin: 'CANIS · LABRADOR RETRIEVER',
      coatGroup: 'plush',
      coatColor: '烘焙黑巧棕',
      swatch: 'radial-gradient(at 30% 25%, #9a7052, #462d20)',
      desc: '巧克力味的好朋友',
      feel: '顺滑短毛',
      softness: 0.6,
      softnessLabel: '0.60 · 天鹅绒质感',
      sweetSpot: '宽厚脊背与垂耳根部',
      habit: '安静守在门口听你的脚步声',
      favTreat: 'jerky',
      favTreatName: '冻干鸡肉粒',
      motto: '不用说太多话，我就稳稳趴在这里，做你最靠得住的背影。',
      story: '可可有一身泛着柔光的深巧克力色短毛，摸起来像温热的丝绒。它的性格沉静而忠厚，眼神总是专注又清澈。当你思绪纷乱的时候，顺着它紧实温热的脊背慢慢轻抚，会感到一种踏实安稳的力量。',
      quirks: [
        '被轻轻拍拍肩膀或脊背时，会安心得眯起琥珀色眼睛。',
        '对冻干鸡肉粒毫无抵抗力，但会很有礼貌地等你递到嘴边。',
        '最擅长在深夜陪你加班或阅读，绝不会发出一点打扰的声响。'
      ],
      traits: [
        { label: '柔软指数', val: 78 },
        { label: '粘人指数', val: 86 },
        { label: '治愈指数', val: 95 },
        { label: '贪吃指数', val: 96 }
      ],
      notes: [
        '慢慢来，稳稳走，你其实比自己想象中更可靠。',
        '天塌下来有高个子顶着，累了的时候有我陪你趴着。',
        '把心里那块沉甸甸的石头先放地上吧，我帮你看着。',
        '谢谢你今天也认真生活了，现在轮到你被好好照顾。'
      ],
      zones: {
        head: '摸摸我的大脑袋，感觉今天一切都很稳当。',
        nose: '嘿，点我鼻头是在暗号说要开饭了吗？',
        body: '短毛摸起来像温热的丝绒，对吧？再顺两下。',
        tail: '水獭尾巴拍地板啦，咚咚咚的都是开心。'
      }
    },
    corgi: {
      num: '04',
      name: '吐司',
      breed: '柯基',
      fullBreed: '彭布罗克威尔士柯基',
      latin: 'CANIS · PEMBROKE WELSH CORGI',
      coatGroup: 'plush',
      coatColor: '焦糖烤吐司',
      swatch: 'radial-gradient(at 30% 25%, #f0b56d, #b8682b)',
      desc: '小短腿，大大的快乐',
      feel: '厚实绒毛',
      softness: 0.8,
      softnessLabel: '0.80 · 蓬松面包胚',
      sweetSpot: '大招风耳与厚实后背',
      habit: '每天五点准时巡视零食柜',
      favTreat: 'biscuit',
      favTreatName: '手工黄油曲奇',
      motto: '腿短一点有什么关系？离地板越近，越容易捡到掉落的小快乐。',
      story: '吐司拥有刚出炉厚吐司一样的焦糖色背毛，和一对雷达般灵敏的大耳朵。它把客厅当成自己的小王国，每当你略显低落，它就会扭着圆滚滚的身子凑过来，用毫无保留的热情把坏情绪一扫而空。',
      quirks: [
        '两只大耳朵总能精准捕捉到你打开页面或拿起零食的瞬间。',
        '后背绒毛厚实又有弹性，按下去像刚烤好的舒芙蕾。',
        '开心到极点时，小短尾会以极高频率微微震动。'
      ],
      traits: [
        { label: '柔软指数', val: 86 },
        { label: '粘人指数', val: 84 },
        { label: '治愈指数', val: 94 },
        { label: '贪吃指数', val: 98 }
      ],
      notes: [
        '别叹气啦，吃点好吃的、晒点暖太阳，快乐其实很简单！',
        '就算步子迈得小小一步，也一样在稳稳向前走呀。',
        '你看我的大耳朵都在认真听你说话呢，尽管倒倒苦水吧。',
        '今天的份额：三分努力，七分开心，再加一块小饼干。'
      ],
      zones: {
        head: '轻轻挠挠大耳朵后面，雷达都要舒服到折起来啦！',
        nose: '哔——鼻头开关已按下，马上派送今日份快乐！',
        body: '像不像在揉一块刚出炉、热乎乎的焦糖吐司？',
        tail: '小圆尾巴已经高速摆动中，请勿偷捏屁屁哦！'
      }
    },
    shiba: {
      num: '05',
      name: '豆柴',
      breed: '柴犬',
      fullBreed: '日本赤柴',
      latin: 'CANIS · SHIBA INU',
      coatGroup: 'plush',
      coatColor: '赤茶烤栗色',
      swatch: 'radial-gradient(at 30% 25%, #e8a45c, #a45724)',
      desc: '嘴上不说，尾巴很诚实',
      feel: '密实短绒',
      softness: 0.75,
      softnessLabel: '0.75 · 弹性麻糬感',
      sweetSpot: '圆鼓鼓脸颊与下巴',
      habit: '假装看风景，其实余光一直在瞄你',
      favTreat: 'jerky',
      favTreatName: '冻干鸡肉粒',
      motto: '我才没有在等你呢……只是刚好趴在离你最近的位置而已。',
      story: '豆柴有着恰到好处的独立与分寸感，像一位有点傲娇的老友。它不会一上来就扑进你怀里，但只要你的手温柔地揉上它圆滚滚的脸颊肉，它绷着的小表情立刻会松弛下来，身后的小卷尾悄悄轻颤。',
      quirks: [
        '脸颊两侧的软毛最耐揉，手感像微微温热的日式大福。',
        '嘴上总摆出一副“我很酷”的样子，被夸奖时耳朵却会悄悄往后飞机。',
        '对你有极高的专属信任，只允许你碰它紧紧卷起的松鼠尾巴。'
      ],
      traits: [
        { label: '柔软指数', val: 84 },
        { label: '粘人指数', val: 68 },
        { label: '治愈指数', val: 92 },
        { label: '贪吃指数', val: 85 }
      ],
      notes: [
        '勉强允许你今天任性休息一下吧，谁都不许说你。',
        '别太在意别人的目光了，像我一样只走自己想走的路。',
        '哼，看在你这么温柔的份上，我就多陪你坐十分钟。',
        '你已经做得很不错了，这话我只悄悄告诉你一个人。'
      ],
      zones: {
        head: '喂……捏脸颊肉可以，但不许笑我脸大。',
        nose: '嗯？怎么突然点鼻子，算了，这次原谅你。',
        body: '手法还不错嘛，本柴勉强给你打九十九分。',
        tail: '小卷尾很宝贵的，也就给你轻轻碰一下。'
      }
    },
    husky: {
      num: '06',
      name: '雪球',
      breed: '哈士奇',
      fullBreed: '西伯利亚雪橇犬',
      latin: 'CANIS · SIBERIAN HUSKY',
      coatGroup: 'long',
      coatColor: '冰川烟灰白',
      swatch: 'radial-gradient(at 30% 25%, #e6e8ea, #6d737a)',
      desc: '今天先做一只乖狗',
      feel: '丰厚双层毛',
      softness: 1.0,
      softnessLabel: '1.00 · 凛冬厚绒',
      sweetSpot: '额头三把火与厚实脖颈',
      habit: '板着高冷帅脸，却偷偷期待被夸奖',
      favTreat: 'jerky',
      favTreatName: '冻干鸡肉粒',
      motto: '虽然我长了一双冰原狼的蓝眼睛，但今天只想乖乖躺着给你顺毛。',
      story: '雪球外表清冽俊朗，有着冰湖一般清澈的浅蓝双眸和丰厚顺滑的灰白双层毛。别被它认真深沉的表情骗了——只要你的指尖落到它毛茸茸的额头上，它瞬间就卸下高冷伪装，变成客厅里最听话的大宝宝。',
      quirks: [
        '内心戏极丰富，经常用蓝眼睛深情凝视你，其实只是在想晚饭。',
        '冬天或开空调的房间里毛发格外蓬松，抱起来像高级羊绒毯。',
        '偶尔想“嗷呜”两声，但看到你在休息就会乖乖咽回去。'
      ],
      traits: [
        { label: '柔软指数', val: 93 },
        { label: '粘人指数', val: 80 },
        { label: '治愈指数', val: 90 },
        { label: '贪吃指数', val: 91 }
      ],
      notes: [
        '实在烦心的时候，不如在心里跟着我一起大声“嗷呜”一下！',
        '不必时刻保持完美和体面，偶尔犯点小迷糊才更可爱。',
        '别怕路远，我可是雪橇犬，最擅长陪你翻过难走的山坡。',
        '今天我超级乖，你也答应我早点休息好不好？'
      ],
      zones: {
        head: '摸摸额头这三把火，高冷滤镜直接融化掉啦。',
        nose: '欸，被点鼻头了！我今天可是帅气乖狗模式！',
        body: '这身丰厚双层毛手感绝佳吧？像不像高级羊毛毯？',
        tail: '狼尾轻轻扫过地毯，今天的风雪都被挡在门外了。'
      }
    },
    collie: {
      num: '07',
      name: '奥利奥',
      breed: '边境牧羊犬',
      fullBreed: '边境牧羊犬',
      latin: 'CANIS · BORDER COLLIE',
      coatGroup: 'long',
      coatColor: '经典黑白奶酥',
      swatch: 'radial-gradient(at 30% 25%, #f5f5f2, #252726)',
      desc: '你的小心思，它都懂',
      feel: '柔顺长毛',
      softness: 0.95,
      softnessLabel: '0.95 · 飘逸羽绒',
      sweetSpot: '半折小耳与雪白胸毛',
      habit: '歪着头认真读懂你的每一个表情',
      favTreat: 'apple',
      favTreatName: '清甜苹果脆片',
      motto: '你还没说出口的那句疲惫，我早就从你的眉眼里读懂了。',
      story: '奥利奥是八位小伙伴里最善解人意的观察家。黑白分明的长毛像一幅水墨素描，眼神总是亮晶晶的，带着灵气与温柔。不需要你解释来龙去脉，它懂你此刻是需要安静倾听，还是需要一场轻松的转移注意力。',
      quirks: [
        '只要你说话语调稍微变化，它的小耳朵就会灵巧地跟着微调角度。',
        '胸前那一团雪白羽状长毛极其柔顺，用木梳轻梳时最享受。',
        '其实很喜欢和你玩“轻点鼻头”的小默契游戏。'
      ],
      traits: [
        { label: '柔软指数', val: 92 },
        { label: '粘人指数', val: 90 },
        { label: '治愈指数', val: 96 },
        { label: '贪吃指数', val: 80 }
      ],
      notes: [
        '复杂的难题不用一口气解完，先拆成最小的一步就够了。',
        '你的细腻和敏感不是负担，那正是你温柔感知世界的天赋。',
        '放空大脑三分钟，把思考的开关暂时交给安静的客厅吧。',
        '无论你做出什么选择，我永远站在你这边为你摇尾巴。'
      ],
      zones: {
        head: '揉揉头顶，连最聪明的脑袋也想暂时放空一下呢。',
        nose: '收到你的鼻头暗号啦！默契度百分百。',
        body: '羽状长毛顺顺地垂下来，你的节奏刚刚好。',
        tail: '黑白小尾巴轻轻一扬，今天也是很默契的一天。'
      }
    },
    poodle: {
      num: '08',
      name: '卷卷',
      breed: '贵宾犬',
      fullBreed: '泰迪贵宾犬',
      latin: 'CANIS · TOY POODLE',
      coatGroup: 'curly',
      coatColor: '红茶焦糖卷',
      swatch: 'radial-gradient(at 30% 25%, #e6aa76, #9d5c32)',
      desc: '一小团焦糖卷毛',
      feel: '弹软卷毛',
      softness: 1.2,
      softnessLabel: '1.20 · 羊羔绒卷弹',
      sweetSpot: '蓬松圆头顶与绒球双耳',
      habit: '像小暖水袋一样蜷在你手边',
      favTreat: 'biscuit',
      favTreatName: '手工黄油曲奇',
      motto: '把自己团成一小颗焦糖毛球，专门用来填满你心里空落落的角落。',
      story: '卷卷像一只从法式甜品店橱窗里跑出来的焦糖小熊，全身细密卷曲的羊毛触感自带绝妙的回弹力。它是八位伙伴里最轻盈娇小的一只，也是最爱撒娇的小甜心，轻轻一揉就软乎乎地陷进你的掌心。',
      quirks: [
        '全身高达 1.20 的弹性系数，按下去回弹的手感极其上瘾。',
        '最喜欢听你轻声细语，两只毛茸茸的垂耳会跟着轻轻晃动。',
        '几乎不掉毛，可以放心把所有坏情绪都悄悄蹭在它身上。'
      ],
      traits: [
        { label: '柔软指数', val: 100 },
        { label: '粘人指数', val: 96 },
        { label: '治愈指数', val: 95 },
        { label: '贪吃指数', val: 84 }
      ],
      notes: [
        '难过的时候就缩小一点点，像我一样蜷进软被子里充充电。',
        '今天有没有好好夸夸自己？没有的话，我来替你夸十句！',
        '生活像一块焦糖布丁，表面微苦，舀下去其实甜甜的。',
        '把小手伸过来，我把圆圆的脑袋直接放进你掌心里。'
      ],
      zones: {
        head: '圆滚滚的焦糖小脑袋，揉起来是不是超有弹性？',
        nose: '啵唧！点到小黑鼻头啦，今天会遇到甜甜的事！',
        body: '每一根卷毛都在轻轻松松地回弹，好舒服呀～',
        tail: '毛茸茸的小绒球尾巴摇呀摇，像一颗会跳舞的蒲公英。'
      }
    }
  };

  /* Photo-space tail rigs (preserved accurately) */
  const tailRigs = {
    gold:   { root: [757, 380], tip: [881, 403], radius: 43, angle: .043, bend: .010, rate: 5.7 },
    cream:  { root: [715, 388], tip: [835, 391], radius: 53, angle: .032, bend: .008, rate: 5.2 },
    cocoa:  { root: [744, 361], tip: [866, 379], radius: 24, angle: .046, bend: .012, rate: 6.0 },
    corgi:  { root: [822, 414], tip: [873, 423], radius: 27, angle: .025, bend: .003, rate: 5.3 },
    shiba:  { root: [787, 323], tip: [795, 219], radius: 60, angle: .014, bend: 0,    rate: 4.6 },
    husky:  { root: [726, 366], tip: [841, 377], radius: 34, angle: .032, bend: .007, rate: 5.1 },
    collie: { root: [773, 400], tip: [872, 411], radius: 33, angle: .041, bend: .010, rate: 5.8 },
    poodle: { root: [801, 373], tip: [850, 367], radius: 30, angle: .027, bend: .003, rate: 5.4 }
  };

  const TREAT_CATALOG = {
    biscuit: { icon: '🍪', name: '黄油曲奇', gain: 18, line: '咔嚓咔嚓……满嘴黄油香气，最喜欢你了！' },
    jerky:   { icon: '🍗', name: '冻干鸡肉粒', gain: 24, line: '唔！是超级香的冻干鸡肉，尾巴摇成小风扇啦！' },
    apple:   { icon: '🍎', name: '清甜苹果脆', gain: 20, line: '脆生生、甜丝丝的苹果片，吃起来好清爽！' }
  };

  const MOOD_RESPONSES = {
    tired: {
      prefix: '辛苦啦，先靠在我毛茸茸的背上歇一会儿吧。',
      bubble: '累了就什么都别想，手放在我背上就好。'
    },
    anxious: {
      prefix: '思绪像打结的毛线也没关系，顺着我的毛慢慢梳开，一次只解一小段。',
      bubble: '慢一点、再慢一点，跟着我的呼吸把节奏降下来。'
    },
    calm: {
      prefix: '风平浪静的时刻最珍贵了，我们一起在阳光里发会儿呆，把这份安稳存进心里。',
      bubble: '阳光暖烘烘的，你看起来也很安心呢。'
    },
    blank: {
      prefix: '发呆是一件非常正经的事。我就安静趴在这里，陪你把时间温柔地浪费掉。',
      bubble: '什么都不做，一起发呆也很棒哦。'
    }
  };

  const STAMPS_DEF = [
    { id: 'firstPet',  icon: '✿', title: '初见轻抚', desc: '第一次温柔地摸摸小狗' },
    { id: 'noseBoop',  icon: '✦', title: '鼻头魔法', desc: '悄悄轻点一次小狗的鼻头' },
    { id: 'grooming',  icon: '⸙', title: '顺毛大师', desc: '用木柄顺毛梳为它梳理毛发' },
    { id: 'treatTime', icon: '◈', title: '零食分享家', desc: '给小伙伴分享过美味零食' },
    { id: 'allDogs',   icon: '❖', title: '八位挚友', desc: '与客厅里的 8 位伙伴都打过招呼' },
    { id: 'nightOwl',  icon: '☽', title: '星夜知己', desc: '在夜晚光影下安静陪伴' },
    { id: 'breather',  icon: '◎', title: '同频呼吸', desc: '完成一次 60 秒呼吸引导' },
    { id: 'melted',    icon: '♡', title: '幸福满溢', desc: '让小狗的幸福感达到 100%' }
  ];

  /* =========================================================
     STATE & PERSISTENCE
     ========================================================= */
  const tailMotion = { phase: 0, energy: 0, angle: 0, velocity: 0, bend: 0, bendVelocity: 0 };
  let coat = 'gold', happiness = 22, lastPet = 0, snackUntil = 0;
  let activeTool = 'hand'; // 'hand' | 'brush'
  let activeScene = 'sunlit'; // 'sunlit' | 'garden' | 'hearth'
  let activeSoundscape = 'breath'; // 'breath' | 'rain' | 'hearth' | 'meadow'
  let activeZone = 'none';
  let noteIndex = 0;

  let pointer = { x: -1000, y: -1000, vx: 0, vy: 0, down: false, inside: false, pressure: .5, downX: 0, downY: 0, downTime: 0 };
  let physics = { x: 0, y: 0, vx: 0, vy: 0, press: 0, pv: 0, touch: 0, mood: 0 };
  let bounds = { x: 0, y: 0, scale: 1 }, lastTime = 0, now = 0, lastHeart = 0, lastSheen = 0;
  let keyboardUntil = 0, bubbleUntil = 0, muted = true, audio = null;
  let petStrokeAcc = 0, zoneSpeakAt = 0;

  // Co-breathing state
  let breathing = { active: false, startedAt: 0, duration: 60, completedCycles: 0, phaseValue: 0 };

  // Persistent Journal Data
  const defaultJournal = {
    pets: 0,
    treats: 0,
    boops: 0,
    seconds: 0,
    breaths: 0,
    visited: ['gold'],
    bonds: Object.fromEntries(Object.keys(palettes).map(k => [k, 12])),
    stamps: {}
  };
  let journal = structuredClone(defaultJournal);

  function loadStorage() {
    let initialDog = 'gold';
    let initialNight = false;
    try {
      const saved = JSON.parse(localStorage.getItem('pet-dog-settings'));
      if (saved?.coat && palettes[saved.coat]) initialDog = saved.coat;
      if (saved?.night) initialNight = true;
      if (saved?.scene && ['sunlit', 'garden', 'hearth'].includes(saved.scene)) activeScene = saved.scene;
      if (saved?.soundscape && ['breath', 'rain', 'hearth', 'meadow'].includes(saved.soundscape)) activeSoundscape = saved.soundscape;
    } catch {}
    try {
      const j = JSON.parse(localStorage.getItem('pet-dog-journal'));
      if (j && typeof j === 'object') {
        journal = {
          ...defaultJournal,
          ...j,
          visited: Array.isArray(j.visited) ? [...new Set(j.visited)] : ['gold'],
          bonds: { ...defaultJournal.bonds, ...(j.bonds || {}) },
          stamps: { ...(j.stamps || {}) }
        };
      }
    } catch {}
    return { initialDog, initialNight };
  }

  function save() {
    try {
      localStorage.setItem('pet-dog-settings', JSON.stringify({
        coat,
        night: document.body.classList.contains('night'),
        scene: activeScene,
        soundscape: activeSoundscape
      }));
      localStorage.setItem('pet-dog-journal', JSON.stringify(journal));
    } catch {}
  }

  /* =========================================================
     TOAST & STAMP SYSTEM
     ========================================================= */
  let toastTimer = null;
  function showToast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2900);
  }

  function unlockStamp(id) {
    if (journal.stamps[id]) return;
    const def = STAMPS_DEF.find(s => s.id === id);
    if (!def) return;
    journal.stamps[id] = Date.now();
    save();
    renderStamps();
    playChime(523.25, 659.25);
    showToast(`获得陪伴印章「${def.title}」 ${def.icon}`);
  }

  function renderStamps() {
    const grid = $('#stamps-grid');
    if (!grid) return;
    grid.replaceChildren();
    let count = 0;
    for (const s of STAMPS_DEF) {
      const unlocked = !!journal.stamps[s.id];
      if (unlocked) count++;
      const item = document.createElement('div');
      item.className = 'stamp-item' + (unlocked ? ' unlocked' : '');
      item.innerHTML = `
        <div class="stamp-seal" aria-hidden="true">${s.icon}</div>
        <div class="stamp-meta">
          <strong>${s.title}</strong>
          <small>${unlocked ? '已收录 · ' + s.desc : s.desc}</small>
        </div>
      `;
      grid.append(item);
    }
    const prog = $('#stamp-progress');
    if (prog) prog.textContent = `${count} / ${STAMPS_DEF.length} 已盖章`;
  }

  function renderStats() {
    $('#stat-pets').textContent = String(journal.pets);
    $('#stat-treats').textContent = String(journal.treats);
    $('#stat-boops').textContent = String(journal.boops);
    const mins = Math.floor(journal.seconds / 60);
    $('#stat-minutes').textContent = mins > 0 ? `${mins}m` : `${Math.max(1, Math.floor(journal.seconds))}s`;
    const bc = $('#breathe-cycles');
    if (bc) bc.textContent = `已完成 ${journal.breaths} 次呼吸引导`;
  }

  function bondMeta(points) {
    const p = clamp(points || 0, 0, 100);
    if (p >= 90) return { lv: 5, label: '灵魂挚友', pct: 100 };
    if (p >= 65) return { lv: 4, label: '形影不离', pct: p };
    if (p >= 40) return { lv: 3, label: '熟络依赖', pct: p };
    if (p >= 20) return { lv: 2, label: '温柔相识', pct: p };
    return { lv: 1, label: '初见你好', pct: p };
  }

  function updateBondUI() {
    const b = bondMeta(journal.bonds[coat]);
    const el = $('#bond-level');
    if (el) el.textContent = `亲密度 Lv.${b.lv} · ${b.label}`;
    for (const btn of $$('.choice')) {
      const id = btn.dataset.coat;
      const fill = btn.querySelector('.choice-bond i');
      if (fill) fill.style.width = `${clamp(journal.bonds[id] || 10, 6, 100)}%`;
    }
    for (const card of $$('.look-card')) {
      const id = card.dataset.coat;
      const meta = bondMeta(journal.bonds[id]);
      const span = card.querySelector('.look-bond-label');
      if (span) span.textContent = `Lv.${meta.lv} · ${meta.label}`;
    }
  }

  /* =========================================================
     TIME OF DAY GREETING
     ========================================================= */
  function initTimeAtmosphere() {
    const hr = new Date().getHours();
    let status = '一直在这里等你';
    let sub = '把烦恼放一边，来摸摸小狗。<br class="mobile-break">它的世界很小，刚好装得下你。';
    let tag = 'SLOW SANCTUARY';
    if (hr >= 5 && hr < 11) {
      status = '晨光正好 · 一直在这里等你';
      sub = '新的一天开始了，先摸摸小狗再出发。<br class="mobile-break">愿你今天也从容又松软。';
      tag = 'MORNING EDITION';
    } else if (hr >= 11 && hr < 17) {
      status = '午后微暖 · 正在地毯上打盹';
      sub = '午后容易犯困，把手搭在毛茸茸的背上歇三分钟。<br class="mobile-break">它的世界很小，刚好装得下你。';
      tag = 'AFTERNOON EDITION';
    } else if (hr >= 17 && hr < 22) {
      status = '傍晚灯亮了 · 辛苦了一天';
      sub = '把白天的喧嚣留在门外，来摸摸小狗。<br class="mobile-break">不必做什么，陪着就很好。';
      tag = 'EVENING EDITION';
    } else {
      status = '夜色很静 · 陪你安静待着';
      sub = '夜深了，思绪慢一点也没关系。<br class="mobile-break">小狗一直醒着，陪你把今夜熬成温柔。';
      tag = 'MIDNIGHT EDITION';
    }
    const st = $('#time-status-text');
    if (st) st.textContent = status;
    const isub = $('#intro-subtitle');
    if (isub) isub.innerHTML = sub;
    const ed = $('#edition-date');
    if (ed) ed.textContent = tag;
  }

  /* =========================================================
     CANVAS, GROUND RUG & WEBGL SURFACE
     ========================================================= */
  const buffer = document.createElement('canvas');
  buffer.width = W;
  buffer.height = H;
  const ctx = buffer.getContext('2d');
  const photos = {}, photoLoads = {};
  let activePhoto = null, textureDirty = true, loadVersion = 0;

  const ground = document.createElement('canvas');
  ground.id = 'ground';
  ground.setAttribute('aria-hidden', 'true');
  canvas.before(ground);
  const groundCtx = ground.getContext('2d');

  function ellipse(g, x, y, rx, ry, fill) {
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, TAU);
    g.fillStyle = fill;
    g.fill();
  }

  function drawGround() {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const g = groundCtx;
    const night = document.body.classList.contains('night');
    ground.width = canvas.width;
    ground.height = canvas.height;
    g.clearRect(0, 0, ground.width, ground.height);
    g.setTransform(dpr * bounds.scale, 0, 0, dpr * bounds.scale, dpr * bounds.x, dpr * bounds.y);

    // Scene-specific soft light halo behind the dog
    if (activeScene === 'sunlit') {
      const beam = g.createRadialGradient(360, 220, 30, 480, 360, 440);
      beam.addColorStop(0, night ? 'rgba(205, 186, 140, 0.10)' : 'rgba(255, 244, 214, 0.52)');
      beam.addColorStop(1, 'rgba(255, 244, 214, 0)');
      ellipse(g, 480, 340, 450, 220, beam);
    } else if (activeScene === 'garden') {
      const moss = g.createRadialGradient(510, 360, 40, 510, 380, 450);
      moss.addColorStop(0, night ? 'rgba(130, 165, 120, 0.14)' : 'rgba(182, 200, 155, 0.34)');
      moss.addColorStop(1, 'rgba(182, 200, 155, 0)');
      ellipse(g, 510, 380, 450, 210, moss);
    } else if (activeScene === 'hearth') {
      const fire = g.createRadialGradient(620, 310, 20, 520, 370, 430);
      fire.addColorStop(0, night ? 'rgba(232, 154, 88, 0.22)' : 'rgba(238, 188, 134, 0.36)');
      fire.addColorStop(1, 'rgba(232, 154, 88, 0)');
      ellipse(g, 520, 370, 440, 215, fire);
    }

    // Woven Linen Sanctuary Mat
    const matColors = {
      sunlit: night ? ['#45513f', '#6b7961'] : ['#dee2cc', '#c3cbb4'],
      garden: night ? ['#3a4a3c', '#5d715c'] : ['#d4dec9', '#b2c0a6'],
      hearth: night ? ['#4e443a', '#7c6b5a'] : ['#e8dccb', '#cdbba5']
    }[activeScene];

    // Outer subtle ground shadow under rug
    const rugShadow = g.createRadialGradient(502, 486, 120, 502, 486, 435);
    rugShadow.addColorStop(0, night ? 'rgba(0,0,0,0.34)' : 'rgba(66,58,44,0.12)');
    rugShadow.addColorStop(1, 'rgba(0,0,0,0)');
    ellipse(g, 502, 486, 430, 96, rugShadow);

    // Main woven mat
    ellipse(g, 502, 475, 410, 88, matColors[0]);

    // Inner stitched borders
    g.strokeStyle = matColors[1];
    g.lineWidth = 1.1;
    g.setLineDash([2.5, 5.5]);
    g.beginPath();
    g.ellipse(502, 475, 392, 76, 0, 0, TAU);
    g.stroke();

    g.globalAlpha = 0.55;
    g.setLineDash([1, 4]);
    g.beginPath();
    g.ellipse(502, 475, 378, 68, 0, 0, TAU);
    g.stroke();
    g.setLineDash([]);
    g.globalAlpha = 1;

    // Contact shadow right beneath the dog
    const shadow = g.createRadialGradient(510, 470, 30, 510, 470, 350);
    shadow.addColorStop(0, night ? 'rgba(10, 14, 10, 0.42)' : 'rgba(70, 59, 46, 0.20)');
    shadow.addColorStop(0.65, night ? 'rgba(10, 14, 10, 0.14)' : 'rgba(70, 59, 46, 0.06)');
    shadow.addColorStop(1, 'rgba(70, 59, 46, 0)');
    ellipse(g, 510, 464, 360, 56, shadow);
  }

  function getPhoto(id) {
    if (photoLoads[id]) return photoLoads[id];
    photoLoads[id] = new Promise((resolve, reject) => {
      const asset = window.DOG_ASSETS?.[id];
      if (!asset) { reject(new Error('Missing photo')); return; }
      const image = new Image();
      image.onload = () => {
        const hit = document.createElement('canvas');
        hit.width = W; hit.height = H;
        const g = hit.getContext('2d', { willReadFrequently: true });
        g.drawImage(image, 0, 0, W, H);
        photos[id] = { image, mask: g.getImageData(0, 0, W, H).data, ...asset };
        resolve(photos[id]);
      };
      image.onerror = () => { delete photoLoads[id]; reject(new Error('Photo failed to load')); };
      image.src = asset.src;
    });
    return photoLoads[id];
  }

  class Surface {
    constructor() {
      this.gl = canvas.getContext('webgl', { alpha: true, antialias: true, premultipliedAlpha: true });
      if (!this.gl) { this.fallback = canvas.getContext('2d'); return; }
      this.init();
      canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.lost = true; });
      canvas.addEventListener('webglcontextrestored', () => { this.init(); textureDirty = true; this.lost = false; resize(); });
    }
    init() {
      const gl = this.gl;
      const vertex = `precision highp float;
      attribute vec2 a; varying vec2 uv; varying float shade;
      uniform vec2 size, touch, drag, head, body, tail, tailAngles;
      uniform vec4 tailShape;
      uniform vec4 box; uniform float pressure, amount, time, mood, motion, softness, breathOverride;
      void main(){
        uv=a; vec2 p=a*vec2(1000.,640.); vec2 d=p-touch;
        float w=exp(-dot(d,d)/7600.)*amount;
        float face=exp(-dot(p-head,p-head)/5300.);
        float foot=1.-smoothstep(440.,518.,p.y);
        float press=pressure*w;
        p+=drag*w*(.65+.35*softness)*(1.-face*.55);
        p+=d*press*.07+vec2(0.,press*5.);
        float chest=exp(-dot(p-body,p-body)/37000.);
        float breathWave = breathOverride > -1.5 ? breathOverride : sin(time*1.65);
        p.y-=breathWave*1.65*chest*foot*motion;
        p+=vec2(sin(time*.7)*.7,-mood*1.35)*face*motion;
        vec2 td=a*vec2(1000.,640.)-tail;
        float along=dot(td,tailShape.xy);
        float across=abs(dot(td,vec2(-tailShape.y,tailShape.x)));
        float u=clamp(along/tailShape.z,0.,1.);
        float mask=smoothstep(0.,tailShape.z*.28,along);
        mask*=1.-smoothstep(tailShape.w,tailShape.w*1.5,across);
        float angle=(tailAngles.x+tailAngles.y*u*u)*mask*motion;
        float c=cos(angle),s=sin(angle);
        p+=vec2(c*td.x-s*td.y,s*td.x+c*td.y)-td;
        shade=press*.065*(.4+d.y/90.)+dot(d,drag)*w*.000018;
        vec2 screen=box.xy+p*box.z;
        gl_Position=vec4(screen.x/size.x*2.-1.,1.-screen.y/size.y*2.,0.,1.);
      }`;
      const fragment = `precision highp float;
      varying vec2 uv; varying float shade;
      uniform sampler2D image; uniform vec2 touch, drag; uniform float amount, softness;
      void main(){
        vec2 p=uv*vec2(1000.,640.); vec2 delta=p-touch;
        float w=exp(-dot(delta,delta)/5300.)*amount;
        float grain=sin(p.x*1.55+p.y*.7)*sin(p.y*2.1);
        vec2 slip=drag*.000018*w*grain*softness;
        vec4 c=texture2D(image,uv+slip);
        c.rgb*=1.-shade+w*grain*min(length(drag)*.0005,.018);
        gl_FragColor=c;
      }`;
      const program = gl.createProgram();
      for (const [type, src] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
        const shader = gl.createShader(type);
        gl.shaderSource(shader, src);
        gl.compileShader(shader);
        if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
        gl.attachShader(program, shader);
        gl.deleteShader(shader);
      }
      gl.linkProgram(program);
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
      gl.useProgram(program);
      this.program = program;
      const points = [], nx = 80, ny = 52;
      for (let y = 0; y < ny; y++) {
        for (let x = 0; x < nx; x++) {
          const a = x / nx, b = y / ny, c = (x + 1) / nx, d = (y + 1) / ny;
          points.push(a, b, c, b, a, d, a, d, c, b, c, d);
        }
      }
      this.count = points.length / 2;
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(points), gl.STATIC_DRAW);
      const attr = gl.getAttribLocation(program, 'a');
      gl.enableVertexAttribArray(attr);
      gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);
      this.texture = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, this.texture);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      this.u = Object.fromEntries(
        ['size', 'box', 'touch', 'drag', 'pressure', 'amount', 'head', 'body', 'tail', 'tailShape', 'tailAngles', 'time', 'mood', 'motion', 'softness', 'breathOverride']
          .map(k => [k, gl.getUniformLocation(program, k)])
      );
    }
    render() {
      const dpr = Math.min(devicePixelRatio || 1, 2), gl = this.gl;
      if (this.lost) return;
      if (!gl) {
        const g = this.fallback;
        g.clearRect(0, 0, canvas.width, canvas.height);
        g.drawImage(buffer, bounds.x * dpr, bounds.y * dpr, W * bounds.scale * dpr, H * bounds.scale * dpr);
        return;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      if (textureDirty) {
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, buffer);
        textureDirty = false;
      }
      gl.uniform2f(this.u.size, canvas.width / dpr, canvas.height / dpr);
      gl.uniform4f(this.u.box, bounds.x, bounds.y, bounds.scale, 0);
      gl.uniform2f(this.u.touch, pointer.x, pointer.y);
      gl.uniform2f(this.u.drag, physics.x, physics.y);
      gl.uniform2fv(this.u.head, activePhoto.head);
      gl.uniform2fv(this.u.body, activePhoto.body);
      const rig = tailRigs[coat];
      const dx = rig.tip[0] - rig.root[0], dy = rig.tip[1] - rig.root[1], length = Math.hypot(dx, dy);
      gl.uniform2fv(this.u.tail, rig.root);
      gl.uniform4f(this.u.tailShape, dx / length, dy / length, length, rig.radius);
      gl.uniform2f(this.u.tailAngles, tailMotion.angle, tailMotion.bend);
      gl.uniform1f(this.u.time, now / 1000);
      gl.uniform1f(this.u.mood, physics.mood);
      gl.uniform1f(this.u.motion, reducedMotion ? 0 : 1);
      const toolSoftnessBoost = activeTool === 'brush' ? 1.18 : 1.0;
      gl.uniform1f(this.u.softness, palettes[coat].softness * toolSoftnessBoost);
      gl.uniform1f(this.u.pressure, physics.press);
      gl.uniform1f(this.u.amount, physics.touch);
      gl.uniform1f(this.u.breathOverride, breathing.active ? breathing.phaseValue : -2.0);
      gl.drawArrays(gl.TRIANGLES, 0, this.count);
    }
  }

  /* =========================================================
     BUILD CHOICES DOCK, DOSSIER & LOOKBOOK
     ========================================================= */
  function buildChoices() {
    const wrap = $('.choices');
    wrap.replaceChildren();
    for (const [id, dog] of Object.entries(palettes)) {
      const b = document.createElement('button');
      b.className = 'choice';
      b.dataset.coat = id;
      b.setAttribute('aria-pressed', 'false');
      b.setAttribute('aria-label', `${dog.name}，${dog.breed}`);
      b.title = `${dog.name} · ${dog.desc}`;

      const num = document.createElement('span');
      num.className = 'choice-num';
      num.textContent = dog.num;

      const dot = document.createElement('span');
      dot.className = 'choice-dot';
      dot.style.background = dog.swatch;

      const img = document.createElement('img');
      img.src = window.DOG_ASSETS[id].src;
      img.alt = '';
      img.className = 'dog-thumb';

      const text = document.createElement('span');
      text.className = 'dog-choice-text';
      const name = document.createElement('strong');
      name.textContent = dog.name;
      const breed = document.createElement('small');
      breed.textContent = dog.breed;
      text.append(name, breed);

      const bondBar = document.createElement('span');
      bondBar.className = 'choice-bond';
      bondBar.innerHTML = `<i style="width:${clamp(journal.bonds[id] || 12, 8, 100)}%"></i>`;

      b.append(num, dot, img, text, bondBar);
      wrap.append(b);
    }
  }

  function buildLookbook() {
    const grid = $('#lookbook-grid');
    if (!grid) return;
    grid.replaceChildren();
    for (const [id, dog] of Object.entries(palettes)) {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'look-card';
      card.dataset.coat = id;
      card.dataset.group = dog.coatGroup;
      const meta = bondMeta(journal.bonds[id]);
      card.innerHTML = `
        <div class="look-head">
          <span>NO. ${dog.num}</span>
          <span class="look-tag">${dog.feel}</span>
        </div>
        <div class="look-img-wrap">
          <img src="${window.DOG_ASSETS[id].src}" alt="${dog.name}" loading="lazy">
        </div>
        <div class="look-info">
          <h3>${dog.name} <small>${dog.fullBreed}</small></h3>
          <p>${dog.desc}。最爱被摸${dog.sweetSpot}。</p>
        </div>
        <div class="look-foot">
          <span class="look-bond-label">Lv.${meta.lv} · ${meta.label}</span>
          <span>请它过来 ↗</span>
        </div>
      `;
      card.addEventListener('click', () => {
        selectDog(id, true);
        $('#sanctuary').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      grid.append(card);
    }
  }

  function updateDossier(id) {
    const dog = palettes[id];
    if (!dog) return;
    $('#dossier-issue').textContent = `ARCHIVE NO. ${dog.num}`;
    $('#dossier-latin').textContent = dog.latin;
    const img = $('#dossier-photo');
    img.style.opacity = '0.25';
    img.src = window.DOG_ASSETS[id].src;
    img.alt = `${dog.fullBreed} ${dog.name}`;
    requestAnimationFrame(() => { img.style.opacity = '1'; });

    $('#dossier-name').textContent = dog.name;
    $('#dossier-breed-line').textContent = `${dog.fullBreed} · ${dog.feel}`;
    $('#dossier-swatch').style.background = dog.swatch;
    $('#dossier-coat-tag').textContent = dog.coatColor;

    const traitsWrap = $('#dossier-traits');
    traitsWrap.replaceChildren();
    for (const t of dog.traits) {
      const row = document.createElement('div');
      row.className = 'trait-row';
      row.innerHTML = `
        <span>${t.label}</span>
        <div class="trait-track"><div class="trait-fill" style="width:${t.val}%"></div></div>
        <b>${t.val}</b>
      `;
      traitsWrap.append(row);
    }

    $('#dossier-motto').textContent = dog.motto;
    $('#dossier-story').textContent = dog.story;
    $('#dossier-sweetspot').textContent = dog.sweetSpot;
    $('#dossier-habit').textContent = dog.habit;
    $('#dossier-softness-val').textContent = dog.softnessLabel;
    $('#dossier-fav-treat').textContent = dog.favTreatName;

    const qList = $('#dossier-quirks');
    qList.replaceChildren();
    for (const q of dog.quirks) {
      const li = document.createElement('li');
      li.textContent = q;
      qList.append(li);
    }

    noteIndex = 0;
    $('#comfort-from').textContent = `来自 ${dog.name}`;
    $('#comfort-body').textContent = dog.notes[0];
    $('#breathe-dog-name').textContent = dog.name;

    for (const card of $$('.look-card')) {
      card.classList.toggle('active', card.dataset.coat === id);
    }
  }

  async function selectDog(id, announce = true) {
    if (!palettes[id]) return;
    const version = ++loadVersion;
    stage.setAttribute('aria-busy', 'true');
    try {
      const photo = await getPhoto(id);
      if (version !== loadVersion) return;
      coat = id;
      activePhoto = photo;
      textureDirty = true;
      for (const key of Object.keys(tailMotion)) tailMotion[key] = 0;
      pointer.inside = false;
      pointer.down = false;
      physics.x = physics.y = physics.vx = physics.vy = physics.press = physics.pv = physics.touch = 0;
      ctx.clearRect(0, 0, W, H);
      ctx.drawImage(photo.image, 0, 0, W, H);

      for (const b of $$('.choice')) {
        const active = b.dataset.coat === id;
        b.classList.toggle('active', active);
        b.setAttribute('aria-pressed', String(active));
      }

      const dog = palettes[id];
      $('#dog-issue').textContent = `NO. ${dog.num}`;
      $('#dog-name').textContent = dog.name;
      $('#dog-desc').textContent = `${dog.breed} · ${dog.feel}`;
      canvas.setAttribute('aria-label', `${dog.fullBreed}小狗${dog.name}。移动顺毛，按住轻揉，轻点鼻头互动，或按空格键摸摸。`);

      updateDossier(id);

      if (!journal.visited.includes(id)) {
        journal.visited.push(id);
        if (journal.visited.length >= Object.keys(palettes).length) {
          unlockStamp('allDogs');
        }
      }
      updateBondUI();

      if (announce) say(`我是${dog.name}，${dog.desc}。`);
      save();
    } catch {
      if (version === loadVersion) say('小狗照片加载失败，点选它可以重试。', 8000);
    } finally {
      if (version === loadVersion) stage.setAttribute('aria-busy', 'false');
    }
  }

  /* =========================================================
     ANATOMICAL ZONE DETECTION & PARTICLES
     ========================================================= */
  function detectZone(x, y) {
    if (!activePhoto || !pointer.inside) return 'none';
    const dNose = Math.hypot(x - activePhoto.nose[0], y - activePhoto.nose[1]);
    if (dNose < 42) return 'nose';
    const dHead = Math.hypot(x - activePhoto.head[0], y - activePhoto.head[1]);
    if (dHead < 115) return 'head';
    const rig = tailRigs[coat];
    const dTailRoot = Math.hypot(x - rig.root[0], y - rig.root[1]);
    const dTailTip = Math.hypot(x - rig.tip[0], y - rig.tip[1]);
    if (dTailRoot < 76 || dTailTip < 86) return 'tail';
    return 'body';
  }

  const ZONE_LABELS = {
    none: '等待你的掌心靠近',
    nose: '轻触区域 · 湿润的小鼻头',
    head: '正在轻揉 · 耳根与小脑袋',
    body: '正在顺毛 · 温暖柔软脊背',
    tail: '轻触区域 · 摇摆的小尾巴'
  };

  function updateZoneReadout(zone) {
    if (zone === activeZone) return;
    activeZone = zone;
    const readout = $('#zone-readout');
    const txt = $('#zone-text');
    if (txt) {
      const toolPrefix = activeTool === 'brush' && zone !== 'none' ? '木梳梳理 · ' : '';
      txt.textContent = zone === 'none' ? ZONE_LABELS.none : (toolPrefix + ZONE_LABELS[zone].replace(/^.*? · /, ''));
    }
    if (readout) readout.classList.toggle('active', zone !== 'none');
  }

  function say(text, duration = 3800) {
    $('#bubble').textContent = text;
    bubbleUntil = performance.now() + duration;
  }

  function spawnSpark(x, y, type = 'heart', customGlyph = null) {
    if (reducedMotion) return;
    const s = document.createElement('span');
    s.className = 'spark' + (type === 'biscuit' ? ' biscuit' : type === 'sheen' ? ' sheen' : '');
    s.textContent = customGlyph || (type === 'biscuit' ? '🍪' : type === 'sheen' ? '✦' : '♡');
    s.style.left = `${bounds.x + x * bounds.scale}px`;
    s.style.top = `${bounds.y + y * bounds.scale}px`;
    stage.append(s);
    setTimeout(() => s.remove(), 1700);
  }

  function spawnBoopRipple(x, y) {
    if (reducedMotion) return;
    const r = document.createElement('span');
    r.className = 'boop-ripple';
    r.style.left = `${bounds.x + x * bounds.scale}px`;
    r.style.top = `${bounds.y + y * bounds.scale}px`;
    stage.append(r);
    setTimeout(() => r.remove(), 820);
  }

  function triggerNoseBoop(x, y) {
    spawnBoopRipple(x, y);
    spawnSpark(x, y - 34, 'heart', '✦');
    happiness = clamp(happiness + 8, 0, 100);
    journal.boops += 1;
    journal.bonds[coat] = clamp((journal.bonds[coat] || 12) + 2.5, 0, 100);
    say(palettes[coat].zones.nose, 3600);
    playChime(440, 587.33);
    renderStats();
    updateBondUI();
    unlockStamp('noseBoop');
    save();
  }

  /* =========================================================
     PURE WEB AUDIO SOUNDSCAPE & FOLEY SYNTHESIZER
     ========================================================= */
  async function startAudio() {
    try {
      if (!audio) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return false;
        const ac = new AC();

        // Master output
        const master = ac.createGain();
        master.gain.value = 0.85;
        master.connect(ac.destination);

        // 1) Fur & Breath noise buffer (brown noise)
        const len = ac.sampleRate * 4;
        const brownBuf = ac.createBuffer(1, len, ac.sampleRate);
        const bData = brownBuf.getChannelData(0);
        let brown = 0;
        for (let i = 0; i < len; i++) {
          brown = (brown + (Math.random() * 2 - 1) * 0.03) / 1.03;
          bData[i] = brown * 4;
        }
        const breathSrc = ac.createBufferSource();
        breathSrc.buffer = brownBuf;
        breathSrc.loop = true;
        const breathFilter = ac.createBiquadFilter();
        breathFilter.type = 'lowpass';
        breathFilter.frequency.value = 580;
        const breathGain = ac.createGain();
        breathGain.gain.value = 0;
        breathSrc.connect(breathFilter).connect(breathGain).connect(master);
        breathSrc.start();

        // 2) Ambient texture noise buffer (pink-ish noise for rain / meadow / hearth)
        const ambBuf = ac.createBuffer(1, len, ac.sampleRate);
        const aData = ambBuf.getChannelData(0);
        let b0 = 0, b1 = 0, b2 = 0;
        for (let i = 0; i < len; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.997 * b0 + white * 0.029;
          b1 = 0.985 * b1 + white * 0.032;
          b2 = 0.950 * b2 + white * 0.048;
          aData[i] = (b0 + b1 + b2 + white * 0.025) * 1.6;
        }
        const ambSrc = ac.createBufferSource();
        ambSrc.buffer = ambBuf;
        ambSrc.loop = true;
        const ambFilter = ac.createBiquadFilter();
        ambFilter.type = 'bandpass';
        ambFilter.frequency.value = 900;
        ambFilter.Q.value = 0.6;
        const ambGain = ac.createGain();
        ambGain.gain.value = 0;
        ambSrc.connect(ambFilter).connect(ambGain).connect(master);
        ambSrc.start();

        audio = { ctx: ac, master, gain: breathGain, filter: breathFilter, ambGain, ambFilter };
        configureSoundscape();
      }
      await audio.ctx.resume();
      return true;
    } catch {
      return false;
    }
  }

  function configureSoundscape() {
    if (!audio) return;
    const t = audio.ctx.currentTime;
    if (activeSoundscape === 'breath') {
      audio.ambGain.gain.setTargetAtTime(0, t, 0.25);
    } else if (activeSoundscape === 'rain') {
      audio.ambFilter.type = 'bandpass';
      audio.ambFilter.frequency.setTargetAtTime(1450, t, 0.2);
      audio.ambFilter.Q.setTargetAtTime(0.45, t, 0.2);
      audio.ambGain.gain.setTargetAtTime(muted ? 0 : 0.048, t, 0.35);
    } else if (activeSoundscape === 'hearth') {
      audio.ambFilter.type = 'lowpass';
      audio.ambFilter.frequency.setTargetAtTime(280, t, 0.2);
      audio.ambFilter.Q.setTargetAtTime(1.1, t, 0.2);
      audio.ambGain.gain.setTargetAtTime(muted ? 0 : 0.075, t, 0.35);
    } else if (activeSoundscape === 'meadow') {
      audio.ambFilter.type = 'bandpass';
      audio.ambFilter.frequency.setTargetAtTime(520, t, 0.2);
      audio.ambFilter.Q.setTargetAtTime(0.9, t, 0.2);
      audio.ambGain.gain.setTargetAtTime(muted ? 0 : 0.042, t, 0.35);
    }
  }

  function playChime(f1 = 440, f2 = 554.37) {
    if (muted || !audio) return;
    try {
      const ac = audio.ctx;
      const t = ac.currentTime;
      [f1, f2].forEach((freq, idx) => {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t + idx * 0.08);
        g.gain.setValueAtTime(0.0001, t + idx * 0.08);
        g.gain.exponentialRampToValueAtTime(0.045, t + idx * 0.08 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, t + idx * 0.08 + 0.55);
        osc.connect(g).connect(audio.master);
        osc.start(t + idx * 0.08);
        osc.stop(t + idx * 0.08 + 0.6);
      });
    } catch {}
  }

  function playCrunch() {
    if (muted || !audio) return;
    try {
      const ac = audio.ctx;
      for (let k = 0; k < 3; k++) {
        const t = ac.currentTime + k * 0.14;
        const len = Math.floor(ac.sampleRate * 0.06);
        const buf = ac.createBuffer(1, len, ac.sampleRate);
        const d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) {
          d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (len * 0.25));
        }
        const src = ac.createBufferSource();
        src.buffer = buf;
        const f = ac.createBiquadFilter();
        f.type = 'bandpass';
        f.frequency.value = 1200 + k * 250;
        const g = ac.createGain();
        g.gain.value = 0.09;
        src.connect(f).connect(g).connect(audio.master);
        src.start(t);
      }
    } catch {}
  }

  /* =========================================================
     INTERACTION HANDLERS
     ========================================================= */
  const { initialDog, initialNight } = loadStorage();
  buildChoices();
  buildLookbook();
  renderStamps();
  renderStats();
  initTimeAtmosphere();

  const surface = new Surface();
  if (!surface.gl) {
    $('.dialog-note').append(document.createTextNode(' 当前浏览器不支持 WebGL，已使用基础动画模式。'));
  }

  function resize() {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = Math.round(r.width * dpr);
    canvas.height = Math.round(r.height * dpr);
    const scale = Math.min(r.width / 850, r.height / 565);
    bounds = { scale, x: (r.width - W * scale) / 2, y: (r.height - H * scale) / 2 - 10 };
    drawGround();
  }
  new ResizeObserver(resize).observe(canvas);
  resize();

  function onDog(x, y) {
    if (!activePhoto || x < 0 || y < 0 || x >= W || y >= H) return false;
    return activePhoto.mask[(Math.floor(y) * W + Math.floor(x)) * 4 + 3] > 48;
  }

  function position(e) {
    const r = canvas.getBoundingClientRect();
    const x = (e.clientX - r.left - bounds.x) / bounds.scale;
    const y = (e.clientY - r.top - bounds.y) / bounds.scale;
    if (pointer.x > -500) {
      pointer.vx = clamp(x - pointer.x, -45, 45);
      pointer.vy = clamp(y - pointer.y, -45, 45);
    }
    pointer.x = x;
    pointer.y = y;
    pointer.inside = onDog(x, y);
    pointer.pressure = e.pointerType === 'pen' ? e.pressure : 0.65;
    cursor.style.left = `${e.clientX - r.left}px`;
    cursor.style.top = `${e.clientY - r.top}px`;
    cursor.style.opacity = pointer.inside && e.pointerType !== 'touch' ? '1' : '0';
    canvas.style.cursor = pointer.inside ? 'none' : 'default';

    const zone = detectZone(x, y);
    updateZoneReadout(zone);
    if (pointer.inside) lastPet = performance.now();
  }

  canvas.addEventListener('pointermove', position);
  canvas.addEventListener('pointerdown', e => {
    position(e);
    pointer.down = true;
    pointer.downX = pointer.x;
    pointer.downY = pointer.y;
    pointer.downTime = performance.now();
    canvas.setPointerCapture(e.pointerId);
    cursor.classList.add('pressing');
    if (!muted) startAudio();
  });

  function release() {
    pointer.down = false;
    cursor.classList.remove('pressing');
  }

  canvas.addEventListener('pointerup', e => {
    const dtClick = performance.now() - pointer.downTime;
    const moved = Math.hypot(pointer.x - pointer.downX, pointer.y - pointer.downY);
    if (dtClick < 320 && moved < 22 && activePhoto) {
      const dNose = Math.hypot(pointer.x - activePhoto.nose[0], pointer.y - activePhoto.nose[1]);
      if (dNose < 52) {
        triggerNoseBoop(activePhoto.nose[0], activePhoto.nose[1]);
      }
    }
    release();
    if (e.pointerType === 'touch') {
      pointer.inside = false;
      updateZoneReadout('none');
    }
  });

  canvas.addEventListener('pointercancel', () => { release(); pointer.inside = false; updateZoneReadout('none'); });
  canvas.addEventListener('lostpointercapture', release);
  canvas.addEventListener('pointerleave', () => {
    if (!pointer.down) {
      pointer.inside = false;
      updateZoneReadout('none');
    }
    cursor.style.opacity = '0';
  });

  canvas.addEventListener('keydown', e => {
    if (e.code === 'Space' || e.code === 'Enter') {
      e.preventDefault();
      keyboardUntil = performance.now() + 1150;
      pointer.x = activePhoto?.head[0] ?? 350;
      pointer.y = activePhoto?.head[1] ?? 200;
      lastPet = performance.now();
    }
  });

  window.addEventListener('blur', () => { release(); pointer.inside = false; updateZoneReadout('none'); });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      release();
      pointer.inside = false;
      if (audio) audio.ctx.suspend();
    } else {
      lastTime = 0;
      if (!muted && audio) audio.ctx.resume().catch(() => {});
    }
  });

  /* Choices Click */
  $('.choices').addEventListener('click', e => {
    const button = e.target.closest('[data-coat]');
    if (button) selectDog(button.dataset.coat);
  });

  /* Treats Click (all 3 treats, backward compatible with #treat) */
  function giveTreat(type = 'biscuit') {
    if (now < snackUntil) return;
    const item = TREAT_CATALOG[type] || TREAT_CATALOG.biscuit;
    snackUntil = performance.now() + 2800;
    const isFav = palettes[coat].favTreat === type;
    const bonus = isFav ? 6 : 0;
    happiness = clamp(happiness + item.gain + bonus, 0, 100);
    journal.treats += 1;
    journal.bonds[coat] = clamp((journal.bonds[coat] || 12) + (isFav ? 6 : 4), 0, 100);

    spawnSpark(activePhoto?.nose[0] ?? 350, activePhoto?.nose[1] ?? 230, 'biscuit', item.icon);
    playCrunch();
    say(isFav ? `${item.line}（这是它最爱的${item.name}！）` : item.line, 4000);

    const heartEl = $('#meter-heart');
    if (heartEl) { heartEl.classList.add('beat'); setTimeout(() => heartEl.classList.remove('beat'), 320); }

    for (const b of $$('.treat')) b.disabled = true;
    setTimeout(() => { for (const b of $$('.treat')) b.disabled = false; }, 2800);

    renderStats();
    updateBondUI();
    unlockStamp('treatTime');
    save();
  }

  for (const btn of $$('.treat')) {
    btn.addEventListener('click', () => giveTreat(btn.dataset.treat || 'biscuit'));
  }

  /* Scene Atmosphere Switcher */
  function setScene(scene) {
    activeScene = scene;
    document.body.dataset.scene = scene;
    for (const b of $$('[data-scene]')) b.classList.toggle('active', b.dataset.scene === scene);
    drawGround();
    save();
  }
  for (const b of $$('[data-scene]')) {
    b.addEventListener('click', () => setScene(b.dataset.scene));
  }
  setScene(activeScene);

  /* Grooming Tool Switcher */
  function setTool(tool) {
    activeTool = tool;
    for (const b of $$('[data-tool]')) b.classList.toggle('active', b.dataset.tool === tool);
    cursor.classList.toggle('cursor-hand', tool === 'hand');
    cursor.classList.toggle('cursor-brush', tool === 'brush');
    if (tool === 'brush') {
      say(`换上木柄顺毛梳啦，给${palettes[coat].name}慢慢梳顺毛发吧。`, 3200);
    }
  }
  for (const b of $$('[data-tool]')) {
    b.addEventListener('click', () => setTool(b.dataset.tool));
  }

  /* Day / Night Switch */
  function applyTheme(night) {
    document.body.classList.toggle('night', night);
    drawGround();
    $('#theme').setAttribute('aria-pressed', String(night));
    $('#theme').setAttribute('aria-label', night ? '切换白天' : '切换夜晚');
    const icon = $('#theme-icon');
    if (icon) {
      icon.setAttribute('d', night
        ? 'M12 3v2m0 14v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M3 12h2m14 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z'
        : 'M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5Z');
    }
    const metaTheme = $('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute('content', night ? '#1d241f' : '#f5f1e8');
  }

  $('#theme').addEventListener('click', () => {
    const night = !document.body.classList.contains('night');
    applyTheme(night);
    if (night) unlockStamp('nightOwl');
    save();
  });

  if (initialNight) applyTheme(true);
  selectDog(initialDog, false);

  /* Soundscape Controls */
  const soundControl = $('#sound-control');
  let soundMenuTimer = null;

  function openSoundMenu() {
    clearTimeout(soundMenuTimer);
    soundControl?.classList.add('open');
  }
  function closeSoundMenu(delay = 0) {
    clearTimeout(soundMenuTimer);
    if (delay > 0) {
      soundMenuTimer = setTimeout(() => soundControl?.classList.remove('open'), delay);
    } else {
      soundControl?.classList.remove('open');
    }
  }

  soundControl?.addEventListener('pointerenter', () => openSoundMenu());
  soundControl?.addEventListener('pointerleave', () => closeSoundMenu(260));
  document.addEventListener('pointerdown', e => {
    if (soundControl && !soundControl.contains(e.target)) closeSoundMenu(0);
  });

  function updateSoundButtons() {
    for (const m of $$('.sound-mode')) {
      m.classList.toggle('active', m.dataset.soundscape === activeSoundscape);
    }
  }
  updateSoundButtons();

  $('#sound').addEventListener('click', async () => {
    if (muted) {
      if (!await startAudio()) { say('这个浏览器暂时无法播放声音。'); return; }
      muted = false;
      configureSoundscape();
      openSoundMenu();
      showToast('已开启治愈声景，可在菜单中选择雨声、壁炉或微风');
    } else {
      muted = true;
      closeSoundMenu(0);
      if (audio) {
        audio.gain.gain.setTargetAtTime(0, audio.ctx.currentTime, 0.08);
        audio.ambGain.gain.setTargetAtTime(0, audio.ctx.currentTime, 0.08);
      }
    }
    $('#sound').setAttribute('aria-pressed', String(!muted));
    $('#sound').setAttribute('aria-label', muted ? '开启声音' : '关闭声音');
    $('#sound-wave').setAttribute('d', muted ? 'm16 9 5 6m0-6-5 6' : 'M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13');
  });

  for (const modeBtn of $$('.sound-mode')) {
    modeBtn.addEventListener('click', async e => {
      e.stopPropagation();
      activeSoundscape = modeBtn.dataset.soundscape;
      updateSoundButtons();
      if (muted) {
        if (await startAudio()) {
          muted = false;
          $('#sound').setAttribute('aria-pressed', 'true');
          $('#sound').setAttribute('aria-label', '关闭声音');
          $('#sound-wave').setAttribute('d', 'M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13');
        }
      }
      configureSoundscape();
      showToast(`已切换声景 · ${modeBtn.textContent}`);
      closeSoundMenu(240);
      save();
    });
  }

  /* Comfort Note Drawer & Copy */
  $('#draw-note')?.addEventListener('click', () => {
    const notes = palettes[coat].notes;
    noteIndex = (noteIndex + 1) % notes.length;
    const body = $('#comfort-body');
    body.style.opacity = '0.2';
    setTimeout(() => {
      body.textContent = notes[noteIndex];
      body.style.opacity = '1';
    }, 140);
    playChime(392, 493.88);
  });

  $('#copy-note')?.addEventListener('click', async () => {
    const text = `「${$('#comfort-body').textContent}」—— ${palettes[coat].name}（摸摸小狗）`;
    try {
      await navigator.clipboard.writeText(text);
      showToast('已抄录这句安慰签，愿它陪你一整天');
    } catch {
      showToast('已记在心里啦');
    }
  });

  /* Lookbook Filter */
  for (const fBtn of $$('.filter-btn')) {
    fBtn.addEventListener('click', () => {
      const f = fBtn.dataset.filter;
      for (const b of $$('.filter-btn')) b.classList.toggle('active', b === fBtn);
      for (const card of $$('.look-card')) {
        card.classList.toggle('hidden', f !== 'all' && card.dataset.group !== f);
      }
    });
  }

  /* Mood Check-in */
  for (const chip of $$('.mood-chip')) {
    chip.addEventListener('click', () => {
      const m = chip.dataset.mood;
      for (const c of $$('.mood-chip')) c.classList.toggle('active', c === chip);
      const dog = palettes[coat];
      const resp = MOOD_RESPONSES[m];
      if (!resp) return;
      $('#mood-reply-text').textContent = `${dog.name}凑过来蹭了蹭你的手背：「${resp.prefix}」`;
      say(resp.bubble, 4500);
      playChime(349.23, 440);
    });
  }

  /* Co-Breathing Ritual (4s Inhale / 2s Hold / 6s Exhale, 5 cycles = 60s) */
  function stopBreathing(completed = false) {
    breathing.active = false;
    breathing.phaseValue = 0;
    const st = $('#breathe-stage');
    st.classList.remove('inhale', 'hold', 'exhale');
    $('#breathe-phase').textContent = completed ? '呼吸圆满完成' : '准备好了吗';
    $('#breathe-timer').textContent = completed ? '此刻是不是松弛了一些？' : '点击下方开始';
    $('#breathe-toggle').innerHTML = '开始 60 秒同频呼吸 <span>→</span>';
    if (completed) {
      journal.breaths += 1;
      happiness = clamp(happiness + 15, 0, 100);
      renderStats();
      unlockStamp('breather');
      say('呼——和你一起安静呼吸的感觉真好。', 4500);
      save();
    }
  }

  $('#breathe-toggle')?.addEventListener('click', () => {
    if (breathing.active) {
      stopBreathing(false);
    } else {
      breathing.active = true;
      breathing.startedAt = performance.now();
      $('#breathe-toggle').innerHTML = '暂停呼吸引导 <span>×</span>';
      say(`跟着${palettes[coat].name}的胸口，慢慢吸气、再缓缓呼出。`, 4000);
    }
  });

  function updateBreathing(t) {
    if (!breathing.active) return;
    const elapsed = (t - breathing.startedAt) / 1000;
    if (elapsed >= breathing.duration) {
      stopBreathing(true);
      return;
    }
    const rem = Math.ceil(breathing.duration - elapsed);
    const cyclePos = elapsed % 12; // 0-4 inhale, 4-6 hold, 6-12 exhale
    const st = $('#breathe-stage');
    if (cyclePos < 4) {
      if (!st.classList.contains('inhale')) { st.classList.remove('hold', 'exhale'); st.classList.add('inhale'); }
      $('#breathe-phase').textContent = '缓缓吸气';
      breathing.phaseValue = -1 + (cyclePos / 4) * 2; // -1 -> 1
    } else if (cyclePos < 6) {
      if (!st.classList.contains('hold')) { st.classList.remove('inhale', 'exhale'); st.classList.add('hold'); }
      $('#breathe-phase').textContent = '轻轻屏息';
      breathing.phaseValue = 1;
    } else {
      if (!st.classList.contains('exhale')) { st.classList.remove('inhale', 'hold'); st.classList.add('exhale'); }
      $('#breathe-phase').textContent = '慢慢呼出';
      breathing.phaseValue = 1 - ((cyclePos - 6) / 6) * 2; // 1 -> -1
    }
    $('#breathe-timer').textContent = `剩余 ${rem} 秒`;
  }

  /* Global Keyboard Shortcuts */
  document.addEventListener('keydown', e => {
    if (['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) return;
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    if (k === 'b') { setTool(activeTool === 'brush' ? 'hand' : 'brush'); }
    else if (k === 'h') { setTool('hand'); }
    else if (k === 't') { giveTreat('biscuit'); }
    else if (k === 'n') { $('#theme').click(); }
    else if (/^[1-8]$/.test(k)) {
      const ids = Object.keys(palettes);
      selectDog(ids[Number(k) - 1], true);
    }
  });

  /* Modal Dialog */
  $('#about').addEventListener('click', () => $('#about-dialog').showModal());
  $('.close-dialog').addEventListener('click', () => $('#about-dialog').close());
  $('#about-dialog').addEventListener('click', e => {
    if (e.target === e.currentTarget) {
      const r = e.currentTarget.getBoundingClientRect();
      if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) {
        e.currentTarget.close();
      }
    }
  });

  /* Scroll Reveal Observer */
  if ('IntersectionObserver' in window && !reducedMotion) {
    const io = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          io.unobserve(entry.target);
        }
      }
    }, { threshold: 0.08 });
    for (const el of $$('.reveal')) io.observe(el);
  } else {
    for (const el of $$('.reveal')) el.classList.add('visible');
  }

  /* =========================================================
     SPRING PHYSICS & ANIMATION LOOP
     ========================================================= */
  function spring(key, velocity, target, dt, frequency = 18) {
    const n = Math.ceil(dt / 0.008), step = dt / n;
    for (let i = 0; i < n; i++) {
      physics[velocity] += ((target - physics[key]) * frequency * frequency - 1.55 * frequency * physics[velocity]) * step;
      physics[key] += physics[velocity] * step;
    }
  }

  function updateTail(dt, engaged) {
    const rig = tailRigs[coat];
    const targetEnergy = engaged && !reducedMotion ? 1 : 0;
    tailMotion.energy += (targetEnergy - tailMotion.energy) * (1 - Math.exp(-dt * (engaged ? 2.4 : 1.6)));
    tailMotion.phase = (tailMotion.phase + dt * rig.rate * (0.8 + 0.2 * tailMotion.energy)) % TAU;
    const angle = Math.sin(tailMotion.phase) * rig.angle * tailMotion.energy;
    const bend = Math.sin(tailMotion.phase - 0.38) * rig.bend * tailMotion.energy;
    const steps = Math.ceil(dt / 0.008), h = dt / steps;
    for (let i = 0; i < steps; i++) {
      tailMotion.velocity += ((angle - tailMotion.angle) * 144 - 24 * tailMotion.velocity) * h;
      tailMotion.angle += tailMotion.velocity * h;
      tailMotion.bendVelocity += ((bend - tailMotion.bend) * 100 - 20 * tailMotion.bendVelocity) * h;
      tailMotion.bend += tailMotion.bendVelocity * h;
    }
  }

  let lastUI = 0, lastStatSave = 0;

  function frame(timestamp) {
    requestAnimationFrame(frame);
    if (document.hidden) return;
    now = timestamp;
    const dt = lastTime ? Math.min((now - lastTime) / 1000, 0.04) : 0.016;
    lastTime = now;

    updateBreathing(now);

    const keyPet = now < keyboardUntil;
    const active = pointer.inside || keyPet;
    const speed = Math.hypot(pointer.vx, pointer.vy);
    const moving = active && (speed > 0.12 || keyPet);
    const pressed = active && (pointer.down || keyPet);

    const targetX = active ? clamp(pointer.vx * 3.5, -25, 25) : 0;
    const targetY = active ? clamp(pointer.vy * 3.5, -19, 19) : 0;
    spring('x', 'vx', keyPet ? Math.sin(now * 0.009) * 16 : targetX, dt);
    spring('y', 'vy', targetY, dt);
    spring('press', 'pv', pressed ? pointer.pressure : active ? 0.14 : 0, dt, 21);
    physics.touch += ((active ? 1 : 0) - physics.touch) * Math.min(dt * 6, 1);

    const affection = pressed || moving || now < snackUntil;
    updateTail(dt, affection);
    physics.mood += ((affection ? 1 : 0.05) - physics.mood) * Math.min(dt * (affection ? 2.2 : 0.65), 1);

    // Track gentle strokes for stats, bonds & stamps
    if (moving || pressed) {
      petStrokeAcc += (speed * 0.05 + (pressed ? dt * 1.4 : dt * 0.7));
      if (petStrokeAcc >= 1.6) {
        petStrokeAcc = 0;
        journal.pets += 1;
        journal.bonds[coat] = clamp((journal.bonds[coat] || 12) + 0.6, 0, 100);
        unlockStamp('firstPet');
        if (activeTool === 'brush') unlockStamp('grooming');
        renderStats();
        updateBondUI();
      }
      if (activeTool === 'brush' && now - lastSheen > 340) {
        spawnSpark(pointer.x + (Math.random() * 26 - 13), pointer.y - 14, 'sheen', '✦');
        lastSheen = now;
      }
    }

    pointer.vx *= Math.exp(-dt * 13);
    pointer.vy *= Math.exp(-dt * 13);

    const happyRate = activeTool === 'brush' ? 5.6 : 4.6;
    happiness = clamp(happiness + (affection ? happyRate : -0.32) * dt, 20, 100);
    if (happiness >= 99.4) unlockStamp('melted');

    // Track quiet time spent
    journal.seconds += dt;
    if (now - lastStatSave > 5000) {
      renderStats();
      save();
      lastStatSave = now;
    }

    // Floating affection hearts
    if (affection && now - lastHeart > 1450) {
      spawnSpark(
        (activePhoto?.head[0] ?? 350) + Math.random() * 76 - 38,
        (activePhoto?.head[1] ?? 200) - 66,
        'heart'
      );
      lastHeart = now;
    }

    // Zone-aware poetic speech bubble
    if (now > bubbleUntil && now - lastUI > 180) {
      if ((pressed || moving) && activeZone !== 'none' && now - zoneSpeakAt > 2600) {
        $('#bubble').textContent = palettes[coat].zones[activeZone] || '嗯……就是这里，再揉揉。';
        zoneSpeakAt = now;
      } else if (!pressed && !moving) {
        $('#bubble').textContent = physics.mood > 0.45 ? '怎么停啦？再摸一下嘛。' : '什么都不做，也可以哦。';
      }
    }

    // UI Meter update
    if (now - lastUI > 180) {
      $('#meter-fill').style.width = `${happiness}%`;
      $('.meter').setAttribute('aria-valuenow', String(Math.round(happiness)));
      $('#mood').textContent = happiness > 80 ? '幸福得要融化了' : happiness > 48 ? '尾巴藏不住开心' : '安心陪着你';
      lastUI = now;
    }

    // Live audio breathing, fur rustle & ambient modulation
    if (audio && !muted) {
      const tNow = audio.ctx.currentTime;
      const bWave = breathing.active ? Math.max(0, (breathing.phaseValue + 1) * 0.5) : Math.max(0, Math.sin(now * 0.0018));
      const breath = 0.011 + bWave * bWave * 0.024;
      const strokeGain = moving ? (activeTool === 'brush' ? 0.065 : 0.082) : pressed ? 0.024 : 0;
      audio.gain.gain.setTargetAtTime(breath + strokeGain, tNow, 0.09);
      audio.filter.frequency.setTargetAtTime(moving ? (activeTool === 'brush' ? 1250 : 950) : 380, tNow, 0.1);

      if (activeSoundscape === 'meadow') {
        const swell = 0.5 + 0.5 * Math.sin(now * 0.00075);
        audio.ambFilter.frequency.setTargetAtTime(420 + swell * 340, tNow, 0.25);
        audio.ambGain.gain.setTargetAtTime(0.032 + swell * 0.032, tNow, 0.25);
      } else if (activeSoundscape === 'hearth') {
        const flicker = Math.random() < 0.04 ? 0.035 : 0;
        audio.ambGain.gain.setTargetAtTime(0.075 + flicker, tNow, 0.06);
      }
    }

    if (activePhoto) surface.render();
  }

  requestAnimationFrame(frame);

  // Compact state for browser smoke checks (100% backward compatible + extended fields)
  window.dogState = () => ({
    coat,
    happiness: Math.round(happiness),
    pressed: pointer.down,
    touching: pointer.inside,
    webgl: !!surface.gl,
    muted,
    deformation: Math.hypot(physics.x, physics.y),
    pressure: physics.press,
    photoReady: !!activePhoto,
    breed: palettes[coat].breed,
    head: activePhoto?.head,
    nose: activePhoto?.nose,
    breeds: Object.keys(palettes).length,
    tail: { ...tailMotion },
    tool: activeTool,
    scene: activeScene,
    zone: activeZone,
    soundscape: activeSoundscape,
    stampsUnlocked: Object.keys(journal.stamps).length
  });
})();

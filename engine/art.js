/* 剧照索引。列依次为文件、题名、登场人、竖幅的环境底片。 */
(() => {
  const cast={
    d:['Diana','22','建筑系学生','d_pearl','白礁饭店最后一张歌迷入场券，落在了一位建筑系学生手里。她熟悉偶像每一段换气，也认得大堂里的那道裂缝。','我有两份东西想请她签。一份是唱片。'],
    j:['Jill','26','歌手','j_star','四年前的一段水下演出让她一夜成名。今晚，她要回到已经停业的剧场，唱一首再也没在台上唱过的歌。','听众会原谅走调。有些事只有我自己知道。'],
    h:['Harley Quinn','28','不速之客','h_queen','没有登记姓名，也不用人给她指路。她的脚步很轻，身后那支红白菱格球棒却故意一路拖着响。','我出生过两次。第二次，名字是我自己挑的。'],
    v:['Vera','32','制作人 · 饭店主人','v_ruby','她把散落在四座城市的人请到岛上。明天早上，这家饭店就要连同所有的机关一起交给买主。','房子会老，故事不会。'],
    i:['Iris','22','钢琴手 · 四年前','i_moon','一枚银色新月发夹，一卷没有署名的录音带。她写下的旋律飘过了整片海。','我有个心愿。我要坐到台下，听别人弹我的曲子。'],
    m:['Mina','25','前台领班','m_desk','她是最后一个还会用那台老式总机的人。电话接通之前，她有一秒钟决定谁能听到谁。','我们前台有条规矩，先听完，再问房号。'],
    n:['Noel','29','救援潜水员','n_rescue','灯塔和饭店之间有一条石堤。大风里他走过上千次，闭着眼也知道哪块石头会松动。','你掉下去，我就下去。其他的事上岸再谈。']
  };
  const manifest=`
cover 群星与怒潮 hdj
d_pearl 珍珠花 d lobby
d_all 赴约者 d lobby
d_phone 前台的来电 d lobby
d_breath 屏住呼吸 d theatre
d_steel 未干的眼泪 d hall
d_code 验证 d theatre
d_maps 图纸的背面 d
d_glass 门下两指 d
d_flee 跑过第三盏灯 d
d_valve 水位以南 d
d_proof 穿过纸带的光 d
d_dawn 掌心的花 d
d_future 她的第一座饭店 d
d_wait 为她亮起的灯 d
d_note 灯下的一页 d
d_radio 交给我吧 d
d_pier 海蓝的雨衣 d
d_hearing 替他作证 d
d_desk 还有一盏长明灯 d
j_star 台前 j theatre
j_all 她走上舞台 j theatre
j_secret 悄悄话 j dressing
j_fear 电梯门之间 j hall
j_wet 海雾入眼 j pier
j_grief 一步之隔 j theatre
j_sing 往日之歌 j
j_tape 录音棚里 j
j_piano 四年前的晴天 j
j_rebel 合同的下半页 j
j_radio 短波 j
j_dawn 披一身晨光 j
j_future 只卖十二张票 j
j_silence 先别说话 j
j_cable 掌中有电 j
j_wave 离开避风港 j
j_glass 万一有人看见 j
j_press 允许提问 j
h_queen 黑心皇后 h dressing
h_smile 灯下浅笑 h dressing
h_profile 霓虹侧影 h hall
h_wind 风过长廊 h hall
h_lounge 沙发扶手 h dressing
h_swing 挥棒 h
h_study 发梢 h dressing
h_vinyl 唱片里的午后 h studio
h_curtain 闭上眼睛 h theatre
h_letter 桌前的凝视 h studio
h_chair 夹在书里 h dressing
h_alley 雨夜的街道 h island
h_all 私人休息室 h dressing
h_listen 另一端 h dressing
h_fury 一滴雨 h pier
h_before 未署名的替身 h dressing
h_watch 把时间交给我 h theatre
h_sun 在风里闭眼 h sunrise
h_future 返航 h
h_rest 堤岸的遗物 h sunrise
h_clock 第四十七秒 h theatre
h_walk 握住门把的时候 h
h_rope 来自岸上的绳索 h
h_interview 重新录一份口供
h_wall 灯塔之下 h
e_room 等待开场
h_tank 玻璃另一侧 h
h_mark 第一颗黑心 h
h_birth 第一次叫自己的名字 h
h_knock 船壳上的回音 h
h_truth 谁来解开红丝带 h
h_strike 破碎 h
dj_sign 给我的歌迷 dj
dj_door 链条的另一边 dj
dj_hide 幕布之下 dj
dj_care 不要一个人听 dj
dj_run 奔向灯塔 dj
dj_last 一年以后的信 dj
hd_look 近在咫尺 hd
hd_lift 别松手 hd
hj_mirror 镜中私语 hj
hj_pact 无声的和解 hj
hdj_hunt 上行的电梯 dj
hdj_stage 重回舞台 hdj
hdj_dawn 潮水退去之时 hdj
hd_plan 你来问我 hd
hdj_lobby 左右耳 hdj
dj_tower 岸台请回答 dj
dj_blanket 暖和了没有 dj
hj_rain 风里的一小块干地 hj
hj_kitchen 第二份炸鱼 hj
hdj_boat 出海的日子 hdj
v_ruby 红宝石 v lobby
v_bed 床上的电话 v
wet 反锁的客房 v
ruby 一寸 v
vj_argue 买卖 vj
vm_lobby 交接 vm
i_moon 月亮在发间 i studio
hi_smile 船上的夏天 hi
hi_pact 我们的暗号 hi
ij_piano 合作的下午 ij
ni_pier 两个人的海堤 ni
i_release 最后一扇闸 i
i_ghost 尘埃中的故人 i
i_harbor 藏在背后的花 i
n_rescue 救援者 n island
n_key 第二把钥匙 n
n_wait 秒针停在哪里 n
n_water 海的重量 n
n_tower 播放之前 n
n_hearing 勋章归还 n
hn_rescue 靠岸 hn
hn_pier 塔下的选择 hn
m_desk 值班的人 m lobby
m_wire 总机有耳 m
m_trap 积水的房间 m
m_safe 漏接来电 m
stage_cam 一位观众
paper 两轮月
flood 经过后门的浪
rescue 救援到达
evidence 请再讲一次
lift 天降的床
mirror 另一面
monitor 没有亮起的灯
baggage 请勿倒放
green 通往第三层
steps 铁楼梯
distress 远处的绿光
keys 桌上的演奏厅
d_wish 第一次心动 d d_desk
d_laugh 曾经的笑声 d d_desk
d_music 听她吸气 d d_desk
d_home 未寄出的信 d d_desk
d_key 捏在指尖的钥匙 d suite
d_whisper 听墙 d hall
d_window 去海边的车 d island
d_aqua 透明的海 d theatre
j_light 早安，在吗 j dressing
j_voice 原唱 j studio
j_ink 钢琴旁 j studio
j_monitor 监听 j studio
j_song 第一场的灯火 j theatre
j_book 录音的序页 j studio
j_seat 观众席 j theatre
j_dark 暗下去的屏幕 j studio
j_ear 听见了 j theatre
j_door 推门之前 j hall
j_mail 那一封信 j studio
j_record 胶片上的灰尘 j studio
j_counter 桌上的铃 j lobby
j_call 来电 j dressing
j_lift 那道缝隙 j hall
j_up 楼梯的来处 j hall
h_open 她推开暗门 h dressing
h_mail 红色封蜡 h dressing
h_caller 你猜我是谁 h dressing
h_soda 樱桃的味道 h kitchen
h_bay 另一个早晨 h sunrise
h_camera 旧相机的新主人 h dressing
h_mic 不合调的声音 h theatre
h_key 房间的钥匙 h lobby
h_lift 升降梯里的人 h hall
h_stairs 下一层 h hall
h_film 底片背面 h studio
h_sky 有点困了 h sunrise
hj_offer 镜子里藏了谁 hj
hj_encore 你唱第二段 hj
hj_seats 曾经的票根 hj
hj_tape 被抹去的音轨 hj
hj_street 走廊以外 hj
d_guest 踮脚的客人 d lobby
d_peek 有人在那儿 d hall
d_stairs 回旋而上 d hall
d_paper 纸背的答案 d studio
d_ask 不肯让步 d hall
d_soaked 观察窗 d pump
m_close 她在犹豫 m lobby
m_sign 晚上好 m lobby
m_work 有一页记录 m
v_close 她曾经的笑 v theatre
v_desk 最后一笔交易 v
n_storm 风里那句话 n pier
dj_trapped 即将开门 dj
dj_studio 两个人追听的声音 dj
dj_pump 有我在呢 dj
j_console 监听台 j studio
j_confess 喝一杯水的时间 j
d_headset 你听见了吗 d studio
dj_map 第二张地图 dj
dj_argument 三十秒的争吵 dj
j_receiver 值守，请回答 j pump
j_ring 手里的铜环 j
d_wire 够到那束红线 d
d_foyer 一张薄蓝纸 d lobby
m_phone 听见我了吗 m
hi_photo 显影的时候 hi
i_propose 关于五月 i pier
h_contract 我要留下名字 h
hi_joke 报纸折的王冠 hi
h_stage 水上明月 h
i_signal 她站了起来 i
i_crown 歪了的王冠 i
fallen 空椅子
red_lens 替谁看着我
h_shh 玻璃另一边的她 h
h_pup 第一位乘客 h sunrise
h_crown 今天谁是船长 h
h_debut 第一次掌声 h
h_balcony 空场谢幕 h
hd_chase 脚步要追上了 hd
hdj_hide 帷幕后 hdj
h_after 水与火 h
kitchen 多出的琴键
boat 橘色的船
island 白礁饭店
lobby 不再接客
hall 直到走廊尽头
chain 一道防盗链
suite 三〇七
theatre 沉睡王后
dressing 后台
studio 监听室
tape 留下来的声音
shaft 俯瞰竖井
pump 手轮
pool 地下海
switchboard 最后一盏分机灯
tower 短波室
pier 暴风栈桥
sunrise 礁石露出海面
`;
  const images={};
  for(const item of manifest.trim().split('\n')){
    const [id,title,people='',bg]=item.trim().split(/\s+/);
    images[id]={id,title,people,bg,portrait:!!bg};
  }
  // 竖幅摄影保持原始画幅，不裁切头顶和鞋尖。场景依据位置补全两侧。
  function backdrop(node,id){
    const map=[
      [/灯塔|无线电|短波|塔顶/,'tower'],[/栈桥|海堤|防波|码头|堤岸/,'pier'],
      [/前台|大堂|大厅/,'lobby'],[/房外|廊|门口|电梯/,'hall'],[/307|三〇七|客房|套房/,'suite'],
      [/竖井|升降/,'shaft'],[/泳池|浴池/,'pool'],[/泵|水闸|阀/,'pump'],
      [/录音|监听|棚/,'studio'],[/总机|配线/,'switchboard'],[/梳妆|化妆|休息室/,'dressing'],
      [/剧|台|柜|布景|观众|幕/,'theatre'],[/公路|礁岛/,'island']
    ];
    if(['h_sun','h_rest'].includes(id))return 'sunrise';
    if(['h_before','i_moon'].includes(id))return images[id].bg;
    return map.find(([re])=>re.test(node.place))?.[1]||images[id]?.bg||'island';
  }
  globalThis.ART={cast,images,backdrop};
})();

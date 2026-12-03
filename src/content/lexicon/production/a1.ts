import type { VocabularyBatch } from './batch.ts'

export const a1: VocabularyBatch = {
  level: 'A1',
  recordedAt: '2026-12-02T14:29:10.958Z',
  references: [
    {
      title: 'Goethe-Institut · Start Deutsch 1, Wortliste',
      url: 'https://www.goethe.de/pro/relaunch/prf/en/A1_SD1_Wortliste_02.pdf',
      note: '日常交际主题、词群和词头的分级参照。例句、搭配和中文内容独立编写。',
    },
  ],
  words: `
0301|hallo|greetings|int|你好；嗨|常用于见面或接电话，语气轻松。|Hallo zusammen!~大家好！|Hallo, Nora!~嗨，诺拉！|Hallo zusammen, ich bin neu im Kurs.~大家好，我是这个班的新同学。|main-clause-v2
0302|danke|greetings|int|谢谢|可以独立成句。对提议说 Nein, danke 表示礼貌拒绝。|Danke schön!~非常感谢！|Danke, Mia!~谢谢你，米娅！|Nein, danke. Ich habe schon einen Kaffee.~不用了，谢谢。我已经有一杯咖啡了。|sentence-negation
0303|bitte|greetings|part|请；不客气|在请求中表示礼貌，也可回应 Danke。|Bitte warten.~请等一下。|Ein Wasser, bitte.~请给我一杯水。|Kannst du bitte das Fenster öffnen?~你能打开一下窗户吗？|sentence-bracket
0304|tschüss|greetings|int|再见；拜拜|多用于日常道别。|Tschüss, bis morgen!~再见，明天见！|Tschüss, Lea!~再见，莱娅！|Tschüss, wir sehen uns am Montag!~再见，我们周一见！|present-time-reference
0305|ja|greetings|part|是；好|常用于回答肯定式是非问句，也可表示同意。|ja, gern~好啊，乐意|Ja, ich komme.~好，我来。|Ja, ich kann dich um acht abholen.~好，我八点可以来接你。|sentence-bracket
0306|nein|greetings|part|不；不是|可独立回答是非问句。|nein, danke~不用了，谢谢|Nein, heute nicht.~不，今天不行。|Nein, ich komme erst morgen zurück.~不，我明天才回来。|sentence-bracket
0307|nicht|greetings|part|不；没有|用来否定动词、形容词和句子成分，位置随否定范围变化。|nicht so schnell~别那么快|Das ist nicht teuer.~这个不贵。|Ich fahre heute nicht mit dem Auto, sondern mit dem Bus.~我今天不开车，而是坐公交。|sentence-negation
0308|kein|greetings|det|没有；并非一个|用在无冠词或带 ein 的名词短语中。常见形式有 kein、keine、keinen。|keine Zeit haben~没有时间|Ich habe kein Fahrrad.~我没有自行车。|Heute kaufen wir kein Brot, aber wir brauchen Milch.~我们今天不买面包，不过需要牛奶。|articles-indefinite
0309|ein|greetings|det|一；一个（不定冠词）|阴性第一格用 eine，阳性第四格用 einen。|ein Glas Wasser~一杯水|Das ist ein Buch.~这是一本书。|Ich suche einen Stuhl für mein Zimmer.~我在找一把放在自己房间里的椅子。|articles-indefinite,noun-accusative
0310|der|greetings|det|定冠词（阳性第一格）|第一格阳性 der、阴性 die、中性 das、复数 die。阳性第四格改用 den。|der nächste Bus~下一班公交|Der Bus kommt.~公交车来了。|Ich nehme heute den Bus zur Schule.~我今天坐公交去学校。|noun-gender,noun-accusative
0311|ich|greetings|pro|我|主格 ich，第四格 mich，第三格 mir。|ich heiße …~我叫……|Ich heiße Lina.~我叫莉娜。|Heute gehe ich nach der Schule zu Oma.~今天放学后我要去外婆家。|pronoun-subject,main-clause-v2
0312|du|greetings|pro|你（熟人用法）|主格 du，第四格 dich，第三格 dir。|Woher kommst du?~你来自哪里？|Du bist früh da.~你来得早。|Hast du morgen Zeit für einen Kaffee?~你明天有空喝杯咖啡吗？|pronoun-subject,direct-questions
0313|er|greetings|pro|他；它（替代阳性名词）|主格 er，第四格 ihn，第三格 ihm。|er ist da~他在这儿|Er wohnt hier.~他住在这里。|Mein Bruder ist da. Später fährt er nach Hause.~我哥哥在这儿。他晚些时候回家。|pronoun-subject,main-clause-v2
0314|sie|greetings|pro|她；他们／她们；您（Sie）|她用单数动词，他们用复数动词。敬称 Sie 大写并用复数形式。|Wie heißen Sie?~您叫什么名字？|Sie wohnt nebenan.~她住在隔壁。|Kommen Sie morgen auch zum Kurs?~您明天也来上课吗？|pronoun-subject,direct-questions
0315|es|greetings|pro|它；无人称句的主语|可回指中性事物，也用于天气等无人称表达。|es regnet~下雨了|Es ist kalt.~天气很冷。|Im Zimmer ist es warm, aber draußen ist es kalt.~屋里很暖和，不过外面冷。|pronoun-subject,main-clause-v2
0316|wir|greetings|pro|我们|主格 wir，第四格和第三格均为 uns。|wir sind …~我们是……|Wir sind zu Hause.~我们在家。|Am Freitag kochen wir zusammen für die ganze Familie.~周五我们一起给全家做饭。|pronoun-subject,main-clause-v2
0317|ihr|greetings|pro|你们（熟人用法）|作第二人称复数主语时第四格与第三格为 euch。|habt ihr …?~你们有……吗？|Ihr seid früh da.~你们到得很早。|Wollt ihr nach dem Kurs noch etwas essen?~你们下课后还想吃点东西吗？|pronoun-subject,sentence-bracket
0318|mein|family|det|我的|如 mein Bruder、meine Schwester、meinen Bruder。|meine Familie~我的家人|Das ist mein Vater.~这是我父亲。|Heute besuche ich meine Großeltern.~今天我去看望爷爷奶奶。|possessive
0319|dein|family|det|你的（熟人用法）|用于熟人单数，词尾同 mein。|dein Zimmer~你的房间|Ist das dein Fahrrad?~这是你的自行车吗？|Kann ich morgen deinen Schlüssel mitbringen?~我明天可以把你的钥匙带来吗？|possessive,noun-accusative
0320|unser|family|det|我们的|如 unser Haus、unsere Stadt、unseren Garten。|unsere Wohnung~我们的住处|Unser Haus ist klein.~我们的房子小。|Am Samstag kommen unsere Freunde zum Essen.~星期六我们的朋友来吃饭。|possessive,main-clause-v2
0321|man|greetings|pro|人们；一般来说|泛指人，后接第三人称单数动词。|Wie sagt man …?~……怎么说？|Hier kann man parken.~这里可以停车。|Wie kommt man von hier zum Bahnhof?~从这里怎么去火车站？|direct-questions,pronoun-indefinite
0322|wer|greetings|pro|谁|问主语用 wer，问第四格用 wen，问第三格用 wem。|wer ist da?~谁在那儿？|Wer kommt heute?~今天谁来？|Wer möchte morgen mit uns einkaufen?~明天谁想和我们一起买东西？|direct-questions,modal-basics
0323|was|greetings|pro|什么|可询问事物或动作，如 Was ist das? 和 Was machst du?。|was bedeutet …?~……是什么意思？|Was ist das?~这是什么？|Was möchtest du heute Abend essen?~你今晚想吃什么？|direct-questions,sentence-bracket
0324|wie|greetings|adv|怎么；怎样；多么|也能与 alt、groß、viel 等一起构成疑问短语。|wie viel~多少|Wie geht es dir?~你好吗？|Wie lange dauert die Fahrt zum Flughafen?~到机场的车程要多久？|direct-questions
0325|wo|city|adv|在哪里|询问位置。|wo genau?~具体在哪儿？|Wo ist die Bank?~银行在哪儿？|Wo können wir hier Fahrräder kaufen?~这附近哪里可以买自行车？|direct-questions,sentence-bracket
0326|wohin|city|adv|去哪里；到哪里|询问动作的目的地。|wohin fahren~开往哪里|Wohin gehst du?~你去哪里？|Wohin fährt der Bus nach neun Uhr?~九点以后这趟公交开往哪儿？|direct-questions,preposition-time
0327|woher|city|adv|从哪里|询问来处或来源。|woher kommen~从哪里来|Woher kommt ihr?~你们从哪儿来？|Woher kommt das Brot in diesem Laden?~这家店的面包是从哪里来的？|direct-questions
0328|wann|time|adv|什么时候|询问时点。wie lange 用来问多久。|seit wann~从何时起|Wann beginnt der Kurs?~课什么时候开始？|Wann musst du morgen am Bahnhof sein?~你明天几点得在火车站？|direct-questions,sentence-bracket
0329|warum|greetings|adv|为什么|疑问词在句首，变位动词紧接其后。|warum nicht?~为什么不呢？|Warum lachst du?~你为什么笑？|Warum fährt der Zug heute so spät ab?~火车今天为什么开得这么晚？|direct-questions,sentence-bracket
0330|hier|city|adv|这里|可单用，也常与 von、bis 等构成位置搭配。|von hier~从这里|Ich warte hier.~我在这里等。|Hier kannst du die Fahrkarte am Automaten kaufen.~你可以在这里的自动售票机上买票。|main-clause-v2,sentence-bracket
0331|dort|city|adv|那里|指离说话者较远的位置。|dort drüben~在那边|Die Post ist dort.~邮局在那儿。|Dort neben der Schule kann man gut parken.~在那边学校旁停车很方便。|main-clause-v2
0332|da|city|adv|那儿；在场|口语中常用，也可表示某人在现场，如 sie ist da。|wieder da sein~回来了|Anna ist da.~安娜到了。|Ich bin um sechs wieder da.~我六点回来。|preposition-time
0333|immer|time|adv|总是；一直|表示习惯或持续，常放在变位动词后。|wie immer~和往常一样|Er kommt immer früh.~他总是来得早。|Nach dem Essen gehen wir immer spazieren.~饭后我们总会去散步。|main-clause-v2
0334|oft|time|adv|经常|表示动作发生得较频繁。|nicht so oft~没那么经常|Wir sehen uns oft.~我们经常见面。|Am Wochenende koche ich oft mit meiner Schwester.~周末我常和姐姐一起做饭。|main-clause-v2
0335|nie|time|adv|从不|表示频率为零，通常无需再配 nicht。|fast nie~几乎从不|Ich trinke nie Kaffee.~我从不喝咖啡。|Am Montag fährt sie nie mit dem Auto zur Arbeit.~她周一从不开车上班。|main-clause-v2
0336|bald|time|adv|不久；很快|常与现在时一起表达近将来。|bis bald~回头见|Der Bus kommt bald.~公交车很快到。|Bald wohnen wir näher am Bahnhof.~过不了多久，我们就会住得离车站更近。|present-time-reference,main-clause-v2
0337|gestern|time|adv|昨天|表示说话日前一天。|seit gestern~从昨天起|Gestern war ich krank.~我昨天病了。|Gestern hatte der Laden schon um sechs zu.~昨天那家店六点就关门了。|main-clause-v2,past-high-frequency
0338|schon|time|adv|已经|常表示比预期早或动作已经发生。|schon fertig~已经完成|Ich bin schon da.~我已经到了。|Der erste Bus fährt schon um fünf Uhr.~首班公交五点就发车了。|preposition-time
0339|noch|time|adv|还；仍；再|表示状态继续，也可表示追加，如 noch ein Glas。|noch ein Glas~再来一杯|Ich bin noch im Büro.~我还在办公室。|Brauchst du noch einen Stuhl für die Küche?~你厨房还需要一把椅子吗？|direct-questions,noun-accusative
0341|zusammen|greetings|adv|一起；合在一起|常表示多人共同做事。|zusammen essen~一起吃饭|Wir lernen zusammen.~我们一起学习。|Wollen wir morgen zusammen in den Park gehen?~我们明天一起去公园好吗？|direct-questions,sentence-bracket
0342|allein|greetings|adv|独自；单独|常作方式状语，表示没有同伴。|allein wohnen~独自居住|Mia kommt allein.~米娅一个人来。|Heute muss ich allein mit dem Hund raus.~今天我得自己出去遛狗。|main-clause-v2,sentence-bracket
0343|auch|greetings|adv|也；同样|通常靠近所补充的人、物或动作。|ich auch~我也一样|Ich komme auch.~我也来。|Meine Schwester möchte am Samstag auch mitkommen.~我姐姐周六也想一起来。|sentence-bracket
0344|sehr|greetings|adv|很；非常|常置于形容词或副词前表示程度。|sehr gut~很好|Der Tee ist sehr heiß.~茶很烫。|Das neue Café am Bahnhof ist sehr klein, aber schön.~车站旁的新咖啡馆很小，不过很漂亮。|adjective-predicative,coordinators
0345|nur|greetings|adv|只；仅仅|放在受限制的成分附近。|nur heute~仅限今天|Ich brauche nur Wasser.~我只要水。|Heute hat der Laden nur bis zwölf Uhr geöffnet.~今天这家店只开到十二点。|main-clause-v2,preposition-time
0346|vielleicht|greetings|adv|也许；可能|表示没有把握，句首时后接变位动词。|vielleicht morgen~也许明天|Vielleicht regnet es.~也许会下雨。|Vielleicht können wir nach der Arbeit zusammen kochen.~也许下班后我们可以一起做饭。|main-clause-v2,sentence-bracket
0347|dann|time|adv|然后；那时|常提示下一步，位于句首时变位动词在第二位。|bis dann~到时候见|Dann gehen wir.~然后我们就走。|Zuerst kaufe ich Brot, dann hole ich Mia ab.~我先买面包，然后去接米娅。|main-clause-v2,sentence-bracket
0350|gleich|time|adv|马上；一会儿|本义项指不久后的时间。|bis gleich~一会儿见|Ich komme gleich.~我马上来。|Der Kurs fängt gleich an. Setz dich bitte.~课马上开始，请坐。|sentence-bracket
0351|aber|greetings|con:coordinating|但是；不过|可连接并列句，后一句保持主句语序。|klein, aber fein~小巧但精致|Das Zimmer ist klein, aber hell.~房间小，但很明亮。|Ich komme gern, aber heute muss ich länger arbeiten.~我很愿意来，不过今天得多工作一会儿。|sentence-bracket,main-clause-v2
0352|oder|greetings|con:coordinating|或者；还是|连接可选择的两项或两个句子。|Tee oder Kaffee?~茶还是咖啡？|Möchtest du Tee oder Wasser?~你想喝茶还是喝水？|Wir können laufen oder wir nehmen den Bus.~我们可以走过去，也可以坐公交。|direct-questions
0353|denn|greetings|con:coordinating|因为（并列连词）|连接原因主句，后句保留主句语序。|denn ich muss …~因为我得……|Ich bleibe hier, denn es regnet.~我待在这里，因为在下雨。|Wir gehen zu Fuß, denn heute fährt kein Bus.~我们走过去，因为今天没有公交。|main-clause-v2
0354|doch|greetings|part|不，事实相反；其实|独立回答带否定的问句时反驳其否定。|Doch, natürlich!~当然会啊！|Du kommst nicht? – Doch!~你不来吗？——我来啊！|Du hast keine Zeit? – Doch, ich bin ab fünf frei.~你没有时间吗？——有啊，我五点以后有空。|sentence-negation,preposition-time
0355|für|greetings|prep:a|为；给；用于|后接第四格。|für dich~给你|Das ist für dich.~这是给你的。|Ich kaufe einen Kuchen für meine Mutter.~我买个蛋糕给我妈妈。|preposition-acc
0356|ohne|food|prep:a|没有；不带；不用|后接第四格。|ohne Zucker~不加糖|Einen Tee ohne Zucker, bitte.~请来一杯不加糖的茶。|Ohne meinen Schlüssel komme ich nicht ins Haus.~没有我的钥匙，我就进不了家门。|preposition-acc,main-clause-v2
0357|durch|city|prep:a|穿过；经过|后接第四格。|durch den Park~穿过公园|Wir gehen durch den Park.~我们穿过公园。|Geh zuerst durch das Tor und dann nach links.~先穿过大门，然后往左。|preposition-acc
0358|bei|city|prep:d|在……处；在……身边|后接第三格。bei dem 常缩成 beim。|beim Arzt~在看医生|Ich bin bei meiner Oma.~我在奶奶家。|Heute bleibt Lea bei ihrer Freundin zu Hause.~今天莱娅待在她朋友家。|main-clause-v2,preposition-dat
0359|von|city|prep:d|从；由；……的|后接第三格。von dem 常缩成 vom。|vom Bahnhof~从火车站|Ich komme vom Bahnhof.~我从火车站过来。|Der Bus fährt von der Schule bis zum Markt.~公交车从学校开到市场。|preposition-place,preposition-dat
0360|zu|city|prep:d|到……处；去|后接第三格。zu dem、zu der 常缩成 zum、zur。|zum Arzt gehen~去看医生|Ich gehe zum Arzt.~我去看医生。|Nach dem Frühstück gehe ich zu meiner Nachbarin.~早饭后我去女邻居那儿。|preposition-place,main-clause-v2
0361|nach|city|prep:d|去；在……之后|城市、无冠词国家或 Hause 常用 nach 表方向。表时间时接第三格。|nach Hause~回家|Wir fahren nach Köln.~我们去科隆。|Nach dem Essen fährt Nina nach Hause.~饭后妮娜回家。|preposition-place,main-clause-v2
0362|um|time|prep:a|在（某时）；围绕|用于整点时刻，如 um sieben Uhr；表围绕时接第四格。|um sieben Uhr~七点|Der Kurs beginnt um neun Uhr.~九点开始上课。|Um acht Uhr treffe ich dich am Bahnhof.~八点钟我在车站见你。|preposition-time,main-clause-v2
0363|bis|time|prep:a|到……为止|常与无冠词的时间词连用。带冠词的地点通常说 bis zu。|bis morgen~到明天；明天见|Ich arbeite bis sechs.~我工作到六点。|Wir fahren mit dem Bus bis zur Schule.~我们坐公交一直到学校。|preposition-time,preposition-place
0364|seit|time|prep:d|自……以来|后接第三格，说明持续到现在。|seit einem Monat~一个月以来|Ich wohne seit Mai hier.~我从五月起住在这里。|Seit zwei Wochen lernt sie jeden Abend Deutsch.~两周以来，她每天晚上都学德语。|main-clause-v2,preposition-duration
0365|vor|time|prep:d:a|在……之前；在……前面|时间义用第三格。地点义问位置用第三格，问目的地方向用第四格。|vor dem Essen~饭前|Ich bin vor zehn Minuten gekommen.~我十分钟前到的。|Vor dem Essen räumen wir den Tisch frei.~吃饭前我们会把桌面清空。|preposition-time,main-clause-v2
0366|auf|city|prep:d:a|在……上；到……上|地点用第三格，目的地方向用第四格。|auf dem Tisch~在桌上|Das Buch liegt auf dem Tisch.~书在桌上。|Leg die Schlüssel bitte auf den Tisch.~请把钥匙放到桌上。|two-way-prepositions
0367|unter|home|prep:d:a|在……下面；到……下面|地点用第三格，目的地方向用第四格。|unter dem Bett~在床下|Der Ball liegt unter dem Bett.~球在床下面。|Das Kind legt seine Tasche unter den Stuhl.~孩子把包放到椅子下面。|two-way-prepositions,possessive
0368|über|home|prep:d:a|在……上方；到……上方；越过|位置用第三格，方向和跨越路径常用第四格。|über dem Sofa~在沙发上方|Das Foto hängt über dem Sofa.~照片挂在沙发上方。|Wir gehen über die Brücke und dann nach rechts.~我们过桥，然后往右走。|preposition-place
0369|zwischen|city|prep:d:a|在……之间；到……之间|位置用第三格，目标位置用第四格。|zwischen den Häusern~在房屋之间|Das Auto steht zwischen zwei Bäumen.~车停在两棵树之间。|Stell die Lampe bitte zwischen das Bett und den Schrank.~请把灯放到床和柜子之间。|two-way-prepositions
0370|neben|home|prep:d:a|在……旁边；到……旁边|位置用第三格，目标位置用第四格。|neben dem Fenster~在窗旁|Der Tisch steht neben dem Fenster.~桌子在窗旁。|Wir stellen das Bett neben die Tür.~我们把床放到门旁。|two-way-prepositions
0371|ab|time|prep:d|从……起|常用于时间起点，如 ab morgen、ab nächster Woche。|ab morgen~从明天起|Ab morgen arbeite ich wieder.~从明天起我又开始上班。|Ab nächster Woche ist der Laden länger offen.~从下周起，这家店的营业时间更长。|preposition-time,main-clause-v2
0372|an|city|prep:d:a|在……边；到……旁；在（某天）|地点义按位置和目的地选格。an dem 可缩为 am。|am Montag~星期一|Wir warten an der Tür.~我们在门边等。|Häng das Bild bitte an die Wand.~请把这幅画挂到墙上。|two-way-prepositions
0373|gegen|time|prep:a|对；朝；大约（时间）|后接第四格。时间表达中表示约略时点。|gegen acht Uhr~大约八点|Ich komme gegen acht.~我八点左右来。|Gegen Mittag fährt hier nur ein Bus.~中午前后，这里只有一班公交。|preposition-time,main-clause-v2
0375|Post|city|n:die:-|邮局；邮件|常用 zur Post gehen 指去邮局。邮件总称通常用单数。|zur Post gehen~去邮局|Die Post ist heute offen.~邮局今天开门。|Kannst du nach der Arbeit noch zur Post gehen?~你下班后还能去一趟邮局吗？|preposition-place,sentence-bracket
0376|Brief|life|n:der:Briefe|信；书信||einen Brief schreiben~写信|Der Brief ist für dich.~这封信是给你的。|Morgen schreibe ich meiner Tante einen Brief.~明天我给姨妈写封信。|noun-dative,main-clause-v2
0377|Briefmarke|life|n:die:Briefmarken|邮票||eine Briefmarke kaufen~买一张邮票|Ich brauche eine Briefmarke.~我需要一张邮票。|Wo kann ich Briefmarken für diese Karten kaufen?~我可以在哪儿买寄这些卡片用的邮票？|direct-questions,sentence-bracket
0378|Karte|city|n:die:Karten|卡片；票；地图|按搭配可指卡片、票或地图。|mit Karte zahlen~刷卡付款|Bitte eine Karte für den Film.~请给我一张电影票。|Kann ich die Karte am Eingang abholen?~我可以在入口取票吗？|sentence-bracket,preposition-place
0379|Büro|life|n:das:Büros|办公室||im Büro arbeiten~在办公室工作|Mein Büro ist klein.~我的办公室很小。|Heute arbeite ich erst ab zehn im Büro.~我今天十点才到办公室工作。|main-clause-v2,preposition-time
0380|Firma|life|n:die:Firmen|公司||bei einer Firma arbeiten~在一家公司工作|Die Firma ist in Berlin.~这家公司在柏林。|Mein Bruder arbeitet jetzt bei einer kleinen Firma.~我哥哥现在在一家小公司工作。|preposition-dat,adjective-endings
0381|Kollege|life|n:der:Kollegen|男同事|阳性弱变化，单数宾格与与格用 Kollegen。|ein netter Kollege~一位友善的男同事|Mein Kollege heißt Ali.~我的同事叫阿里。|Ich frage meinen Kollegen nach der Adresse.~我问我的同事地址。|noun-weak,noun-accusative
0382|Chefin|life|n:die:Chefinnen|女上司；女主管||mit der Chefin sprechen~和女上司谈话|Meine Chefin ist heute da.~我的主管今天在。|Am Montag spreche ich mit meiner Chefin über den Urlaub.~周一我跟主管谈休假的事。|preposition-dat,main-clause-v2
0383|Chef|life|n:der:Chefs|男上司；男主管||den Chef fragen~问主管|Der Chef ist im Büro.~主管在办公室。|Du kannst deinen Chef nach dem freien Tag fragen.~你可以问问主管哪天能休息。|noun-accusative,sentence-bracket
0384|Kurs|life|n:der:Kurse|课程；培训班||einen Kurs besuchen~上课|Der Kurs beginnt um acht.~课程八点开始。|Nach dem Kurs kann ich mit dir zum Bahnhof gehen.~下课后我可以和你去火车站。|main-clause-v2,sentence-bracket
0385|Hausaufgabe|life|n:die:Hausaufgaben|家庭作业|在说做作业时很常用复数。|Hausaufgaben machen~做作业|Die Hausaufgabe ist leicht.~这项作业很简单。|Vor dem Abendessen mache ich meine Hausaufgaben.~晚饭前我做作业。|main-clause-v2,possessive
0386|Aufgabe|life|n:die:Aufgaben|题目；任务||eine Aufgabe lösen~解一道题|Die erste Aufgabe ist leicht.~第一题很简单。|Lies die Aufgabe zuerst und schreib dann die Antwort.~先读题，然后写答案。|noun-accusative
0387|Frage|life|n:die:Fragen|问题；提问||eine Frage stellen~提一个问题|Ich habe eine Frage.~我有一个问题。|Kann ich Ihnen noch eine Frage zum Kurs stellen?~我还能再问您一个和课程有关的问题吗？|sentence-bracket,noun-dative
0388|Antwort|life|n:die:Antworten|回答；答案||eine Antwort geben~给出回答|Die Antwort ist richtig.~答案是对的。|Schreib deine Antwort bitte auf ein Blatt Papier.~请把答案写在一张纸上。|two-way-prepositions,possessive
0389|Beispiel|life|n:das:Beispiele|例子||zum Beispiel~比如|Das ist ein Beispiel.~这是一个例子。|Kannst du noch ein Beispiel für dieses Wort geben?~你能再举一个这个单词的例子吗？|sentence-bracket,preposition-acc
0390|Information|life|n:die:Informationen|信息；情况说明||Informationen bekommen~获得信息|Hier gibt es Informationen.~这里有资料。|Am Eingang bekommen Sie Informationen über die Stadt.~您可以在入口处拿到这座城市的资料。|main-clause-v2,preposition-place
0391|Aufzug|home|n:der:Aufzüge|电梯||den Aufzug nehmen~坐电梯|Der Aufzug ist kaputt.~电梯坏了。|Nehmen Sie den Aufzug bis in den zweiten Stock.~请乘电梯到三层。|noun-accusative
0392|Stock|home|n:der:Stock|楼上楼层|复数 Stock 限定在数词表达里。碰到楼层标示时，erster Stock 通常指底层上一层。|im ersten Stock~在二层（底层上一层）|Wir wohnen im ersten Stock.~我们住在二层。|Das Büro im zweiten Stock hat heute bis vier geöffnet.~三层的办公室今天开到四点。|preposition-place,preposition-time
0394|Eingang|city|n:der:Eingänge|入口||am Eingang warten~在入口等|Der Eingang ist links.~入口在左边。|Wir warten um halb sieben am Eingang auf euch.~我们六点半在入口等你们。|preposition-time,sentence-bracket
0395|Ausgang|city|n:der:Ausgänge|出口||zum Ausgang gehen~走向出口|Der Ausgang ist dort.~出口在那边。|Gehen Sie bitte durch die Tür rechts zum Ausgang.~请从右边那扇门走向出口。|preposition-acc,preposition-place
0397|Geschäft|city|n:das:Geschäfte|商店；店铺||ein Geschäft öffnen~开店|Das Geschäft ist geschlossen.~商店关门了。|Das kleine Geschäft neben der Bank hat am Sonntag zu.~银行旁那家小店周日不开门。|adjective-endings,preposition-time
0398|Laden|city|n:der:Läden|商店；店铺||in den Laden gehen~进店|Der Laden ist noch offen.~商店还开着。|Im Laden an der Ecke kannst du auch frisches Brot kaufen.~拐角那家店也可以买到新鲜的面包。|sentence-bracket,main-clause-v2
0399|Café|food|n:das:Cafés|咖啡馆||ins Café gehen~去咖啡馆|Das Café ist neben der Post.~咖啡馆在邮局旁。|Nach dem Kurs treffen wir uns im Café am Markt.~下课后我们在市场旁的咖啡馆见面。|main-clause-v2,preposition-place
0400|Bäckerei|food|n:die:Bäckereien|面包店||in der Bäckerei~在面包店|Die Bäckerei ist schon offen.~面包店已经开门了。|Vor der Schule kaufe ich in der Bäckerei ein Brötchen.~上学前我在面包店买一个小面包。|main-clause-v2,preposition-place
0401|Arzt|life|n:der:Ärzte|男医生||zum Arzt gehen~去看医生|Der Arzt kommt gleich.~医生一会儿就来。|Mein Vater geht morgen früh zum Arzt, weil er krank ist.~我父亲病了，明早要去看医生。|preposition-place,subordinate-basics
0402|Ärztin|life|n:die:Ärztinnen|女医生||einen Termin bei der Ärztin haben~约了女医生看诊|Die Ärztin ist im Zimmer.~女医生在房间里。|Morgen hat meine Mutter einen Termin bei ihrer Ärztin.~明天妈妈约了她的医生看诊。|preposition-dat,possessive
0404|Hilfe|life|n:die:Hilfen|帮助；协助|一般说需要帮助时用无冠词单数。|Hilfe brauchen~需要帮助|Ich brauche Hilfe.~我需要帮助。|Vielen Dank für deine Hilfe beim Einkaufen.~多谢你帮忙买东西。|preposition-acc
0405|Rechnung|food|n:die:Rechnungen|账单；发票||die Rechnung bezahlen~付账|Die Rechnung, bitte.~请结账。|Können wir die Rechnung mit Karte bezahlen?~我们可以刷卡结账吗？|sentence-bracket,preposition-dat
0406|Preis|food|n:der:Preise|价格||nach dem Preis fragen~问价|Der Preis ist gut.~这个价格不错。|Frag bitte zuerst nach dem Preis für die beiden Karten.~请先问下这两张票的价格。|preposition-dat
0407|Kilo|food|n:das:Kilos|千克；公斤|带数词表示重量时常用单数 Kilo。|ein Kilo Tomaten~一公斤番茄|Ein Kilo Äpfel, bitte.~请给我一公斤苹果。|Für die Suppe brauche ich ein halbes Kilo Kartoffeln.~做汤我需要半公斤土豆。|preposition-acc,main-clause-v2
0408|Liter|food|n:der:Liter|升||einen Liter Milch~一升牛奶|Ich kaufe einen Liter Milch.~我买一升牛奶。|In die Flasche passt nur ein halber Liter Wasser.~这个瓶子只能装半升水。|main-clause-v2
0410|Salat|food|n:der:Salate|沙拉；生菜||einen Salat machen~做一份沙拉|Der Salat ist frisch.~沙拉很新鲜。|Für den Salat schneide ich zuerst die Tomaten.~做沙拉时我先切番茄。|preposition-acc,main-clause-v2
0412|Butter|food|n:die:-|黄油|作为食品总称时通常用单数。|Brot mit Butter~抹黄油的面包|Die Butter ist im Kühlschrank.~黄油在冰箱里。|Kannst du bitte die Butter aus dem Kühlschrank holen?~你能把黄油从冰箱里拿出来吗？|preposition-dat,sentence-bracket
0413|Öl|food|n:das:Öle|油；食用油|日常食用油常用单数，谈不同油种时可用复数。|Öl zum Braten~煎炒用油|Ich brauche Öl.~我需要油。|Für den Salat nehme ich nur ein bisschen Öl.~拌沙拉我只放一点油。|preposition-acc,main-clause-v2
0414|Salz|food|n:das:Salze|盐|表示食盐通常用单数；Salze 多指不同种类的盐。|ein bisschen Salz~一点盐|Wo ist das Salz?~盐在哪儿？|Gib bitte noch ein bisschen Salz in die Suppe.~请再往汤里加一点盐。|two-way-prepositions
0415|Kuchen|food|n:der:Kuchen|蛋糕；糕点||ein Stück Kuchen~一块蛋糕|Der Kuchen ist lecker.~蛋糕很好吃。|Für seinen Geburtstag backe ich einen großen Kuchen.~他过生日，我给他烤一个大蛋糕。|noun-accusative,adjective-endings
0418|Birne|food|n:die:Birnen|梨||reife Birnen~熟梨|Die Birne ist süß.~这个梨很甜。|Lege die Birnen bitte in die Schale auf dem Tisch.~请把梨放进桌上的碗里。|two-way-prepositions
0421|Hund|family|n:der:Hunde|狗||mit dem Hund spazieren gehen~遛狗|Der Hund schläft.~狗在睡觉。|Vor der Arbeit gehe ich mit unserem Hund spazieren.~上班前我带我们家的狗出去散步。|preposition-dat,main-clause-v2
0424|Bild|home|n:das:Bilder|图片；画||ein Bild malen~画一幅画|Das Bild hängt im Flur.~画挂在走廊里。|Das Kind malt ein Bild für seine Oma.~孩子给外婆画了一幅画。|preposition-acc,possessive
0425|Papier|life|n:das:Papiere|纸；文件|作材料名通常用单数。说一张纸可用 ein Blatt Papier。|ein Blatt Papier~一张纸|Ich brauche Papier.~我需要纸。|Kannst du mir ein Blatt Papier und einen Stift geben?~你可以给我一张纸和一支笔吗？|noun-dative,sentence-bracket
0427|Bleistift|life|n:der:Bleistifte|铅笔||mit Bleistift schreiben~用铅笔写|Ich brauche einen Bleistift.~我需要一支铅笔。|Kannst du mir für die Aufgabe einen Bleistift geben?~你能借我一支铅笔做这道题吗？|noun-dative,sentence-bracket
0428|Kugelschreiber|life|n:der:Kugelschreiber|圆珠笔||mit Kugelschreiber schreiben~用圆珠笔写|Der Kugelschreiber ist schwarz.~这支圆珠笔是黑色的。|Schreib deinen Namen bitte mit einem Kugelschreiber.~请用圆珠笔写你的名字。|preposition-dat,possessive
0430|Wort|life|n:das:Wörter|词；单词|Wörter 用于可数的字词。Worte 常指别人所说的话。|ein neues Wort~一个新词|Ich kenne das Wort.~我认识这个词。|Am Abend schreibe ich die neuen Wörter ins Heft.~晚上我把新词写进本子。|adjective-endings,main-clause-v2
0431|Abfahrt|city|n:die:Abfahrten|出发；发车||vor der Abfahrt~出发前|Die Abfahrt ist um acht.~八点发车。|Kurz vor der Abfahrt kaufen wir noch Wasser für die Fahrt.~发车前不久，我们又买了些水路上喝。|main-clause-v2
0432|Absender|life|n:der:Absender|寄件人；发件人||den Absender angeben~填写寄件人|Wer ist der Absender?~寄件人是谁？|Schreiben Sie den Absender bitte oben links auf den Umschlag.~请把寄件人写在信封左上角。|two-way-prepositions,noun-accusative
0433|Achtung|greetings|n:die:-|注意；当心|提示语 Achtung! 常单独使用。|Achtung, Stufe!~当心台阶！|Achtung, heiß!~小心烫！|Achtung, der Boden vor der Tür ist nass!~注意，门前地面是湿的！|adjective-predicative
0434|Alter|family|n:das:-|年龄||das Alter angeben~填写年龄|Name und Alter, bitte.~请填写姓名和年龄。|Auf dem Formular tragen Sie bitte auch Ihr Alter ein.~也请在表格上填上您的年龄。|sentence-bracket,possessive
0435|Angebot|food|n:das:Angebote|优惠；商品报价||im Angebot sein~在打折|Das Brot ist im Angebot.~面包正在打折。|Am Freitag gibt es im Laden ein Angebot für Familien.~星期五这家店有家庭优惠。|main-clause-v2,preposition-acc
0436|Anfang|time|n:der:Anfänge|开始；开头||am Anfang~起初；在开头|Der Anfang ist leicht.~开头很简单。|Am Anfang verstehe ich wenig, aber ich lerne jeden Tag.~起初我听懂的不多，不过我每天都学。|main-clause-v2,coordinators
0437|Anmeldung|life|n:die:Anmeldungen|报名；登记||die Anmeldung zum Kurs~课程报名|Die Anmeldung ist online.~在网上报名。|Für die Anmeldung zum Kurs brauchst du deine E-Mail-Adresse.~报名这门课需要你的邮箱地址。|main-clause-v2,preposition-acc
0438|Anruf|life|n:der:Anrufe|来电；电话||einen Anruf bekommen~接到电话|Danke für deinen Anruf.~谢谢你打来电话。|Ich kann deinen Anruf erst nach der Arbeit beantworten.~我下班后才能回你的电话。|sentence-bracket,possessive
0439|Ansage|city|n:die:Ansagen|广播通知；播报||eine Ansage hören~听广播通知|Die Ansage ist laut.~广播声很响。|Wegen der Ansage warten wir jetzt an einem anderen Gleis.~听了广播，我们现在到另一个站台等车。|adjective-endings,main-clause-v2
0440|Anschluss|city|n:der:Anschlüsse|接续班次；连接||den Anschluss erreichen~赶上接续班次|Wir haben Anschluss nach Bonn.~我们可以换乘去波恩的车。|Wenn der Bus pünktlich kommt, erreichen wir den Anschluss.~如果公交准点来，我们就能赶上换乘。|subordinate-condition-concession
0441|Anzeige|life|n:die:Anzeigen|广告；告示||eine Anzeige lesen~看广告|Ich lese die Anzeige.~我在看广告。|In der Zeitung finde ich eine Anzeige für eine kleine Wohnung.~我在报纸上找到一则小公寓的广告。|main-clause-v2,adjective-endings
0442|Apartment|home|n:das:Apartments|小型公寓；公寓套房||ein Apartment mieten~租一套公寓|Das Apartment ist frei.~这套公寓空着。|Für den Sommer mieten wir ein Apartment am Meer.~今年夏天我们租一套海边公寓。|main-clause-v2,preposition-acc
0443|Appetit|food|n:der:-|食欲；胃口||Guten Appetit!~祝你好胃口！|Ich habe keinen Appetit.~我没胃口。|Nach der langen Fahrt habe ich Appetit auf etwas Warmes.~坐了这么久的车，我想吃点热乎的东西。|main-clause-v2,adjective-nominalized
0444|Arbeitsplatz|life|n:der:Arbeitsplätze|工作地点；岗位||am Arbeitsplatz~在工作场所|Mein Arbeitsplatz ist groß.~我的工作空间很宽敞。|Bitte lassen Sie die Tasche an Ihrem Arbeitsplatz stehen.~请把包留在您的工位上。|preposition-dat,sentence-bracket
0445|Arm|life|n:der:Arme|手臂||den Arm heben~抬起手臂|Mein Arm tut weh.~我手臂疼。|Heb bitte beide Arme langsam nach oben.~请把双臂慢慢向上抬。|noun-plural,noun-accusative
0446|Auge|life|n:das:Augen|眼睛||blaue Augen~蓝眼睛|Mein Auge tut weh.~我一只眼睛疼。|Mach die Augen bitte kurz zu und warte einen Moment.~请闭一会儿眼睛，稍等片刻。|noun-plural,sentence-bracket
0447|Ausflug|hobbies|n:der:Ausflüge|短途游玩||einen Ausflug machen~去郊游|Wir machen einen Ausflug.~我们去郊游。|Am Sonntag machen wir mit der Klasse einen Ausflug in die Stadt.~星期天我们和全班一起去城里游玩。|main-clause-v2,preposition-dat
0448|Auskunft|city|n:die:Auskünfte|问讯；提供的信息||Auskunft geben~提供信息|Am Schalter gibt es Auskunft.~柜台可以问讯。|Können Sie mir Auskunft über den Bus zum Museum geben?~您能告诉我哪趟公交去博物馆吗？|sentence-bracket,pronoun-dative
0449|Ausland|city|n:das:-|国外；外国||im Ausland leben~在国外生活|Meine Tante lebt im Ausland.~我姨妈住在国外。|Nächstes Jahr möchte ich eine Weile im Ausland arbeiten.~明年我想去国外工作一段时间。|main-clause-v2,sentence-bracket
0450|Ausweis|life|n:der:Ausweise|证件||den Ausweis zeigen~出示证件|Hier ist mein Ausweis.~这是我的证件。|Am Eingang müssen alle ihren Ausweis zeigen.~进门时，每个人都得出示证件。|sentence-bracket,possessive
0451|Autobahn|city|n:die:Autobahnen|高速公路||auf der Autobahn fahren~在高速公路上行驶|Die Autobahn ist voll.~高速公路车很多。|Auf der Autobahn kommen wir heute nur langsam voran.~我们今天在高速公路上走得很慢。|sentence-bracket,main-clause-v2
0452|Automat|city|n:der:Automaten|自动机器；售货机|阳性弱变化，单数宾格和与格为 Automaten。|am Automaten zahlen~在机器上付款|Der Automat funktioniert.~机器可以用。|Du kannst die Fahrkarte am Automaten neben dem Eingang kaufen.~你可以在入口旁的自动售票机买票。|noun-weak,sentence-bracket
0453|Bahn|city|n:die:Bahnen|铁路；轨道交通||mit der Bahn fahren~坐火车|Wir fahren mit der Bahn.~我们坐火车。|Mit der Bahn komme ich am Sonntag besser nach Hause als mit dem Bus.~星期天我坐火车回家比坐公交方便。|adjective-comparison,main-clause-v2
0454|Bahnsteig|city|n:der:Bahnsteige|站台||auf dem Bahnsteig warten~在站台等候|Der Bahnsteig ist voll.~站台上挤满了人。|Am Bahnsteig auf der anderen Seite wartet schon unsere Lehrerin.~我们的老师已经在对面站台等着了。|main-clause-v2,adjective-endings
0455|Balkon|home|n:der:Balkone|阳台|复数也可用 Balkons。|auf dem Balkon sitzen~坐在阳台上|Unser Balkon ist klein.~我们的阳台很小。|Im Sommer frühstücken wir oft auf dem Balkon.~夏天我们常在阳台上吃早餐。|main-clause-v2,two-way-prepositions
0456|Bauch|life|n:der:Bäuche|肚子；腹部||Schmerzen im Bauch haben~肚子疼|Mein Bauch tut weh.~我肚子疼。|Nach dem großen Essen tut mir der Bauch weh.~吃了一顿大餐后，我肚子疼。|pronoun-dative,main-clause-v2
0457|Baum|city|n:der:Bäume|树||unter einem Baum~在一棵树下|Der Baum ist hoch.~那棵树很高。|Im Park stehen drei große Bäume direkt neben dem Spielplatz.~公园里有三棵大树紧挨着游乐场。|noun-plural,adjective-endings
0458|Bein|life|n:das:Beine|腿||beide Beine~两条腿|Mein Bein tut weh.~我的腿疼。|Nach dem Fußballspielen tut mir das rechte Bein weh.~踢完足球后，我右腿疼。|pronoun-dative,adjective-endings
0459|Bier|food|n:das:Biere|啤酒|说品种可用复数。点杯或瓶可说 zwei Bier。|ein Glas Bier~一杯啤酒|Das Bier ist kalt.~啤酒是凉的。|Für mich ein kleines Bier und für sie ein Wasser, bitte.~请给我一小杯啤酒，再给她一杯水。|adjective-endings,preposition-acc
0460|Blume|home|n:die:Blumen|花||Blumen kaufen~买花|Die Blumen sind schön.~这些花很漂亮。|Zum Geburtstag kaufe ich meiner Tante Blumen.~生日时我买花送给姨妈。|noun-dative,main-clause-v2
0461|Buchstabe|life|n:der:Buchstaben|字母|阳性弱变化，单数宾格和与格用 Buchstaben。|einen Buchstaben schreiben~写一个字母|Das ist der Buchstabe K.~这是字母 K。|Schreiben Sie den ersten Buchstaben bitte groß.~请把首字母大写。|noun-weak,adjective-endings
0462|Datum|time|n:das:Daten|日期||das Datum angeben~填写日期|Welches Datum ist heute?~今天是几号？|Schreib bitte das heutige Datum oben auf das Blatt.~请把今天的日期写在纸上方。|adjective-endings,noun-accusative
0463|Dorf|city|n:das:Dörfer|村庄||in einem Dorf wohnen~住在村里|Das Dorf ist klein.~村子很小。|Am Sonntag fährt nur ein Bus aus dem Dorf in die Stadt.~星期天只有一班公交从村里开往城里。|preposition-dat,main-clause-v2
0464|Ecke|city|n:die:Ecken|角；街角||an der Ecke~在拐角处|Die Bank ist an der Ecke.~银行就在拐角。|Biegen Sie an der nächsten Ecke nach links ab.~请在下一个拐角向左转。|sentence-bracket,adjective-endings
0465|Einladung|family|n:die:Einladungen|邀请；请柬||eine Einladung bekommen~收到邀请|Danke für die Einladung.~谢谢邀请。|Heute habe ich eine Einladung zur Hochzeit bekommen.~我今天收到了一份婚礼请柬。|perfect-participle,main-clause-v2
0466|Eintritt|city|n:der:Eintritte|入场；门票费用|日常询问是否收费时通常用单数。|Eintritt frei~免费入场|Der Eintritt ist frei.~可以免费入场。|Am Sonntag ist der Eintritt für Kinder frei.~周日儿童免费入场。|main-clause-v2,preposition-acc
0467|Ende|time|n:das:Enden|结束；末尾||am Ende~在最后|Der Kurs ist zu Ende.~课结束了。|Am Ende der Straße sehen Sie ein kleines Hotel.~您会在这条街的尽头看到一家小酒店。|noun-genitive,main-clause-v2
0468|Entschuldigung|greetings|n:die:Entschuldigungen|对不起；道歉|问路或打断别人时也可用作开场。|Entschuldigung, bitte.~不好意思。|Entschuldigung, wo ist die Bank?~打扰一下，银行在哪儿？|Entschuldigung, fährt dieser Bus auch zum Bahnhof?~打扰一下，这趟车也去火车站吗？|direct-questions,preposition-place
0469|Farbe|home|n:die:Farben|颜色；涂料||eine helle Farbe~一种浅色|Welche Farbe magst du?~你喜欢什么颜色？|Für das Wohnzimmer suchen wir eine helle Farbe aus.~我们为客厅挑一种浅色。|separable-verbs,adjective-endings
0470|Fehler|life|n:der:Fehler|错误||einen Fehler machen~犯一个错误|Das ist ein Fehler.~这是一处错误。|Ich habe im letzten Satz zwei Fehler gefunden.~我在最后一句话中发现两处错误。|noun-plural,perfect-participle
0471|Feuer|life|n:das:Feuer|火；火灾||am Feuer sitzen~坐在火边|Das Feuer ist aus.~火熄灭了。|Ruf sofort die Feuerwehr, wenn du Feuer siehst.~看到起火时，马上打电话叫消防队。|subordinate-condition-concession
0472|Fieber|life|n:das:-|发烧；发热||Fieber haben~发烧|Das Kind hat Fieber.~孩子发烧了。|Wenn das Fieber nicht sinkt, ruf bitte den Arzt an.~如果热度不退，请给医生打电话。|subordinate-condition-concession,separable-verbs
0473|Flugzeug|city|n:das:Flugzeuge|飞机||mit dem Flugzeug reisen~乘飞机出行|Das Flugzeug landet gleich.~飞机马上降落。|Mit dem Flugzeug sind wir in zwei Stunden in Berlin.~坐飞机两小时就能到柏林。|main-clause-v2,preposition-dat
0474|Formular|life|n:das:Formulare|表格||ein Formular ausfüllen~填写表格|Das Formular ist fertig.~表格填好了。|Füllen Sie bitte dieses Formular aus und unterschreiben Sie unten.~请填好这张表格并在下方签名。|separable-verbs,pronoun-demonstrative
0475|Freizeit|hobbies|n:die:-|闲暇；空闲时间||in meiner Freizeit~在我的空闲时间里|In meiner Freizeit lese ich.~空闲时间我读书。|In meiner Freizeit gehe ich mit Freunden wandern.~有空时我和朋友们去徒步。|possessive,main-clause-v2
0476|Fuß|life|n:der:Füße|脚||zu Fuß~步行|Mein Fuß tut weh.~我脚疼。|Bei schönem Wetter gehe ich zu Fuß zur Arbeit.~天气好时，我步行上班。|adjective-endings,main-clause-v2
0477|Fußball|hobbies|n:der:Fußbälle|足球；足球运动|说球这个物品时可用复数。说运动常无冠词。|Fußball spielen~踢足球|Die Kinder spielen Fußball.~孩子们在踢足球。|Am Mittwoch spielen wir nach dem Kurs noch Fußball.~星期三下课后我们还会踢足球。|main-clause-v2
0478|Gast|family|n:der:Gäste|客人；宾客||Gäste einladen~邀请客人|Der Gast ist schon da.~客人已经来了。|Für unsere Gäste stellen wir noch zwei Stühle an den Tisch.~我们再添两把椅子给客人用。|main-clause-v2,noun-plural
0479|Geburtstag|family|n:der:Geburtstage|生日||zum Geburtstag gratulieren~祝生日快乐|Heute ist mein Geburtstag.~今天是我生日。|Zum Geburtstag ihrer Schwester bringt Nora einen Kuchen mit.~诺拉带了一个蛋糕给姐姐过生日。|separable-verbs,possessive
0480|Gepäck|city|n:das:-|行李（总称）||Gepäck abgeben~托运行李|Das Gepäck ist schwer.~行李很重。|Unser Gepäck lassen wir bis zum Abend im Hotel.~我们把行李留在酒店，晚上再取。|sentence-bracket,preposition-time
0481|Geschenk|family|n:das:Geschenke|礼物||ein Geschenk kaufen~买一份礼物|Das Geschenk ist für dich.~礼物是给你的。|Für seinen Geburtstag haben wir ein kleines Geschenk gekauft.~我们为他生日买了一份小礼物。|perfect-participle,adjective-endings
0482|Getränk|food|n:das:Getränke|饮料||ein kaltes Getränk~一杯冷饮|Möchtest du ein Getränk?~你想喝点什么吗？|Auf dem Tisch stehen kalte Getränke für die Gäste.~桌上有为客人准备的冷饮。|noun-plural,adjective-endings
0483|Gewicht|life|n:das:Gewichte|重量；体重||das Gewicht angeben~填写重量|Das Gewicht steht hier.~重量写在这里。|Schreiben Sie das Gewicht der Tasche bitte in Kilogramm.~请用千克填写包的重量。|noun-genitive,noun-accusative
0484|Gleis|city|n:das:Gleise|轨道；站内站台编号||auf Gleis drei~在三号站台|Der Zug fährt von Gleis drei.~火车从三号站台发车。|Unser Zug fährt heute von einem anderen Gleis ab.~我们这趟车今天从另一个站台发车。|separable-verbs,adjective-endings
0485|Gruß|greetings|n:der:Grüße|问候||liebe Grüße~亲切的问候（常作信件结尾）|Liebe Grüße an Nora!~代我向诺拉问好！|Zum Schluss schickt er ihr noch einen freundlichen Gruß.~最后他还给她送上友好的问候。|pronoun-dative,adjective-endings
0486|Haar|life|n:das:Haare|头发；毛发||lange Haare~长发|Meine Haare sind nass.~我的头发湿了。|Nach dem Schwimmen wasche ich mir die Haare.~游完泳后我洗头。|pronoun-dative,main-clause-v2
0487|Hand|life|n:die:Hände|手||sich die Hände waschen~洗手|Meine Hände sind kalt.~我的手很冷。|Vor dem Essen waschen sich die Kinder die Hände.~吃饭前孩子们洗手。|verb-reflexive,main-clause-v2
0488|Herd|home|n:der:Herde|炉灶||am Herd stehen~站在炉灶旁|Die Suppe steht auf dem Herd.~汤在炉灶上。|Stell die Pfanne auf den Herd und mach ihn an.~把煎锅放上炉灶，然后把灶打开。|two-way-prepositions,pronoun-accusative
0489|Hochzeit|family|n:die:Hochzeiten|婚礼||zur Hochzeit gehen~去参加婚礼|Die Hochzeit ist im Mai.~婚礼在五月。|Zur Hochzeit meiner Schwester kommen Freunde aus vielen Städten.~姐姐结婚时，许多城市的朋友都会来。|noun-genitive,main-clause-v2
0490|Hunger|food|n:der:-|饥饿||großen Hunger haben~非常饿|Ich habe Hunger.~我饿了。|Nach dem Ausflug haben die Kinder großen Hunger.~出游回来，孩子们都很饿。|adjective-endings,main-clause-v2
0491|Montag|time|n:der:Montage|星期一||am Montag~在周一|Heute ist Montag.~今天是星期一。|Am Montag beginnt der Kurs eine Stunde später.~周一上课时间推迟一小时。|preposition-time,main-clause-v2
0492|Dienstag|time|n:der:Dienstage|星期二||jeden Dienstag~每周二|Der Termin ist am Dienstag.~预约在周二。|Jeden Dienstag besucht Leas Sohn den Schwimmkurs.~每周二莱娅的儿子都去上游泳课。|main-clause-v2,noun-accusative
0493|Mittwoch|time|n:der:Mittwoche|星期三||bis Mittwoch~到周三为止|Mittwoch habe ich frei.~我周三休息。|Bis Mittwoch kann ich bei meiner Schwester bleiben.~我可以在姐姐那儿待到周三。|preposition-time,sentence-bracket
0494|Donnerstag|time|n:der:Donnerstage|星期四||ab Donnerstag~从星期四起|Wir fahren am Donnerstag.~我们周四出发。|Ab Donnerstag hat das Café auch am Abend geöffnet.~从周四起，咖啡馆晚上也开门。|preposition-time,main-clause-v2
0495|Freitag|time|n:der:Freitage|星期五||am Freitagabend~星期五晚上|Es ist Freitag.~今天是星期五。|Am Freitag koche ich für meine Freunde, und sie bringen Getränke mit.~周五我给朋友做饭，他们会带饮料来。|sentence-bracket,main-clause-v2
0496|Samstag|time|n:der:Samstage|星期六||nächsten Samstag~下周六|Der Markt ist am Samstag.~集市在周六。|Nächsten Samstag holen wir den neuen Tisch ab.~下周六我们去取新买的桌子。|sentence-bracket,adjective-endings
0497|Sonntag|time|n:der:Sonntage|星期日||am Sonntagmorgen~星期天早晨|Sonntag ist das Büro zu.~周日办公室不开门。|Am Sonntagmorgen frühstücken wir bei meiner Oma.~星期天早晨我们到我奶奶家吃早饭。|preposition-dat,main-clause-v2
0498|Januar|time|n:der:Januare|一月|具体月份通常用单数。|im Januar~在一月|Im Januar ist es kalt.~一月天气冷。|Im Januar fahre ich mit meiner Familie in die Berge.~一月我要和家人去山里。|preposition-time,main-clause-v2
0499|Februar|time|n:der:Februare|二月|具体月份通常用单数。|Ende Februar~二月末|Der Test ist im Februar.~考试在二月。|Ende Februar schicke ich dir die neuen Termine.~二月底我把新时间发给你。|pronoun-dative,main-clause-v2
0500|März|time|n:der:Märze|三月|具体月份通常用单数。|Anfang März~三月初|Der Kurs beginnt im März.~课程三月开始。|Anfang März zieht Nora in ihre neue Wohnung.~三月初诺拉搬进新家。|two-way-prepositions,possessive
0501|April|time|n:der:Aprile|四月|具体月份通常用单数。|Mitte April~四月中旬|Oma kommt im April.~外婆四月份来。|Mitte April wollen wir mit dem Fahrrad ans Meer fahren.~四月中旬我们打算骑车去海边。|sentence-bracket,main-clause-v2
0502|Mai|time|n:der:Maie|五月|具体月份通常用单数。|seit Mai~从五月以来|Im Mai ist es warm.~五月天气暖和。|Seit Mai arbeitet mein Bruder in einem Café am Bahnhof.~从五月起，我哥哥在火车站旁的咖啡馆工作。|preposition-duration,adjective-endings
0503|Juni|time|n:der:Junis|六月|具体月份通常用单数。|vom ersten Juni an~从六月一日起|Lisa hat im Juni Geburtstag.~莉萨六月份过生日。|Im Juni besuchen wir unsere Freunde, die in Berlin wohnen.~六月我们去看住在柏林的朋友。|relative-nom-acc,main-clause-v2
0504|Juli|time|n:der:Julis|七月|具体月份通常用单数。|ab Juli~从七月起|Im Juli fahren wir weg.~七月我们出门。|Ab Juli können die Kinder im neuen Schwimmbad schwimmen.~从七月起，孩子们可以在新游泳馆游泳。|adjective-endings,sentence-bracket
0505|August|time|n:der:Auguste|八月|具体月份通常用单数。|Ende August~八月末|Im August haben wir Urlaub.~我们八月休假。|Ende August bringe ich die Bücher in die Schule zurück.~八月底我把书交还学校。|sentence-bracket,two-way-prepositions
0506|September|time|n:der:September|九月|具体月份通常用单数。|Anfang September~九月初|Im September wird es kühler.~九月天气会凉一些。|Anfang September fängt mein Sohn mit der Schule an.~九月初我儿子开始上学。|separable-verbs,preposition-dat
0507|Oktober|time|n:der:Oktober|十月|具体月份通常用单数。|bis Oktober~到十月为止|Im Oktober ist das Fest.~庆典在十月举行。|Bis Ende Oktober ist der Garten auch am Sonntag offen.~到十月底，花园周日也开放。|preposition-time,main-clause-v2
0508|November|time|n:der:November|十一月|具体月份通常用单数。|im November~在十一月|Im November regnet es oft.~十一月经常下雨。|Im November nehme ich morgens den Bus, weil es früh dunkel wird.~十一月我早晨坐公交，因为天很早就黑了。|subordinate-basics,main-clause-v2
0509|Dezember|time|n:der:Dezember|十二月|具体月份通常用单数。|Mitte Dezember~十二月中旬|Wir kommen im Dezember.~我们十二月来。|Mitte Dezember bekommen die Kinder zwei Wochen Ferien.~十二月中旬孩子们开始放两周假。|preposition-time,main-clause-v2
0510|Frühling|time|n:der:Frühlinge|春天||im Frühling~在春天|Im Frühling ist es warm.~春天天气暖和。|Im Frühling stellen wir die Blumen wieder auf den Balkon.~春天我们把花重新摆到阳台上。|two-way-prepositions,main-clause-v2
0511|Sommer|time|n:der:Sommer|夏天||im Sommer~夏天|Im Sommer esse ich Eis.~夏天我吃冰淇淋。|Diesen Sommer wollen wir eine Woche am See verbringen.~今年夏天我们想在湖边待一周。|sentence-bracket
0512|Herbst|time|n:der:Herbste|秋天||im Herbst~在秋天|Der Herbst ist kühl.~秋天天气凉爽。|Im Herbst kaufen wir auf dem Markt oft Äpfel aus der Region.~秋天我们常去市场买当地的苹果。|main-clause-v2,preposition-dat
0513|Winter|time|n:der:Winter|冬天||im Winter~在冬天|Im Winter ist es kalt.~冬天天气冷。|Im Winter trinkt mein Vater abends immer heißen Tee.~冬天爸爸每天晚上都喝热茶。|adjective-endings,main-clause-v2
0514|rot|home|adj|红色的|作定语按名词与格加词尾。|eine rote Jacke~一件红夹克|Die Tür ist rot.~门是红色的。|Am Fenster steht eine rote Tasse neben den Gläsern.~窗边那排玻璃杯旁有一只红色杯子。|adjective-endings
0515|blau|home|adj|蓝色的|作表语时保持原形。|ein blauer Stift~一支蓝色的笔|Das Auto ist blau.~车是蓝色的。|Schreib die Nummer mit dem blauen Stift auf.~请用蓝色的笔把号码记下来。|adjective-endings,sentence-bracket
0516|gelb|home|adj|黄色的|常用于颜色描述。|eine gelbe Blume~一朵黄花|Die Banane ist gelb.~香蕉是黄色的。|Vor dem Haus stehen zwei gelbe Fahrräder.~房子前停着两辆黄色自行车。|adjective-endings,main-clause-v2
0517|grün|home|adj|绿色的|作定语时有 grüne、grünen 等形式。|ein grüner Apfel~一个绿苹果|Das Kleid ist grün.~连衣裙是绿色的。|Neben der Tür stehen grüne Pflanzen in großen Töpfen.~门旁的大花盆里种着绿色植物。|adjective-endings,main-clause-v2
0518|schwarz|home|adj|黑色的|描述衣物、文字或不加奶的咖啡。|schwarzer Kaffee~黑咖啡|Mein Schuh ist schwarz.~我的鞋是黑色的。|Möchten Sie den Kaffee schwarz oder lieber mit Milch?~您的咖啡要黑咖啡，还是更喜欢加奶？|direct-questions,preposition-dat
0519|weiß|home|adj|白色的|颜色义的 weiß 与 wissen 的变位 weiß 由句子区分。|ein weißes Hemd~一件白衬衫|Die Wand ist weiß.~墙是白色的。|Zum Fest trägt sie ein weißes Kleid und rote Schuhe.~参加庆典时，她穿白裙子和红鞋。|adjective-endings,main-clause-v2
0520|braun|home|adj|棕色的|常用于头发、眼睛或衣物。|braune Augen~棕色眼睛|Der Tisch ist braun.~桌子是棕色的。|In der braunen Tasche liegen meine Schlüssel.~我的钥匙在棕色的包里。|adjective-endings,two-way-prepositions
0521|grau|home|adj|灰色的|可修饰衣物、物件和天色。|ein grauer Himmel~灰蒙蒙的天空|Die Jacke ist grau.~夹克是灰色的。|Unter dem grauen Himmel sehen die Häuser ganz anders aus.~灰蒙蒙的天底下，房子看起来和平时很不一样。|adjective-endings,sentence-bracket
0522|null|time|num|零|读时间、编号和温度时使用。|null Grad~零度|Draußen sind es null Grad.~外面零度。|Die Nummer beginnt mit einer Null.~这个号码以零开头。|preposition-dat
0523|zwei|time|num|二；两个|基数词，通常置于复数名词前。|zwei Minuten~两分钟|Ich brauche zwei Gläser.~我需要两个杯子。|In zwei Minuten fährt der Bus zum Bahnhof.~去火车站的公交两分钟后开。|preposition-time,main-clause-v2
0524|drei|time|num|三；三个|作为数量通常置于复数名词前。|drei Wochen~三周|Wir sind zu dritt.~我们有三个人。|Für die Suppe schneide ich drei Kartoffeln klein.~煮汤时我把三个土豆切碎。|noun-plural,main-clause-v2
0525|vier|time|num|四；四个|可表示数量或时刻。|vier Personen~四个人|Der Tisch ist für vier.~这张桌子坐四个人。|Kannst du um vier Uhr vier Brötchen mitbringen?~你四点能带四个小面包来吗？|sentence-bracket,preposition-time
0526|fünf|time|num|五；五个|用于数量、日期或钟点。|fünf Euro~五欧元|Das kostet fünf Euro.~这要五欧元。|Nach fünf Minuten klingelt der Wecker wieder.~五分钟后闹钟又响了。|preposition-time,main-clause-v2
0527|sechs|time|num|六；六个|作基数词时不加变化词尾。|sechs Uhr~六点|Es ist sechs Uhr.~现在六点。|Der Film fängt heute um sechs statt um sieben an.~电影今天六点开场，原来是七点。|separable-verbs,preposition-time
0528|sieben|time|num|七；七个|读整点可说 sieben Uhr。|sieben Tage~七天|Eine Woche hat sieben Tage.~一周有七天。|Am Morgen muss ich schon um sieben aus dem Haus.~早上我七点就得出门。|sentence-bracket,preposition-time
0529|acht|time|num|八；八个|一般置于被计数的名词之前。|acht Stunden~八小时|Ich schlafe acht Stunden.~我睡八小时。|Nach acht Stunden Fahrt kommen wir endlich im Hotel an.~坐了八小时车，我们终于到酒店了。|sentence-bracket,main-clause-v2
0530|neun|time|num|九；九个|在整点表达中说 neun Uhr。|neun Uhr fünf~九点零五|Der Kurs beginnt um neun.~课程九点开始。|Vor neun Uhr kannst du dort noch keinen Kaffee kaufen.~九点前你还不能在那儿买咖啡。|articles-indefinite,preposition-time
0531|zehn|time|num|十；十个|复合词末尾可见 -zehn，例如 dreizehn。|zehn Minuten~十分钟|Gib mir zehn Minuten.~给我十分钟。|In zehn Minuten kommt der letzte Bus, also beeil dich.~末班公交十分钟后到，所以快一点。|main-clause-v2,preposition-time
0532|elf|time|num|十一；十一个|独立基数词，和 zwölf 一样有专门形式。|um elf Uhr~十一点钟|Es ist schon elf.~已经十一点了。|Am Samstag öffnet der Laden erst um elf Uhr.~周六这家店十一点才开门。|main-clause-v2,preposition-time
0533|zwölf|time|num|十二；十二个|可表示数量或整点时刻。|zwölf Monate~十二个月|Ein Jahr hat zwölf Monate.~一年有十二个月。|Um zwölf Uhr essen wir zusammen in der Küche.~十二点我们一起在厨房吃饭。|preposition-time,main-clause-v2
0534|zwanzig|time|num|二十；二十个|二十一读 einundzwanzig，先说个位。|zwanzig Euro~二十欧元|Das kostet zwanzig Euro.~这要二十欧元。|Für das Ticket habe ich nur zwanzig Euro dabei.~我身上只带了二十欧元买票。|main-clause-v2,preposition-acc
0535|dreißig|time|num|三十；三十个|读价格、计时或计数时用。|dreißig Minuten~三十分钟|Die Pause dauert dreißig Minuten.~休息时间是三十分钟。|Nach dreißig Minuten Wartezeit kommt endlich der Zug.~等了三十分钟，火车终于来了。|preposition-time,main-clause-v2
0536|hundert|time|num|一百；百|可说 hundert 或 einhundert，普通数字通常小写。|hundert Meter~一百米|Das sind hundert Meter.~那是一百米。|Nach hundert Metern siehst du die Post auf der linken Seite.~走一百米，你会在左边看到邮局。|noun-dative-plural,main-clause-v2
0537|tausend|time|num|一千；千|数量可说 tausend 或 eintausend。|tausend Euro~一千欧元|Das Fahrrad kostet fast tausend Euro.~这辆自行车快一千欧元。|Für die Wohnung müssen wir im Monat tausend Euro bezahlen.~这套房我们每月要付一千欧元。|sentence-bracket,main-clause-v2
0538|halb|time|adj|一半的；半|半点表达为半下个钟点。halb acht 是七点半。|eine halbe Stunde~半小时|Ich komme um halb acht.~我七点半来。|Wir warten eine halbe Stunde vor dem Kino.~我们在电影院门口等半小时。|adjective-endings
0539|Viertel|time|n:das:Viertel|四分之一；一刻钟||ein Viertel nach neun~九点一刻|Es ist Viertel nach neun.~现在九点一刻。|Um Viertel vor acht fährt der Bus zum Flughafen ab.~去机场的公交七点四十五分发车。|sentence-bracket,preposition-time
0540|Wochenende|time|n:das:Wochenenden|周末||am Wochenende~在周末|Was machst du am Wochenende?~你周末做什么？|Am Wochenende kommen meine Eltern, deshalb koche ich für vier Personen.~周末爸妈要来，所以我会做四人份的饭。|main-clause-v2,preposition-acc
0541|abfahren|city|v:fahre ab:fährst ab:fährt ab:fahren ab:fahrt ab:fuhr ab:ist abgefahren|出发；驶离|可分动词，完成时用 sein。|pünktlich abfahren~准点发车|Der Bus fährt jetzt ab.~公交现在发车。|Wann fährt der nächste Zug nach Berlin ab?~下一班到柏林的火车几点发车？|separable-verbs,direct-questions
0542|abgeben|life|v:gebe ab:gibst ab:gibt ab:geben ab:gebt ab:gab ab:hat abgegeben|交上；交还|可分动词，交上或交还的物品用第四格。|den Schlüssel abgeben~交还钥匙|Ich gebe das Formular ab.~我交表格。|Du kannst den Schlüssel morgen früh an der Rezeption abgeben.~你可以明早把钥匙交还前台。|separable-verbs,sentence-bracket
0543|anfangen|time|v:fange an:fängst an:fängt an:fangen an:fangt an:fing an:hat angefangen|开始|可分动词。可以用 mit + 第三格说明从什么开始。|mit der Arbeit anfangen~开始工作|Der Film fängt an.~电影开始了。|Um neun fangen wir mit der ersten Aufgabe an.~九点我们开始做第一项任务。|main-clause-v2,separable-verbs
0544|ankommen|city|v:komme an:kommst an:kommt an:kommen an:kommt an:kam an:ist angekommen|到达|可分动词，完成时用 sein。|pünktlich ankommen~准时到达|Der Zug kommt gleich an.~火车马上到。|Wir kommen um halb sieben am Bahnhof an.~我们六点半到火车站。|preposition-time,separable-verbs
0545|ankreuzen|life|v:kreuze an:kreuzt an:kreuzt an:kreuzen an:kreuzt an:kreuzte an:hat angekreuzt|在……打勾；勾选|可分动词，勾选内容用第四格。|eine Antwort ankreuzen~勾选一个答案|Kreuz bitte Ja an.~请勾选“是”。|Lesen Sie zuerst die Frage und kreuzen Sie dann eine Antwort an.~请先读问题，再勾选一个答案。|separable-verbs
0546|anbieten|food|v:biete an:bietest an:bietet an:bieten an:bietet an:bot an:hat angeboten|提供；向某人提出|可分动词，接受者用第三格。|jemandem Tee anbieten~给某人端茶|Ich biete dir Tee an.~给你来杯茶。|Nach der Fahrt bietet uns die Familie etwas zu essen an.~坐完车后，那家人给我们准备了点吃的。|pronoun-dative,separable-verbs
0547|ausfüllen|life|v:fülle aus:füllst aus:füllt aus:füllen aus:füllt aus:füllte aus:hat ausgefüllt|填写|可分动词，用于把表格等填完。|ein Formular ausfüllen~填写表格|Füll das Formular bitte aus.~请把表格填了。|Füllen Sie das Formular aus und geben Sie es am Schalter ab.~请填好表格并交到柜台。|separable-verbs,pronoun-accusative
0548|aussteigen|city|v:steige aus:steigst aus:steigt aus:steigen aus:steigt aus:stieg aus:ist ausgestiegen|下车|可分动词。说从车里下来用 aus + 第三格。|an der nächsten Haltestelle aussteigen~下一站下车|Wir steigen hier aus.~我们在这里下车。|Am Bahnhof müssen wir aussteigen und den Bus wechseln.~我们得在火车站下车换公交。|separable-verbs,sentence-bracket
0549|aussehen|life|v:sehe aus:siehst aus:sieht aus:sehen aus:seht aus:sah aus:hat ausgesehen|看起来；外表如何|可分动词，可与形容词或 wie + 比较对象搭配。|gut aussehen~看起来不错|Das sieht gut aus.~这个看起来不错。|Mit dem neuen Fenster sieht die Küche viel heller aus.~换上新窗户后，厨房看起来亮多了。|separable-verbs,adjective-comparison
0550|baden|hobbies|v:bade:badest:badet:baden:badet:badete:hat gebadet|泡澡；戏水|说给某人洗澡可加第四格宾语。|im See baden~在湖里戏水|Die Kinder baden im See.~孩子们在湖里玩水。|Am Sonntag gehen wir baden, wenn es warm genug ist.~星期天天气够暖和的话，我们就去玩水。|subordinate-condition-concession
0551|bedeuten|life|v:bedeute:bedeutest:bedeutet:bedeuten:bedeutet:bedeutete:hat bedeutet|意为；表示|用来解释词语、符号等，常直接接所表示的内容。|Was bedeutet …?~……是什么意思？|Was bedeutet dieses Wort?~这个词是什么意思？|Kannst du mir sagen, was das rote Schild bedeutet?~你能告诉我这块红色标牌是什么意思吗？|indirect-questions,pronoun-dative
0552|benutzen|life|v:benutze:benutzt:benutzt:benutzen:benutzt:benutzte:hat benutzt|使用|使用的事物用第四格。|den Computer benutzen~使用电脑|Darf ich den Stift benutzen?~我可以用一下这支笔吗？|Für diese Aufgabe dürfen wir den Computer benutzen.~做这项任务可以使用电脑。|sentence-bracket,preposition-acc
0553|besichtigen|hobbies|v:besichtige:besichtigst:besichtigt:besichtigen:besichtigt:besichtigte:hat besichtigt|参观；查看|后接第四格，可指参观建筑或看房。|eine Wohnung besichtigen~看房|Wir besichtigen die Wohnung.~我们去看这套房。|Am Nachmittag besichtigen wir zuerst das Rathaus und dann die Kirche.~下午我们先参观市政厅，再去教堂。|main-clause-v2,noun-accusative
0554|bitten|greetings|v:bitte:bittest:bittet:bitten:bittet:bat:hat gebeten|请求|常用 jemanden um etwas bitten。|um Hilfe bitten~请求帮助|Sie bittet um Hilfe.~她请求帮助。|Am Schalter bitte ich den Mitarbeiter um Hilfe mit dem Formular.~我在柜台请工作人员帮忙填写表格。|noun-accusative,preposition-acc
0555|buchstabieren|life|v:buchstabiere:buchstabierst:buchstabiert:buchstabieren:buchstabiert:buchstabierte:hat buchstabiert|逐字母拼读|以 -ieren 结尾，过去分词不加 ge-。|einen Namen buchstabieren~逐字母拼名字|Buchstabieren Sie das bitte.~请逐字母拼一下。|Könnten Sie Ihren Nachnamen noch einmal langsam buchstabieren?~您能再慢慢拼一下您的姓吗？|polite-request,sentence-bracket
0556|danken|greetings|v:danke:dankst:dankt:danken:dankt:dankte:hat gedankt|感谢|感谢的人用第三格，感谢的事用 für + 第四格。|jemandem für die Hilfe danken~感谢某人的帮助|Ich danke dir.~我谢谢你。|Nach dem Kurs danke ich der Lehrerin für ihre Hilfe.~课后我感谢老师的帮助。|noun-dative,preposition-acc
0557|dauern|time|v:dauere:dauerst:dauert:dauern:dauert:dauerte:hat gedauert|持续；耗时|常以事情为主语，再给出所用时间。|zwei Stunden dauern~持续两小时|Die Fahrt dauert lange.~车程很长。|Wie lange dauert die Fahrt vom Bahnhof bis zum Hotel?~从火车站到酒店要多久？|direct-questions,preposition-dat
0558|drucken|life|v:drucke:druckst:druckt:drucken:druckt:druckte:hat gedruckt|打印；印刷|打印的事物用第四格。|eine Seite drucken~打印一页|Ich drucke das Formular.~我打印这份表格。|Bitte drucken Sie beide Seiten für die Anmeldung.~报名要用这两页，请都打印出来。|noun-accusative,preposition-acc
0559|drücken|life|v:drücke:drückst:drückt:drücken:drückt:drückte:hat gedrückt|按；压；推|按按钮常说 auf + 第四格 + drücken。|auf den Knopf drücken~按按钮|Drück hier!~按这里！|Um die Tür zu öffnen, drücken Sie auf den grünen Knopf.~要开门，请按绿色按钮。|infinitive-purpose,adjective-endings
0560|dürfen|greetings|v:darf:darfst:darf:dürfen:dürft:durfte:hat gedurft|可以；获准|表示许可。搭配另一动词时，该动词用原形，完成时常用双原形。|hier parken dürfen~可以在这里停车|Darf ich hier sitzen?~我可以坐在这里吗？|Kinder dürfen diesen Raum nur mit einem Erwachsenen betreten.~孩子须有成人陪同才可以进这个房间。|modal-basics,sentence-bracket
0561|einladen|family|v:lade ein:lädst ein:lädt ein:laden ein:ladet ein:lud ein:hat eingeladen|邀请|可分动词，受邀者用第四格。|jemanden zum Essen einladen~请人吃饭|Ich lade dich ein.~我请你。|Zum Geburtstag lade ich meine Nachbarn zum Kaffee ein.~过生日时我请邻居来喝咖啡。|separable-verbs,main-clause-v2
0562|einsteigen|city|v:steige ein:steigst ein:steigt ein:steigen ein:steigt ein:stieg ein:ist eingestiegen|上车|进入交通工具可用 in + 第四格。|in den Bus einsteigen~上公交|Wir steigen jetzt ein.~我们现在上车。|Bitte steigen Sie vorne in den Bus ein.~请您从前门上公交。|separable-verbs,two-way-prepositions
0563|empfehlen|food|v:empfehle:empfiehlst:empfiehlt:empfehlen:empfehlt:empfahl:hat empfohlen|推荐；建议|推荐给谁用第三格，推荐什么用第四格。|ein Restaurant empfehlen~推荐一家餐厅|Was empfehlen Sie?~您推荐什么？|Kannst du uns ein kleines Hotel am Meer empfehlen?~你能推荐一家海边的小酒店给我们吗？|pronoun-dative,sentence-bracket
0564|entschuldigen|greetings|v:entschuldige:entschuldigst:entschuldigt:entschuldigen:entschuldigt:entschuldigte:hat entschuldigt|原谅；道歉|sich bei jemandem für etwas entschuldigen 表示为某事向人道歉。|sich entschuldigen~道歉|Entschuldigen Sie bitte.~请原谅。|Ich entschuldige mich bei dir für die späte Antwort.~这么晚才回复，我向你道歉。|verb-reflexive,preposition-dat
0565|erklären|life|v:erkläre:erklärst:erklärt:erklären:erklärt:erklärte:hat erklärt|解释；讲解|听解释的人用第三格，所解释的事物用第四格。|eine Regel erklären~解释一条规则|Sie erklärt die Aufgabe.~她在讲解题目。|Kannst du mir die letzte Aufgabe noch einmal erklären?~你能再给我讲一遍最后一题吗？|pronoun-dative,sentence-bracket
0566|erlauben|life|v:erlaube:erlaubst:erlaubt:erlauben:erlaubt:erlaubte:hat erlaubt|允许|可接第三格的人和第四格的事物，也能接 zu 不定式。|das Parken erlauben~允许停车|Das ist hier erlaubt.~这里允许这样做。|Die Schule erlaubt uns, im Hof Fußball zu spielen.~学校允许我们在院子里踢球。|verb-infinitive,pronoun-dative
0567|erzählen|family|v:erzähle:erzählst:erzählt:erzählen:erzählt:erzählte:hat erzählt|讲述；告诉|常用 jemandem etwas erzählen 或 von etwas erzählen。|eine Geschichte erzählen~讲故事|Oma erzählt eine Geschichte.~奶奶在讲故事。|Nach dem Essen erzählt er uns von seiner Reise.~饭后他给我们讲他的旅行。|pronoun-dative,preposition-dat
0568|feiern|family|v:feiere:feierst:feiert:feiern:feiert:feierte:hat gefeiert|庆祝；聚会|庆祝某事可直接接第四格。|Geburtstag feiern~庆祝生日|Wir feiern heute.~我们今天庆祝。|Am Samstag feiern wir ihren Geburtstag bei ihr zu Hause.~星期六我们到她家给她过生日。|possessive,main-clause-v2
0569|fehlen|life|v:fehle:fehlst:fehlt:fehlen:fehlt:fehlte:hat gefehlt|缺少；缺席|缺少的事物是主语，觉得缺少的人用第三格。|in der Schule fehlen~缺课|Ein Stuhl fehlt.~少了一把椅子。|Für den Kuchen fehlt mir noch ein Ei.~做蛋糕我还缺一个鸡蛋。|pronoun-dative,main-clause-v2
0570|fernsehen|hobbies|v:sehe fern:siehst fern:sieht fern:sehen fern:seht fern:sah fern:hat ferngesehen|看电视|可分动词，现在时分开使用前缀 fern。|abends fernsehen~晚上看电视|Wir sehen gern fern.~我们喜欢看电视。|Nach dem Essen sehen wir noch kurz fern.~饭后我们会再看一会儿电视。|separable-verbs,main-clause-v2
0571|fliegen|city|v:fliege:fliegst:fliegt:fliegen:fliegt:flog:ist geflogen|飞；乘飞机|这里教飞行和乘飞机去某处，完成时通常用 sein。|nach Berlin fliegen~飞往柏林|Wir fliegen morgen.~我们明天坐飞机去。|Im Sommer fliegen meine Eltern nach Wien.~夏天我爸妈坐飞机去维也纳。|preposition-place,main-clause-v2
0572|frühstücken|food|v:frühstücke:frühstückst:frühstückt:frühstücken:frühstückt:frühstückte:hat gefrühstückt|吃早餐|表示吃早餐，通常可独立使用。|zusammen frühstücken~一起吃早餐|Ich frühstücke um acht.~我八点吃早餐。|Am Sonntag frühstücken wir erst nach neun Uhr.~星期天我们九点以后才吃早餐。|preposition-time,main-clause-v2
0573|gefallen|greetings|v:gefalle:gefällst:gefällt:gefallen:gefallt:gefiel:hat gefallen|让人喜欢；合意|被喜欢的事物是主语，喜欢它的人用第三格。|mir gefällt …~我喜欢……|Die Jacke gefällt mir.~我喜欢这件夹克。|Welche Farbe gefällt dir für die neue Küche besser?~新厨房你更喜欢用哪种颜色？|pronoun-dative,adjective-comparison
0574|gehören|family|v:gehöre:gehörst:gehört:gehören:gehört:gehörte:hat gehört|属于|所有者用第三格，问所有者用 wem。|mir gehören~属于我|Das Buch gehört mir.~这本书是我的。|Wem gehören die beiden Fahrräder vor der Tür?~门前这两辆自行车是谁的？|pronoun-dative,direct-questions
0575|gewinnen|hobbies|v:gewinne:gewinnst:gewinnt:gewinnen:gewinnt:gewann:hat gewonnen|赢；获胜|比赛、奖品可直接作第四格宾语。|ein Spiel gewinnen~赢得比赛|Wir gewinnen das Spiel.~我们赢了这场比赛。|Gestern hat unsere Schule zum ersten Mal gewonnen.~昨天我们学校第一次获胜。|perfect-participle,main-clause-v2
0576|glauben|greetings|v:glaube:glaubst:glaubt:glauben:glaubt:glaubte:hat geglaubt|相信；认为|相信某人可用第三格；表达看法可接 dass 从句。|jemandem glauben~相信某人|Ich glaube dir.~我相信你。|Ich glaube, dass wir morgen früher anfangen.~我想我们明天会早点开始。|subordinate-basics
0577|gratulieren|family|v:gratuliere:gratulierst:gratuliert:gratulieren:gratuliert:gratulierte:hat gratuliert|祝贺|祝贺的人用第三格，事由常用 zu。|zum Geburtstag gratulieren~祝生日快乐|Ich gratuliere dir!~祝贺你！|Am Telefon gratuliere ich meiner Oma zum Geburtstag.~我在电话里祝奶奶生日快乐。|noun-dative,main-clause-v2
0578|grillen|food|v:grille:grillst:grillt:grillen:grillt:grillte:hat gegrillt|烧烤；烤|可直接接所烤的食物，也可只说 grillen。|im Garten grillen~在花园里烧烤|Wir grillen Gemüse.~我们烤蔬菜。|Bei gutem Wetter grillen wir am Samstag im Garten.~天气好的话，我们周六在花园里烧烤。|adjective-endings,main-clause-v2
0579|halten|city|v:halte:hältst:hält:halten:haltet:hielt:hat gehalten|停；拿住|这里教停车和拿住。两种常用句型为 Der Bus hält 和 Ich halte den Stift。|an der Haltestelle halten~在车站停|Der Bus hält hier.~公交在这里停。|Hält diese Bahn auch am Flughafen?~这趟轨道列车也在机场停靠吗？|direct-questions,preposition-place
0580|heiraten|family|v:heirate:heiratest:heiratet:heiraten:heiratet:heiratete:hat geheiratet|结婚；与某人结婚|可单用，也可直接接结婚对象作第四格。|im Sommer heiraten~夏天结婚|Sie heiraten morgen.~他们明天结婚。|Meine Schwester und ihr Freund heiraten im Sommer in Köln.~我姐姐和她男友夏天在科隆结婚。|possessive,preposition-time
0581|holen|life|v:hole:holst:holt:holen:holt:holte:hat geholt|去拿；去取；去叫|通常指走过去取，再把人或物带回来。|Hilfe holen~去找人帮忙|Ich hole Wasser.~我去拿水。|Hol bitte die Decke aus dem Schrank für Oma.~请从柜子里拿条毯子给奶奶。|preposition-dat,preposition-acc
0582|kennen|greetings|v:kenne:kennst:kennt:kennen:kennt:kannte:hat gekannt|认识；熟悉|接第四格的人或事物。|den Weg kennen~熟悉路线|Kennst du Mia?~你认识米娅吗？|Ich kenne den Weg zum Hotel, aber die Straße ist heute zu.~我认识去酒店的路，但那条街今天封了。|noun-accusative,coordinators
0583|laufen|city|v:laufe:läufst:läuft:laufen:lauft:lief:ist gelaufen|跑；步行|常指跑，有时表示走路。表示位移时通常用 sein。|zu Fuß laufen~步行|Die Kinder laufen schnell.~孩子们跑得很快。|Wir laufen vom Bahnhof in zehn Minuten zur Schule.~我们从火车站走十分钟到学校。|preposition-dat,preposition-place
0584|legen|home|v:lege:legst:legt:legen:legt:legte:hat gelegt|放；摆（成平躺状态）|有放置动作，地点目标用双向介词加第四格。|auf den Tisch legen~放到桌上|Ich lege das Buch hierhin.~我把书放到这里。|Leg das Handy bitte neben das Buch auf den Tisch.~请把手机放在桌上那本书的旁边。|two-way-prepositions
0585|lieben|family|v:liebe:liebst:liebt:lieben:liebt:liebte:hat geliebt|爱；非常喜欢|可接人、物或活动作第四格宾语。|Musik lieben~热爱音乐|Lisa liebt Katzen.~莉萨喜欢猫。|Mein Sohn liebt es, mit seinem Opa am See zu angeln.~我儿子特别喜欢和爷爷在湖边钓鱼。|verb-infinitive,possessive
0586|mieten|home|v:miete:mietest:mietet:mieten:mietet:mietete:hat gemietet|租用|租用对象用第四格。|eine Wohnung mieten~租房|Wir mieten ein Auto.~我们租一辆车。|Für den Urlaub mieten wir eine kleine Wohnung am Meer.~度假期间我们租一套海边的小公寓。|main-clause-v2,adjective-endings
0587|mitbringen|family|v:bringe mit:bringst mit:bringt mit:bringen mit:bringt mit:brachte mit:hat mitgebracht|随身带来|可分动词。说给谁带来时，接受者用第三格。|etwas zum Essen mitbringen~带些吃的来|Ich bringe Brot mit.~我带面包来。|Kannst du mir morgen das Buch aus der Schule mitbringen?~你明天能从学校把那本书带给我吗？|pronoun-dative,separable-verbs
0588|mitnehmen|city|v:nehme mit:nimmst mit:nimmt mit:nehmen mit:nehmt mit:nahm mit:hat mitgenommen|随身带走；带上|可分动词，带走的人或物用第四格。|einen Schirm mitnehmen~带一把伞|Nimm das Handy mit.~带上手机。|Für die Fahrt nehmen wir eine Flasche Wasser und etwas Obst mit.~路上我们带一瓶水和一些水果。|separable-verbs,main-clause-v2
0589|mögen|food|v:mag:magst:mag:mögen:mögt:mochte:hat gemocht|喜欢|直接接第四格，说明喜好。möchte 常表示眼下想要。|Musik mögen~喜欢音乐|Ich mag Tee.~我喜欢茶。|Mein Bruder mag Kaffee, aber er trinkt morgens lieber Tee.~我哥哥喜欢咖啡，不过早上他更喜欢喝茶。|coordinators,adjective-comparison
0590|regnen|time|v:regne:regnest:regnet:regnen:regnet:regnete:hat geregnet|下雨|常规天气义几乎只用 es regnet。词形表中的其他形式不用于日常天气句。|es regnet stark~雨下得很大|Es regnet.~下雨了。|Wenn es heute Abend regnet, bleiben wir zu Hause.~今晚下雨的话，我们就待在家。|subordinate-condition-concession
0591|Kasse|food|n:die:Kassen|收银台；收款处||an der Kasse zahlen~在收银台付款|Die Kasse ist dort.~收银台在那儿。|An der Kasse kannst du auch mit dem Handy bezahlen.~在收银台也可以用手机付款。|main-clause-v2,sentence-bracket
0592|Jacke|home|n:die:Jacken|夹克；上衣||eine Jacke anziehen~穿上夹克|Die Jacke ist warm.~这件夹克很暖和。|Zieh deine Jacke an, bevor du nach draußen gehst.~出门前先穿上夹克。|separable-verbs,subordinate-time
0593|Kleidung|home|n:die:-|衣物；服装||warme Kleidung~保暖衣服|Die Kleidung ist trocken.~衣服干了。|Für die Fahrt packe ich warme Kleidung in den Koffer.~这趟出门我往行李箱里装了保暖衣服。|two-way-prepositions,adjective-endings
0594|Koffer|city|n:der:Koffer|行李箱||den Koffer packen~收拾行李箱|Mein Koffer ist schwer.~我的行李箱很重。|Am Bahnhof stelle ich den Koffer neben die Bank.~在车站我把行李箱放到长椅旁。|two-way-prepositions,main-clause-v2
0595|Kino|hobbies|n:das:Kinos|电影院||ins Kino gehen~去电影院|Das Kino ist dort.~电影院在那儿。|Nach dem Essen wollen wir gemeinsam ins Kino gehen.~饭后我们想一起去看电影。|sentence-bracket,main-clause-v2
0596|Kopf|life|n:der:Köpfe|头；头部||den Kopf drehen~转头|Mein Kopf tut weh.~我头疼。|Nach der langen Fahrt tut mir der Kopf weh.~坐了很久的车，我头疼。|pronoun-dative,adjective-endings
0597|Licht|home|n:das:Lichter|光；灯光||das Licht anmachen~开灯|Das Licht ist an.~灯开着。|Mach bitte das Licht aus, wenn du gehst.~你出去的时候请关灯。|separable-verbs,subordinate-condition-concession
0598|Lied|hobbies|n:das:Lieder|歌曲||ein Lied singen~唱一首歌|Das Lied ist schön.~这首歌很好听。|Am Ende des Kurses singen wir zusammen ein Lied.~课程结束时我们一起唱一首歌。|noun-genitive,main-clause-v2
0599|Meer|city|n:das:Meere|海||ans Meer fahren~去海边|Wir fahren ans Meer.~我们去海边。|Am Meer bleiben wir eine Woche in einem kleinen Hotel.~我们在海边的一家小旅馆住一星期。|adjective-endings,main-clause-v2
0600|Miete|home|n:die:Mieten|房租；租金||die Miete bezahlen~付房租|Die Miete ist hoch.~房租很高。|Wir zahlen die Miete immer am ersten Tag des Monats.~我们每月一号付房租。|preposition-time,noun-genitive
0601|Moment|time|n:der:Momente|片刻；瞬间||einen Moment warten~等一下|Einen Moment, bitte.~请等一下。|Kannst du einen Moment vor dem Zimmer warten?~你能在房间门外等一会儿吗？|sentence-bracket,preposition-dat
0602|Mund|life|n:der:Münder|嘴||den Mund öffnen~张嘴|Der Mund ist offen.~嘴张着。|Öffnen Sie bitte den Mund und sagen Sie kurz „Ah“.~请张嘴，短短地发个“啊”音。|noun-accusative
0603|Ort|city|n:der:Orte|地方；地点||ein ruhiger Ort~一个安静的地方|Der Ort ist klein.~这个地方很小。|Wir suchen einen ruhigen Ort für die Pause.~我们找个安静的地方休息。|noun-accusative,adjective-endings
0604|Pass|life|n:der:Pässe|护照||den Pass zeigen~出示护照|Hier ist mein Pass.~这是我的护照。|Am Flughafen habe ich meinen Pass in der Tasche.~在机场时我把护照放在包里。|possessive,main-clause-v2
0605|Pause|time|n:die:Pausen|休息；间歇||eine Pause machen~休息一下|Wir machen eine Pause.~我们休息一会儿。|Nach der Pause fangen wir mit der nächsten Aufgabe an.~休息后我们开始做下一题。|separable-verbs,adjective-endings
0606|Platz|city|n:der:Plätze|广场；位置；座位||einen Platz frei halten~留一个座位|Ist der Platz frei?~这里有人坐吗？|Kannst du mir einen Platz am Fenster frei halten?~你能帮我留个靠窗的座位吗？|pronoun-dative,sentence-bracket
0607|Polizei|city|n:die:-|警察；警方||die Polizei rufen~叫警察|Die Polizei ist da.~警察来了。|Bei einem Diebstahl rufen Sie bitte die Polizei.~遇到盗窃时，请报警。|preposition-dat,main-clause-v2
0608|Postleitzahl|city|n:die:Postleitzahlen|邮政编码||die Postleitzahl angeben~填写邮编|Wie ist Ihre Postleitzahl?~您的邮编是多少？|Schreib die Postleitzahl bitte vor den Namen der Stadt.~请把邮编写在城市名称前。|two-way-prepositions,noun-genitive
0609|Problem|life|n:das:Probleme|问题；困难||ein Problem lösen~解决问题|Das ist kein Problem.~这没问题。|Wenn du ein Problem mit der Fahrkarte hast, frag am Schalter.~车票有问题的话，到柜台问一下。|subordinate-condition-concession
0610|Prüfung|life|n:die:Prüfungen|考试||eine Prüfung machen~参加考试|Die Prüfung ist morgen.~考试在明天。|Für die Prüfung lerne ich abends mit einer Freundin.~为了准备考试，我晚上和一位朋友一起学。|preposition-acc,main-clause-v2
0611|Raum|home|n:der:Räume|房间；空间||in einem großen Raum~在一间大房间里|Der Raum ist hell.~房间很明亮。|Für den Kurs brauchen wir einen Raum mit zehn Stühlen.~我们上课需要一间有十把椅子的房间。|noun-accusative,main-clause-v2
0612|Regen|time|n:der:-|雨||bei Regen~下雨时|Der Regen hört auf.~雨停了。|Bei starkem Regen nehmen wir lieber den Bus.~下大雨时我们更愿意坐公交。|adjective-endings,main-clause-v2
0613|Reise|city|n:die:Reisen|旅行||eine Reise buchen~预订旅行|Die Reise beginnt morgen.~旅行明天开始。|Für die Reise kaufe ich am Bahnhof noch zwei Flaschen Wasser.~路上要喝水，我在车站再买两瓶。|noun-plural,main-clause-v2
0614|Satz|life|n:der:Sätze|句子||einen Satz schreiben~写一句话|Der Satz ist kurz.~这个句子很短。|Lies den ersten Satz und markiere das Verb.~读第一句话，标出动词。|adjective-endings,noun-accusative
0615|Schalter|city|n:der:Schalter|柜台；开关||am Schalter~在柜台|Der Schalter ist offen.~柜台开放了。|Fahrkarten bekommst du am Schalter neben dem Eingang.~你可以在入口旁的柜台买到车票。|main-clause-v2,preposition-dat
0616|Schild|city|n:das:Schilder|标牌||ein Schild lesen~看标牌|Was steht auf dem Schild?~标牌上写着什么？|Das Schild vor der Tür zeigt, wann der Laden öffnet.~门前的标牌上写着店铺什么时候开门。|indirect-questions,two-way-prepositions
0617|Schrank|home|n:der:Schränke|柜子；衣柜||im Schrank~在柜子里|Der Schrank ist voll.~柜子满了。|Leg die trockenen Handtücher bitte in den Schrank.~请把干毛巾放进柜子里。|two-way-prepositions,adjective-endings
0618|Schuh|home|n:der:Schuhe|鞋||ein Paar Schuhe~一双鞋|Mein Schuh ist nass.~我的鞋湿了。|Vor der Tür ziehe ich die nassen Schuhe aus.~我在门外脱掉湿鞋。|separable-verbs,adjective-endings
0619|See|city|n:der:Seen|湖|湖泊是 der See。die See 可表示大海。|am See~在湖边|Der See ist kalt.~湖水很凉。|Am Samstag fahren wir an den See und schwimmen dort.~周六我们去湖边，在那儿游泳。|two-way-prepositions,main-clause-v2
0620|Sonne|time|n:die:Sonnen|太阳||in der Sonne sitzen~坐在阳光下|Die Sonne scheint.~太阳出来了。|Nach dem Regen setzen wir uns noch ein bisschen in die Sonne.~雨后我们再去阳光下坐一小会儿。|verb-reflexive,main-clause-v2
0621|Speisekarte|food|n:die:Speisekarten|菜单||die Speisekarte bringen~拿菜单来|Die Speisekarte, bitte.~请给我菜单。|Könnten Sie uns bitte noch eine Speisekarte bringen?~您能再给我们拿一份菜单吗？|polite-request,pronoun-dative
0622|Straßenbahn|city|n:die:Straßenbahnen|有轨电车||mit der Straßenbahn fahren~坐有轨电车|Die Straßenbahn kommt.~电车来了。|Von hier fährt die Straßenbahn direkt zum Rathaus.~从这里有轨电车直达市政厅。|main-clause-v2,preposition-place
0623|Text|life|n:der:Texte|文本；文章||einen Text lesen~读一篇文章|Der Text ist leicht.~这篇短文很容易。|Lies den Text zuerst leise und dann laut vor.~先默读这段文字，然后大声读出来。|separable-verbs,noun-accusative
0624|Thema|life|n:das:Themen|主题；话题||über ein Thema sprechen~讨论一个话题|Das Thema ist Reisen.~主题是旅行。|Heute sprechen wir über ein Thema aus dem Alltag.~今天我们讨论一个日常生活的话题。|main-clause-v2,preposition-dat
0625|Treppe|home|n:die:Treppen|楼梯||die Treppe hinaufgehen~走上楼梯|Die Treppe ist links.~楼梯在左边。|Gehen Sie die Treppe hinauf und dann nach rechts.~请走上楼梯，然后右转。|separable-verbs,noun-accusative
0626|Unterricht|life|n:der:-|课；教学||am Unterricht teilnehmen~上课|Der Unterricht fängt an.~开始上课了。|Nach dem Unterricht frage ich den Lehrer nach der Aufgabe.~课后我向老师问这道题。|main-clause-v2,preposition-dat
0627|Unterschrift|life|n:die:Unterschriften|签名||um eine Unterschrift bitten~请签名|Ihre Unterschrift, bitte.~请签名。|Die Unterschrift kommt unten rechts auf das Formular.~请在表格右下方签名。|two-way-prepositions,possessive
0628|Urlaub|time|n:der:Urlaube|假期；休假||Urlaub machen~休假|Ich habe Urlaub.~我在休假。|Im Urlaub fahren wir gern mit dem Zug in die Berge.~休假时我们喜欢坐火车去山里。|main-clause-v2,preposition-dat
0629|Vorname|greetings|n:der:Vornamen|名（与姓相对）|单数属格常见 Vornamens。|den Vornamen nennen~报出名字|Mein Vorname ist Nora.~我的名字是诺拉。|In die erste Zeile schreiben Sie bitte Ihren Vornamen.~请在第一行写您的名。|noun-accusative,adjective-endings
0630|Wetter|time|n:das:-|天气||schönes Wetter~好天气|Das Wetter ist gut.~天气很好。|Bei schönem Wetter essen wir auf dem Balkon.~天气好时我们在阳台吃饭。|adjective-endings,main-clause-v2
0631|Wind|time|n:der:Winde|风||starker Wind~大风|Der Wind ist stark.~风很大。|Bei starkem Wind bleiben wir lieber in der Wohnung.~风大时我们更愿意待在屋里。|adjective-endings,main-clause-v2
0632|Zeit|time|n:die:Zeiten|时间；空闲||keine Zeit haben~没空|Ich habe keine Zeit.~我没时间。|Hast du nach dem Essen noch Zeit für einen Spaziergang?~饭后你还有空散步吗？|preposition-acc,direct-questions
0633|Zeitung|life|n:die:Zeitungen|报纸||Zeitung lesen~读报|Die Zeitung liegt hier.~报纸在这儿。|Beim Frühstück liest meine Mutter die Zeitung.~妈妈吃早饭时读报。|preposition-dat,main-clause-v2
0634|Zoll|city|n:der:-|海关|指过关时常用单数。|durch den Zoll~通过海关|Wo ist der Zoll?~海关在哪儿？|Nach der Landung gehen wir zuerst durch den Zoll.~飞机着陆后，我们先过海关。|preposition-acc,main-clause-v2
0635|Welt|city|n:die:Welten|世界||um die Welt reisen~环游世界|Die Welt ist groß.~世界很大。|Unsere Nachbarin möchte mit dem Schiff um die Welt reisen.~我们的女邻居想坐船环游世界。|sentence-bracket,preposition-acc
0636|Kunde|life|n:der:Kunden|顾客；客户|阳性弱变化，单数宾格和与格均用 Kunden。|einen Kunden beraten~给一位顾客提供建议|Der Kunde wartet.~顾客在等。|Die Verkäuferin zeigt dem Kunden eine günstigere Jacke.~店员给顾客看一件更便宜的夹克。|noun-weak,adjective-comparison
0637|Verkäufer|life|n:der:Verkäufer|男店员；销售人员||den Verkäufer fragen~问店员|Der Verkäufer ist nett.~店员很亲切。|Der Verkäufer bringt mir die Schuhe in einer anderen Größe.~店员给我拿来另一尺码的鞋。|pronoun-dative,adjective-endings
0638|Hobby|hobbies|n:das:Hobbys|爱好||ein Hobby haben~有一项爱好|Lesen ist mein Hobby.~阅读是我的爱好。|In unserer Gruppe sprechen wir heute über unsere Hobbys.~我们小组今天谈各自的爱好。|possessive,noun-plural
0639|Gruppe|life|n:die:Gruppen|小组；群体||in einer Gruppe~在小组里|Unsere Gruppe ist klein.~我们小组人很少。|In kleinen Gruppen können alle Teilnehmer zu Wort kommen.~在小组里，每位参加者都有机会发言。|adjective-endings,main-clause-v2
0640|Gespräch|greetings|n:das:Gespräche|谈话；对话||ein Gespräch führen~进行一场谈话|Wir haben ein kurzes Gespräch.~我们简短谈一谈。|Nach dem Gespräch schreibe ich mir die wichtigsten Punkte auf.~谈完后我把最重要的几点记下来。|separable-verbs,adjective-comparison
`,
  existing: `
Buch|ein Buch lesen~读一本书|Am Sonntag lese ich meinem Kind ein Buch vor.~星期天我读一本书给孩子听。|sentence-bracket,noun-dative
Haus|vor dem Haus~在房子前面|Vor dem Haus stehen zwei Fahrräder.~房子前面停着两辆自行车。|main-clause-v2
Wasser|ein Glas Wasser~一杯水|Nach dem Sport trinke ich ein großes Glas Wasser.~运动后我喝一大杯水。|main-clause-v2,adjective-endings
lernen|Deutsch lernen~学德语|Nach der Arbeit lerne ich eine Stunde Deutsch.~下班后我学一小时德语。|main-clause-v2
gut|gut schmecken~味道好|Der Kuchen schmeckt gut, aber die Suppe ist zu salzig.~蛋糕好吃，不过汤太咸了。|coordinators
in|im Zimmer~在房间里|Ich stelle den Stuhl in die Küche. Jetzt steht er in der Küche.~我把椅子搬到厨房。现在椅子在厨房里。|two-way-prepositions
Name|den Namen nennen~报出名字|Schreiben Sie Ihren Namen bitte oben auf das Blatt.~请把您的姓名写在纸的上方。|noun-weak,possessive
heißen|Wie heißt du?~你叫什么名字？|Wie heißt die Straße hinter dem Bahnhof?~火车站后面那条街叫什么？|direct-questions
kommen|zu Besuch kommen~来做客|Kommst du am Sonntag mit deiner Familie zu Besuch?~星期天你和家人一起来做客吗？|direct-questions,preposition-dat
wohnen|allein wohnen~独自住|Seit Mai wohne ich mit meiner Schwester in Köln.~从五月起我和姐姐一起住在科隆。|main-clause-v2,preposition-duration
sprechen|mit jemandem sprechen~和某人说话|Nach dem Unterricht spreche ich mit meiner Lehrerin.~下课后我和老师谈谈。|preposition-dat,main-clause-v2
sein|müde sein~觉得累|Am Sonntag sind wir den ganzen Tag zu Hause.~星期天我们一整天都在家。|present-irregular,main-clause-v2
haben|Zeit haben~有空|Hast du morgen nach der Arbeit Zeit für einen Kaffee?~你明天下班后有空喝杯咖啡吗？|direct-questions,present-irregular
freundlich|ein freundlicher Gruß~友好的问候|Die Verkäuferin war freundlich und hat mir geholfen.~店员很友好，还帮助了我。|adjective-predicative,past-high-frequency
neu|eine neue Tasche~一个新包|In unserer neuen Wohnung sehen wir von der Küche aus den Garten.~在新家，我们从厨房能看见花园。|adjective-endings
aus|aus Berlin kommen~来自柏林|Nimm bitte die Milch aus dem Kühlschrank.~请把牛奶从冰箱里拿出来。|preposition-dat
Brot|frisches Brot~新鲜面包|Für das Frühstück kaufe ich frisches Brot beim Bäcker.~我去面包店买新鲜面包当早餐。|adjective-endings,main-clause-v2
Milch|Milch in den Kaffee geben~往咖啡里加牛奶|Für den Kuchen brauchen wir noch einen halben Liter Milch.~做蛋糕还需要半升牛奶。|adjective-endings,main-clause-v2
Kaffee|Kaffee mit Milch~加牛奶的咖啡|Am Nachmittag trinke ich meinen Kaffee ohne Zucker.~下午我的咖啡不加糖。|preposition-acc,possessive
Tee|Tee mit Honig~加蜂蜜的茶|Wenn es draußen kalt ist, trinke ich gern heißen Tee.~外面冷的时候，我喜欢喝热茶。|subordinate-condition-concession,adjective-endings
essen|zu Mittag essen~吃午饭|Heute essen wir erst nach der Arbeit zu Abend.~今天我们下班后才吃晚饭。|present-irregular,main-clause-v2
trinken|aus einem Glas trinken~用玻璃杯喝|Wenn ich Sport mache, trinke ich mehr Wasser.~我运动时会多喝水。|subordinate-condition-concession
Banane|eine reife Banane~一根熟香蕉|Zum Frühstück schneide ich zwei Bananen in kleine Stücke.~吃早餐时我把两根香蕉切成小块。|noun-plural,main-clause-v2
Ei|ein Ei kochen~煮一个鸡蛋|Für die Gäste brauchen wir heute sechs Eier.~今天我们要给客人准备六个鸡蛋。|noun-plural
Mutter|meine Mutter anrufen~给我妈妈打电话|Am Sonntag rufe ich meine Mutter nach dem Frühstück an.~星期天我吃过早饭给妈妈打电话。|sentence-bracket,possessive
Vater|mit meinem Vater~和我爸爸一起|Mein Vater hilft mir morgen beim Umzug.~我爸爸明天帮我搬家。|pronoun-dative
Kind|mit den Kindern spielen~和孩子们一起玩|Auf dem Spielplatz spielen die Kinder bis zum Abend.~孩子们在游乐场一直玩到晚上。|noun-plural,main-clause-v2
Bruder|mein älterer Bruder~我的哥哥|Zum Geburtstag schenke ich meinem Bruder ein Buch.~生日时我送给哥哥一本书。|noun-dative,possessive
Schwester|eine jüngere Schwester~一个妹妹|Im Sommer besucht uns meine Schwester aus Berlin.~夏天，我姐姐会从柏林来看我们。|pronoun-accusative,main-clause-v2
Freund|einen Freund besuchen~探望一位朋友|Nach dem Kurs zeige ich meinem Freund die neue Schule.~下课后我带朋友看看新学校。|noun-dative,adjective-endings
Freundin|mit einer Freundin~和一位女性朋友|Am Freitag gehe ich mit meiner Freundin ins Kino.~星期五我和一位女性朋友去看电影。|preposition-dat,main-clause-v2
Familie|mit der ganzen Familie~和全家人一起|Am Sonntag essen wir mit der ganzen Familie zu Mittag.~星期天我们和全家人一起吃午饭。|adjective-endings,preposition-dat
Mann|ein junger Mann~一位年轻男子|Der Mann mit der roten Tasche wartet vor dem Bahnhof.~拿着红色包的男子正在火车站前等。|preposition-dat,adjective-endings
Frau|eine Frau fragen~问一位女士|Frag die Frau am Eingang, wo die Toiletten sind.~问一下入口处那位女士洗手间在哪儿。|indirect-questions,noun-accusative
Tisch|den Tisch decken~摆餐具|Vor dem Essen decke ich den Tisch für vier Personen.~吃饭前我摆好四个人的餐具。|main-clause-v2,noun-accusative
Stuhl|auf einem Stuhl sitzen~坐在椅子上|Kannst du einen Stuhl neben das Fenster stellen?~你可以把一把椅子放到窗边吗？|two-way-prepositions,sentence-bracket
Zimmer|ein Zimmer buchen~订一个房间|Für die Reise buche ich ein Zimmer mit zwei Betten.~这次旅行我订一个有两张床的房间。|noun-dative-plural,main-clause-v2
Tür|die Tür zumachen~关门|Mach bitte die Tür zu, denn es ist draußen kalt.~请关上门，因为外面很冷。|sentence-bracket,coordinators
Fenster|das Fenster öffnen~开窗|Am Morgen mache ich zuerst das Fenster auf.~早上我先把窗户打开。|sentence-bracket,main-clause-v2
Bett|ins Bett gehen~上床睡觉|Wenn ich müde bin, gehe ich früher ins Bett.~累的时候我会上床睡得早一些。|subordinate-condition-concession,preposition-place
Lampe|die Lampe einschalten~点灯；开灯|Neben dem Sofa steht eine kleine Lampe.~沙发旁有一盏小灯。|two-way-prepositions,adjective-endings
Küche|in der Küche kochen~在厨房做饭|Nach dem Essen räumen wir zusammen die Küche auf.~吃过饭后，我们一起收拾厨房。|sentence-bracket,main-clause-v2
Bahnhof|zum Bahnhof fahren~去火车站|Am Bahnhof holt mich meine Schwester ab.~我姐姐会到车站接我。|sentence-bracket,pronoun-accusative
Bus|auf den Bus warten~等公交|Nach zehn Uhr fährt nur noch ein Bus ins Zentrum.~十点以后，只剩一班开往市中心的公交。|main-clause-v2
Zug|den Zug nehmen~乘火车|Heute nehmen wir früher den Zug, denn wir haben einen Termin.~今天我们早一点坐火车，因为约了事情。|coordinators,noun-accusative
Straße|die Straße überqueren~过马路|Nach der Ampel biegen Sie in die erste Straße rechts ein.~过了红绿灯之后，请右转进入第一条街。|sentence-bracket
Auto|mit dem Auto fahren~开车|Wegen des Regens fahren wir heute mit dem Auto.~因为下雨，今天我们开车去。|preposition-genitive,main-clause-v2
links|nach links gehen~往左走|An der zweiten Ampel musst du nach links abbiegen.~在第二个红绿灯处，你得向左转。|sentence-bracket,main-clause-v2
rechts|rechts abbiegen~右转|Wenn du aus dem Bahnhof kommst, geh zuerst nach rechts.~走出火车站后，先往右走。|subordinate-condition-concession
Tag|jeden Tag~每天|An diesem Tag war das Geschäft schon am Vormittag geschlossen.~那天这家店上午就关门了。|main-clause-v2,past-high-frequency
Woche|nächste Woche~下周|Bis nächste Woche bleibe ich bei meiner Familie.~到下周为止我都和家人在一起。|preposition-time,main-clause-v2
Monat|im nächsten Monat~下个月|Im nächsten Monat zieht meine Freundin nach Köln.~下个月我的朋友要搬到科隆。|preposition-time,main-clause-v2
Jahr|seit einem Jahr~一年来|Seit einem Jahr arbeitet er bei dieser Firma.~过去一年他一直在这家公司工作。|preposition-duration,main-clause-v2
Uhr|um sieben Uhr~七点钟|Der Zug kommt um Viertel nach acht Uhr an.~火车八点一刻到。|preposition-time,sentence-bracket
heute|heute Abend~今天晚上|Heute Abend bleibe ich zu Hause und koche eine Suppe.~今晚我待在家煮汤。|main-clause-v2
morgen|morgen früh~明早|Morgen früh fahre ich mit meiner Schwester zum Arzt.~明早我和姐姐一起去看医生。|preposition-dat,main-clause-v2
jetzt|jetzt gleich~现在就|Jetzt muss ich los, denn der Zug fährt gleich ab.~我现在得走了，因为火车马上要开。|coordinators,sentence-bracket
früh|früh aufstehen~早起|Am Freitag muss ich früh aufstehen, weil ich um sieben arbeite.~星期五我得早起，因为七点要上班。|subordinate-basics,sentence-bracket
spät|spät nach Hause kommen~很晚回到家|Heute komme ich spät nach Hause, denn ich arbeite bis acht.~今天我很晚回家，因为我要工作到八点。|coordinators,main-clause-v2
arbeiten|im Büro arbeiten~在办公室工作|Nächste Woche arbeite ich nur von Montag bis Mittwoch.~下周我只从星期一工作到星期三。|preposition-time,main-clause-v2
machen|eine Pause machen~休息一下|Nach zwei Stunden machen wir eine kurze Pause.~两个小时后，我们休息一小会儿。|adjective-endings,main-clause-v2
kaufen|Obst kaufen~买水果|Auf dem Markt kaufe ich Äpfel für meine Nachbarin.~我在市场上给女邻居买苹果。|noun-plural,main-clause-v2
brauchen|Hilfe brauchen~需要帮助|Für den Kuchen brauchen wir drei Eier und etwas Milch.~做蛋糕我们需要三个鸡蛋和一点牛奶。|preposition-acc,main-clause-v2
schreiben|eine Nachricht schreiben~写一条消息|Schreib mir bitte, wann du am Bahnhof bist.~请发消息告诉我你几点到火车站。|pronoun-dative,indirect-questions
lesen|einen Brief lesen~读信|Am Morgen lese ich die Nachricht von meiner Mutter.~早晨我读妈妈发来的消息。|preposition-dat,main-clause-v2
fragen|nach dem Preis fragen~询问价格|Frag den Verkäufer bitte nach dem Preis für das Fahrrad.~请问问店员这辆自行车多少钱。|noun-accusative,preposition-dat
antworten|jemandem antworten~回答某人|Wenn du Zeit hast, kannst du mir heute Abend antworten.~如果你有空，今晚可以给我回复。|pronoun-dative,subordinate-condition-concession
spielen|mit Freunden spielen~和朋友们玩|Nach der Schule spielen wir im Garten Fußball.~放学后我们在花园里踢足球。|two-way-prepositions,main-clause-v2
hören|Musik hören~听音乐|Auf dem Weg zur Arbeit höre ich gern Radio.~上班路上我喜欢听广播。|main-clause-v2,preposition-place
sehen|sich morgen sehen~明天见面|Von meinem Zimmer aus sehe ich den Garten.~我从自己的房间能看到花园。|noun-accusative,main-clause-v2
schwimmen|im See schwimmen~在湖里游泳|Wenn das Wasser warm ist, schwimmen wir im See.~水暖和的时候我们在湖里游泳。|subordinate-condition-concession,two-way-prepositions
kochen|eine Suppe kochen~煮汤|Am Samstag kocht meine Mutter eine Suppe für uns alle.~周六妈妈给我们大家煮汤。|preposition-acc,main-clause-v2
Musik|leise Musik~轻柔的音乐|Beim Kochen höre ich am liebsten leise Musik.~做饭时我最喜欢听轻柔的音乐。|adjective-endings,main-clause-v2
Sport|regelmäßig Sport machen~经常运动|Vor der Arbeit mache ich eine halbe Stunde Sport.~上班前我做半小时运动。|main-clause-v2,adjective-endings
Film|einen Film sehen~看电影|Am Samstag sehen wir uns im Kino einen deutschen Film an.~周六我们去电影院看一部德国电影。|sentence-bracket,adjective-endings
gern|gern tanzen~喜欢跳舞|Am Wochenende gehe ich gern mit Mia tanzen.~周末我喜欢和米娅一起去跳舞。|main-clause-v2,preposition-dat
Adresse|die Adresse aufschreiben~写下地址|Kannst du mir bitte die Adresse vom Hotel aufschreiben?~请把酒店地址写给我好吗？|pronoun-dative,sentence-bracket
Land|in einem anderen Land~在另一个国家|In welchem Land möchte deine Schwester später arbeiten?~你姐姐以后想在哪个国家工作？|direct-questions,adjective-endings
Sprache|eine andere Sprache lernen~学另一门语言|In unserem Kurs sprechen wir über verschiedene Sprachen.~在课上我们谈论不同的语言。|noun-plural,possessive
fahren|mit dem Zug fahren~乘火车|Meine Eltern fahren im Sommer mit dem Zug ans Meer.~夏天我的父母会坐火车去海边。|preposition-dat,preposition-place
schlafen|gut schlafen~睡得好|Im Hotel schlafe ich besser, wenn das Zimmer ruhig ist.~住酒店时，房间安静我就睡得更好。|adjective-comparison,subordinate-condition-concession
groß|ein großes Haus~一栋大房子|Unsere neue Wohnung ist größer als die alte.~我们的新家比以前的大。|adjective-comparison
Nummer|die richtige Nummer~正确的号码|Schreib mir bitte deine neue Nummer auf.~请把你的新号码写给我。|sentence-bracket,possessive
Telefon|am Telefon~在电话里|Wenn ich am Telefon bin, mache ich die Tür zu.~我打电话时会把门关上。|subordinate-condition-concession,sentence-bracket
E-Mail|eine E-Mail schicken~发邮件|Nach dem Gespräch schicke ich Ihnen eine kurze E-Mail.~谈完后我会给您发封简短的邮件。|noun-dative,main-clause-v2
nehmen|den Bus nehmen~坐公交|Am Bahnhof nehmen wir den Bus zum Hotel.~我们在火车站坐公交去酒店。|noun-accusative,preposition-place
geben|jemandem die Hand geben~和某人握手|Die Lehrerin gibt jedem Kind ein Blatt Papier.~老师给每个孩子一张纸。|noun-dative,object-order
alt|ein altes Fahrrad~一辆旧自行车|Mein Fahrrad ist älter als das Fahrrad meiner Schwester.~我的自行车比姐姐的旧。|adjective-comparison
Beruf|von Beruf sein~职业是……|Welchen Beruf möchtest du später lernen?~你以后想学哪一行？|direct-questions,sentence-bracket
Tomate|frische Tomaten schneiden~切新鲜番茄|Für die Suppe schneide ich drei Tomaten klein.~煮汤时我把三个番茄切碎。|noun-plural,main-clause-v2
Kartoffel|Kartoffeln kochen~煮土豆|Zum Abendessen gibt es Kartoffeln mit Gemüse.~晚餐有土豆配蔬菜。|noun-plural,main-clause-v2
finden|den Weg finden~找到路|Findest du den Schlüssel in der kleinen Tasche?~你能在那个小包里找到钥匙吗？|direct-questions,adjective-endings
suchen|eine Wohnung suchen~找房子|Seit einem Monat suchen wir eine Wohnung in der Nähe der Schule.~我们找学校附近的房子已经一个月了。|preposition-duration,main-clause-v2
jung|ein junger Hund~一只小狗|Meine Schwester ist drei Jahre jünger als ich.~我妹妹比我小三岁。|adjective-comparison
Reis|Reis kochen~煮米饭|Heute essen wir Gemüse mit Reis, aber ohne Fleisch.~今天我们吃蔬菜配米饭，不吃肉。|preposition-acc,coordinators
Fleisch|Fleisch braten~煎肉|Für unsere Gäste gibt es Gemüse mit Reis und Fleisch.~我们给客人准备米饭配蔬菜和肉。|preposition-acc,main-clause-v2
Fisch|frischen Fisch kaufen~买新鲜的鱼|Auf dem Markt kaufe ich zwei Fische für das Abendessen.~我在市场买了两条鱼做晚饭。|noun-plural,main-clause-v2
bringen|jemandem Wasser bringen~给某人送水|Kannst du mir bitte ein Glas Wasser bringen?~你能给我拿一杯水吗？|pronoun-dative,sentence-bracket
bleiben|zu Hause bleiben~待在家|Wegen des Regens bleiben die Kinder heute zu Hause.~因为下雨，孩子们今天待在家。|preposition-genitive,main-clause-v2
schön|ein schöner Tag~美好的一天|Heute ist das Wetter so schön, dass wir draußen essen.~今天天气很好，我们就在外面吃。|subordinate-method-result
Käse|Brot mit Käse~奶酪面包|Für die Kinder kaufe ich Käse und frische Brötchen.~我给孩子们买奶酪和新鲜的小面包。|main-clause-v2,adjective-endings
Brötchen|ein frisches Brötchen~一个新鲜的小面包|Samstags kauft mein Vater frische Brötchen fürs Frühstück.~每逢星期六爸爸都会买新鲜的小面包当早餐。|main-clause-v2,adjective-endings
Frühstück|zum Frühstück~早餐时；当早餐|Vor dem Frühstück trinke ich ein Glas Wasser.~吃早饭前我喝一杯水。|preposition-time,main-clause-v2
stehen|vor der Tür stehen~站在门口|Die neue Lampe steht neben dem Bett.~新买的灯放在床旁。|two-way-prepositions,adjective-endings
sitzen|am Fenster sitzen~坐在窗边|Im Zug sitze ich meistens am Fenster.~坐火车时，我通常坐在窗边。|main-clause-v2,two-way-prepositions
billig|eine billige Fahrkarte~一张便宜的车票|Mit dem Bus ist die Fahrt billiger als mit dem Zug.~坐公交比坐火车便宜。|adjective-comparison,main-clause-v2
Obst|frisches Obst~新鲜水果|Für die Reise packe ich etwas Obst und zwei Brötchen ein.~我给旅途准备了一些水果和两个小面包。|sentence-bracket,main-clause-v2
Gemüse|frisches Gemüse kaufen~买新鲜蔬菜|Am Samstag nehme ich Gemüse und Kartoffeln vom Markt mit.~星期六我会从市场带些蔬菜和土豆回来。|sentence-bracket,main-clause-v2
Saft|ein Glas Saft~一杯果汁|Zum Frühstück hätte ich gern ein Glas Orangensaft.~早餐我想喝一杯橙汁。|polite-request,main-clause-v2
liegen|auf dem Tisch liegen~在桌上|Meine Schlüssel lagen gestern noch auf dem Tisch.~昨天我的钥匙还在桌上。|two-way-prepositions,past-narrative
warten|auf jemanden warten~等某人|Ich warte am Eingang auf dich, bis der Kurs beginnt.~我会在入口等你，直到上课。|pronoun-accusative,subordinate-time
teuer|ein teures Hotel~一家昂贵的酒店|Dieses Hotel ist im Sommer teurer als im Winter.~这家酒店夏天比冬天贵。|adjective-comparison
Sohn|mein ältester Sohn~我的大儿子|Am Freitag hole ich meinen Sohn nach der Schule ab.~星期五他放学后我去接儿子。|possessive,sentence-bracket
Tochter|mit seiner Tochter~和他的女儿一起|Er bringt seine Tochter jeden Morgen zur Schule.~他每天早晨送女儿去学校。|possessive,preposition-place
Baby|ein Baby im Arm halten~把宝宝抱在怀里|Das Baby schläft schon, deshalb sprechen wir leise.~宝宝已经睡了，所以我们小声说话。|main-clause-v2
helfen|jemandem helfen~帮助某人|Kannst du mir morgen mit den Kisten helfen?~明天你能帮我搬箱子吗？|pronoun-dative,sentence-bracket
bezahlen|bar bezahlen~付现金|Kann ich die Rechnung mit Karte statt bar bezahlen?~我可以刷卡结账吗？|preposition-dat,sentence-bracket
kaputt|kaputt sein~坏了|Mein Fahrrad ist kaputt, deshalb fahre ich heute mit dem Bus.~我的自行车坏了，所以今天我坐公交。|main-clause-v2
Großmutter|die Großmutter besuchen~去看奶奶或外婆|Ich bringe meiner Großmutter am Sonntag einen Kuchen mit.~星期天我带一个蛋糕去看奶奶。|noun-dative,sentence-bracket
Großvater|bei meinem Großvater~在祖父家|Im Sommer wohne ich eine Woche bei meinem Großvater.~夏天我去外公家住一周。|preposition-dat,main-clause-v2
Junge|ein kleiner Junge~一个小男孩|Hilf dem Jungen bitte mit der schweren Tasche.~请帮那个男孩拿一下沉重的包。|noun-weak,noun-dative
kosten|Wie viel kostet …?~……多少钱？|Was kostet die Fahrkarte bis zum Flughafen?~到机场的车票多少钱？|direct-questions,preposition-place
bestellen|etwas zu essen bestellen~点些吃的|Für die Kinder bestellen wir zuerst zwei kleine Suppen.~我们先给孩子们点两小份汤。|adjective-endings,main-clause-v2
kalt|kaltes Wasser~冷水|Heute Morgen ist es kälter als gestern.~今天早晨比昨天冷。|adjective-comparison,main-clause-v2
Mädchen|ein Mädchen aus der Klasse~班上的一个女孩|Das Mädchen mit dem roten Fahrrad wohnt neben uns.~骑红色自行车的女孩住在我们隔壁。|preposition-dat,adjective-endings
Lehrer|einen Lehrer fragen~问老师|Unser Lehrer erklärt uns die Aufgabe noch einmal.~老师再给我们讲一遍这道题。|pronoun-dative,object-order
Lehrerin|mit der Lehrerin sprechen~向女老师请教|Frag deine Lehrerin bitte nach dem neuen Termin.~请问问你的老师新时间是什么时候。|preposition-dat,possessive
öffnen|das Fenster öffnen~开窗|Könntest du das Fenster kurz öffnen?~你能把窗户开一会儿吗？|polite-request,sentence-bracket
schließen|die Tür schließen~关门|Um sechs schließt der Laden neben der Post.~邮局旁那家店六点关门。|present-irregular,main-clause-v2
fertig|mit der Arbeit fertig sein~做完工作|Wir essen, sobald der Reis fertig ist.~米饭做好我们就吃饭。|subordinate-time
Wohnung|eine Wohnung mieten~租一套房子|In unserer Wohnung gibt es zwei kleine Zimmer.~我们住处有两个小房间。|possessive,adjective-endings
Bad|im Bad sein~在浴室里|Die Handtücher liegen im Bad neben der Tür.~毛巾放在浴室门边。|two-way-prepositions
Garten|im Garten spielen~在花园里玩|Im Sommer sitzen wir abends oft im Garten.~夏天晚上我们经常坐在花园里。|main-clause-v2,two-way-prepositions
beginnen|mit dem Kurs beginnen~开始课程|Nächsten Montag beginnt unser neuer Deutschkurs.~下星期一我们的德语新课开课。|main-clause-v2,adjective-endings
aufhören|mit der Arbeit aufhören~结束工作|Der Regen hört erst am Abend auf.~雨要到晚上才停。|separable-verbs,main-clause-v2
lang|eine lange Straße~一条长长的街|Die Fahrt mit dem Bus dauert länger als mit dem Zug.~坐公交比坐火车花时间更长。|adjective-comparison
Sofa|auf dem Sofa sitzen~坐在沙发上|Wir stellen das Sofa an die Wand gegenüber dem Fenster.~我们把沙发放到窗户对面的墙边。|two-way-prepositions,preposition-dat
Kühlschrank|etwas in den Kühlschrank stellen~把东西放进冰箱|Hol bitte das Obst aus dem Kühlschrank, bevor die Gäste kommen.~客人来之前，请把水果从冰箱里拿出来。|preposition-dat,subordinate-time
Dusche|eine Dusche nehmen~洗淋浴|Nach dem Sport nehme ich eine kurze Dusche.~运动后我快速冲个澡。|adjective-endings,main-clause-v2
besuchen|Freunde besuchen~拜访朋友|Im Sommer besuchen wir unsere Freunde in Berlin.~夏天我们会去柏林看朋友。|noun-accusative,possessive
treffen|sich am Bahnhof treffen~在火车站见面|Treffen wir uns morgen um sechs vor dem Kino?~我们明天六点在电影院门口见好吗？|direct-questions,verb-reflexive
kurz|eine kurze Pause~一小会儿的休息|Nach einer kurzen Pause schreiben wir weiter.~稍作休息后，我们接着写。|preposition-dat,adjective-endings
Toilette|auf die Toilette gehen~去洗手间|Die Toiletten sind hinter der Tür links.~洗手间在那扇门后往左。|noun-plural,two-way-prepositions
Schlüssel|den Schlüssel abgeben~交还钥匙|Geben Sie den Schlüssel morgen bitte an der Rezeption ab.~请您明天在前台交还钥匙。|separable-verbs,noun-accusative
Tasche|eine Tasche tragen~提包|Ich packe den Schlüssel in meine Tasche, damit ich ihn finde.~我把钥匙放在包里，好找一些。|infinitive-purpose,possessive
leben|allein leben~独自生活|Meine Schwester lebt seit zwei Jahren in Hamburg.~我姐姐在汉堡生活两年了。|preposition-duration
reisen|mit dem Zug reisen~坐火车旅行|Im Sommer reisen wir lieber mit dem Zug als mit dem Auto.~夏天出游，我们更喜欢坐火车，少开车。|adjective-comparison,main-clause-v2
schnell|schnell laufen~跑得快|Mit dem Fahrrad bin ich schneller am Bahnhof als zu Fuß.~骑自行车比步行到车站更快。|adjective-comparison,main-clause-v2
Glas|ein Glas Milch~一杯牛奶|Stell das Glas bitte auf den kleinen Tisch.~请把杯子放在那张小桌上。|two-way-prepositions,adjective-endings
Flasche|eine Flasche Wasser~一瓶水|Für die Fahrt nehme ich zwei Flaschen Wasser mit.~路上我带两瓶水。|noun-plural,sentence-bracket
Hotel|ein Hotel buchen~预订一家酒店|Unser Hotel liegt direkt neben dem Bahnhof.~我们的酒店紧挨着火车站。|possessive,preposition-dat
tanzen|gern tanzen~喜欢跳舞|Am Samstag gehen wir nach dem Essen zusammen tanzen.~周六吃完饭我们一起去跳舞。|main-clause-v2
verstehen|etwas gut verstehen~很好地理解某事|Ich verstehe die Frage nicht. Kannst du sie wiederholen?~我没听懂问题。你能再说一遍吗？|sentence-negation,pronoun-accusative
langsam|langsam sprechen~说慢一点|Könnten Sie bitte etwas langsamer sprechen?~您能稍微说慢一点吗？|polite-request,adjective-comparison
Restaurant|im Restaurant essen~在餐厅吃饭|Zum Geburtstag essen wir in einem kleinen Restaurant am Fluss.~生日时我们去河边的一家小餐厅吃饭。|adjective-endings,main-clause-v2
Supermarkt|im Supermarkt einkaufen~在超市购物|Nach der Arbeit kaufe ich noch im Supermarkt ein.~下班后我还要去趟超市。|separable-verbs,main-clause-v2
Apotheke|zur Apotheke gehen~去药店|Die nächste Apotheke ist neben der Arztpraxis.~最近的药店在诊所旁边。|adjective-endings,preposition-dat
lachen|laut lachen~大声笑|Die Kinder lachen, wenn der kleine Hund mit dem Ball spielt.~小狗玩球时，孩子们就笑。|subordinate-condition-concession
telefonieren|mit meiner Mutter telefonieren~和妈妈通电话|Nach dem Essen telefoniere ich kurz mit meiner Mutter.~吃完饭我和妈妈打个短电话。|preposition-dat,main-clause-v2
müde|sehr müde sein~很累|Nach der langen Fahrt waren wir alle müde.~长途坐车后，我们都累了。|past-high-frequency,adjective-endings
Schule|zur Schule gehen~去学校|Vor der Schule wartet mein Vater auf mich.~我爸爸在学校门前等我。|main-clause-v2,pronoun-accusative
Flughafen|zum Flughafen fahren~去机场|Zum Flughafen nehmen wir früh am Morgen ein Taxi.~我们一早坐出租车去机场。|main-clause-v2,preposition-place
Haltestelle|an der Haltestelle warten~在车站等车|An der nächsten Haltestelle steigen wir aus.~我们在下一站下车。|separable-verbs,adjective-endings
duschen|morgens duschen~早上洗澡|Wenn ich spät nach Hause komme, dusche ich erst am nächsten Morgen.~我回家晚的话，就第二天早晨才洗澡。|subordinate-condition-concession,preposition-time
sagen|jemandem etwas sagen~告诉某人某事|Sag mir bitte, wann du morgen ankommst.~请告诉我你明天几点到。|indirect-questions,pronoun-dative
krank|krank sein~生病|Weil meine Tochter krank ist, bleibe ich heute zu Hause.~因为女儿生病，今天我待在家。|subordinate-basics
Fahrrad|mit dem Fahrrad fahren~骑自行车|Mein Bruder fährt auch bei Regen mit dem Fahrrad zur Schule.~即使下雨，哥哥也会骑车去学校。|preposition-dat,preposition-place
Taxi|ein Taxi nehmen~坐出租车|Wenn der letzte Bus weg ist, nehmen wir ein Taxi.~末班车走了的话，我们就坐出租车。|subordinate-condition-concession
Fahrkarte|eine Fahrkarte kaufen~买车票|Wo kann ich eine Fahrkarte für zwei Zonen kaufen?~我在哪里可以买跨两个区域的车票？|direct-questions,sentence-bracket
aufstehen|früh aufstehen~早起|Am Sonntag stehe ich erst nach neun auf.~星期天我九点以后才起床。|separable-verbs,main-clause-v2
einkaufen|im Supermarkt einkaufen~在超市购物|Ich kaufe am Freitag ein, weil der Laden am Sonntag zu hat.~我星期五去买东西，因为那家店星期天不开。|separable-verbs,subordinate-basics
frei|einen Platz frei halten~留一个座位|Am Freitag habe ich frei und besuche meine Eltern.~周五我休息，要去看望爸妈。|main-clause-v2
Stadt|in der Stadt leben~住在城里|Unsere Stadt ist kleiner als die Stadt, in der meine Schwester wohnt.~我们的城市比我姐姐住的那个小。|adjective-comparison,relative-prep-genitive
Bank|zur Bank gehen~去银行|Die Bank öffnet erst um neun, deshalb warte ich im Café.~银行九点才开门，所以我在咖啡馆等。|preposition-time,main-clause-v2
Stunde|eine halbe Stunde~半小时|Die Fahrt dauert eine halbe Stunde länger als sonst.~这一趟比平时多花半小时。|adjective-comparison
anrufen|jemanden anrufen~给某人打电话|Wenn ich am Bahnhof bin, rufe ich dich an.~到了火车站我就给你打电话。|separable-verbs,subordinate-condition-concession
mitkommen|ins Kino mitkommen~一起去看电影|Ich gehe zur Post. Möchtest du mitkommen?~我要去邮局。你想一起去吗？|sentence-bracket,modal-basics
richtig|die richtige Antwort~正确答案|Schreib die richtige Nummer bitte auf diesen Zettel.~请把正确的号码写在这张纸条上。|adjective-endings,sentence-bracket
Minute|in fünf Minuten~五分钟后|In zehn Minuten fährt der letzte Bus ab.~最后一班公交十分钟后开。|preposition-time,sentence-bracket
Abend|am Abend~傍晚；晚上|Am nächsten Abend essen wir bei deinen Eltern.~第二天晚上我们到你父母家吃饭。|adjective-endings,main-clause-v2
Nacht|in der Nacht~在夜间|In der Nacht ist es hier selbst im Sommer kalt.~即便在夏天，这里夜里也很冷。|preposition-time,main-clause-v2
abholen|jemanden vom Bahnhof abholen~去火车站接某人|Holst du mich morgen um acht vom Bahnhof ab?~你明天八点来火车站接我吗？|separable-verbs,pronoun-accusative
wissen|etwas genau wissen~清楚地知道某事|Weißt du schon, wann der Kurs beginnt?~你已经知道课程什么时候开始了吗？|present-irregular,indirect-questions
falsch|die falsche Adresse~错误的地址|Wir sind an der falschen Haltestelle ausgestiegen.~我们下错站了。|adjective-endings,perfect-participle
Termin|einen Termin haben~有预约|Für morgen habe ich einen Termin bei der Ärztin.~我预约了明天看医生。|preposition-dat,main-clause-v2
Arbeit|nach der Arbeit~下班后|Nach der Arbeit fahre ich heute direkt nach Hause.~今天下班后我直接回家。|main-clause-v2,preposition-place
Computer|am Computer arbeiten~用电脑工作|Am Computer mache ich heute nur meine Hausaufgaben.~我今天用电脑只做作业。|main-clause-v2,possessive
bekommen|einen Brief bekommen~收到一封信|Für den Kurs bekommst du morgen eine neue Nachricht.~明天你会收到一条关于课程的新消息。|adjective-endings,main-clause-v2
wollen|etwas kaufen wollen~想买某物|Wir wollen am Freitag früher losfahren, denn der Weg ist lang.~我们周五想早点出发，因为路很长。|modal-basics,sentence-bracket
leicht|eine leichte Tasche~一个轻便的包|Dieser Koffer ist leichter als meine große Tasche.~这个行李箱比我的大包还轻。|adjective-comparison
Handy|mit dem Handy bezahlen~用手机付款|Kann man die Fahrkarte auch mit dem Handy kaufen?~也能用手机买车票吗？|preposition-dat,sentence-bracket
Geld|Geld wechseln~兑换钱币|Kann ich hier am Schalter Geld wechseln?~我能在这儿的柜台换钱吗？|direct-questions,sentence-bracket
Foto|ein Foto machen~拍照|Können Sie bitte ein Foto von unserer Familie machen?~您能帮我们家拍张照吗？|possessive,sentence-bracket
können|gut kochen können~会做饭|Wir können heute zusammen kochen, wenn du Zeit hast.~你有空的话，我们今天可以一起做饭。|modal-basics,subordinate-condition-concession
müssen|früh aufstehen müssen~不得不早起|Morgen müssen wir früher aufstehen, denn der Zug fährt schon um sieben.~明天我们得早点起床，因为火车七点就开了。|modal-basics,sentence-bracket
schwer|eine schwere Tasche~一个沉重的包|Die Aufgabe ist schwerer als die letzte, aber ich kann sie lösen.~这一题比上一题难，但我能做出来。|adjective-comparison,pronoun-accusative
`,
}

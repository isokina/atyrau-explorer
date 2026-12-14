// Local metres east and south of the map origin. Angles are degrees from south and horizon.
const blue='#1875ec', purple='#8057d5', green='#229458', amber='#dc8116', red='#de5450'

function stop(view, en, ru, kk) {
  return { ...view, name:{en:en[0],ru:ru[0],kk:kk[0]}, text:{en:en[1],ru:ru[1],kk:kk[1]} }
}

export const landmarks = [
  stop({id:'mosque', icon:'mosque', color:blue, x:-650,z:-94,y:39,top:113,yaw:29,tilt:25,distance:323},
    ['Imangali Mosque','Twin minarets and a blue dome rise beside Satpayev Avenue, near Isatay and Makhambet Square.'],
    ['Мечеть Имангали','Два минарета и голубой купол возвышаются у проспекта Сатпаева, рядом с площадью Исатая и Махамбета.'],
    ['Иманғали мешіті','Қос мұнаралы, көк күмбезді мешіт Сәтбаев даңғылында, Исатай мен Махамбет алаңының жанында орналасқан.']),
  stop({id:'bridge', icon:'bridge', color:purple, x:775,z:6,y:13,top:26,yaw:39,tilt:25,distance:630},
    ['Central Bridge','The 1965 road bridge crosses the Ural River between the European and Asian sides of Atyrau.'],
    ['Центральный мост','Автомобильный мост через Урал построен в 1965 году. Он соединяет европейскую и азиатскую части Атырау.'],
    ['Орталық көпір','1965 жылы салынған көпір Жайықтың екі жағасындағы Атыраудың Еуропа мен Азия бөліктерін жалғайды.']),
  stop({id:'park', icon:'trees', color:green, x:-954,z:693,y:19,top:50,yaw:-38,tilt:31,distance:304},
    ['Retro Park','Tree-lined paths wind around a small pond and a riverside pavilion inside a bend of the Ural.'],
    ['Ретро-парк','В излучине Урала тенистые дорожки огибают небольшой пруд с беседкой на берегу.'],
    ['Ретро саябағы','Жайықтың иініндегі саябақта ағаштар арасындағы жолдар шағын тоған мен жағалаудағы күркені айналып өтеді.']),
  stop({id:'cathedral', icon:'church', color:amber, x:-363,z:-1010,y:33,top:92,yaw:-36,tilt:23,distance:277},
    ['Assumption Cathedral','This red-brick Orthodox cathedral dates to the late 19th century. Blue domes crown its nave and bell tower.'],
    ['Успенский собор','Православный собор из красного кирпича построен в конце XIX века. Над храмом и колокольней видны синие купола.'],
    ['Успен соборы','Қызыл кірпіштен қаланған православие соборы XIX ғасырдың соңында салынған. Ғибадатхана мен қоңырау мұнарасын көк күмбездер көмкерген.']),
  stop({id:'stadium', icon:'landmark', color:red, x:-26,z:1212,y:13,top:40,yaw:-45,tilt:39,distance:480},
    ['Munayshy Stadium','Home to FC Atyrau, the stadium sits just south of the river bend. Its running track circles the football pitch.'],
    ['Стадион «Мунайшы»','Домашняя арена ФК «Атырау» находится к югу от излучины Урала. Вокруг футбольного поля идут беговые дорожки.'],
    ['«Мұнайшы» стадионы','«Атырау» футбол клубының алаңы өзен иінінің оңтүстігінде орналасқан. Алаңды жүгіру жолы айнала қоршап тұр.']),
]

// OSM IDs identify the mapped site. A footprint ID marks a building replaced by a miniature.
const central = [
  stop({id:'theatre',osm:4533776994,footprint:125004408,icon:'drama',color:purple,x:1836,z:-6,y:15,top:39,yaw:-78,tilt:26,distance:195},
    ['Makhambet Theatre','The regional drama theatre on Abay Street bears the name of the Kazakh poet Makhambet Utemisuly.'],
    ['Театр имени Махамбета','Областной драматический театр на улице Абая носит имя казахского поэта Махамбета Утемисова.'],
    ['Махамбет театры','Абай көшесіндегі облыстық драма театрына қазақ ақыны Махамбет Өтемісұлының есімі берілген.']),
  stop({id:'gallery',osm:4265347233,footprint:124992104,icon:'palette',color:red,x:1045,z:-171,y:9,top:23,yaw:63,tilt:32,distance:139},
    ['Sariyev Art Museum','Named for painter Shaimardan Sariyev, the art museum is a short walk from the eastern end of Central Bridge.'],
    ['Музей имени Сариева','Художественный музей имени Шаймардана Сариева находится недалеко от восточного въезда на Центральный мост.'],
    ['Сәриев музейі','Суретші Шаймардан Сәриев атындағы көркемсурет музейі Орталық көпірдің шығыс жағына жақын орналасқан.']),
  stop({id:'beach',osm:655365588,icon:'waves',color:blue,x:792,z:-421,y:4,top:10,yaw:-56,tilt:35,distance:169},
    ['City Beach','A narrow strip of beach follows the east bank of the Ural, upstream from Central Bridge.'],
    ['Городской пляж','Узкая полоса пляжа тянется вдоль восточного берега Урала выше по течению от Центрального моста.'],
    ['Қалалық жағажай','Жағажай Жайықтың шығыс жағалауымен Орталық көпірден өзеннің жоғары ағысына қарай созылады.']),
]

const saryArka = [
  stop({id:'square',osm:130774416,icon:'landmark',color:amber,x:-435,z:-281,y:12,top:33,yaw:26,tilt:24,distance:147},
    ['Isatay and Makhambet Square','The monument to Isatay Taymanuly and Makhambet Utemisuly stands at the northern end of the square.'],
    ['Площадь Исатая и Махамбета','В северной части площади стоит памятник Исатаю Тайманову и Махамбету Утемисову.'],
    ['Исатай мен Махамбет алаңы','Алаңның солтүстік бөлігінде Исатай Тайманұлы мен Махамбет Өтемісұлына арналған ескерткіш тұр.']),
  stop({id:'dombra',osm:6761137187,icon:'music',color:blue,x:-429,z:-153,y:7,top:20,yaw:-25,tilt:37,distance:120},
    ['Dombra Fountain','The fountain takes its name from the dombra, a two-stringed Kazakh instrument. More fountains line the south end of the square.'],
    ['Фонтан «Домбра»','Фонтан назван в честь казахского двухструнного инструмента. Другие фонтаны тянутся вдоль южного края площади.'],
    ['«Домбыра» субұрқағы','Субұрқақ қазақтың қос ішекті аспабының атымен аталады. Алаңның оңтүстігінде де бір қатар субұрқақ бар.']),
  stop({id:'satpayev',osm:126387690,icon:'landmark',color:green,x:-159,z:34,y:8,top:21,yaw:-55,tilt:29,distance:116},
    ['Satpayev Memorial','Two small fountains flank the memorial to the Kazakh geologist Kanysh Satpayev.'],
    ['Памятник Сатпаеву','Рядом с памятником казахскому геологу Канышу Сатпаеву расположены два небольших фонтана.'],
    ['Сәтбаев ескерткіші','Қазақ геологі Қаныш Сәтбаевтың ескерткіші жанында екі шағын субұрқақ бар.']),
]

const kaspiy = [
  stop({id:'library',osm:152626994,footprint:152626994,icon:'book-open',color:purple,x:283,z:202,y:9,top:24,yaw:113,tilt:29,distance:122},
    ['Children’s Library','The regional children’s library is a two-storey building on Studenchesky Avenue, north of the university.'],
    ['Детская библиотека','Двухэтажное здание областной детской библиотеки стоит на проспекте Студенческом, к северу от университета.'],
    ['Балалар кітапханасы','Облыстық балалар кітапханасының екі қабатты ғимараты Студенттер даңғылында, университеттің солтүстігінде орналасқан.']),
  stop({id:'university',osm:760836704,footprint:760836704,icon:'graduation-cap',color:blue,x:237,z:733,y:13,top:31,yaw:139,tilt:31,distance:219},
    ['Atyrau University','The campus faces a square named after Khalel Dosmukhameduly, the physician and scholar whose name the university also bears.'],
    ['Атырауский университет','Перед университетом находится площадь имени врача и учёного Халела Досмухамедова. Его имя носит и сам университет.'],
    ['Атырау университеті','Университет алдындағы алаң дәрігер әрі ғалым Халел Досмұхамедұлының есімімен аталады. Университетке де оның есімі берілген.']),
  stop({id:'burevestnik',osm:130854328,icon:'goal',color:green,x:357,z:812,y:6,top:24,yaw:56,tilt:44,distance:241},
    ['Burevestnik Stadium','The football pitch sits just east of the university. Look for the running track and the smaller courts around it.'],
    ['Стадион «Буревестник»','К востоку от университета расположено футбольное поле. Вокруг него видны беговые дорожки и небольшие спортивные площадки.'],
    ['«Буревестник» стадионы','Университеттің шығысындағы футбол алаңын жүгіру жолдары мен шағын спорт алаңдары қоршап тұр.']),
]

const dostyk = [
  stop({id:'fariza',osm:4540044189,icon:'book-open',color:purple,x:-837,z:-80,y:7,top:20,yaw:33,tilt:28,distance:113},
    ['Fariza Memorial','This monument honours Fariza Ongarsynova, a poet from the Atyrau region. The mosque is just to the east.'],
    ['Памятник Фаризе','Памятник посвящён поэтессе Фаризе Онгарсыновой, уроженке Атырауской области. Чуть восточнее видна мечеть.'],
    ['Фариза ескерткіші','Ескерткіш Атырау өңірінде туған ақын Фариза Оңғарсыноваға арналған. Шығыс жағында мешіт көрінеді.']),
  stop({id:'hotel',osm:130656057,footprint:130656057,icon:'hotel',color:amber,x:-940,z:50,y:12,top:29,yaw:164,tilt:50,distance:152},
    ['Kazakhstan Hotel','The hotel stands on Satpayev Avenue. The small landscaped squares along the avenue lead toward the mosque.'],
    ['Гостиница «Казахстан»','Гостиница находится на проспекте Сатпаева. Вдоль проспекта в сторону мечети тянутся небольшие скверы.'],
    ['«Қазақстан» қонақ үйі','Қонақ үй Сәтбаев даңғылында орналасқан. Мешітке қарай даңғыл бойымен шағын гүлзарлар тізіліп жатыр.']),
  stop({id:'court',osm:126387317,icon:'goal',color:green,x:-1078,z:239,y:3,top:12,yaw:-12,tilt:38,distance:119},
    ['Dostyk Sports Court','A small neighbourhood court sits among the residential blocks a short distance from the river.'],
    ['Спортплощадка Достыка','Между жилыми домами недалеко от реки расположена небольшая дворовая спортивная площадка.'],
    ['Достық спорт алаңы','Өзенге жақын тұрғын үйлердің арасында шағын спорт алаңы бар.']),
]

const zhilgorodok = [
  stop({id:'palace',osm:5750700926,footprint:129736110,icon:'music',color:purple,x:-827,z:750,y:13,top:32,yaw:172,tilt:27,distance:155},
    ['Kurmangazy Palace','The Palace of Culture near Retro Park is named for the celebrated dombra player and composer Kurmangazy.'],
    ['Дворец культуры Курмангазы','Дворец культуры у Ретро-парка носит имя выдающегося домбриста и композитора Курмангазы.'],
    ['Құрманғазы мәдениет сарайы','Ретро саябағы жанындағы мәдениет сарайына әйгілі күйші әрі композитор Құрманғазының есімі берілген.']),
  stop({id:'skate',osm:734153795,icon:'bike',color:red,x:-976,z:837,y:4,top:12,yaw:-37,tilt:40,distance:121},
    ['Riverside Skate Park','The skate park is tucked between a basketball court and the approach to the footbridge.'],
    ['Скейт-парк у реки','Скейт-парк находится между баскетбольной площадкой и спуском к пешеходному мосту.'],
    ['Жағалаудағы скейт-парк','Скейт-парк баскетбол алаңы мен жаяу жүргіншілер көпіріне апаратын жолдың арасында орналасқан.']),
  stop({id:'footbridge',osm:118700176,icon:'bridge',color:blue,x:-1146,z:990,y:23,top:57,yaw:4,tilt:24,distance:453},
    ['Independence Footbridge','Named for ten years of Kazakhstan’s independence, the arched footbridge crosses the Ural near Retro Park.'],
    ['Мост Независимости','Арочный пешеходный мост через Урал у Ретро-парка назван в честь десятилетия независимости Казахстана.'],
    ['Тәуелсіздік көпірі','Ретро саябағы маңындағы Жайықтан өтетін аркалы жаяу жүргіншілер көпірі Қазақстан тәуелсіздігінің он жылдығына арналған.']),
]

const avangard = [
  stop({id:'keremet',osm:712657520,icon:'ferris-wheel',color:red,x:-1557,z:1196,y:27,top:62,yaw:23,tilt:26,distance:191},
    ['Keremet Park','Keremet amusement park sits beside Victory Park. A colourful observation wheel marks it in this miniature.'],
    ['Парк «Керемет»','Парк аттракционов «Керемет» расположен рядом с парком Победы. На макете его легко найти по яркому колесу обозрения.'],
    ['«Керемет» саябағы','«Керемет» ойын-сауық саябағы Жеңіс саябағының жанында орналасқан. Макеттен оны түрлі түсті шолу дөңгелегінен тануға болады.']),
  stop({id:'victory',osm:334733688,icon:'trees',color:green,x:-1600,z:1362,y:9,top:31,yaw:-39,tilt:33,distance:198},
    ['Victory Park','Tree-lined paths meet at the memorial area near the bend in the Ural. The park is dedicated to the memory of the Second World War.'],
    ['Парк Победы','В излучине Урала аллеи парка сходятся у мемориала. Парк посвящён памяти участников Великой Отечественной войны.'],
    ['Жеңіс саябағы','Жайық иініндегі саябақтың аллеялары мемориалға келіп түйіседі. Саябақ Ұлы Отан соғысына қатысқандарды еске алуға арналған.']),
  stop({id:'cinema',osm:2503734563,footprint:119369212,icon:'film',color:purple,x:-1980,z:1304,y:11,top:30,yaw:91,tilt:31,distance:212},
    ['Arsenal Cinema','The cinema is inside the Avangard shopping centre, west of the two parks.'],
    ['Кинотеатр «Арсенал»','Кинотеатр находится в торговом центре «Авангард», к западу от двух парков.'],
    ['«Арсенал» кинотеатры','Кинотеатр екі саябақтың батысындағы «Авангард» сауда орталығында орналасқан.']),
]

const atamura = [
  stop({id:'canal',osm:383272583,icon:'waves',color:blue,x:-1565,z:-1871,y:4,top:12,yaw:-48,tilt:33,distance:156},
    ['Mostovoy Canal','Bigeldinov Street crosses the narrow Yerik Mostovoy Canal at the western approach to Atamura.'],
    ['Канал Ерик Мостовой','На западном подъезде к Атамуре улица Бигельдинова пересекает узкий канал Ерик Мостовой.'],
    ['Ерик Мостовой каналы','Атамұраға батыстан кіреберісте Бигелдинов көшесі жіңішке Ерик Мостовой каналын кесіп өтеді.']),
  stop({id:'street',osm:442684004,icon:'house',color:amber,x:-981,z:-2012,y:6,top:12,yaw:65,tilt:32,distance:164},
    ['Second Street','Rows of low houses and long parallel streets give this part of Atamura a very different skyline from central Atyrau.'],
    ['Вторая улица','Ряды невысоких домов и длинные параллельные улицы отличают эту часть Атамуры от центра Атырау.'],
    ['Екінші көше','Атамұраның осы бөлігінде аласа үйлер қатарласа тізілген. Ұзын көшелер бір-біріне параллель жатыр.']),
  stop({id:'school',osm:130656055,footprint:127853748,icon:'graduation-cap',color:green,x:-304,z:-2208,y:11,top:28,yaw:-29,tilt:35,distance:211},
    ['Gagarin School','School No. 4 is named after cosmonaut Yuri Gagarin. A sports pitch separates the school from Isatay Taimanov Avenue.'],
    ['Школа имени Гагарина','Школа № 4 носит имя космонавта Юрия Гагарина. От проспекта Исатая Тайманова её отделяет спортивная площадка.'],
    ['Гагарин мектебі','№ 4 мектепке ғарышкер Юрий Гагариннің есімі берілген. Мектеп пен Исатай Тайманов даңғылының арасында спорт алаңы бар.']),
]

// The portrait views line up stops along the tall axis, leaving room for the controls.
export const overview = {name:{en:'City overview',ru:'Весь город',kk:'Жалпы көрініс'}, x:-180,z:681,yaw:-23,tilt:33,distance:2440,
  portrait:{x:-689,z:262,yaw:-10,tilt:36,distance:3040},stops:landmarks}
export const districts = [
  overview,
  {name:{en:'Central',ru:'Центральный',kk:'Орталық'}, x:1330,z:-98,yaw:-22,tilt:46,distance:1660,
    portrait:{x:1012,z:-169,yaw:-110,distance:2520},stops:central},
  {name:{en:'Sary Arka',ru:'Сары Арка',kk:'Сарыарқа'}, x:-310,z:-70,yaw:-38,tilt:44,distance:1000,
    portrait:{x:-302,z:-114,yaw:25,distance:1360},stops:saryArka},
  {name:{en:'Kaspiy',ru:'Каспий',kk:'Каспий'}, x:283,z:606,yaw:36,tilt:46,distance:1330,
    portrait:{x:347,z:733,yaw:20,distance:1600},stops:kaspiy},
  {name:{en:'Dostyk',ru:'Достык',kk:'Достық'}, x:-953,z:137,yaw:38,tilt:42,distance:935,
    portrait:{x:-906,z:-42,yaw:140,distance:920},stops:dostyk},
  {name:{en:'Zhilgorodok',ru:'Жилгородок',kk:'Жилгородок'}, x:-991,z:961,yaw:44,tilt:43,distance:1050,
    portrait:{x:-1063,z:951,yaw:-50,distance:960},stops:zhilgorodok},
  {name:{en:'Avangard',ru:'Авангард',kk:'Авангард'}, x:-1769,z:1330,yaw:-36,tilt:46,distance:1170,
    portrait:{x:-1851,z:1349,yaw:-75,distance:1200},stops:avangard},
  {name:{en:'Atamura',ru:'Атамура',kk:'Атамұра'}, x:-852,z:-1885,yaw:6,tilt:46,distance:2200,
    portrait:{x:-1206,z:-1904,yaw:-75,distance:2800},stops:atamura},
]

export const districtStops=districts.slice(1).flatMap(area=>area.stops)

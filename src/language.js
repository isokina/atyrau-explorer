const en = {
  title:'Atyrau · 3D city explorer', city:'Atyrau', country:'Kazakhstan', river:'Ural River',
  canvas:'Interactive 3D map of Atyrau. Pan with the arrow buttons, arrow keys or WASD. Zoom with + and −. Press Home to reset.',
  pins:'Places on the map', home:'Atyrau, Kazakhstan. Return to city overview', overview:'City overview',
  districts:'Districts', time:'Time of day', day:'Day', night:'Night', language:'Language', info:'About the map',
  mapControls:'Map controls', move:'Move around the map', up:'Move up', down:'Move down', left:'Move left', right:'Move right',
  north:'Point north', northLetter:'N', zoomIn:'Zoom in', zoomOut:'Zoom out', reset:'Reset view', full:'Full screen', exitFull:'Exit full screen',
  places:'Places to explore', landmarks:'Landmarks', nearby:'Nearby places', collapse:'Hide places', expand:'Show places',
  play:'Play tour', pause:'Pause tour', tour:'Guided tour', previous:'Previous stop', next:'Next stop', exit:'Close tour',
  fly:name=>`Fly to ${name}`, position:(n,total,local)=>`${local?'Stop':'Landmark'} ${n} of ${total}`,
  credit:'© OpenStreetMap contributors', data:'Map data', controls:'Controls', close:'Close',
  aboutTitle:'Atyrau in miniature', intro:'Explore both banks of the Ural River in central Atyrau, Kazakhstan. Each district has three nearby stops. Return to the city overview for the five main landmarks.',
  model:'How to read the model',
  method:(n,h,l,t)=>`Buildings use simplified footprints. Of ${n} mapped footprints, ${h} have usable height tags. For ${l}, height is estimated at 3.2 m per floor plus 1 m. The other ${t} use estimates based on building type and area.`,
  accuracy:'The landmarks and details such as park rides are artistic interpretations. Heights and sizes are exaggerated for visibility. Small structures, courtyards and islands may be omitted. Trees, colours, lights and traffic are illustrative. District views have approximate centres and include nearby places beyond district boundaries.',
  licenses:'Map data and licenses', source:'Geofabrik Kazakhstan extract, 12 December 2026', database:'Adapted database license',
  download:'Download the local map data', notices:'View license notices',
  moveKeys:'Click the arrows around the compass or press the arrow keys or WASD to move.',
  moveDrag:'You can also drag with two fingers or the right mouse button.',
  orbit:'Orbit and tilt', orbitHelp:'Drag with one finger or the left mouse button. Hold Shift and use A/D to rotate or W/S to tilt.',
  zoom:'Zoom', zoomHelp:'Pinch, scroll or press + and −.', visit:'Explore a district',
  visitHelp:'Choose a district, then tap a pin or card to fly there. Play the tour to visit every stop. Moving the map pauses the tour.',
  resetHelp:'Tap Atyrau or Reset view, or press Home.', loading:'Loading Atyrau…', reload:'Reload map',
  webgl:'This map needs WebGL 2. Enable hardware acceleration and reload.', failed:'Atyrau couldn’t load. Check the local map files and reload.',
}

const ru = {
  title:'Атырау · 3D-карта города', city:'Атырау', country:'Казахстан', river:'Урал',
  canvas:'Интерактивная 3D-карта Атырау. Для перемещения используйте стрелки на экране, клавиши со стрелками или WASD. Масштаб меняется клавишами + и −. Home возвращает общий вид.',
  pins:'Места на карте', home:'Атырау, Казахстан. Вернуться к общему виду', overview:'Весь город',
  districts:'Районы', time:'Время суток', day:'День', night:'Ночь', language:'Язык', info:'О карте',
  mapControls:'Управление картой', move:'Перемещение по карте', up:'Вверх', down:'Вниз', left:'Влево', right:'Вправо',
  north:'Повернуть на север', northLetter:'С', zoomIn:'Приблизить', zoomOut:'Отдалить', reset:'Сбросить вид', full:'На весь экран', exitFull:'Выйти из полноэкранного режима',
  places:'Интересные места', landmarks:'Главные места', nearby:'Места рядом', collapse:'Скрыть места', expand:'Показать места',
  play:'Начать тур', pause:'Приостановить тур', tour:'Экскурсия', previous:'Предыдущее место', next:'Следующее место', exit:'Закрыть тур',
  fly:name=>`Перейти к месту «${name}»`, position:(n,total)=>`Остановка ${n} из ${total}`,
  credit:'© Участники OpenStreetMap', data:'Данные карты', controls:'Управление', close:'Закрыть',
  aboutTitle:'Атырау в миниатюре', intro:'Исследуйте центр Атырау на обоих берегах Урала. В каждом районе есть три остановки. Вернитесь к общему виду, чтобы увидеть пять главных достопримечательностей.',
  model:'Как устроена модель',
  method:(n,h,l,t)=>`Контуры зданий упрощены. Всего на карте ${n} контуров. Для ${h} из них указана высота. Для ${l} контуров высота рассчитана по числу этажей из расчёта 3,2 м на этаж плюс 1 м. Для остальных ${t} она оценена по типу и площади здания.`,
  accuracy:'Достопримечательности и детали, например аттракционы, показаны условно. Для наглядности высота и размеры увеличены. Мелкие постройки, дворы и острова могут отсутствовать. Деревья, цвета, освещение и движение машин условны. Центры районов указаны приблизительно. Маршруты включают и места за их границами.',
  licenses:'Данные карты и лицензии', source:'Выгрузка Geofabrik по Казахстану от 12 декабря 2026 года', database:'Лицензия адаптированной базы данных',
  download:'Скачать данные карты', notices:'Тексты лицензий',
  moveKeys:'Чтобы перемещаться, нажимайте стрелки вокруг компаса, клавиши со стрелками или WASD.',
  moveDrag:'Карту также можно перетаскивать двумя пальцами или правой кнопкой мыши.',
  orbit:'Поворот и наклон', orbitHelp:'Проведите одним пальцем или зажмите левую кнопку мыши и перетащите карту. Удерживайте Shift и нажимайте A/D для поворота или W/S для наклона.',
  zoom:'Масштаб', zoomHelp:'Сведите или разведите пальцы, прокрутите колёсико мыши или нажмите + и −.', visit:'Прогулка по району',
  visitHelp:'Выберите район и нажмите на метку или карточку места. Запустите тур, чтобы увидеть все остановки. При перемещении по карте тур приостанавливается.',
  resetHelp:'Нажмите «Атырау», кнопку сброса вида или клавишу Home.', loading:'Загружаем Атырау…', reload:'Перезагрузить карту',
  webgl:'Для карты нужен WebGL 2. Включите аппаратное ускорение и обновите страницу.', failed:'Карта Атырау не загрузилась. Проверьте локальные файлы и обновите страницу.',
}

const kk = {
  title:'Атырау · Қаланың 3D картасы', city:'Атырау', country:'Қазақстан', river:'Жайық',
  canvas:'Атыраудың интерактивті 3D картасы. Жылжу үшін экрандағы көрсеткілерді, пернетақтадағы көрсеткілерді немесе WASD пернелерін басыңыз. Масштабты + және − арқылы өзгертіңіз. Home бастапқы көріністі қайтарады.',
  pins:'Картадағы орындар', home:'Атырау, Қазақстан. Жалпы көрініске оралу', overview:'Жалпы көрініс',
  districts:'Аудандар', time:'Тәулік мезгілі', day:'Күндіз', night:'Түнде', language:'Тіл', info:'Карта туралы',
  mapControls:'Картаны басқару', move:'Картада жылжу', up:'Жоғары', down:'Төмен', left:'Солға', right:'Оңға',
  north:'Солтүстікке бұру', northLetter:'С', zoomIn:'Жақындату', zoomOut:'Алыстату', reset:'Бастапқы көрініс', full:'Толық экран', exitFull:'Толық экраннан шығу',
  places:'Көрікті жерлер', landmarks:'Көрікті жерлер', nearby:'Жақын жерлер', collapse:'Орындарды жасыру', expand:'Орындарды көрсету',
  play:'Турды бастау', pause:'Турды кідірту', tour:'Саяхат', previous:'Алдыңғы орын', next:'Келесі орын', exit:'Турды жабу',
  fly:name=>`«${name}» орнына өту`, position:(n,total)=>`${total} аялдаманың ${n}-аялдамасы`,
  credit:'© OpenStreetMap қатысушылары', data:'Карта деректері', controls:'Басқару', close:'Жабу',
  aboutTitle:'Атырау макеті', intro:'Жайықтың екі жағалауындағы Атырау орталығын аралаңыз. Әр ауданда үш аялдама бар. Қаланың бес негізгі көрікті жерін көру үшін жалпы көрініске оралыңыз.',
  model:'Макет қалай жасалған',
  method:(n,h,l,t)=>`Ғимараттардың сұлбалары жеңілдетілген. Картада ${n} сұлба бар. Соның ${h} ғимаратының биіктігі көрсетілген. ${l} ғимараттың биіктігін есептегенде әр қабатқа 3,2 м алынып, жалпы биіктікке 1 м қосылды. Қалған ${t} ғимараттың биіктігі түрі мен ауданына қарай шамамен есептелді.`,
  accuracy:'Көрікті жерлер мен аттракциондар сияқты бөлшектер шартты түрде бейнеленген. Анық көрінуі үшін биіктігі мен өлшемі үлкейтілген. Кейбір шағын құрылыстар, аулалар мен аралдар көрсетілмеуі мүмкін. Ағаштар, түстер, жарық пен көлік қозғалысы шартты. Аудан орталықтары шамамен белгіленген. Бағыттарға аудан шекарасынан тыс жақын жерлер де кіреді.',
  licenses:'Карта деректері мен лицензиялар', source:'Geofabrik ұсынған Қазақстан деректері, 2026 жылғы 12 желтоқсан', database:'Өңделген дерекқордың лицензиясы',
  download:'Карта деректерін жүктеп алу', notices:'Лицензия мәтіндері',
  moveKeys:'Жылжу үшін компас айналасындағы көрсеткілерді, пернетақтадағы көрсеткілерді немесе WASD пернелерін басыңыз.',
  moveDrag:'Картаны екі саусақпен немесе тінтуірдің оң жақ батырмасын басып тұрып жылжытуға да болады.',
  orbit:'Бұру және еңкейту', orbitHelp:'Бір саусақпен не тінтуірдің сол жақ батырмасын басып тұрып сүйреңіз. Shift пернесін ұстап тұрып, бұру үшін A/D, еңкейту үшін W/S пернелерін басыңыз.',
  zoom:'Масштаб', zoomHelp:'Екі саусақты жақындатыңыз не алшақтатыңыз, тінтуір дөңгелегін айналдырыңыз немесе + және − пернелерін басыңыз.', visit:'Ауданды аралау',
  visitHelp:'Ауданды таңдап, картадағы белгіні не орынның суретін басыңыз. Барлық аялдаманы көру үшін турды бастаңыз. Картаны жылжытқанда тур кідіреді.',
  resetHelp:'«Атырау» жазуын, бастапқы көрініс батырмасын немесе Home пернесін басыңыз.', loading:'Атырау картасы жүктелуде…', reload:'Картаны қайта жүктеу',
  webgl:'Картаға WebGL 2 қажет. Аппараттық жеделдетуді қосып, бетті жаңартыңыз.', failed:'Атырау картасы жүктелмеді. Жергілікті файлдарды тексеріп, бетті жаңартыңыз.',
}

const translations={en,ru,kk}
const preference='atyrau.language'
export let lang='en'
try {
  const saved=localStorage.getItem(preference)
  if(Object.hasOwn(translations,saved)) lang=saved
} catch { /* Storage may be unavailable for a local HTML file. */ }
export let strings=translations[lang]

export function translate(newLanguage) {
  if(newLanguage && Object.hasOwn(translations,newLanguage)) {
    lang=newLanguage
    strings=translations[lang]
    try { localStorage.setItem(preference,lang) } catch { /* The current page still switches. */ }
  }
  document.documentElement.lang=lang
  document.title=strings.title
  document.querySelector('#language span').textContent=lang==='kk'?'ҚАЗ':lang.toUpperCase()
  for(const choice of document.querySelectorAll('#language-list button')) choice.setAttribute('aria-current',choice.lang===lang)
  for(const el of document.querySelectorAll('[data-text]')) el.textContent=strings[el.dataset.text]
  for(const el of document.querySelectorAll('[data-label]')) el.setAttribute('aria-label',strings[el.dataset.label])
  for(const el of document.querySelectorAll('[data-tip]')) el.title=strings[el.dataset.tip]
}

export function heightNote({height,levels,type}) {
  const format=new Intl.NumberFormat(lang,{useGrouping:true})
  return strings.method(...[height+levels+type,height,levels,type].map(n=>format.format(n)))
}

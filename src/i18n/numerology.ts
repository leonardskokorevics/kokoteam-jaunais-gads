import type { Dict } from './index';

type YearText = { name: string; text: string; tip: string };

/** Numeroloģijas kalkulators (Nākamais gads) */
const lv = {
  months: ['janvāris', 'februāris', 'marts', 'aprīlis', 'maijs', 'jūnijs', 'jūlijs', 'augusts', 'septembris', 'oktobris', 'novembris', 'decembris'],
  /** datums aprēķina sākumā, piem. "15. marts" */
  dateLabel: (day: number, monthName: string) => `${day}. ${monthName}`,
  dayOption: (d: number) => `${d}.`,
  title: 'Tavs personīgais 2027. gads',
  day: 'Diena',
  month: 'Mēnesis',
  calc: 'Uzzināt manu gadu',
  stepsLabel: 'Aprēķins',
  tip: 'KokoTeam padoms:',
  again: 'Izmēģināt citu datumu',
  pin: 'Piespraust vēlējumu sienai',
  pinned: '✓ Piesprausts — skatīt sienu',
  fine: 'Tikai izklaidei. Datums netiek nekur saglabāts — viss aprēķins notiek tavā pārlūkā.',
  pinTitle: 'Piespraust vēlējumu sienai?',
  pinHint: 'Tā kartīte izskatīsies sienā. Dzimšanas datums un skaitlis netiks rādīti.',
  pinToast: 'Novēlējums piesprausts vēlējumu sienai! ✨',
  cancel: 'Atcelt',
  pinning: 'Piesprauž…',
  pinYes: 'Jā, piespraust',
  elfFallback: 'rūķa',
  astroTitle: (elf: string) => `Novēlējums ${elf} no astrologa`,
  years: {
  1: {
    name: 'Jaunu sākumu gads',
    text: 'Tev 2027. gads atver jaunas durvis — un tu būsi tas, kurš pirmais pa tām ieies. Idejas nāks viegli, un drosme tās īstenot arī. Tas ir lielisks laiks iesākt to, ko sen atliki: hobiju, ceļojumu vai jaunu ģimenes tradīciju. Citi sekos tavam piemēram!',
    tip: 'Uzraksti trīs lietas, ko gribi iesākt, un pirmo izdari jau janvārī.',
  },
  2: {
    name: 'Sadarbības un sirsnības gads',
    text: 'Tavs 2027. gads būs par kopā būšanu. Labākie brīži piedzīvos sarunās, kopīgās vakariņās un darbos, ko dari kopā ar citiem. Tava spēja saklausīt un samierināt šogad būs īsta superspēja. Gads, kad mazi, sirsnīgi žesti atnāks atpakaļ ar uzviju.',
    tip: 'Reizi mēnesī sarīko kopīgu vakaru — galda spēles, pankūkas vai vienkārši sarunas.',
  },
  3: {
    name: 'Prieka un radošuma gads',
    text: 'Tavs 2027. gads būs jautrs, krāsains un pilns ar smiekliem. Radošums plūdīs pats no sevis: zīmē, dziedi, raksti, cep vai izdomā jaunus jokus. Tavs labais garastāvoklis būs lipīgs, un ap tevi pulcēsies cilvēki. Ļauj sev spēlēties!',
    tip: 'Sāc „prieka burciņu”: katru nedēļu ieliec zīmīti ar kaut ko jauku, kas notika.',
  },
  4: {
    name: 'Stabilu pamatu gads',
    text: 'Tavs 2027. gads būs par to, lai uzbūvētu ko paliekošu. Soli pa solim tu sakārtosi to, kas svarīgs — mājās, darbā vai mācībās —, un gada beigās būsi lepns par paveikto. Pacietība un neatlaidība šogad nesīs saldākos augļus. Tu būsi ģimenes klints!',
    tip: 'Izvēlies vienu lielu mērķi un sadali to mazos, ikmēneša soļos.',
  },
  5: {
    name: 'Piedzīvojumu un pārmaiņu gads',
    text: 'Tavs 2027. gads būs kustīgs un pārsteigumiem bagāts! Gaidāmi ceļojumi, jaunas vietas, jauni cilvēki un negaidītas iespējas. Esi atvērts — tieši spontānie lēmumi šogad var izrādīties labākie. Gads, par kuru būs ko stāstīt pie Jaungada galda.',
    tip: 'Reizi mēnesī izmēģini kaut ko pilnīgi jaunu — ēdienu, vietu vai nodarbi.',
  },
  6: {
    name: 'Mājas un mīlestības gads',
    text: 'Tavs 2027. gads griezīsies ap mājām, ģimeni un tuvajiem. Tu būsi tas, kurš rūpējas, sasilda un saved visus kopā. Mājās būs daudz siltu brīžu, un sirds būs pilna. Rūpes par citiem šogad atgriezīsies pie tevis kā liels apskāviens.',
    tip: 'Atrodi laiku arī rūpēm par sevi — siltai tējai un labai grāmatai.',
  },
  7: {
    name: 'Gudrības un atklājumu gads',
    text: 'Tavs 2027. gads aicinās mācīties, lasīt, jautāt un atklāt. Tu ieraudzīsi lietas, kuras citi palaiž garām, un tava intuīcija būs ļoti precīza. Klusie brīži šogad būs tikpat vērtīgi kā skaļās ballītes. Gads, kad atradīsi atbildes uz sen uzdotiem jautājumiem.',
    tip: 'Izvēlies vienu tēmu, par kuru gribi uzzināt vairāk, un izpēti to līdz galam.',
  },
  8: {
    name: 'Panākumu un pārpilnības gads',
    text: 'Tavs 2027. gads būs ražīgs un spēcīgs! Darbs un pūles šogad tiks pamanītas, un panākumi nāks gan lielās, gan mazās lietās. Tev būs enerģija vadīt un iedvesmot citus. Gads, kad drosmīgi plāni pārvēršas īstos rezultātos.',
    tip: 'Svini katru uzvaru, arī mazo, — un padalies priekā ar ģimeni.',
  },
  9: {
    name: 'Piepildījuma un pateicības gads',
    text: 'Tavs 2027. gads būs par piepildījumu un dāsnumu. Tu noslēgsi iesāktās lietas un atbrīvosi vietu jaunam. Palīdzot citiem, tu saņemsi vairāk, nekā gaidīji. Gads, kad sirds ir plaša un apkārt ir daudz pateicības.',
    tip: 'Uzdāvini kādam savu laiku — tā ir vērtīgākā dāvana.',
  },
  11: {
    name: 'Meistarskaitlis: iedvesmas un intuīcijas gads',
    text: 'Tev 2027. gadā iekšējā balss runās īpaši skaidri. Pēkšņas idejas, spilgti sapņi un „es vienkārši zinu” brīži šogad būs biežāki nekā parasti. Tu iedvesmosi citus pat to nemanot. Gads, kad ticēt sev ir labākais padoms.',
    tip: 'Turi pie gultas piezīmju grāmatiņu — labākās idejas nāk negaidīti.',
  },
  22: {
    name: 'Meistarskaitlis: lielo sapņu īstenotāja gads',
    text: 'Tev 2027. gads ir retais gads, kad lieli sapņi kļūst par plāniem, bet plāni — par realitāti. Tu spēsi apvienot lielas idejas ar praktisku darbu. Citi nāks pēc padoma, un tavs paveiktais priecēs visu ģimeni. Domā lieli — šogad tas izdosies!',
    tip: 'Uzzīmē savu sapņu karti un pakar to redzamā vietā.',
  },
} as Record<number, YearText>,
};
const ru: typeof lv = {
  months: ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'],
  dateLabel: (day: number, monthName: string) => `${day} ${RU_GEN[monthName] ?? monthName}`,
  dayOption: (d: number) => String(d),
  title: 'Твой личный 2027 год',
  day: 'День',
  month: 'Месяц',
  calc: 'Узнать мой год',
  stepsLabel: 'Расчёт',
  tip: 'Совет KokoTeam:',
  again: 'Попробовать другую дату',
  pin: 'Приколоть на стену пожеланий',
  pinned: '✓ Приколото — посмотреть стену',
  fine: 'Только для развлечения. Дата нигде не сохраняется — весь расчёт происходит в твоём браузере.',
  pinTitle: 'Приколоть на стену пожеланий?',
  pinHint: 'Вот так карточка будет выглядеть на стене. Дата рождения и число показаны не будут.',
  pinToast: 'Пожелание приколото на стену пожеланий! ✨',
  cancel: 'Отмена',
  pinning: 'Прикалываем…',
  pinYes: 'Да, приколоть',
  elfFallback: 'эльфа',
  astroTitle: (elf: string) => `Пожелание для ${elf} от астролога`,
  years: {
    1: {
      name: 'Год новых начинаний',
      text: '2027 год открывает перед тобой новые двери — и именно тебе предстоит сделать первый шаг. Идеи будут приходить легко, а вместе с ними и смелость их воплотить. Самое время начать то, что давно откладывалось: хобби, путешествие или новую семейную традицию. Другие последуют твоему примеру!',
      tip: 'Запиши три дела, которые хочешь начать, и первое сделай уже в январе.',
    },
    2: {
      name: 'Год сотрудничества и душевности',
      text: 'Твой 2027 год будет о том, чтобы быть вместе. Лучшие моменты случатся в разговорах, за общими ужинами и в делах, которые ты делаешь вместе с близкими. Твоё умение слушать и мирить в этом году станет настоящей суперсилой. Год, когда маленькие тёплые знаки внимания вернутся к тебе сторицей.',
      tip: 'Раз в месяц устраивай общий вечер — настольные игры, блины или просто разговоры.',
    },
    3: {
      name: 'Год радости и творчества',
      text: 'Твой 2027 год будет весёлым, ярким и полным смеха. Творчество польётся само собой: рисуй, пой, пиши, пеки или придумывай новые шутки. Твоё хорошее настроение будет заразительным, и вокруг тебя соберутся люди. Позволь себе играть!',
      tip: 'Заведи «баночку радости»: каждую неделю клади в неё записку о чём-то хорошем, что случилось.',
    },
    4: {
      name: 'Год прочного фундамента',
      text: 'Твой 2027 год будет о том, чтобы построить что-то надолго. Шаг за шагом ты наведёшь порядок в самом важном — дома, на работе или в учёбе, — и к концу года будешь гордиться сделанным. Терпение и упорство в этом году принесут самые сладкие плоды. Ты станешь опорой семьи!',
      tip: 'Выбери одну большую цель и разбей её на маленькие шаги — по одному на месяц.',
    },
    5: {
      name: 'Год приключений и перемен',
      text: 'Твой 2027 год будет подвижным и богатым на сюрпризы! Впереди поездки, новые места, новые люди и неожиданные возможности. Открывайся новому — именно спонтанные решения в этом году могут оказаться лучшими. Год, о котором будет что рассказать за новогодним столом.',
      tip: 'Раз в месяц пробуй что-то совершенно новое — блюдо, место или занятие.',
    },
    6: {
      name: 'Год дома и любви',
      text: 'Твой 2027 год будет вращаться вокруг дома, семьи и близких. Именно ты будешь заботиться, согревать и собирать всех вместе. Дома будет много тёплых моментов, а сердце будет полным. Забота о других в этом году вернётся к тебе большими объятиями.',
      tip: 'Найди время и для заботы о себе — для горячего чая и хорошей книги.',
    },
    7: {
      name: 'Год мудрости и открытий',
      text: 'Твой 2027 год позовёт учиться, читать, спрашивать и открывать. Ты заметишь то, что другие пропускают, а интуиция будет очень точной. Тихие минуты в этом году будут так же ценны, как шумные праздники. Год, когда ты найдёшь ответы на давно заданные вопросы.',
      tip: 'Выбери одну тему, о которой хочешь узнать больше, и изучи её до конца.',
    },
    8: {
      name: 'Год успеха и изобилия',
      text: 'Твой 2027 год будет плодотворным и сильным! Труд и старания в этом году заметят, а успех придёт и в больших, и в малых делах. У тебя будет энергия вести и вдохновлять других. Год, когда смелые планы превращаются в настоящие результаты.',
      tip: 'Празднуй каждую победу, даже маленькую, — и делись радостью с семьёй.',
    },
    9: {
      name: 'Год свершений и благодарности',
      text: 'Твой 2027 год будет о свершениях и щедрости. Ты завершишь начатое и освободишь место для нового. Помогая другим, ты получишь больше, чем ожидаешь. Год, когда сердце открыто, а вокруг много благодарности.',
      tip: 'Подари кому-нибудь своё время — это самый ценный подарок.',
    },
    11: {
      name: 'Мастер-число: год вдохновения и интуиции',
      text: 'В 2027 году твой внутренний голос будет звучать особенно ясно. Внезапные идеи, яркие сны и моменты «я просто знаю» в этом году будут случаться чаще обычного. Ты будешь вдохновлять других, даже не замечая этого. Год, когда верить в себя — лучший совет.',
      tip: 'Держи у кровати блокнот — лучшие идеи приходят неожиданно.',
    },
    22: {
      name: 'Мастер-число: год воплощения больших мечтаний',
      text: '2027 год для тебя — тот редкий год, когда большие мечты становятся планами, а планы — реальностью. Ты сумеешь соединить большие идеи с практической работой. Другие придут к тебе за советом, а твои достижения порадуют всю семью. Мысли масштабно — в этом году всё получится!',
      tip: 'Нарисуй карту своих желаний и повесь её на видное место.',
    },
  },
};
const RU_GEN: Record<string, string> = {
  январь: 'января', февраль: 'февраля', март: 'марта', апрель: 'апреля', май: 'мая', июнь: 'июня',
  июль: 'июля', август: 'августа', сентябрь: 'сентября', октябрь: 'октября', ноябрь: 'ноября', декабрь: 'декабря',
};
const dict: Dict<typeof lv> = { lv, ru };
export default dict;

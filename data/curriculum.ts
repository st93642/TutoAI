export interface MiniQuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  visual?: string;
}

export interface OfflineQA {
  q: string;
  a: string;
}

export interface CurriculumModule {
  id: number;
  slug: string;
  titleLv: string;
  titleEn: string;
  shortTitle: string;
  summary: string;
  subtopics: string[];
  analogyTitle: string;
  analogyParagraphs: string[];
  glossaryIds: string[];
  lab2dTitle: string;
  lab2dPrompt: string;
  scene3dTitle: string;
  scene3dPrompt: string;
  mathTitle: string;
  mathLines: { label: string; formula: string; note: string }[];
  pythonTitle: string;
  pythonCode: string;
  miniQuiz: MiniQuizQuestion[];
  independentTaskTitle: string;
  independentTaskPrompt: string;
  offlineGuide: OfflineQA[];
}

export const CURRICULUM_MODULES: CurriculumModule[] = [
  {
    id: 1,
    slug: 'ievads-mi',
    titleLv: 'Ievads mākslīgajā intelektā',
    titleEn: 'Introduction to Artificial Intelligence',
    shortTitle: 'Ievads MI',
    summary:
      'Kas ir mākslīgais intelekts, kā tas attīstījies kopš Alana Tjūringa laikiem un kā atšķiras šaurā un vispārīgā MI ieceres.',
    subtopics: [
      'MI definīcijas un pamatjēdzieni',
      'MI vēsture (no Tjūringa līdz mūsdienām)',
      'Šaurā un vispārīgā MI koncepcijas',
      'Ikdienas pielietojumi, iespējas un robežas',
    ],
    analogyTitle: 'Kalkulators, šaha meistars un zinātniskās fantastikas robots',
    analogyParagraphs: [
      'Iedomājieties trīs palīgus virtuvē. Parasts kabatas kalkulators precīzi seko stingrai receptei — ja jūs nospiežat 2 + 2, tas vienmēr parāda 4, bet nekad nemācās no pieredzes.',
      'Šauru MI var salīdzināt ar pavāru, kas specializējies noteiktā uzdevumu lokā. Ieteikumu sistēma, tulkotājs un surogātpasta filtrs var izmantot atšķirīgas MI metodes.',
      'Vispārīgais MI (AGI) ir iecerēta sistēma ar plašām, elastīgām intelektuālām spējām. Par to, kā noteikt šādu spēju sasniegšanu, nav vienotas vienošanās.',
    ],
    glossaryIds: ['weak-ai', 'strong-ai', 'turing-test', 'genai'],
    lab2dTitle: 'MI vēstures laika skala un šaurā un vispārīgā MI šķirotājs',
    lab2dPrompt:
      'Izpētiet galvenos MI pavērsienus no 1950. līdz 2026. gadam un sašķirojiet ikdienas sistēmas pareizajās kategorijās.',
    scene3dTitle: '3D MI jomu un pieeju modelis',
    scene3dPrompt:
      'Groziet 3D modeli un klikšķiniet uz slāņiem. Sfēru kodols rāda dziļo tīklu ģeneratīvā MI piemēru.',
    mathTitle: 'No stingriem noteikumiem pie modeļiem',
    mathLines: [
      {
        label: 'Klasiskā programmēšana',
        formula: 'Dati + Noteikumi → Atbildes',
        note: 'Cilvēks definē noteikumus, piemēram, nodokļu aprēķina formulu.',
      },
      {
        label: 'Mašīnmācīšanās (MI apakšnozare)',
        formula: 'Marķēti dati + Mācīšanās algoritms → Modelis',
        note: 'Uzraudzītā mācīšanās izmanto marķētus piemērus; citas pieejas var izmantot nemarķētus datus vai atlīdzību.',
      },
    ],
    pythonTitle: 'Vienkāršs noteikumu filtrs pretstatā MI pieejai',
    pythonCode: `# Vienkāršs noteikumos balstīts "šaurais" surogātpasta filtrs
spam_words = ["bezmaksas miljons", "steidzami spied", "laimests"]

def check_message(text: str) -> str:
    lowered = text.lower()
    if any(word in lowered for word in spam_words):
        return "Surogātpasts (atrasts aizdomīgs vārds)"
    return "Parasta vēstule"

print(check_message("Sveiki! Tiksimies rīt plkst. 10:00."))
print(check_message("Laimests! Steidzami spied uz saites!"))`,
    miniQuiz: [
      {
        id: 'm1-q1',
        question: 'Kurai kategorijai pieder mūsdienu šaha programma, navigācijas lietotne un tulkotājs?',
        options: [
          'Stiprajam MI (AGI), jo tie pārspēj cilvēku ātrumā',
          'Vājajam jeb šaurajam MI, jo tie risina konkrētu uzdevumu',
          'Tie vispār nav datorprogrammas',
        ],
        correctIndex: 1,
        explanation:
          'Šaurais MI ir paredzēts noteiktiem uzdevumiem vai uzdevumu lokam. Vispārīgā MI spēju robežas un definīcijas joprojām tiek apspriestas.',
      },
      {
        id: 'm1-q2',
        question: 'Kāda ir pareizā jēdzienu iekļaušanas secība no plašākā uz šaurāko?',
        options: [
          'Dziļā mācīšanās ⊃ Mašīnmācīšanās ⊃ Mākslīgais intelekts',
          'Mākslīgais intelekts ⊃ Mašīnmācīšanās ⊃ Dziļā mācīšanās',
          'Ģeneratīvais MI ⊃ Mākslīgais intelekts ⊃ Mašīnmācīšanās',
        ],
        correctIndex: 1,
        explanation:
          'Dziļā mācīšanās ir mašīnmācīšanās daļa, kas izmanto daudzslāņu neironu tīklus. Ģeneratīvais MI raksturo satura radīšanu un var izmantot dažādas pieejas.',
      },
    ],
    independentTaskTitle: 'Ikdienas MI novērojums',
    independentTaskPrompt:
      'Pierakstiet zemāk 3 rīkus, ko lietojāt pēdējo 24 stundu laikā (piem., telefona kamera, mūzikas straumēšana, kartes), un īsi aprakstiet, kādu vienu šauru uzdevumu tajos veic MI.',
    offlineGuide: [
      {
        q: 'Vai mākslīgais intelekts “domā” tāpat kā cilvēks?',
        a: 'MI var atdarināt dažus cilvēka domāšanas rezultātus, izmantojot apgūtas likumsakarības vai noteikumus. Jautājums par mašīnu apziņu ir neatrisināts.',
      },
      {
        q: 'Kāpēc Tjūringa tests 1950. gadā bija tik nozīmīgs?',
        a: 'Alans Tjūrings piedāvāja praktisku veidu, kā novērtēt mašīnas saprātīgu uzvedību sarunā, neiegrimstot filozofiskā strīdā par vārda “domāt” definīciju.',
      },
    ],
  },
  {
    id: 2,
    slug: 'meklesanas-algoritmi',
    titleLv: 'Problēmu risināšana ar meklēšanas algoritmiem',
    titleEn: 'Problem Solving with Search Algorithms',
    shortTitle: 'Meklēšanas algoritmi',
    summary:
      'Kā dators attēlo uzdevumu kā stāvokļu telpu un atrod ceļu labirintā vai spēlē, izmantojot BFS, DFS, heiristisko A* un Minimax spēļu kokus.',
    subtopics: [
      'Stāvokļu telpas attēlojums',
      'Neinformētā meklēšana: BFS un DFS',
      'Informētā meklēšana: A* un heiristikas f(n) = g(n) + h(n)',
      'Spēļu koki un Minimax pamatprincips',
    ],
    analogyTitle: 'Izejas meklēšana nepazīstamā pilsētas labirintā',
    analogyParagraphs: [
      'Iedomājieties, ka meklējat staciju nepazīstamā vecpilsētā. Ja jums nav kartes, jūs varat pārbaudīt visas tuvākās ieliņas vienmērīgi uz visām pusēm (BFS — kā ūdens vilnis) vai arī doties dziļi pa vienu ielu līdz strupceļam un tad griezties atpakaļ (DFS).',
      'Tagad iedomājieties, ka jums rokā ir kompass, kas rāda stacijas virzienu. Šis kompass ir heiristika — gudrs pieņēmums, kas palīdz A* algoritmam pārbaudīt vispirms daudzsološākās ielas, neizšķiežot laiku pretējā virzienā.',
      'Savukārt galda spēlēs (piem., krustiņos-nullītēs) algoritms iedomājas vairākus gājienus uz priekšu, izveidojot zarotu “spēļu koku”, lai izvēlētos drošāko gājienu.',
    ],
    glossaryIds: ['state-space', 'bfs', 'dfs', 'heuristic', 'astar', 'minimax'],
    lab2dTitle: 'Labirinta ceļa meklētājs (BFS / DFS / A*) un Minimax koks',
    lab2dPrompt:
      'Uzzīmējiet sienas režģī, salīdziniet BFS, DFS un A* soļus pa vienam vai automātiski, un izpētiet Minimax spēles koka zarus.',
    scene3dTitle: '3D izmaksu reljefs un heiristiskā ceļa meklēšana',
    scene3dPrompt:
      'Reljefa augstums apzīmē šķērsošanas izmaksas (kalni = dārgi, ielejas = viegli). Vērojiet, kā A* apiet kalnus, kamēr BFS izplešas vienmērīgi.',
    mathTitle: 'A* novērtējuma funkcija un Manhetenas heiristika',
    mathLines: [
      {
        label: 'A* prioritātes formula',
        formula: 'f(n) = g(n) + h(n)',
        note: 'g(n) ir jau veiktās izmaksas no sākuma; h(n) ir prognozētais attālums līdz mērķim.',
      },
      {
        label: 'Manhetenas attālums režģī',
        formula: 'h(n) = |x₁ − x₂| + |y₁ − y₂|',
        note: 'Pieļaujama (admissible) heiristika — vienības izmaksu horizontālu un vertikālu soļu režģī tas nepārvērtē īsākā ceļa izmaksas.',
      },
    ],
    pythonTitle: 'Īss A* heiristikas un prioritāšu rindas paraugs Python',
    pythonCode: `import heapq

def manhattan(a, b):
    return abs(a[0] - b[0]) + abs(a[1] - b[1])

def a_star(start, goal, neighbors_fn):
    frontier = [(0, start)]
    cost_so_far = {start: 0}
    came_from = {start: None}

    while frontier:
        _, current = heapq.heappop(frontier)
        if current == goal:
            break
        for nxt in neighbors_fn(current):
            new_cost = cost_so_far[current] + 1
            if nxt not in cost_so_far or new_cost < cost_so_far[nxt]:
                cost_so_far[nxt] = new_cost
                priority = new_cost + manhattan(nxt, goal)
                heapq.heappush(frontier, (priority, nxt))
                came_from[nxt] = current
    return came_from`,
    miniQuiz: [
      {
        id: 'm2-q1',
        question: 'Kāpēc A* ar piemērotu heiristiku var apskatīt mazāk šūnu nekā BFS?',
        options: [
          'Jo A* ignorē sienas un iet taisni cauri šķēršļiem',
          'Jo A* izmanto heiristiku h(n), kas virza meklēšanu mērķa virzienā',
          'Jo A* pārbauda tikai vienu nejaušu virzienu',
        ],
        correctIndex: 1,
        explanation:
          'Heiristika darbojas kā kompass: kombinējot veikto ceļu g(n) ar atlikušā ceļa novērtējumu h(n), A* izvēlas perspektīvākās šūnas vispirms.',
      },
      {
        id: 'm2-q2',
        question: 'Kuru īpašību garantē BFS vienādu soļu izmaksu režģī?',
        options: [
          'Vienmēr atrod īsāko ceļu soļu skaita ziņā',
          'Vienmēr patērē vismazāk atmiņas',
          'Vienmēr ir ātrāks par A*',
        ],
        correctIndex: 0,
        explanation:
          'Tā kā BFS paplašinās pa slāņiem (attālums 1, 2, 3...), pirmais brīdis, kad sasniegts mērķis, vienmēr ir īsākais ceļš.',
      },
    ],
    independentTaskTitle: 'Izveidojiet slazdu labirintā',
    independentTaskPrompt:
      'Uzzīmējiet U-veida šķērsli starp sākumu un mērķi 2D laboratorijā. Salīdziniet apmeklēto šūnu skaitu starp BFS, DFS un A* un pierakstiet secinājumu.',
    offlineGuide: [
      {
        q: 'Kad labāk lietot DFS, nevis BFS?',
        a: 'Kad meklēšanas telpa ir ļoti plata un atmiņa ir ierobežota, vai kad pietiek atrast jebkuru derīgu risinājumu (ne obligāti īsāko).',
      },
      {
        q: 'Ko Minimax kokā nozīmē +1, 0 un −1?',
        a: '+1 nozīmē uzvaru mūsu spēlētājam (MAX), 0 ir neizšķirts, bet −1 ir pretinieka (MIN) uzvara.',
      },
    ],
  },
  {
    id: 3,
    slug: 'zinibu-reprezentacija',
    titleLv: 'Zinību reprezentācija un loģiskā spriešana',
    titleEn: 'Knowledge Representation & Logic',
    shortTitle: 'Zinību reprezentācija',
    summary:
      'Kā pasniegt pasaules faktus mašīnlasāmā veidā: predikātu loģika, produkcijas likumi (JA–TAD), freimi, semantiskie tīkli un ontoloģijas.',
    subtopics: [
      'Predikātu loģika un kvantori',
      'Produkcijas likumi (IF–THEN) un secinājumu ķēdes',
      'Freimi (struktūrkartītes) un mantošana',
      'Semantiskie tīkli un ontoloģijas',
    ],
    analogyTitle: 'Bibliotēkas kartītes, domu kartes un ārsta kontrolsaraksts',
    analogyParagraphs: [
      'Lai dators spētu loģiski spriest, tam zināšanas jāsakārto strukturēti — gluži kā labā bibliotēkā. Freimi darbojas kā kataloga kartītes ar laukiem (“Nosaukums”, “Īpašības”, “Noklusējuma vērtība”).',
      'Semantiskais tīkls ir kā krāsaina domu karte uz tāfeles: “Pingvīns → ir-veids → Putns → piemīt → Spalvas”. Pateicoties saitēm, dators automātiski manto īpašības bez nepieciešamības katru faktu pārrakstīt simts reizes.',
      'Savukārt produkcijas likumi ir kā skaidrs “JA… TAD…” kontrolsaraksts: ieslēdzot faktus, viens secinājums iedarbina nākamo.',
    ],
    glossaryIds: ['predicate-logic', 'semantic-network', 'frame', 'production-rules', 'ontology'],
    lab2dTitle: 'Produkcijas likumu dzinējs, Freimu kartītes un Predikātu tulkotājs',
    lab2dPrompt:
      'Ieslēdziet novērotos faktus, lai vērotu “JA → TAD” likumu ķēdes iedarbošanos, apskatiet freimu mantošanu un pārtulkojiet latviešu teikumus predikātu loģikā.',
    scene3dTitle: '3D Semantiskais tīkls un Ontoloģijas grafs',
    scene3dPrompt:
      'Klikšķiniet uz jebkura 3D jēdziena mezgla (piem., Ērglis, Pingvīns, Zīdītājs), lai izgaismotu tā mantotās īpašības un saites hierarhijā.',
    mathTitle: 'Predikātu loģikas kvantori un Modus Ponens',
    mathLines: [
      {
        label: 'Universālais kvantors (∀)',
        formula: '∀x (Putns(x) → IrSpalvas(x))',
        note: 'Katram objektam x, ja tas ir putns, tad tam ir spalvas.',
      },
      {
        label: 'Secināšanas likums (Modus Ponens)',
        formula: '(P → Q) ∧ P  ⊢  Q',
        note: 'Ja zinām, ka no P izriet Q, un P ir patiess, tad Q noteikti ir patiess.',
      },
    ],
    pythonTitle: 'Vienkāršs uz priekšu ejošs (Forward Chaining) likumu dzinējs',
    pythonCode: `facts = {"ir_spalvas", "dej_olas", "prot_lidot"}

rules = [
    ({"ir_spalvas", "dej_olas"}, "ir_putns"),
    ({"ir_putns", "prot_lidot"}, "lidojoss_putns"),
    ({"ir_putns", "peld", "nelido"}, "pingvins"),
]

changed = True
while changed:
    changed = False
    for conditions, conclusion in rules:
        if conditions.issubset(facts) and conclusion not in facts:
            facts.add(conclusion)
            print(f"Iedarbojās likums → jauns fakts: {conclusion}")
            changed = True`,
    miniQuiz: [
      {
        id: 'm3-q1',
        question: 'Kā semantiskajā tīklā pingvīns “zina”, ka tam ir spalvas, pat ja šis fakts ir piesaistīts tikai mezglam “Putns”?',
        options: [
          'Caur īpašību mantošanu pa “ir-veids” (is-a) saiti',
          'Caur nejaušu minēšanu',
          'Tas nav iespējams semantiskajā tīklā',
        ],
        correctIndex: 0,
        explanation:
          'Mantošana ļauj apakšklasēm automātiski pārņemt virsklases īpašības, bet nepieciešamības gadījumā tās pārrakstīt (piem., Pingvīns: lido = Nē).',
      },
      {
        id: 'm3-q2',
        question: 'Ko apzīmē simbols ∀ predikātu loģikā?',
        options: [
          '“Eksistē vismaz viens”',
          '“Visiem” (universālais kvantors)',
          '“Nav patiess” (noliegums)',
        ],
        correctIndex: 1,
        explanation:
          'Apgrieztais A (∀) apzīmē “visiem” (for all), bet spoguļattēla E (∃) apzīmē “eksistē vismaz viens”.',
      },
    ],
    independentTaskTitle: 'Izveidojiet savu 3 likumu ekspertsistēmu',
    independentTaskPrompt:
      'Izvēlieties ikdienas tēmu (piem., “Kādu apģērbu vilkt?” vai “Kuru tēju izvēlēties?”) un piezīmēs uzrakstiet 3 savstarpēji saistītus JA–TAD produkcijas likumus un vienu Freima kartīti.',
    offlineGuide: [
      {
        q: 'Kāda ir atšķirība starp semantisko tīklu un ontoloģiju?',
        a: 'Semantiskais tīkls ir vizuāls jēdzienu grafs, savukārt ontoloģija ir stingri formalizēta, standartizēta jomas vārdnīca ar skaidriem ierobežojumiem un loģikas likumiem.',
      },
      {
        q: 'Kas ir izņēmums mantošanā?',
        a: 'Piemēram, “Putns” noklusējuma vērtība ir lido = Jā, bet konkrētais freims “Pingvīns” šo vienu lauku pārraksta uz lido = Nē.',
      },
    ],
  },
  {
    id: 4,
    slug: 'nenoteiktiba-un-varbutibas',
    titleLv: 'Nenoteiktība un varbūtības MI',
    titleEn: 'Uncertainty & Probability in AI',
    shortTitle: 'Varbūtības un Beijess',
    summary:
      'Kā MI pieņem gudrus lēmumus nepilnīgā pasaulē: varbūtību pamati, Beijesa teorēma, bāzes likmes kļūda, Beijesa tīkli un pārliecības faktori.',
    subtopics: [
      'Nenoteiktības avoti reālajā pasaulē',
      'Nosacītā varbūtība un Beijesa teorēma',
      'Beijesa ticamības tīkli',
      'Pārliecības faktori (Certainty Factors)',
    ],
    analogyTitle: 'Lietussargs, tumši mākoņi un ātrais tests',
    analogyParagraphs: [
      'Reālajā dzīvē fakti reti ir 100% “patiess” vai “aplams”. Izejot no mājas, jūs nepierādāt lietu ar matemātisku formulu — jūs aplūkojat tumšos mākoņus un aktualizējat savu pārliecību: “Iepriekš domāju 20%, tagad ar šādiem mākoņiem — jau 75%.”',
      'Tieši to dara Beijesa teorēma: tā apvieno sākotnējo fona biežumu (aprioro varbūtību) ar jauna pierādījuma precizitāti.',
      'Vienkāršā Beijesa tīklā lietus un laistītājs var ietekmēt zāles mitrumu. Novērojot slapju zāli, var atjaunināt abu iespējamo cēloņu varbūtības.',
    ],
    glossaryIds: ['bayes-theorem', 'prior-probability', 'posterior-probability', 'bayesian-network', 'certainty-factor'],
    lab2dTitle: '100 punktu vizuālais Beijesa teorēmas pētnieks',
    lab2dPrompt:
      'Bīdiet slīdņus (Bāzes biežums, Testa jutība, Viltus pozitīvie) un vērojiet, kā 100 punktu režģis uzreiz parāda patieso varbūtību pēc pozitīva testa.',
    scene3dTitle: '3D Beijesa ticamības tīkls ar šķidruma cilindriem',
    scene3dPrompt:
      'Klikšķiniet uz 3D mezgliem (“Lietus”, “Laistītājs”, “Slapja zāle”, “Slidena ietve”), lai uzstādītu novērojumu un redzētu ticamības impulsu pārrēķinu.',
    mathTitle: 'Beijesa teorēma un pārliecības faktoru apvienošana',
    mathLines: [
      {
        label: 'Beijesa teorēma',
        formula: 'P(A | B) = [ P(B | A) · P(A) ] / P(B)',
        note: 'Atjaunina hipotēzes A varbūtību pēc pierādījuma B novērošanas.',
      },
      {
        label: 'Pozitīvu pārliecības faktoru kombinēšana',
        formula: 'CF_kop = CF₁ + CF₂ · (1 − CF₁)',
        note: 'Šī ir viena no CF apvienošanas formulām pozitīviem faktoriem. Tā nav vispārīga Beijesa varbūtību formula.',
      },
    ],
    pythonTitle: 'Beijesa teorēmas aprēķins Python valodā',
    pythonCode: `def bayes_posterior(base_rate: float, sensitivity: float, false_positive: float) -> float:
    true_pos = base_rate * sensitivity
    false_pos = (1 - base_rate) * false_positive
    if true_pos + false_pos == 0:
        raise ValueError("Positive result has zero probability")
    return true_pos / (true_pos + false_pos)

# Piemērs: reta parādība (2%), ļoti precīzs tests (95% jutība, 5% viltus pozitīvie)
p = bayes_posterior(base_rate=0.02, sensitivity=0.95, false_positive=0.05)
print(f"Patiesā varbūtība pēc pozitīva testa: {p * 100:.1f}%")`,
    miniQuiz: [
      {
        id: 'm4-q1',
        question: 'Slimības izplatība ir 1%, testa jutība 95% un viltus pozitīvo rādītājs 5%. Kāpēc pozitīva rezultāta gadījumā slimības varbūtība ir zem 50%?',
        options: [
          'Jo veselo cilvēku grupa ir tik liela, ka pat neliels viltus pozitīvo procents rada daudz viltus trauksmju',
          'Jo Beijesa teorēma neņem vērā testa jutību',
          'Jo varbūtība nekad nevar pārsniegt 50%',
        ],
        correctIndex: 0,
        explanation:
          'Uz 10 000 cilvēkiem sagaidāmi 95 patiesi pozitīvi un 495 viltus pozitīvi rezultāti. P(slimība | pozitīvs) = 95 / 590 ≈ 16,1%.',
      },
      {
        id: 'm4-q2',
        question: 'Kas notiek Beijesa tīklā “Lietus → Slapja zāle ← Laistītājs”, ja redzam slapju zāli un uzzinām, ka tikko lija lietus?',
        options: [
          'Varbūtība, ka bija ieslēgts laistītājs, pieaug līdz 100%',
          'Pie parastajiem neatkarīgu cēloņu pieņēmumiem laistītāja varbūtība var samazināties (explaining away)',
          'Neviens mezgls nemainās',
        ],
        correctIndex: 1,
        explanation:
          'Tipiskā modelī lietus var izskaidrot slapjo zāli, tāpēc laistītāja varbūtība pēc lietus novērošanas var samazināties. Rezultāts ir atkarīgs no tīkla varbūtībām.',
      },
    ],
    independentTaskTitle: 'Bāzes likmes eksperiments',
    independentTaskPrompt:
      'Izmēģiniet 2D Beijesa laboratorijā bāzes biežumu 2% un 40% pie vienādas testa precizitātes. Pierakstiet, kā mainās rezultāts un kāpēc tas ir svarīgi surogātpasta vai medicīnas filtros.',
    offlineGuide: [
      {
        q: 'Kas ir “viltus pozitīvais” (False Positive)?',
        a: 'Situācija, kad tests vai MI paceļ trauksmi, lai gan meklētās parādības patiesībā nav (piem., svarīga e-pasta vēstule nonāk surogātpastā).',
      },
      {
        q: 'Kāpēc MI lieto varbūtības, nevis tikai stingru loģiku?',
        a: 'Sensori mēdz kļūdīties, dati mēdz būt nepilnīgi, un cilvēku uzvedība nav 100% deterministiska.',
      },
    ],
  },
  {
    id: 5,
    slug: 'neskaidra-logika-un-lemumi',
    titleLv: 'Neskaidra loģika un lēmumu pieņemšana',
    titleEn: 'Fuzzy Logic & Decision Making',
    shortTitle: 'Neskaidrā loģika & koki',
    summary:
      'Kā modelēt plūstošus jēdzienus (“nedaudz silts”, “diezgan ātrs”) ar neskaidro loģiku un kā būvēt lēmumu kokus (ID3 / C4.5) pēc entropijas.',
    subtopics: [
      'Neskaidrās kopas un piederības funkcijas',
      'Lingvistiskie mainīgie un neskaidrie likumi',
      'Defazifikācija un vadības virsmas',
      'Lēmumu koki (ID3, C4.5), entropija un informācijas ieguvums',
    ],
    analogyTitle: 'Gudrais kondicionieris un spēle “Uzmini ar 3 jautājumiem”',
    analogyParagraphs: [
      'Parastā datora loģika pazīst tikai 0 vai 1: ja temperatūra ir 24.9°C — ventilators izslēgts, ja 25.0°C — uzreiz maksimālā jauda! Tas būtu trokšņaini un neērti.',
      'Neskaidrā loģika saprot nianses: 26°C vienlaikus ir “0.65 silts” un “0.35 karsts”, tāpēc gudrais termostats plūstoši palielina ventilatora ātrumu.',
      'Savukārt lēmumu koks strādā kā spēle “20 jautājumi”: vispirms uzdod jautājumu, kurš visefektīvāk sašķiro piemērus tīrās grupās (samazina entropiju).',
    ],
    glossaryIds: ['fuzzy-set', 'membership-function', 'defuzzification', 'decision-tree', 'entropy'],
    lab2dTitle: 'Neskaidrais termostats un ID3/C4.5 Lēmumu koka būvētājs',
    lab2dPrompt:
      'Pielāgojiet temperatūru un mitrumu, lai redzētu piederības līknes un ventilatora apgriezienus, vai soļojiet cauri datu šķelšanai pēc entropijas.',
    scene3dTitle: '3D Neskaidrās vadības virsma (Temperatūra × Mitrums → Jauda)',
    scene3dPrompt:
      'Virsmas augstums un krāsa rāda ventilatora jaudu visām temperatūras un mitruma kombinācijām. Bīdiet 2D slīdņus, lai redzētu, kā marķieris slīd pa 3D virsmu!',
    mathTitle: 'Piederības pakāpe un Šenona entropija',
    mathLines: [
      {
        label: 'Neskaidrās kopas loģika (Zadeha operatori)',
        formula: 'μ(A ∩ B) = min(μA, μB)    |    μ(A ∪ B) = max(μA, μB)',
        note: '“UN” paņem mazāko piederības pakāpi, “VAI” — lielāko.',
      },
      {
        label: 'Entropija lēmumu kokos (ID3)',
        formula: 'H(S) = − Σ pᵢ · log₂(pᵢ)',
        note: 'H = 0 nozīmē pilnīgi tīru grupu. Divu klašu gadījumā H = 1 nozīmē 50/50 sadalījumu.',
      },
    ],
    pythonTitle: 'Trijstūra piederības funkcija un entropija Python',
    pythonCode: `import math

def trimf(x: float, a: float, b: float, c: float) -> float:
    if x <= a or x >= c:
        return 0.0
    if x == b:
        return 1.0
    return (x - a) / (b - a) if x < b else (c - x) / (c - b)

def entropy(pos: int, neg: int) -> float:
    total = pos + neg
    if pos == 0 or neg == 0:
        return 0.0
    p1, p2 = pos / total, neg / total
    return -(p1 * math.log2(p1) + p2 * math.log2(p2))

print("Piederība 'Silts' pie 24°C:", round(trimf(24, 18, 25, 32), 2))
print("Entropija (4 Jā, 4 Nē):", round(entropy(4, 4), 2))`,
    miniQuiz: [
      {
        id: 'm5-q1',
        question: 'Kāda ir galvenā priekšrocība neskaidrajai loģikai mājas tehnikā (veļasmašīnās, kondicionieros)?',
        options: [
          'Tā nodrošina plūstošu, bezpakāpju reakciju bez straujiem lēcieniem',
          'Tai nevajag nevienu sensoru',
          'Tā darbojas tikai ar bināriem 0 un 1 signāliem',
        ],
        correctIndex: 0,
        explanation:
          'Pārklājošās piederības funkcijas un defazifikācija rada gludu vadības virsmu, izvairoties no saraustītas ieslēgšanas/izslēgšanas.',
      },
      {
        id: 'm5-q2',
        question: 'Kuru pazīmi ID3 lēmumu koka algoritms izvēlas pirmajam dalījumam?',
        options: [
          'To, kurai ir vislielākā entropija pēc sadalīšanas',
          'To, kura dod vislielāko informācijas ieguvumu (visvairāk samazina entropiju)',
          'To, kura alfabētā ir pirmā',
        ],
        correctIndex: 1,
        explanation:
          'Informācijas ieguvums = sākotnējā entropija mīnus svērtā entropija pēc sadalīšanas. Lielākais ieguvums ātrāk noved pie tīrām lapām.',
      },
    ],
    independentTaskTitle: 'Izstrādājiet savu lēmumu koku',
    independentTaskPrompt:
      'Izdomājiet 3 jautājumu lēmumu koku brīvdienas plānošanai (piem., laikapstākļi, brīvais laiks, budžets) un pierakstiet, kurš jautājums būtu koka saknē un kāpēc.',
    offlineGuide: [
      {
        q: 'Vai neskaidrā loģika ir tas pats, kas varbūtība?',
        a: 'Nē! Varbūtība jautā “cik liela iespēja, ka notiks?” (piem., 70% iespēja lietum). Neskaidrā loģika apraksta pakāpi: “cik stipri jau līst?” (0.7 smidzināšana).',
      },
      {
        q: 'Kad lēmumu koks var “pārmācīties” (overfit)?',
        a: 'Ja koks kļūst pārāk dziļš un iegaumē katru atsevišķo datu punktu ar troksni. Tādēļ kokus mēdz “apgriezt” (pruning).',
      },
    ],
  },
  {
    id: 6,
    slug: 'masinmacisanas-pamati',
    titleLv: 'Mašīnmācīšanās pamati',
    titleEn: 'Machine Learning Fundamentals',
    shortTitle: 'Mašīnmācīšanās',
    summary:
      'Uzraudzītā, neuzraudzītā un pastiprinātā mācīšanās; lineārā un loģistiskā regresija, k-NN, SVM, k-Means klasterizācija un datu priekšapstrāde ar NumPy/Pandas.',
    subtopics: [
      'Uzraudzītā, neuzraudzītā un pastiprinātā mācīšanās',
      'Lineārā un loģistiskā regresija',
      'SVM, k-NN un k-Means klasterizācija',
      'Datu priekšapstrāde (NumPy, Pandas) un gradienta nolaišanās',
    ],
    analogyTitle: 'Bērna kartītes, LEGO šķirošana un kucēna apmācība',
    analogyParagraphs: [
      'Mašīnmācīšanos visvieglāk atcerēties ar trim veidiem. Uzraudzītā mācīšanās ir kā mācīšanās no kartītēm, kur aizmugurē rakstīta pareizā atbilde (“ābols”, “banāns”).',
      'Neuzraudzītā mācīšanās ir kā izbērt uz grīdas maisu ar LEGO klucīšiem bez instrukcijas un pašam sašķirot tos kaudzītēs pēc formas vai krāsas.',
      'Pastiprinātā mācīšanās ir kā kucēna trenēšana ar kārumiem — aģents eksperimentē un atkārto darbības, kas nes lielāku atlīdzību.',
    ],
    glossaryIds: [
      'supervised-learning',
      'unsupervised-learning',
      'reinforcement-learning',
      'linear-regression',
      'knn',
      'svm',
      'gradient-descent',
    ],
    lab2dTitle: 'Interaktīvā ML smilškaste un Datu priekšapstrādes laboratorija',
    lab2dPrompt:
      'Klikšķiniet uz audekla, lai pievienotu punktus, pārslēdziet algoritmus (Lineārā regresija, Loģistiskā, k-NN, SVM, k-Means) un sakopiet netīru datu tabulu.',
    scene3dTitle: '3D Gradienta nolaišanās kļūdas ieleja',
    scene3dPrompt:
      'Vērojiet, kā bumbiņa ripo lejup uz zemāko kļūdas punktu. Pielāgojiet mācīšanās ātrumu (Learning Rate), lai redzētu lēnu rāpošanu, precīzu nolaišanos vai pāršaušanu!',
    mathTitle: 'Vidējā kvadrātiskā kļūda (MSE) un gradienta solis',
    mathLines: [
      {
        label: 'Lineārā regresija un MSE kļūda',
        formula: 'ŷ = w·x + b    |    MSE = (1/n) · Σ (yᵢ − ŷᵢ)²',
        note: 'Modelis meklē slīpumu w un nobīdi b, kas samazina kļūdu kvadrātu vidējo vērtību.',
      },
      {
        label: 'Gradienta nolaišanās atjauninājums',
        formula: 'θ_jauns = θ_vecs − η · ∇L(θ)',
        note: 'η (learning rate) nosaka soļa lielumu lejup pa kļūdas nogāzi.',
      },
    ],
    pythonTitle: 'Datu priekšapstrāde ar Pandas & NumPy + vienkāršs modelis',
    pythonCode: `import numpy as np
import pandas as pd

df = pd.DataFrame({
    "vecums": [25, np.nan, 42, 31],
    "ienakumi": [1400, 2100, 3800, 1950],
    "pilseta": ["Rīga", "Liepāja", "Rīga", "Valmiera"]
})

# 1. Aizpildām trūkstošās vērtības ar mediānu
df["vecums"] = df["vecums"].fillna(df["vecums"].median())

# 2. Normalizējam ienākumus diapazonā [0, 1]
df["ienakumi_norm"] = (df["ienakumi"] - df["ienakumi"].min()) / (
    df["ienakumi"].max() - df["ienakumi"].min()
)

# 3. One-Hot kodēšana teksta kategorijai
df_encoded = pd.get_dummies(df, columns=["pilseta"])
print(df_encoded)`,
    miniQuiz: [
      {
        id: 'm6-q1',
        question: 'Kas parasti notiek gradienta nolaišanā, ja mācīšanās ātrums (learning rate) ir pārāk liels?',
        options: [
          'Modelis vienmēr uzreiz atrod ideālo minimumu',
          'Soļi pārlec pāri ielejas dibenam un kļūda var svārstīties vai pat pieaugt',
          'Algoritms apstājas un neveic nevienu soli',
        ],
        correctIndex: 1,
        explanation:
          'Pārāk liels solis liek parametram lēkāt no vienas ielejas nogāzes uz otru, nevis mierīgi nosēsties minimumā.',
      },
      {
        id: 'm6-q2',
        question: 'Kurš no šiem algoritmiem pieder neuzraudzītajai mācīšanās pieejai (nav vajadzīgas pareizās etiķetes)?',
        options: [
          'Lineārā regresija',
          'k-Means klasterizācija',
          'Atbalsta vektoru mašīna (SVM)',
        ],
        correctIndex: 1,
        explanation:
          'k-Means automātiski sagrupē nemarķētus punktus ap k centriem (centroīdiem) bez iepriekš dotām klašu etiķetēm.',
      },
    ],
    independentTaskTitle: 'Salīdziniet ML algoritmus datu smilškastē',
    independentTaskPrompt:
      'Izmēģiniet visus 5 algoritmus 2D ML smilškastē un aprakstiet vienu situāciju, kurā k-NN ar k = 1 kļūdās, bet k = 5 dod labāku rezultātu.',
    offlineGuide: [
      {
        q: 'Kāpēc pirms ML apmācības dati ir jānormalizē?',
        a: 'Ja viena kolonna ir “Vecums” (20–60), bet otra “Alga” (1000–5000), tādi algoritmi kā k-NN un SVM nepamatoti piešķirs lielāku svaru algas skaitļiem tikai mēroga dēļ.',
      },
      {
        q: 'Kāda ir atšķirība starp regresiju un klasifikāciju?',
        a: 'Regresija prognozē nepārtrauktu skaitli (piem., mājas cenu €), bet klasifikācija — kategoriju (piem., “ir surogātpasts” vai “nav”).',
      },
    ],
  },
  {
    id: 7,
    slug: 'neironu-tikli-un-dzila-macisanas',
    titleLv: 'Neironu tīkli un dziļā mācīšanās',
    titleEn: 'Neural Networks & Deep Learning',
    shortTitle: 'Neironu tīkli & DL',
    summary:
      'Kā darbojas mākslīgais neirons (perceptrons), daudzslāņu tīkli, atpakaļizplatīšanās (Backpropagation), CNN attēlu filtri, RNN/LSTM atmiņa un Keras/TensorFlow.',
    subtopics: [
      'Perceptrons un aktivācijas funkcijas (ReLU, Sigmoid)',
      'Daudzslāņu tīkli (MLP) un atpakaļizplatīšanās (Backpropagation)',
      'Konvolucionālie tīkli (CNN) attēliem',
      'Rekurentie tīkli (RNN, LSTM, GRU) un TensorFlow / Keras rīki',
    ],
    analogyTitle: 'Speciālistu komanda, kas nodod piezīmes un mācās no kļūdām',
    analogyParagraphs: [
      'Iedomājieties lielu redakciju, kurā vairākas rindas speciālistu skatās uz fotogrāfiju. Pirmā rinda pamana tikai gaišas un tumšas līnijas, otrā rinda no līnijām saliek ausis un ūsas, bet pēdējā rinda pasaka: “Tas ir kaķis!”',
      'Ja komanda kļūdās un nosauc suni par kaķi, galvenais redaktors nosūta atgriezenisko saiti atpakaļ cauri visām rindām — tā ir atpakaļizplatīšanās (Backpropagation), kas mazliet pielāgo katras saites uzticamību (svaru).',
      'CNN izmanto nelielu “lupu” (3×3 filtru), kas slīd pāri attēlam, savukārt LSTM darbojās kā atmiņas konveijers, kurš saglabā būtiskos vārdus un aizmirst lieko.',
    ],
    glossaryIds: ['perceptron', 'backpropagation', 'cnn', 'rnn-lstm'],
    lab2dTitle: 'Neironu tīkla smilškaste, CNN 3×3 filtrs un LSTM atmiņas konveijers',
    lab2dPrompt:
      'Mainiet svarus un palaidiet uz priekšu un atpakaļizplatīšanās viļņus, slīdiniet CNN malu detektoru pāri 5×5 režģim un pārbaudiet LSTM aizmirst/saglabāt vārtus.',
    scene3dTitle: '3D Dziļā neironu tīkla slāņu arhitektūra',
    scene3dPrompt:
      'Izvēlieties ieejas ciparu (piem., 3, 7 vai 0) un vērojiet, kā gaismas signāli plūst cauri 3D slāņiem (Ieeja → Konvolūcija → Apvienošana → Blīvais slānis → Prognoze).',
    mathTitle: 'Neirona aktivācija un ķēdes likums atpakaļizplatīšanā',
    mathLines: [
      {
        label: 'Vienkārša neirona izeja',
        formula: 'y = σ( Σ wᵢ·xᵢ + b )    |    ReLU(z) = max(0, z)',
        note: 'Bez nelineāras aktivācijas (ReLU/Sigmoid) secīgi afīni slāņi kopā būtu viena afīna transformācija.',
      },
      {
        label: 'Svaru korekcija (Backpropagation)',
        formula: 'w_jauns = w − η · (∂L / ∂w)',
        note: 'Ķēdes likums pasaka, cik katrs svars bija “vainīgs” gala kļūdā.',
      },
    ],
    pythonTitle: 'Vienkāršs CNN attēlu klasifikators ar TensorFlow / Keras',
    pythonCode: `from tensorflow import keras
from tensorflow.keras import layers

model = keras.Sequential([
    layers.Input(shape=(28, 28, 1)),
    layers.Conv2D(16, kernel_size=(3, 3), activation="relu"),
    layers.MaxPooling2D(pool_size=(2, 2)),
    layers.Flatten(),
    layers.Dense(64, activation="relu"),
    layers.Dense(10, activation="softmax")  # 10 ciparu klases (0..9)
])

model.compile(
    optimizer="adam",
    loss="sparse_categorical_crossentropy",
    metrics=["accuracy"]
)
model.summary()`,
    miniQuiz: [
      {
        id: 'm7-q1',
        question: 'Kāda ir atpakaļizplatīšanās (Backpropagation) galvenā loma neironu tīkla apmācībā?',
        options: [
          'Tā zīmē 3D attēlus ekrānā',
          'Tā aprēķina zuduma gradientus iepriekšējo slāņu parametriem',
          'Tā dzēš neironus, kuri netiek izmantoti',
        ],
        correctIndex: 1,
        explanation:
          'Uz priekšu ejošā plūsma (forward pass) aprēķina prognozi, bet atpakaļizplatīšanās aprēķina gradientus, un optimizētājs tos izmanto svaru atjaunināšanai.',
      },
      {
        id: 'm7-q2',
        question: 'Kura neironu tīklu arhitektūra ir īpaši piemērota attēlu malu un formu atpazīšanai?',
        options: [
          'Konvolucionālais neironu tīkls (CNN)',
          'Tikai viens lineārs perceptrons',
          'k-Means algoritms',
        ],
        correctIndex: 0,
        explanation:
          'CNN izmanto slīdošus konvolūcijas filtrus (kodolus), kas uztver lokālas vizuālās pazīmes jebkurā attēla vietā.',
      },
    ],
    independentTaskTitle: 'Eksperiments ar neironu slāņiem',
    independentTaskPrompt:
      'Pārbaudiet 2D CNN laboratorijā vertikālo un horizontālo malu filtrus un pierakstiet, kā mainās 3×3 izejas karte, ja maināt ieejas pikseļus.',
    offlineGuide: [
      {
        q: 'Kāpēc dziļā mācīšanās kļuva populāra tikai pēdējā desmitgadē, lai gan neironu tīkli ir pazīstami kopš 1950. gadiem?',
        a: 'Saplūda trīs faktori: milzīgs digitālo datu apjoms, jaudīgas grafiskās kartes (GPU) un efektīvas aktivācijas/apmācības metodes (piem., ReLU un Adam).',
      },
      {
        q: 'Ko dara LSTM “aizmirstības vārti” (Forget Gate)?',
        a: 'Tie ļauj tīklam izmest no atmiņas novecojušu kontekstu (piem., kad tekstā sākas jauna tēma), lai atmiņa nepārpildītos.',
      },
    ],
  },
  {
    id: 8,
    slug: 'dabiskas-valodas-apstrade',
    titleLv: 'Dabiskās valodas apstrāde (NLP)',
    titleEn: 'Natural Language Processing',
    shortTitle: 'Valodas apstrāde (NLP)',
    summary:
      'Kā dators sadala un izprot cilvēka tekstu: tokenizācija, vārdšķiru marķēšana (POS), vārdu iegulšana (Word2Vec), noskaņojuma analīze un mašīntulkošana.',
    subtopics: [
      'Tokenizācija un teksta tīrīšana',
      'Vārdšķiru marķēšana (POS) un sintakses analīze',
      'Vārdu vektori jeb iegulšana (Word2Vec)',
      'Noskaņojuma analīze un mašīntulkošanas uzmanības sasaiste',
    ],
    analogyTitle: 'Teikums kā LEGO klucīši un nozīmju karte',
    analogyParagraphs: [
      'Dators nesaprot latviešu vai angļu vārdus tieši — tam tie jāpārvērš skaitļos. Pirmais solis ir tokenizācija: teikums tiek sadalīts mazos “klucīšos” (vārdos un pieturzīmēs).',
      'Tad katram klucītim tiek pielikta gramatiskā etiķete (lietvārds, darbības vārds, īpašības vārds), lai mašīna saprastu, kurš veic darbību un kas tiek aprakstīts.',
      'Visbeidzot vārdu iegulšana (Word2Vec) novieto līdzīgas nozīmes vārdus vienā 3D “apkaimē”: “Kaķis” un “Suns” dzīvo kaimiņos, bet “Karalis − Vīrietis + Sieviete” dažos modeļos var atrast vektoru, kas ir tuvs vārdam “Karaliene”.',
    ],
    glossaryIds: ['tokenization', 'pos-tagging', 'word-embeddings', 'sentiment-analysis'],
    lab2dTitle: 'Dzīvā teikuma apstrādes konveijera inspektors (LV / EN)',
    lab2dPrompt:
      'Ierakstiet savu latviešu vai angļu teikumu (vai izvēlieties paraugu) un izsekojiet Tokenizāciju, Vārdšķiras, Noskaņojumu un Tulkošanas vārdu sasaisti.',
    scene3dTitle: '3D Word2Vec semantiskā telpa un vektoru aritmētika',
    scene3dPrompt:
      'Pētiet ~36 vārdu 3D klasterus (Karaliskie, Dzīvnieki, Pilsētas, Ēdiens, Tehnoloģijas) un palaidiet animēto formulu “Karalis − Vīrietis + Sieviete ≈ Karaliene”.',
    mathTitle: 'Kosinusa līdzība starp vārdu vektoriem',
    mathLines: [
      {
        label: 'Kosinusa līdzība',
        formula: 'sim(A, B) = (A · B) / (‖A‖ · ‖B‖)',
        note: 'Vērtība tuvu +1 nozīmē līdzīgu vektoru virzienu, 0 — perpendikulārus virzienus. Semantiskā līdzība ir atkarīga no iegulumu kvalitātes.',
      },
      {
        label: 'Semantiskā analoģija',
        formula: 'v("Karalis") − v("Vīrietis") + v("Sieviete") ≈ v("Karaliene")',
        note: 'Dažos apmācītos iegulumos šāda aritmētika aptuveni atspoguļo attiecības. Rezultāts ir atkarīgs no modeļa un datiem.',
      },
    ],
    pythonTitle: 'Vienkārša tokenizācija un kosinusa līdzība Python',
    pythonCode: `import numpy as np
import re

text = "Mākslīgais intelekts brīnišķīgi palīdz mācīties!"
tokens = re.findall(r"\\w+|[!?.]", text)
print("Tokeni:", tokens)

def cosine_similarity(a, b):
    denominator = np.linalg.norm(a) * np.linalg.norm(b)
    if denominator == 0:
        raise ValueError("Cosine similarity requires nonzero vectors")
    return float(np.dot(a, b) / denominator)

v_karalis = np.array([0.9, 0.8, 0.1])
v_karaliene = np.array([0.88, -0.75, 0.12])
v_virietis = np.array([0.1, 0.82, 0.05])
v_sieviete = np.array([0.12, -0.78, 0.06])

analogy = v_karalis - v_virietis + v_sieviete
print("Līdzība ar 'Karaliene':", round(cosine_similarity(analogy, v_karaliene), 3))`,
    miniQuiz: [
      {
        id: 'm8-q1',
        question: 'Kāpēc vārdu iegulšanā (Word Embeddings) vārdi “Rīga” un “Tallina” atrodas tuvu viens otram?',
        options: [
          'Jo abiem ir vienāds burtu skaits',
          'Jo tie tekstos parādās līdzīgos kontekstos (piem., “galvaspilsēta”, “Baltija”, “lidosta”)',
          'Jo cilvēki tos manuāli ieliek vienā mapē',
        ],
        correctIndex: 1,
        explanation:
          'Izplatītā NLP hipotēze skan: “Vārdu var pazīt pēc kompānijas, kurā tas uzturas.” Līdzīgs konteksts rada līdzīgus vektorus.',
      },
      {
        id: 'm8-q2',
        question: 'Kas ir pirmais solis gandrīz jebkurā NLP teksta apstrādes cauruļvadā?',
        options: [
          '3D attēlu renderēšana',
          'Tokenizācija — teksta sadalīšana vienībās (tokenos)',
          'Svaru dzēšana',
        ],
        correctIndex: 1,
        explanation:
          'Pirms modelis var noteikt noskaņojumu vai tulkot, neapstrādātais teksts jāsadala tokenos un jāsasaista ar skaitliskiem identifikatoriem.',
      },
    ],
    independentTaskTitle: 'Pārbaudiet sarežģītu noskaņojumu',
    independentTaskPrompt:
      'Ievadiet 2D NLP inspektorā sarkastisku vai divdomīgu teikumu (piem., “Lieliski, atkal salūza!”) un pierakstiet, kāpēc vienkāršai vārdnīcu noskaņojuma analīzei ar to ir grūtības.',
    offlineGuide: [
      {
        q: 'Kāpēc latviešu valoda NLP modeļiem ir izaicinošāka nekā angļu valoda?',
        a: 'Latviešu valodai ir bagāta locījumu sistēma (māja, mājas, mājai, mājā...) un mazāks publisko apmācības tekstu apjoms nekā angļu valodai, tāpēc mūsdienu modeļi bieži sadala vārdus apakšvienībās (subwords).',
      },
      {
        q: 'Ko mašīntulkošanā nozīmē “uzmanība” (Attention)?',
        a: 'Tulkojot katru nākamo vārdu, modelis dinamiski fokusējas uz atbilstošajiem oriģinālā teikuma vārdiem, pat ja vārdu secība valodās atšķiras.',
      },
    ],
  },
  {
    id: 9,
    slug: 'ai-etika-un-sabiedriba',
    titleLv: 'MI ētika, sabiedrība un pielietojumi',
    titleEn: 'AI Ethics, Society & Real-World Applications',
    shortTitle: 'Ētika & pielietojumi',
    summary:
      'Algoritmiskā neobjektivitāte un taisnīgums, datu privātums, ES MI akta principi, pielietojumi medicīnā, transportā un robotikā, kā arī nākotnes tendences.',
    subtopics: [
      'Algoritmiskā neobjektivitāte (Bias) un taisnīguma mēri',
      'Datu privātums, drošība un izskaidrojamība (XAI)',
      'Reālās pasaules jomas: medicīna, transports, robotika',
      'Sabiedrības ietekme, darba tirgus un nākotnes tendences',
    ],
    analogyTitle: 'Mākslīgais intelekts kā palielināmais spogulis',
    analogyParagraphs: [
      'MI sistēma pati par sevi nav nedz ļauna, nedz taisnīga — tā darbojas kā palielināmais spogulis mūsu vēsturiskajiem datiem. Ja uzņēmuma iepriekšējo 10 gadu lēmumos ir bijusi slēpta neobjektivitāte, algoritms to iemācīsies un automātiski pavairos tūkstoškārtīgi.',
      'Tādēļ atbildīgs MI pieprasa pārbaudīt datu līdzsvaru, aizsargāt cilvēku privātumu un nodrošināt, ka svarīgos lēmumos (piem., medicīnā vai aizdevumos) gala vārds un skaidrojums paliek pārskatāms cilvēkam.',
    ],
    glossaryIds: ['algorithmic-bias', 'data-privacy', 'explainable-ai'],
    lab2dTitle: 'MI taisnīguma un neobjektivitātes simulators + Nozaru kartītes',
    lab2dPrompt:
      'Pielāgojiet vēsturisko datu līdzsvaru un apstiprināšanas slieksni, lai redzētu, kā mainās viltus noraidījumu līmenis dažādām grupām.',
    scene3dTitle: '3D Savienotās ekosistēmas diorāma',
    scene3dPrompt:
      'Klikšķiniet uz 4 stilizētajām 3D stacijām (Slimnīca, Autonomais transports, Robotikas laboratorija, Privātuma vairogs), lai iepazītu ieguvumus, riskus un ētikas principus.',
    mathTitle: 'Taisnīguma rādītāji un vienādas iespējas',
    mathLines: [
      {
        label: 'Viltus noraidījuma rādītājs (FNR)',
        formula: 'FNR = FN / (FN + TP)',
        note: 'Kāda daļa kvalificēto kandidātu konkrētajā grupā ir kļūdaini noraidīti. Ja saucējs ir nulle, rādītājs nav definēts.',
      },
      {
        label: 'Vienādu iespēju princips (Equal Opportunity)',
        formula: 'TPR(Grupa A) ≈ TPR(Grupa B)',
        note: 'Kvalificētiem cilvēkiem no abām grupām jābūt līdzīgai izredzei tikt apstiprinātiem.',
      },
      {
        label: 'Demogrāfiskā paritāte',
        formula: 'P(Ŷ = 1 | A) ≈ P(Ŷ = 1 | B)',
        note: 'Salīdzina pozitīvo prognožu daļu visā katrā grupā. Šis kritērijs un vienādas iespējas var dot atšķirīgus secinājumus.',
      },
    ],
    pythonTitle: 'Vienkārša grupu taisnīguma pārbaude Python',
    pythonCode: `def group_approval_rate(predictions):
    return sum(predictions) / len(predictions)

group_a_preds = [1, 1, 1, 0, 1, 1, 0, 1, 1, 1]  # 80% apstiprināti
group_b_preds = [1, 0, 1, 0, 0, 1, 0, 1, 0, 1]  # 50% apstiprināti

gap = abs(group_approval_rate(group_a_preds) - group_approval_rate(group_b_preds))
print(f"Atšķirība starp grupām: {gap * 100:.0f} procentpunkti")
if gap > 0.15:
    print("Brīdinājums: nepieciešams datu un sliekšņa audits!")`,
    miniQuiz: [
      {
        id: 'm9-q1',
        question: 'Kurš no minētajiem var veicināt algoritmisku neobjektivitāti?',
        options: [
          'Datora procesora temperatūra',
          'Nesabalansēti vai vēsturiski aizspriedumaini apmācības dati',
          'Pārāk ātrs interneta pieslēgums',
        ],
        correctIndex: 1,
        explanation:
          'Modelis mācās no pagātnes piemēriem; ja kāda grupa datos ir nepietiekami pārstāvēta vai vēsturiskie lēmumi ir diskriminējoši, modelis var pārņemt šos rakstus. Neobjektivitāti var radīt arī mērķa un dizaina izvēles.',
      },
      {
        id: 'm9-q2',
        question: 'Kāpēc medicīnā un finanšu jomā īpaši uzsver Izskaidrojamo MI (XAI)?',
        options: [
          'Lai ārsti, pacienti un klienti varētu pārbaudīt lēmuma pamatojumu un uzticēties sistēmai',
          'Jo izskaidrojamais MI patērē mazāk elektrības',
          'Lai aizliegtu ārstiem pieņemt lēmumus',
        ],
        correctIndex: 0,
        explanation:
          'Augsta riska jomās “melnās kastes” atbilde nav pietiekama — ir jāredz, kuri faktori ietekmēja prognozi, lai novērstu kļūdas.',
      },
    ],
    independentTaskTitle: 'Ētikas kontroljautājumi pirms ieviešanas',
    independentTaskPrompt:
      'Iedomājieties, ka jūsu darbavietā plāno ieviest MI CV atlases rīku. Pierakstiet 3 jautājumus, ko jūs uzdotu piegādātājam par datiem, privātumu un cilvēka pārraudzību.',
    offlineGuide: [
      {
        q: 'Kas ir “Cilvēks cilpā” (Human-in-the-Loop)?',
        a: 'Princips, ka MI sagatavo ieteikumu vai ātri izanalizē datus, bet kritiskos gadījumos gala lēmumu pārskata un apstiprina cilvēks.',
      },
      {
        q: 'Vai pilnīga anonimizācija vienmēr pasargā privātumu?',
        a: 'Tikai vārda dzēšana bieži nepietiek — apvienojot dzimšanas datumu, pasta indeksu un dzimumu, cilvēku joprojām var atpazīt, tāpēc nepieciešama datu minimizēšana un agregācija.',
      },
    ],
  },
];

export function getModuleById(id: number): CurriculumModule | undefined {
  return CURRICULUM_MODULES.find((m) => m.id === id);
}

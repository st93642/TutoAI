import type { MiniQuizQuestion } from './curriculum';

type QuestionRow = [string, string, string, string, number, string, string];

// Each row contains the prompt, three choices, answer index, explanation and visual ID.
const rows: Record<number, QuestionRow[]> = {
  1: [
    ['Kurš piemērs vislabāk raksturo šauru MI?', 'Sistēma, kas šķiro e-pastu', 'Pierādīta universāla cilvēka līmeņa sistēma', 'Parasts slēdzis', 0, 'Šaurs MI ir veidots noteiktam uzdevumam vai uzdevumu lokam.', 'ai-map'],
    ['Kas ir mašīnmācīšanās?', 'Tikai datu glabāšana', 'Likumsakarību apguve no datiem', 'Jebkura darbība ar datoru', 1, 'Mašīnmācīšanās modeļi izmanto datus vai pieredzi, lai uzlabotu sniegumu.', 'ai-map'],
    ['Kādu rezultātu var radīt ģeneratīvs modelis?', 'Tikai vienu iepriekš ierakstītu skaitli', 'Garantēti patiesu atbildi', 'Jaunu tekstu vai attēlu', 2, 'Ģeneratīvi modeļi veido saturu, izmantojot apgūtās datu likumsakarības.', 'ai-map'],
    ['Ko Tjūringa imitācijas spēle vērtē sarunas situācijā?', 'Procesora ātrumu', 'Vai vērtētājs pēc sarakstes atšķir mašīnu no cilvēka', 'Vai mašīnai ir pierādīta apziņa', 1, 'Tests attiecas uz novērojamu sarunas uzvedību un pats par sevi nepierāda apziņu.', 'imitation-game'],
  ],
  2: [
    ['Kāda ir A* prioritāte mezglam ar g = 4 un h = 3?', '1', '7', '12', 1, 'A* prioritāte ir f = g + h = 7.', 'search-cost'],
    ['Kuru no diviem mezgliem A* pārbaudīs pirmo, ja A ir f = 7 un B ir f = 9?', 'A', 'B', 'Vienmēr abus reizē', 0, 'Mazākā f vērtība dod augstāku prioritāti.', 'search-cost'],
    ['Kad Manhetenas attālums ir pieļaujama heiristika?', 'Ja visi soļi maksā 0', 'Ja atļauti bezmaksas diagonāli soļi', 'Ja ir tikai horizontāli un vertikāli vienības soļi', 2, 'Šādā režģī sienas var ceļu pagarināt, bet nevar to saīsināt zem Manhetenas attāluma.', 'search-cost'],
    ['Minimax mezglā MIN izvēlas starp 3 un 8. Ko tas atgriež?', '8', '3', '5,5', 1, 'MIN izvēlas mazāko vērtību no MAX skatpunkta.', 'minimax-tree'],
  ],
  3: [
    ['Ja spēkā ir P → Q un P, ko var secināt?', 'Q', '¬Q', 'P → ¬Q', 0, 'Modus ponens ļauj secināt Q no implikācijas un patiesa P.', 'logic-chain'],
    ['Ko nozīmē ∃x Putns(x)?', 'Visi objekti ir putni', 'Eksistē vismaz viens putns', 'Neviens nav putns', 1, 'Eksistenciālais kvantors apgalvo, ka vismaz viens objekts atbilst nosacījumam.', 'logic-quantifiers'],
    ['Putna freimā lidošana ir noklusējums. Pingvīna freimā tā ir “nē”. Kura vērtība jāizmanto?', 'Vienmēr putna vērtība', 'Abas vienlaikus', 'Pingvīna vērtība', 2, 'Konkrētāka freima vērtība var pārrakstīt noklusējumu.', 'frame-slots'],
    ['Kas notiek uz priekšu vērstā secināšanā?', 'No zināmiem faktiem piemēro atbilstošus likumus', 'Visus faktus izdzēš', 'Vienmēr sāk ar mērķi un meklē tā priekšnosacījumus', 0, 'Uz priekšu vērsta secināšana papildina faktus ar jauniem secinājumiem.', 'logic-chain'],
  ],
  4: [
    ['No 1000 cilvēkiem 20 ir slimība. Tests atrod 19 no tiem un dod 49 viltus pozitīvus. Kāda daļa pozitīvo ir patiesi?', '19 / 68 ≈ 28%', '19 / 20 = 95%', '49 / 980 = 5%', 0, 'Pozitīvo ir 19 + 49 = 68. No tiem 19 ir patiesi pozitīvi.', 'bayes-counts'],
    ['Kas ir testa jutība?', 'P(slimība | pozitīvs)', 'P(pozitīvs | slimība)', 'P(negatīvs | vesels)', 1, 'Jutība ir patiesi pozitīvo daļa starp visiem slimajiem.', 'bayes-counts'],
    ['Ja pārējie nosacījumi nemainās, kas parasti notiek ar P(slimība | pozitīvs), pieaugot slimības izplatībai?', 'Tā vienmēr kļūst 0', 'Tā nemainās', 'Tā pieaug, ja testam ir gan patiesi, gan viltus pozitīvi', 2, 'Lielāka apriorā varbūtība palielina pozitīva rezultāta ticamību pie fiksētām testa īpašībām.', 'bayes-counts'],
    ['Ko apzīmē P(A | B)?', 'A varbūtību, ja B ir novērots', 'B varbūtību, ja A ir novērots', 'A un B summu', 0, 'Nosacījums aiz svītras ir informācija, kuru uzskatām par zināmu.', 'bayes-counts'],
  ],
  5: [
    ['Ja μ(silts) = 0,7 un μ(karsts) = 0,3, kāda ir min operatora vērtība abiem kopā?', '1,0', '0,3', '0,7', 1, 'Izmantojot minimuma operatoru, UN rezultāts ir mazākā piederības pakāpe.', 'fuzzy-curve'],
    ['Ko nozīmē piederības pakāpe 0,8 kopai “silts”?', 'Temperatūra atbilst jēdzienam “silts” ar pakāpi 0,8', 'Ir 80% iespēja, ka termometrs darbojas', '80% telpas ir silta', 0, 'Piederības pakāpe raksturo atbilstību neskaidram jēdzienam.', 'fuzzy-curve'],
    ['Ko dara defazifikācija?', 'Izveido jaunu datu kopu', 'Pārvērš neskaidro rezultātu vienā skaitlī', 'Aprēķina tikai entropiju', 1, 'Vadības sistēma var pārvērst neskaidros secinājumus konkrētā ventilatora ātrumā.', 'fuzzy-curve'],
    ['Kāda ir divu vienādi biežu klašu entropija bitos?', '0', '2', '1', 2, 'Bināra sadalījuma entropija 50/50 gadījumā ir 1 bits.', 'entropy-balance'],
  ],
  6: [
    ['Prognozes kļūdas ir 1, −2 un 3. Kāds ir MSE?', '2', '14/3 ≈ 4,67', '14', 1, 'Kvadrāti ir 1, 4 un 9. To vidējais ir 14/3.', 'ml-error'],
    ['Kāpēc k-NN bieži mērogo skaitliskās pazīmes?', 'Lai lielāka mēroga pazīme nepamatoti nedominētu attālumā', 'Lai vienmēr iegūtu nulles kļūdu', 'Lai noņemtu visas etiķetes', 0, 'Attāluma aprēķins ir jutīgs pret pazīmju mērogu.', 'knn-votes'],
    ['Ko prognozē loģistiskā regresija binārā klasifikācijā?', 'Tikai klastera centru', 'Nepārtrauktu cenu bez robežām', 'Klases varbūtības novērtējumu', 2, 'Binārā loģistiskā regresija izmanto sigmoidālo funkciju, lai iegūtu vērtību no 0 līdz 1.', 'sigmoid'],
    ['Kurš datu kopums jāizmanto gala novērtējumam pēc modeļa izvēles?', 'Neatkarīga testa kopa', 'Tikai apmācības kopa', 'Tā pati kopa, ar kuru pielāgoja slieksni', 0, 'Neatkarīga testa kopa palīdz novērtēt vispārināšanu uz neredzētiem datiem.', 'data-splits'],
  ],
  7: [
    ['Kāda ir ReLU vērtība, ja z = −2?', '−2', '0', '2', 1, 'ReLU(z) = max(0, z).', 'relu-curve'],
    ['Ko aprēķina atpakaļizplatīšanās?', 'Zuduma gradientus attiecībā pret parametriem', 'Tikai attēla izmēru', 'Jaunas pareizās etiķetes', 0, 'Ķēdes likums ļauj aprēķināt gradientus, kurus optimizētājs var izmantot svaru maiņai.', 'neuron-flow'],
    ['Ko CNN filtrs apstrādā vienā pozīcijā?', 'Vienmēr visu datu kopu', 'Tikai klases nosaukumu', 'Lokālu ievades apgabalu', 2, 'Filtrs izmanto lokālu apgabalu un kopīgus svarus dažādās pozīcijās.', 'cnn-filter'],
    ['Kāpēc starp blīviem slāņiem lieto nelineāru aktivāciju?', 'Lai vienmēr iegūtu tikai taisni', 'Lai modelētu nelineāras sakarības', 'Lai aizstātu apmācības datus', 1, 'Bez nelinearitātes secīgi afīni slāņi ir ekvivalenti vienam afīnam slānim.', 'relu-curve'],
  ],
  8: [
    ['Kas var būt tokens?', 'Vārda daļa vai pieturzīme', 'Tikai vesels teikums', 'Tikai skaitlis tekstā', 0, 'Tokenizācijas vienības ir atkarīgas no tokenizētāja.', 'nlp-tokens'],
    ['Kad kosinusa līdzība ir 1 diviem nenulles vektoriem?', 'Ja tie ir pretējos virzienos', 'Ja tie ir vienā virzienā', 'Ja tie ir perpendikulāri', 1, 'Kosinusa līdzība mēra leņķi starp vektoriem.', 'cosine-vectors'],
    ['Kāpēc vienkāršam noskaņojuma vārdnīcu filtram var būt grūti ar sarkasmu?', 'Tas vienmēr saprot kontekstu', 'Sarkasmā nav vārdu', 'Pozitīvi vārdi var izteikt negatīvu domu', 2, 'Vārdu atsevišķās nozīmes var neatspoguļot visa teikuma nolūku.', 'nlp-tokens'],
    ['Ko vārdšķiru marķēšana pievieno tekstam?', 'Gramatiskās kategorijas', 'Attēlu pikseļus', 'Garantētu tulkojumu', 0, 'POS marķēšana piešķir vārdšķiru, piemēram, lietvārdu vai darbības vārdu.', 'nlp-tokens'],
  ],
  9: [
    ['No 40 kvalificētiem kandidātiem 8 noraidīti. Kāds ir FNR?', '8/40 = 20%', '8/32 = 25%', '40/8 = 500%', 0, 'FNR ir kļūdaini negatīvo daļa starp visiem patiesi pozitīvajiem un kļūdaini negatīvajiem.', 'fairness-rates'],
    ['Ko salīdzina vienādu iespēju kritērijs?', 'Tikai grupu lielumu', 'Patiesi pozitīvo rādītājus dažādās grupās', 'Procesoru ātrumu', 1, 'Vienādas iespējas šajā definīcijā nozīmē līdzīgu TPR starp grupām.', 'fairness-parity'],
    ['Kurš solis palīdz ievērot datu minimizāciju?', 'Saglabāt visus datus bez termiņa', 'Publicēt personas identifikatorus', 'Vākt tikai uzdevumam vajadzīgos datus', 2, 'Datu minimizācija ierobežo apstrādi līdz nepieciešamajam apjomam.', 'fairness-rates'],
    ['Vai vienāds apstiprinājumu īpatsvars pierāda, ka sistēma ir taisnīga?', 'Jā, vienmēr', 'Nē, jāvērtē arī konteksts un kļūdu rādītāji', 'Jā, ja grupas ir lielas', 1, 'Demogrāfiskā paritāte ir viens no vairākiem taisnīguma kritērijiem.', 'fairness-parity'],
  ],
};

export function getPracticeQuestions(moduleId: number): MiniQuizQuestion[] {
  return (rows[moduleId] ?? []).map(([question, a, b, c, correctIndex, explanation, visual], index) => ({
    id: `m${moduleId}-practice-${index + 1}`,
    question,
    options: [a, b, c],
    correctIndex,
    explanation,
    visual,
  }));
}

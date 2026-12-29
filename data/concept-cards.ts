export const CONCEPT_CARDS: Record<number, { title: string; detail: string; example: string }[]> = {
  1: [
    { title: 'MI un noteikumi', detail: 'MI ietver arī sistēmas, kas izmanto loģiku un meklēšanu. Mašīnmācīšanās ir viena no pieejām MI izveidē.', example: 'Noteikumos balstīts šaha meklētājs var darboties bez apmācības datiem.' },
    { title: 'Dziļā mācīšanās', detail: 'Daudzslāņu neironu tīkli mācās ievades attēlojumus. Daudzi ģeneratīvie modeļi izmanto šādus tīklus.', example: 'Attēlu ģenerators var pārveidot nejaušu troksni jaunā attēlā.' },
    { title: 'Spējas un robežas', detail: 'Šauras sistēmas ir paredzētas noteiktam uzdevumu lokam. Vispārīgā intelekta kritēriji tiek apspriesti.', example: 'Labs tulkojums pats par sevi nepierāda spēju apgūt jebkuru jaunu profesiju.' },
  ],
  2: [
    { title: 'Meklēšana plašumā', detail: 'BFS pārbauda stāvokļus pa dziļuma slāņiem. Vienādu soļu izmaksu gadījumā tas atrod īsāko ceļu.', example: 'Ja katra rūtiņa maksā vienu soli, pirmais sasniegtais mērķis ir tuvākais.' },
    { title: 'Meklēšana dziļumā un A*', detail: 'DFS seko vienam zaram dziļumā. A* izvēlas mazāko g + h, kur g ir ceļa izmaksas un h ir atlikuma novērtējums.', example: 'Ja g = 4 un h = 3, prioritāte ir 7.' },
    { title: 'Minimax', detail: 'Divu spēlētāju nulles summas spēlē MAX izvēlas lielāko vērtību, bet MIN mazāko, pieņemot optimālu pretinieku.', example: 'Ja MIN mezgla bērni ir 3 un 8, mezgla vērtība ir 3.' },
  ],
  3: [
    { title: 'Predikāti un kvantori', detail: 'Predikāts izsaka īpašību vai attiecību. ∀ nozīmē “visiem”, bet ∃ nozīmē “eksistē vismaz viens”.', example: '∃x Putns(x) apgalvo, ka eksistē vismaz viens putns.' },
    { title: 'Produkcijas likumi', detail: 'Ja likuma nosacījumi ir izpildīti, tā secinājumu var pievienot zināmajiem faktiem.', example: 'No P un P → Q var secināt Q.' },
    { title: 'Freimi un mantošana', detail: 'Freims satur laukus un iespējamās noklusējuma vērtības. Konkrētāks freims var tās pārrakstīt.', example: 'Putnam lidošana var būt noklusējums, bet pingvīna freimā tā ir “nē”.' },
  ],
  4: [
    { title: 'Bāzes biežums', detail: 'Aptuvenā sākotnējā varbūtība ietekmē rezultātu pēc jauna novērojuma.', example: 'Ja slimība ir reta, viltus pozitīvo rezultātu skaits var pārsniegt patieso pozitīvo skaitu.' },
    { title: 'Nosacītā varbūtība', detail: 'P(A | B) raksturo A varbūtību, ja B jau ir zināms. Beijesa teorēma sasaista to ar P(B | A).', example: 'Testa jutība P(+ | slimība) atšķiras no P(slimība | +).' },
    { title: 'Atkarības tīklā', detail: 'Beijesa tīkla saites apraksta nosacītās atkarības. Novērojumi var mainīt citu mainīgo varbūtības.', example: 'Slapja zāle var būt saistīta gan ar lietu, gan ar laistītāju.' },
  ],
  5: [
    { title: 'Piederības pakāpe', detail: 'Neskaidrā kopa piešķir vērtību no 0 līdz 1, kas raksturo atbilstību jēdzienam.', example: 'Vienu temperatūru var daļēji pieskaitīt gan “silts”, gan “karsts”.' },
    { title: 'Vadības rezultāts', detail: 'Defazifikācija pārvērš neskaidro secinājumu konkrētā skaitlī. Operatoru izvēle ietekmē rezultātu.', example: 'Termostats var dot ventilatora jaudas iestatījumu 65%.' },
    { title: 'Informācijas ieguvums', detail: 'ID3 salīdzina sākotnējo entropiju ar svērto entropiju pēc sadalījuma.', example: 'Ja entropija samazinās no 1 līdz 0,4 bitiem, ieguvums ir 0,6 biti.' },
  ],
  6: [
    { title: 'Mācīšanās veidi', detail: 'Uzraudzītā mācīšanās izmanto etiķetes, neuzraudzītā meklē struktūru datos, bet pastiprinātā izmanto atlīdzību.', example: 'Cenas prognoze un klientu grupēšana izmanto atšķirīgus mācīšanās mērķus.' },
    { title: 'Kļūda un optimizācija', detail: 'Zuduma funkcija mēra prognozes neatbilstību. Gradienta solis maina parametrus zuduma samazināšanas virzienā.', example: 'MSE kļūdām 1 un 3 ir (1² + 3²) / 2 = 5.' },
    { title: 'Vispārināšana', detail: 'Modeļa sniegumu pārbauda uz datiem, kas nav izmantoti parametru apmācībā vai modeļa izvēlē.', example: 'Ļoti dziļš koks var iegaumēt apmācības piemērus un kļūdīties jaunos datos.' },
  ],
  7: [
    { title: 'Svērta summa', detail: 'Neirons apvieno ieejas ar svariem un nobīdi. Aktivācija pārveido šo summu.', example: 'ReLU(−2) = 0, bet ReLU(3) = 3.' },
    { title: 'Gradientu aprēķins', detail: 'Atpakaļizplatīšanās ar ķēdes likumu aprēķina zuduma atvasinājumus. Optimizētājs izmanto tos parametru maiņai.', example: 'Mācīšanās ātrums nosaka, cik lielu soli veic gradienta nolaišanās.' },
    { title: 'Attēli un secības', detail: 'CNN izmanto lokālus filtrus ar kopīgiem svariem. Rekurentie tīkli pārnes stāvokli starp secības soļiem.', example: 'Filtrs var reaģēt uz malu, bet LSTM var saglabāt informāciju par iepriekšējiem soļiem.' },
  ],
  8: [
    { title: 'Tokeni', detail: 'Tokenizētājs sadala tekstu vienībās. Tās var būt vārdi, vārdu daļas vai pieturzīmes.', example: '“MI mācās!” vienkāršā sadalījumā dod “MI”, “mācās” un “!”.' },
    { title: 'Vektoru līdzība', detail: 'Iegulumi attēlo vienības skaitļu vektoros. Kosinusa līdzība salīdzina nenulles vektoru virzienus.', example: 'Vienā virzienā vektoru kosinusa līdzība ir 1.' },
    { title: 'Konteksts', detail: 'Noskaņojuma analīzei jāņem vērā noliegums un konteksts. Sarkasms var mainīt šķietamo vārdu nozīmi.', example: '“Lieliski, atkal salūza!” var izteikt neapmierinātību.' },
  ],
  9: [
    { title: 'Taisnīguma rādītāji', detail: 'FNR ir kļūdaini noraidīto daļa starp patiesi pozitīvajiem gadījumiem. Vienādu iespēju kritērijs salīdzina TPR grupās.', example: 'Ja no 40 kvalificētiem noraida 8, FNR ir 20%.' },
    { title: 'Privātums', detail: 'Datu minimizācija ierobežo apstrādi līdz mērķim nepieciešamajam. Identifikatoru dzēšana pati par sevi negarantē anonimitāti.', example: 'Dzimšanas datuma un pasta indeksa kombinācija var palīdzēt identificēt personu.' },
    { title: 'Cilvēka pārraudzība', detail: 'Pārraudzībai vajag cilvēku ar zināšanām un pilnvarām pārbaudīt vai mainīt sistēmas ieteikumu. Prasības ir atkarīgas no lietojuma.', example: 'Atlases rīka pārskatītājs pārbauda kļūdas un var noraidīt modeļa ieteikumu.' },
  ],
};

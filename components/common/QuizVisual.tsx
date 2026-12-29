import React from 'react';

const blue = 'var(--accent-primary)';
const teal = 'var(--accent-secondary)';
const amber = 'var(--accent-warm)';
const red = 'var(--accent-error)';
const onFill = 'var(--on-accent-primary)';
const ink = 'var(--text-primary)';
const muted = 'var(--text-muted)';

function Label({ x, y, children, size = 13, color = ink, anchor = 'middle' }: {
  x: number; y: number; children: React.ReactNode; size?: number; color?: string;
  anchor?: 'start' | 'middle' | 'end';
}) {
  return <text x={x} y={y} fontSize={size} fill={color} textAnchor={anchor}>{children}</text>;
}

function Box({ x, y, w, h = 38, color, label }: {
  x: number; y: number; w: number; h?: number; color: string; label: string;
}) {
  return <g>
    <rect x={x} y={y} width={w} height={h} rx={8} fill={color} fillOpacity={0.14} stroke={color} />
    <Label x={x + w / 2} y={y + h / 2 + 5}>{label}</Label>
  </g>;
}

function Link({ x1, y1, x2, y2, color = muted }: {
  x1: number; y1: number; x2: number; y2: number; color?: string;
}) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  // Server and browser trig results can differ at the last decimal place.
  const tip = (radians: number) =>
    `${(x2 - 9 * Math.cos(radians)).toFixed(3)} ${(y2 - 9 * Math.sin(radians)).toFixed(3)}`;
  return <g stroke={color} strokeWidth={2} fill="none" strokeLinecap="round">
    <path d={`M ${x1} ${y1} L ${x2} ${y2} M ${tip(angle - 0.48)} L ${x2} ${y2} L ${tip(angle + 0.48)}`} />
  </g>;
}

const captions: Record<string, [string, string]> = {
  'ai-map': ['MI un mašīnmācīšanās', 'Dziļā mācīšanās ir mašīnmācīšanās daļa. Daudzi mūsdienu ģeneratīvie modeļi izmanto dziļos tīklus.'],
  'search-cost': ['A* prioritāte', 'A mezgla kopējais novērtējums ir 4 + 3 = 7. B mezglam tas ir 6 + 3 = 9.'],
  'logic-chain': ['Secinājumu ķēde', 'Ja fakts un noteikums ir spēkā, var iegūt jaunu faktu un izmantot to nākamajā noteikumā.'],
  'bayes-counts': ['Pozitīva testa rezultāti', 'No 1000 cilvēkiem 19 ir patiesi pozitīvi un 49 viltus pozitīvi. Pozitīvo vidū patiesi ir 19 no 68.'],
  'fuzzy-curve': ['Piederības funkcijas', 'Līknes rāda ilustratīvas piederības pakāpes. Tās ir jēdzienu definīcijas, kas var pārklāties.'],
  'ml-error': ['Prognozes kļūda', 'Vertikālie nogriežņi rāda starpību starp novērojumu un modeļa prognozi. MSE izmanto šo starpību kvadrātus.'],
  'neuron-flow': ['Viena neirona aprēķins', 'Svērto ieeju summai pieskaita nobīdi un lieto aktivācijas funkciju. ReLU negatīvu vērtību pārvērš par nulli.'],
  'nlp-tokens': ['Teksta apstrādes piemērs', 'Vienkāršots vārdu līmeņa sadalījums. Cits tokenizētājs var sadalīt vārdus mazākās daļās.'],
  'fairness-rates': ['Kļūdas kvalificēto vidū', 'Abās grupās ir 40 kvalificēti kandidāti. A grupā noraidīti 8, B grupā 16. FNR ir attiecīgi 20% un 40%.'],
  'minimax-tree': ['Minimax izvēle', 'MIN mezgls izvēlas mazāko bērnu vērtību. MAX mezgls izvēlas lielāko no MIN rezultātiem.'],
  'logic-quantifiers': ['Kvantori un piemēri', '∃ prasa vismaz vienu atbilstošu objektu. ∀ apgalvo, ka nosacījums attiecas uz katru objektu.'],
  'bayes-network': ['Nosacītās atkarības', 'Novērojot slapju zāli, informācija par lietu var mainīt laistītāja varbūtības novērtējumu.'],
  'entropy-balance': ['Binārā entropija', 'Divām klasēm entropija ir 0, ja visi piemēri ir vienā klasē, un 1 bits, ja klases ir vienādi biežas.'],
  'data-splits': ['Datu kopu lomas', 'Apmācības dati pielāgo parametrus, validācijas dati palīdz izvēlēties modeli, testa dati novērtē gala sniegumu.'],
  'relu-curve': ['ReLU aktivācija', 'ReLU(z) = max(0, z). Negatīvām ieejām rezultāts ir 0, pozitīvām tas sakrīt ar ieeju.'],
  'cosine-vectors': ['Vektoru virzieni', 'Kosinusa līdzība salīdzina virzienus. Vienā virzienā tā ir 1, perpendikulāriem vektoriem 0.'],
  'fairness-parity': ['Divi taisnīguma kritēriji', 'Demogrāfiskā paritāte salīdzina apstiprinājumu daļu visā grupā. Vienādas iespējas salīdzina TPR kvalificēto vidū.'],
  'imitation-game': ['Tjūringa imitācijas spēle', 'Vērtētājs salīdzina saraksti ar cilvēku un mašīnu. Sarunas rezultāts pats par sevi nepierāda apziņu.'],
  'frame-slots': ['Freimu mantošana', 'Apakšklase var izmantot virsklases noklusējumu vai aizstāt konkrēta lauka vērtību.'],
  'knn-votes': ['Trīs tuvāko kaimiņu balsojums', 'Jaunajam punktam trīs tuvāko kaimiņu vidū ir divi A klases un viens B klases punkts. Vairākums ir A.'],
  'sigmoid': ['Loģistiskā regresija', 'Sigmoidālā funkcija pārveido skaitlisku modeļa rezultātu vērtībā no 0 līdz 1.'],
  'cnn-filter': ['Konvolūcijas filtrs', 'Neliels filtrs pārvietojas pa ievadi un katrā pozīcijā aprēķina rezultātu ar tiem pašiem svariem.'],
};

function Diagram({ id }: { id: string }) {
  switch (id) {
    case 'ai-map':
      return <g>
        {[{ r: 91, c: blue }, { r: 68, c: teal }, { r: 45, c: amber }].map(({ r, c }) =>
          <circle key={r} cx={110} cy={105} r={r} fill={c} fillOpacity={0.13} stroke={c} strokeWidth={2} />)}
        <Label x={110} y={31}>MI</Label><Label x={110} y={54} size={11}>ML</Label>
        <Label x={110} y={82} size={10}>Dziļā</Label><Label x={110} y={95} size={10}>mācīšanās</Label>
        <Label x={225} y={65} anchor="start">MI ietver arī</Label>
        <Label x={225} y={83} anchor="start">noteikumu sistēmas.</Label>
        <Box x={225} y={102} w={110} color={teal} label="GenAI" />
        <Label x={225} y={160} anchor="start" size={12}>Bieži izmanto dziļos tīklus.</Label>
      </g>;
    case 'search-cost':
      return <g>
        {([['A', 30, 4, 3], ['B', 120, 6, 3]] as const).map(([name, y, g, h]) => <g key={name}>
          <Label x={25} y={y + 22}>{name}</Label>
          <rect x={49} y={y} width={g * 28} height={32} rx={4} fill={blue} />
          <rect x={49 + g * 28} y={y} width={h * 28} height={32} rx={4} fill={teal} />
          <Label x={49 + g * 14} y={y + 21} color={onFill}>g={g}</Label>
          <Label x={49 + g * 28 + h * 14} y={y + 21} color={onFill}>h={h}</Label>
          <Label x={49 + (g + h) * 28 + 9} y={y + 21} anchor="start">f={g + h}</Label>
        </g>)}
        <Label x={240} y={189} color={teal}>Vispirms A, jo 7 &lt; 9</Label>
      </g>;
    case 'logic-chain':
      return <g>
        <Box x={8} y={78} w={110} color={blue} label="Putns" />
        <Link x1={120} y1={97} x2={181} y2={97} />
        <Box x={184} y={78} w={112} color={teal} label="Spalvas" />
        <Link x1={298} y1={97} x2={355} y2={97} />
        <Box x={358} y={78} w={110} color={amber} label="Apspalvots" />
        <Label x={150} y={65} size={11}>P → Q</Label><Label x={326} y={65} size={11}>Q → R</Label>
        <Label x={240} y={155} color={muted}>Fakts → likums → jauns fakts</Label>
      </g>;
    case 'bayes-counts':
      return <g>
        <Label x={12} y={27} anchor="start">Pozitīvi testi · 68</Label>
        <rect x={12} y={43} width={128} height={42} rx={5} fill={teal} />
        <rect x={140} y={43} width={328} height={42} rx={5} fill={amber} />
        <Label x={76} y={69} color={onFill}>19</Label><Label x={304} y={69} color={onFill}>49</Label>
        <Label x={12} y={111} anchor="start" color={teal}>● Patiesi pozitīvi</Label>
        <Label x={240} y={111} anchor="start" color={amber}>● Viltus pozitīvi</Label>
        <Label x={240} y={165} size={19}>19 / 68 ≈ 28%</Label>
      </g>;
    case 'fuzzy-curve':
      return <g>
        <path d="M 52 24 V 160 H 452" fill="none" stroke={muted} />
        <path d="M 52 160 L 160 160 L 275 34 L 390 160 L 452 160" fill="none" stroke={blue} strokeWidth={3} />
        <path d="M 52 160 L 250 160 L 365 34 L 452 130" fill="none" stroke={red} strokeWidth={3} />
        <path d="M 310 23 V 160" stroke={muted} strokeDasharray="5 4" />
        <circle cx={310} cy={72} r={5} fill={blue} /><circle cx={310} cy={94} r={5} fill={red} />
        <Label x={42} y={38} size={11}>1</Label><Label x={42} y={160} size={11}>0</Label>
        <Label x={150} y={20} size={12} color={blue}>Silts</Label><Label x={396} y={20} size={12} color={red}>Karsts</Label>
        <Label x={310} y={185} size={12}>Temperatūra</Label>
      </g>;
    case 'ml-error':
      return <g>
        <path d="M 38 20 V 165 H 452" fill="none" stroke={muted} />
        <path d="M 55 145 L 435 39" stroke={blue} strokeWidth={3} />
        {[[95, 116], [170, 127], [250, 69], [330, 83], [405, 34]].map(([x, y]) => {
          const py = 145 - (x - 55) * 106 / 380;
          return <g key={x}><path d={`M ${x} ${y} V ${py}`} stroke={red} strokeWidth={2} strokeDasharray="4 3" />
            <circle cx={x} cy={y} r={5} fill={teal} /></g>;
        })}
        <Label x={100} y={23} size={12} color={red}>— Kļūda</Label><Label x={360} y={184} size={12} color={blue}>Modelis</Label>
      </g>;
    case 'neuron-flow':
      return <g>
        <Box x={8} y={35} w={82} color={blue} label="x₁ · w₁" />
        <Box x={8} y={120} w={82} color={blue} label="x₂ · w₂" />
        <Link x1={92} y1={54} x2={151} y2={90} /><Link x1={92} y1={139} x2={151} y2={103} />
        <Box x={154} y={78} w={100} color={amber} label="Σ + b" />
        <Link x1={256} y1={97} x2={281} y2={97} />
        <Box x={285} y={78} w={105} color={teal} label="ReLU" />
        <Link x1={392} y1={97} x2={410} y2={97} /><Label x={442} y={102}>y</Label>
      </g>;
    case 'nlp-tokens':
      return <g>
        <Label x={240} y={27}>MI mācās!</Label>
        <Link x1={240} y1={37} x2={240} y2={65} />
        <Box x={70} y={76} w={85} color={blue} label="MI" />
        <Box x={166} y={76} w={130} color={teal} label="mācās" />
        <Box x={307} y={76} w={65} color={amber} label="!" />
        <Label x={112} y={141} size={12}>Lietvārds</Label>
        <Label x={231} y={141} size={12}>Darbības vārds</Label>
        <Label x={339} y={141} size={12}>Pieturzīme</Label>
      </g>;
    case 'fairness-rates':
      return <g>
        {([['A', 8, 40], ['B', 16, 105]] as const).map(([name, count, y]) => <g key={name}>
          <Label x={24} y={y + 23}>{name}</Label>
          <rect x={48} y={y} width={400} height={34} rx={5} fill={teal} fillOpacity={0.2} />
          <rect x={48} y={y} width={count * 10} height={34} rx={5} fill={red} />
          <Label x={48 + count * 10 + 10} y={y + 22} anchor="start">{count}/40 = {count * 2.5}%</Label>
        </g>)}
        <Label x={48} y={177} anchor="start" color={red}>● Kļūdaini noraidītie</Label>
        <Label x={265} y={177} anchor="start" color={teal}>● Pārējie kvalificētie</Label>
      </g>;
    case 'minimax-tree':
      return <g>
        <Link x1={215} y1={51} x2={135} y2={83} /><Link x1={265} y1={51} x2={345} y2={83} />
        {[80, 175, 305, 400].map((x, i) => <Link key={x} x1={i < 2 ? 125 : 355} y1={120} x2={x + 25} y2={151} />)}
        <Box x={190} y={12} w={100} color={blue} label="MAX: 5" />
        <Box x={75} y={82} w={100} color={teal} label="MIN: 3" />
        <Box x={305} y={82} w={100} color={teal} label="MIN: 5" />
        {[3, 8, 5, 9].map((n, i) => <Label key={n} x={[105, 200, 330, 425][i]} y={173}>{n}</Label>)}
      </g>;
    case 'logic-quantifiers':
      return <g>
        {[85, 188, 291, 394].map((x, i) => <g key={x}>
          <circle cx={x} cy={76} r={25} fill={i === 1 ? teal : blue} fillOpacity={0.2} stroke={i === 1 ? teal : blue} />
          <Label x={x} y={81}>{i === 1 ? 'P' : '¬P'}</Label>
        </g>)}
        <Label x={240} y={30}>Objekti un predikāts P</Label>
        <Label x={240} y={143} color={teal}>∃x P(x) ir patiess</Label>
        <Label x={240} y={168} color={muted}>∀x P(x) ir aplams</Label>
      </g>;
    case 'bayes-network':
      return <g>
        <Box x={45} y={18} w={125} color={blue} label="Lietus" />
        <Box x={310} y={18} w={125} color={teal} label="Laistītājs" />
        <Link x1={125} y1={58} x2={190} y2={114} /><Link x1={355} y1={58} x2={290} y2={114} />
        <Box x={165} y={117} w={150} color={amber} label="Slapja zāle" />
        <Label x={240} y={182} size={12} color={muted}>Novērojums atjaunina cēloņu novērtējumu</Label>
      </g>;
    case 'entropy-balance':
      return <g>
        {([['Tīra grupa', 20, 0, 'H = 0'], ['50 / 50', 105, 1, 'H = 1']] as const).map(([name, y, half, h]) => <g key={name}>
          <Label x={12} y={y + 20} anchor="start">{name}</Label>
          <rect x={115} y={y} width={half ? 125 : 250} height={30} rx={4} fill={blue} />
          {half === 1 && <rect x={240} y={y} width={125} height={30} rx={4} fill={teal} />}
          <Label x={380} y={y + 20} anchor="start">{h}</Label>
        </g>)}
      </g>;
    case 'data-splits':
      return <g>
        {([['Apmācība', 20, blue], ['Validācija', 79, teal], ['Tests', 138, amber]] as const).map(([name, y, c]) => <g key={name}>
          <rect x={18} y={y} width={12} height={34} rx={3} fill={c} />
          <Label x={42} y={y + 22} anchor="start">{name}</Label>
          <Link x1={145} y1={y + 17} x2={200} y2={y + 17} />
        </g>)}
        <Box x={204} y={20} w={245} color={blue} label="Pielāgo parametrus" />
        <Box x={204} y={79} w={245} color={teal} label="Izvēlas modeli" />
        <Box x={204} y={138} w={245} color={amber} label="Novērtē sniegumu" />
      </g>;
    case 'relu-curve':
      return <g>
        <path d="M 40 104 H 450 M 240 18 V 178" stroke={muted} fill="none" />
        <path d="M 40 104 H 240 L 345 22" stroke={blue} strokeWidth={4} fill="none" />
        <circle cx={140} cy={104} r={5} fill={teal} /><circle cx={310} cy={49} r={5} fill={teal} />
        <Label x={135} y={126}>z &lt; 0</Label><Label x={348} y={46}>z &gt; 0</Label>
        <Label x={255} y={24} size={12}>y</Label><Label x={454} y={123} size={12}>z</Label>
      </g>;
    case 'cosine-vectors':
      return <g>
        <path d="M 80 165 H 445 M 80 165 V 15" stroke={muted} fill="none" />
        <Link x1={80} y1={165} x2={360} y2={50} color={blue} />
        <Link x1={80} y1={165} x2={300} y2={80} color={teal} />
        <Link x1={80} y1={165} x2={80} y2={25} color={amber} />
        <Label x={370} y={44} color={blue}>A</Label><Label x={310} y={79} color={teal}>B</Label>
        <Label x={99} y={28} color={amber}>C</Label>
        <Label x={335} y={180} size={12}>Mazāks leņķis → lielāka līdzība</Label>
      </g>;
    case 'fairness-parity':
      return <g>
        <Box x={15} y={20} w={205} color={blue} label="Visa grupa" />
        <Box x={260} y={20} w={205} color={teal} label="Kvalificētie" />
        <Link x1={117} y1={61} x2={117} y2={110} /><Link x1={362} y1={61} x2={362} y2={110} />
        <Box x={15} y={114} w={205} color={blue} label="Apstiprināto daļa" />
        <Box x={260} y={114} w={205} color={teal} label="TPR" />
        <Label x={117} y={180} size={12}>Demogrāfiskā paritāte</Label>
        <Label x={362} y={180} size={12}>Vienādas iespējas</Label>
      </g>;
    case 'imitation-game':
      return <g>
        <Box x={8} y={24} w={135} color={blue} label="Cilvēks" />
        <Box x={8} y={130} w={135} color={teal} label="Mašīna" />
        <Link x1={145} y1={43} x2={302} y2={83} /><Link x1={145} y1={149} x2={302} y2={107} />
        <Box x={306} y={76} w={165} color={amber} label="Vērtētājs" />
        <Label x={220} y={57} size={11}>Sarakste</Label><Label x={220} y={143} size={11}>Sarakste</Label>
      </g>;
    case 'frame-slots':
      return <g>
        <Box x={12} y={35} w={190} color={blue} label="Putns" />
        <Label x={107} y={103}>Spalvas = jā</Label><Label x={107} y={128}>Lido = jā (noklusējums)</Label>
        <Link x1={205} y1={54} x2={264} y2={54} />
        <Box x={268} y={35} w={200} color={teal} label="Pingvīns" />
        <Label x={368} y={103}>Spalvas = jā</Label><Label x={368} y={128}>Lido = nē</Label>
      </g>;
    case 'knn-votes':
      return <g>
        <circle cx={220} cy={95} r={62} fill={blue} fillOpacity={0.06} stroke={muted} strokeDasharray="5 4" />
        {[[190, 65, blue], [250, 70, blue], [240, 136, amber], [80, 52, amber], [365, 135, amber], [380, 40, blue]].map(([x, y, c], i) =>
          <circle key={i} cx={x as number} cy={y as number} r={7} fill={c as string} />)}
        <path d="M 220 86 l 9 9 -9 9 -9 -9 Z" fill={teal} />
        <Label x={220} y={184} size={12}>◆ Jaunais punkts · k = 3</Label>
        <Label x={14} y={108} anchor="start" color={blue}>● A</Label><Label x={390} y={98} color={amber}>● B</Label>
      </g>;
    case 'sigmoid':
      return <g>
        <path d="M 45 20 V 160 H 450 M 45 90 H 450" fill="none" stroke={muted} strokeDasharray="4 4" />
        <path d="M 48 158 C 160 158 170 150 245 90 S 325 22 447 22" fill="none" stroke={blue} strokeWidth={4} />
        <circle cx={245} cy={90} r={5} fill={teal} />
        <Label x={29} y={27}>1</Label><Label x={29} y={95}>0,5</Label><Label x={29} y={164}>0</Label>
        <Label x={260} y={186} size={12}>Modeļa rezultāts z</Label>
      </g>;
    case 'cnn-filter':
      return <g>
        {Array.from({ length: 25 }, (_, i) => <rect key={i} x={24 + (i % 5) * 28} y={24 + Math.floor(i / 5) * 28}
          width={25} height={25} rx={3} fill={i % 5 < 3 && Math.floor(i / 5) < 3 ? blue : muted} fillOpacity={0.22} stroke={muted} />)}
        <rect x={22} y={22} width={87} height={87} rx={4} fill="none" stroke={blue} strokeWidth={3} />
        <Link x1={174} y1={95} x2={218} y2={95} />
        {Array.from({ length: 9 }, (_, i) => <rect key={i} x={232 + (i % 3) * 28} y={52 + Math.floor(i / 3) * 28}
          width={25} height={25} rx={3} fill={teal} fillOpacity={0.2} stroke={teal} />)}
        <Label x={94} y={184} size={12}>Ievade 5 × 5</Label>
        <Label x={274} y={153} size={12}>Izvade 3 × 3</Label>
        <Label x={414} y={82} size={12}>Filtrs 3 × 3</Label><Label x={414} y={101} size={11}>Solis 1</Label>
      </g>;
    default: return null;
  }
}

export function QuizVisual({ id }: { id: string }) {
  const caption = captions[id];
  if (!caption) return null;
  return <figure className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-page)] p-3 sm:p-4">
    <figcaption className="text-sm font-semibold text-[var(--text-primary)]">{caption[0]}</figcaption>
    <svg viewBox="0 0 480 200" role="img" aria-label={caption[0]} className="mx-auto my-2 block w-full max-w-xl">
      <Diagram id={id} />
    </svg>
    <p className="text-sm leading-relaxed text-[var(--text-muted)]">{caption[1]}</p>
  </figure>;
}

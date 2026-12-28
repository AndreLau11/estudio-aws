/* EstudioAWS - texto para leer en voz alta: pone tildes que faltan, deletrea siglas y escribe los nombres en inglés como suenan.
   Solo cambia lo que se escucha; lo que se ve en pantalla queda igual. */
(function () {
  'use strict';
  const EA = window.EA;
  const T = (EA.VozTexto = {});
  const mapa = s => {
    const o = Object.create(null);
    s.trim()
      .split(/\s*[|\n]\s*/)
      .forEach(p => {
        const i = p.indexOf('=');
        if (i > 0) o[p.slice(0, i).trim()] = p.slice(i + 1).trim();
      });
    return o;
  };

  // ---------- 1. Tildes ----------
  // Palabras que solo existen con tilde o eñe: sin ella la voz acentúa mal. Las dudosas (esta, si, que, costo, paso...) no van.
  const TILDES = Object.create(null);
  (
    'más tecnología tecnologías ingeniería región regiones= clúster pública público públicas públicos fábrica fábricas cuál cuáles réplica réplicas según después línea líneas anfitrión ítem ítems válida válido válidas válidos ' +
    'además código códigos rápido rápida rápidas rápidos guía guías túnel túneles también automática automático automáticas automáticos automáticamente mínimo mínima mínimos límite límites ahí día días tráfico ' +
    'módulo módulos así estándar estándares máximo máxima telefónica almacén único única únicos únicas dueño dueña dueños cajón año años aún demás ningún algún tamaño tamaños contraseña contraseñas camión diseño ' +
    'físico física físicos físicas básico básica básicos catálogo catálogos órdenes bóveda bóvedas gráfica gráficas señal= señales buzón membresía membresías cómputo común raíz pequeño pequeña pequeños pequeñas ' +
    'aquí áreas área portón volúmenes tránsito imágenes página páginas teléfono país países asíncrona asíncrono síncrona síncrono cerrajería cerrajerías histórico médico índice índices económica económico explícito explícita ' +
    'vacía vacío vacías vacíos garantía allí campaña híbrido híbrida máquina máquinas auditoría auditorías crítica crítico críticos patrón específico específica específicos específicas bastión geográfica geográfico periódica periódicamente ' +
    'inválida inválido inválidos taxímetro escáner préstamo típico típicos típica través podría podrían mensajería parámetro parámetros prohíbe detrás atrás métrica métricas aísla útil útiles efímero efímera muchísimo reenvía perímetro ' +
    'trámite estación= cachés bitácora cupón períodos vehículo jerarquía analítica clásico clásica análisis economías pronóstico técnico técnica diseñar envía envían dígito dígitos fácil difícil estático estática estáticas estáticos ' +
    'dinámico dinámica dinámicas dinámicos actúa físicamente energía lógica lógico todavía heterogénea homogénea números número propósito depósito ráfaga ráfagas métodos método recién términos término terminología allá daño ' +
    'semántica sótano estantería estanterías asimétrica simétrica criptográfico rótulos inútil había tenían cámara cámaras señala entregárselo enseñar abriría compañía categoría mayoría batería tubería tuberías grúa desvía ' +
    'género eléctrica eléctrico móvil móviles vínculo vínculos cálculo artículo próximo próxima último última últimos últimas política políticas período mañana jamás quizás razón botón ratón avión corazón situación sería debería tendría ' +
    'reenvían taquígrafo versión sesión decisión división revisión conversión exclusión supresión inspección= misión visión precisión expansión extensión transición= provisión conexión'
  )
    .split(' ')
    .forEach(w => {
      if (w.endsWith('=')) return;
      TILDES[w.normalize('NFD').replace(/[\u0300-\u036f]/g, '')] = w;
    });
  delete TILDES.anos;
  delete TILDES.ano; // "ano" sin eñe no se toca: podría ser otra palabra
  TILDES.anos = 'años';
  TILDES.ano = 'año';
  const tilde = l => TILDES[l] || (/[a-z]{2}cion$/.test(l) ? l.slice(0, -3) + 'ión' : null);

  // ---------- 2. Siglas ----------
  const LETRA = mapa(
    'A=a|B=be|C=ce|D=de|E=e|F=efe|G=ge|H=hache|I=i|J=jota|K=ka|L=ele|M=eme|N=ene|O=o|P=pe|Q=cu|R=erre|S=ese|T=te|U=u|V=ve|W=doble u|X=equis|Y=ye|Z=zeta'
  );
  const CIFRA = ['cero', 'uno', 'dos', 'tres', 'cuatro', 'cinco', 'seis', 'siete', 'ocho', 'nueve'];
  // las que se dicen como palabra
  const SIGLA =
    mapa(`IA=inteligencia artificial|AI=éi ái|WAF=uaf|NAT=nat|RAM=ram|REST=rest|JSON=yeison|SAML=sámel|SAM=sam|RAG=rag|DAX=dax|FIFO=faifo|CORS=cors|NACL=nácol|ARC=arc|IAM=ái am|AMI=ami|AMIs=amis|CIDR=sáider|YAML=yámel|FIPS=fips|SPICE=espáis|WORM=uorm|CNAME=ce néim|ABAC=ábac|RBAC=érbac|IOPS=áiops|SQL=ese cu ele|MySQL=mai ese cu ele|NoSQL=no ese cu ele|SMS=ese eme ese|SaaS=sas|IaaS=iás|PaaS=pas|IaC=i a ce|DDoS=didós|IdP=i de pe|IoT=i o te|OAuth=óu auz|MiB=mebibáits|GiB=guibibáits|KiB=kibibáits|TiB=tebibáits|MB=megas|GB=gigas|TB=teras|KB=kabés|FSx=efe ese equis|mTLS=eme te ele ese|vCPU=ve ce pe u|IPsec=ái pi sec|MACsec=mac sec|iSCSI=ái escási|VMware=ve eme uér|NetApp=net ap|CapEx=cápex|OpEx=ópex|PostgreSQL=postgres|USD=dólares|SOC=soc|HIPAA=jípa|GDPR=ge de pe erre|LIFO=laifo|OLAP=ólap|OLTP=o ele te pe
FAILED=féild|ALARM=alárm|COPY=copi|NONE=nan|ALL=ol|GET=guet|PUT=put|POST=póust|DELETE=dilít|UPDATE=ápdeit|ROLLBACK=rolbac|COMPLETE=complít|DATA=data|NO=no|SI=si|DE=de|EN=en|LA=la|EL=el|LOS=los|LAS=las|SIN=sin|CON=con|UN=un|UNA=una|TODO=todo|TODOS=todos|TODAS=todas|NUNCA=nunca|SOLO=solo|MISMA=misma|MISMO=mismo|OTRA=otra|CADA=cada|ANTES=antes|QUE=que|POR=por|DOS=dos|FUERA=fuera|DENTRO=dentro|SIEMPRE=siempre|VARIAS=varias|VARIOS=varios|TU=tu|ES=es|AL=al|DEL=del|SE=se|SU=su`);
  const deletrea = s =>
    s
      .replace(/s$/, '')
      .split('')
      .map(c => LETRA[c] || CIFRA[c] || LETRA[c.toUpperCase()] || c)
      .join(' ');

  // ---------- 3. Nombres y términos en inglés, como suenan ----------
  const SUENA =
    mapa(`cloud=claud|watch=uoch|event=ivént|events=ivénts|bridge=brich|front=front|trail=tréil|trails=tréils|dynamo=dáinamo|formation=forméishon|sage=séich|maker=méiker|guard=gard|duty=diúti|agent=éiyent|agents=éiyents|core=cor|search=serch|sync=sinc|elasti=elásti|cache=caché|stack=estác|stacks=estács|sets=sets|set=set|private=práivet|link=link|deploy=diplói|build=bild|pipeline=páiplain|access=ácses|denied=dináid|socket=sóquet|web=ueb|invoke=invóuk|model=módel|models=módels|open=óupen|telemetry=telémetri|memory=mémori|pass=pas|role=rol|work=uork|spaces=espéises|external=extérnal|config=cónfig|app=ap|apps=aps|document=dókiument|guardrail=gárdreil|guardrails=gárdreils|apply=aplái
quick=cuic|sight=sáit|git=guit|hub=jab|jump=yamp|start=estárt|snap=esnáp|snapshot=esnápshot|snapshots=esnápshots|artifact=ártifact|secure=sekiúr|string=estríng|flow=flóu|flows=flóus|stream=estrím|streams=estríms|streaming=estríming|key=kii|keys=kiis|logs=logs|gateway=guéituei|gateways=guéitueis|policy=pólisi|endpoint=énpoint|endpoints=énpoints|security=sekiúriti|bucket=báquet|buckets=báquets|token=tóken|tokens=tókens|bedrock=bédroc|group=grup|groups=grups|service=sérvis|services=sérvises|system=sístem|systems=sístems|pool=pul|pools=puls|identity=aidéntiti|serverless=sérverles|functions=fánkshons|function=fánkshon|firewall=fáiruol|firewalls=fáiruols|prompt=prompt|health=jelz|redshift=rédshift|shift=shift|step=estép|backup=bácap|backups=bácaps
athena=atína|scaling=eskéiling|auto=auto|application=aplikéishon|cost=cost|explorer=explórer|organizations=organaiséishons|plans=plans|savings=séivings|timeout=táimaut|fargate=fárgueit|elastic=elástic|proxy=próxi|secrets=sícrets|secret=sícret|manager=mánayer|connect=conéct|deny=dinái|allow=aláu|transit=tránsit|canary=canári|express=exprés|network=nétuork|account=acáunt|accounts=acáunts|task=task|tasks=tasks|root=rut|job=yob|jobs=yobs|partition=partíshon|windows=uíndous|shard=shard|shards=shards|sharding=shárding|ray=rei|shield=shild|automation=otoméishon|kinesis=kinísis|check=chec|checks=checs|insights=ínsaits|rollback=rólbac|lock=loc|software=sófuer|hardware=járduer|query=cuéri|queries=cuéris|lake=léik|batch=bach|holding=jóulding|kubernetes=kubernétis|spot=espót|throttling=zrótling|traffic=tráfic|direct=dairéct|green=grin|blue=blu|active=áctiv|target=tárguet|targets=tárguets|refresh=rifrésh|block=bloc|custom=cástom|catalog=cátalog|stage=estéich|read=rid|write=ráit|object=óbyect|objects=óbyects|storage=estórach|users=iúsers|user=iúser|concurrency=concárrensi|vault=volt|capacity=capásiti|backend=bákend|frontend=fróntend|request=ricuést|requests=ricuésts|client=cláient|tower=táuer|latency=léitensi|valkey=válki|detective=ditéctiv|boundary=báundari|boundaries=báundaris|hook=juc|hooks=jucs|archive=árcaiv|knowledge=nólich|backoff=bácof|recovery=ricóveri|trust=trast|credentials=credénshals|routing=rúting|route=rut|linux=línux|throughput=zrúput|spark=espárk|management=mánachment|launch=lonch|peering=píring|runbook=ránbuc|runbooks=ránbucs|drift=drift|permissions=permíshons|permission=permíshon|audit=ódit|script=escrípt|scripts=escrípts|family=fámili|replication=replikéishon|deployment=diplóiment|deployments=diplóiments|retry=ritrái|directory=dairéctori|cross=cros|default=difólt|rolling=róling|update=ápdeit|logging=lóguin|business=bísnes|authorizer=ótoraiser|encryption=encrípshon|template=témpleit|templates=témpleits|kafka=káfka|cookie=cúki|cookies=cúkis|parquet=parqué|outposts=áutpousts|learning=lérning|machine=mashín|tiering=tíring|failover=feilóver|failure=féiliur|translate=transléit|point=point|python=páiton|beanstalk=bínstolk|warm=uórm|pilot=páilot|light=láit|visibility=visibíliti|protection=protécshon|amazon=ámason|iceberg=áisberg|patch=pach|catch=cach|claims=cléims|claim=cléim|limit=límit|intelligent=intéliyent|tags=tags|tag=tag|message=mésach|messages=mésaches|workflow=uórkflou|workflows=uórkflous|tenant=ténant|framework=fréimuork|standby=estándbai|sharing=shéring|share=sher|clusters=clústers|loading=lóuding|lazy=léisi|factory=fáctori|tracking=tráking|embeddings=embédings|embedding=embéding|injection=inyécshon|decrypt=dicrípt|encrypt=encrípt|grounding=gráunding|context=cóntext|servers=sérvers|server=sérver|mapping=máping|push=push|pull=pul|chat=chat|kiro=kíro|marketplace=márketpleis|trigger=tríguer|triggers=tríguers|rekognition=recogníshon|headers=jéders|header=jéder|circuit=sérquet|breaker=bréiker|dashboard=dáshbord|dashboards=dáshbords|metrics=métrics|metric=métric|wavelength=uéivlenz|rate=réit|wait=uéit|multipart=móltipart|lattice=látis|redrive=ridráiv|jitter=yíter|chunking=chánking|chunks=chanks|chunk=chank|terraform=térraform|balancing=bálansing|balancer=bálanser|load=lóud|spectrum=espéctrum|caching=cáshing|testing=tésting|basic=béisic|textract=téxtract|comprehend=comprijénd|transcribe=transcráib|polly=póli|lex=lex|budgets=báyets|budget=báyet|password=pásuord|topic=tópic|inventory=ínventori|snowball=esnóubol|snow=esnóu|landing=lánding|zone=sóun|zones=sóuns|callback=cólbac|amplify=ámplifai|replay=ripléi|crawler=króler|crawlers=królers|lambda=lámbda|glue=glu|edge=ech|bootstrap=bútstrap|strands=estránds|synthetics=sinzétics|microsoft=máicrosoft|staging=estéiching|analytics=analítics|test=test|docker=dóker|commit=comít|host=jóust|hosts=jóusts|sticky=estíki|sessions=séshons|session=séshon|downtime=dáuntaim|discovery=discóveri|browser=bráuser|body=bódi|classic=clásic|switchover=suíchover|observability=observabíliti|appliance=apláians|appliances=apláianses|workers=uórkers|worker=uórker|notifications=notifikéishons|notification=notifikéishon|infrequent=infrícuent|history=jístori|dataset=dáta set|errors=érrors|error=error|polling=póling|hash=jash|malware=máluer|workload=uórkloud|workloads=uórklouds|subnet=sábnet|subnets=sábnets|inbound=ínbaund|outbound=áutbaund|filters=fílters|filter=fílter|aurora=aurora|cognito=cógnito|inspector=inspéctor|macie=méisi|artifacts=ártifacts|hadoop=jadúp|apache=apáchi|airflow=érflou|flink=flink|firehose=fáirjous|data=data|delivery=delíveri|keyspaces=kiispéises|neptune=néptiun|timestream=táimstrim|lightsail=láitseil|greengrass=gríngras|privatelink=práivet link|readiness=rédines|controls=contróuls|control=control|signature=sígnachur|environment=enváironment|payload=péiloud|bandwidth=bánduiz|training=tréining|autoscaling=auto eskéiling|heartbeat=járbit|broadcast=bródcast|ransomware=ránsomuer|feedback=fídbac|warehouse=uérjaus|lakehouse=léikjaus|notebook=nóutbuc|notebooks=nóutbucs|pipelines=páiplains|playground=pléigraund|fine=fáin|tuning=tiúning|reranker=riránker|multi=multi|single=síngol|site=sáit|online=onláin|offline=ófláin|email=ímeil|phishing=físhing|zero=síro|kill=kil|switch=suích|high=jái|availability=aveilabíliti|node=nóud|nodes=nóuds|pod=pod|pods=pods|runtime=ráuntaim|layer=léier|layers=léiers|cold=cóuld|provisioned=províshond|reserved=risérvd|instances=ínstanses|instance=ínstans|compute=compiút|bring=bring|your=yor|license=láisens|desired=disáird|state=estéit|patterns=páterns|weighted=uéited|least=líist|privilege=prívilech|resource=risórs|resources=risórses|explicit=explísit|grant=grant|grants=grants|deregistration=diregistréishon|delay=diléi|cooldown=cúldaun|warmup=uórmap|scale=eskéil|statement=estéitment|effect=iféct|action=ácshon|principal=principal|condition=condíshon|owner=óuner|tools=tuls|tool=tul|connection=conécshon|connections=conécshons|connector=conéctor|collection=colécshon|virtual=vírtual|local=local|global=global|index=índex|item=ítem|items=ítems|sort=sort|time=taim|live=láiv|life=láif|cycle=sáicol|lifecycle=láifsaicol|expedited=expedáited|standard=estándard|deep=dip|glacier=gléisher|flexible=fléxibol|retrieval=ritrívol|instant=ínstant|accelerator=axélereitor|acceleration=axeleréishon|resolver=risólver|hosted=jóusted|record=récord|records=récords|alias=álias|geolocation=yíoloukéishon|geoproximity=yíoproxímiti|failback=féilbac|github=guítjab|google=gúgol|facebook=féisbuc|slack=eslác|jenkins=yénkins|codebase=cóudbeis|code=cóud|desktop=désktop|stream=estrím|blueprint=blúprint|blueprints=blúprints|overhead=óverjed|canaries=canáris|linear=línear|serverless=sérverles|checkpoint=chékpoint|checkpoints=chékpoints|findings=fáindings|finding=fáinding|threat=zret|compliance=compláians|conformance=confórmans|pack=pac|packs=pacs|rules=ruls|rule=rul|advisor=adváisor|trusted=trásted|personal=pérsonal|center=sénter|stateful=estéitful|stateless=estéitles|side=sáid|bursting=básting|burst=berst|credits=crédits|fanout=fanáut|fan=fan|out=áut|dead=ded|letter=léter|queue=kiú|queues=kiús|spread=espréd|placement=pléisment|image=ímach|images=ímaches|registry=réyistri|mesh=mesh|sidecar=sáidcar|quotas=cuótas|usage=iúsach|report=ripórt|billing=bíling|tier=tíer|free=fri|purpose=pérpos|shared=sherd|responsibility=responsibíliti|well=uél|architected=árkitected|lens=lens|migration=maigréishon|rehost=rijóust|replatform=riplátform|refactor=rifáctor|repurchase=ripérches|retire=ritáier|retain=ritéin|relocate=rilóukeit|cutover=cátover|stage=estéich|house=jáus|sidewalk=sáiduoc|sandbox=sándbox|break=bréik|glass=glas|workforce=uórkfors|passkey=páskii|passkeys=páskiis|federated=féderéited|assume=asiúm|source=sors|sources=sórses|managed=mánachd|advanced=advánsd|monitoring=mónitoring|auth=oz|hop=jop|approved=aprúvd|vaults=volts|effort=éfort|mount=máunt|owned=óund|hold=jóuld|enabled=enéibold|arn=a erre ene|verified=vérifaid|certificate=certífiket|listener=lísener|listeners=líseners|count=cáunt|role=rol|flow=flóu|resolver=risólver`);

  // ---------- 4. Frases completas en inglés: se leen con una voz en inglés ----------
  const NEXO = new Set(
    'the with without from that must which who most least and or of to is are be for in on by an at how when what does not only all its their any between across every this than while using needs should company'.split(
      ' '
    )
  );
  const INGLES = new Set(
    'one new many amount effort operational cost effective minimal minimum maximum possible existing different same own each more less few two three it can has have will want wants need require requires required requirement requirements meet solution solutions combination configure configuration store stored data customer customers company employees developers running run runs use uses used enable enabled automatically automate automatic real near time changes change changing manage managed managing single multiple separate specific additional existing highly available fault tolerant scalable secure encrypted encrypt at rest in transit prevent detect ensure create created creates delete deleted access accessed rarely infrequently frequently immediately within minutes hours days seconds month year first last before after during lowest highest best way infrastructure code files file users user requests traffic internet public private third party on premises long short term unpredictable predictable steady workloads workload queries query simple simplest quickly fast faster low high latency performance downtime disruption interruption interrupted lose losing lost loss process processing messages order exactly once duplicate duplicates central centrally all accounts across organization organizations regions region environment environments production'
      .split(' ')
      .concat(Object.keys(SUENA))
  );
  const PAL = /[\p{L}\d]+(?:'[a-z]+)?/gu;
  const ESP =
    /(^|[^\p{L}])(el|la|los|las|de|del|que|con|para|en|un|una|y|es|se|por|su|sin|sus|al|o|lo|si|como|cada|sobre|entre)(?=$|[^\p{L}])|[áéíóúñ¿¡]/iu;
  const palabras = s => Array.from(s.matchAll(PAL)).map(m => ({ i: m.index, f: m.index + m[0].length, w: m[0], l: m[0].toLowerCase() }));
  // Tramos [desde, hasta] en inglés: citas enteras ('with the least effort') y, fuera de citas, cinco o más palabras seguidas
  function tramos(s) {
    const out = [];
    for (const m of s.matchAll(/(^|[\s(,:])(['"“])(.+?)(['"”])(?=$|[\s),.;:])/g)) {
      const ps = palabras(m[3]),
        i = m.index + m[1].length;
      const claves = ps.filter(p => NEXO.has(p.l) || INGLES.has(p.l)).length;
      if (ps.length >= 3 && !ESP.test(m[3]) && ps.some(p => NEXO.has(p.l)) && claves * 5 >= ps.length * 2)
        out.push([i, i + m[0].length - m[1].length]);
    }
    const ps = palabras(s),
      dentro = p => out.some(([a, b]) => p.i >= a && p.f <= b);
    for (let a = 0; a < ps.length; a++) {
      let b = a,
        nexo = 0,
        propias = 0;
      while (b < ps.length && !dentro(ps[b]) && (b === a || /^[ ,-]+$/.test(s.slice(ps[b - 1].f, ps[b].i)))) {
        const p = ps[b];
        if (NEXO.has(p.l)) nexo++;
        else if (INGLES.has(p.l)) propias++;
        else if (!/^[A-Z][A-Z0-9]+s?$/.test(p.w)) break;
        b++;
      }
      if (nexo && propias > 1 && b - a >= 5) {
        out.push([ps[a].i, ps[b - 1].f]);
        a = b - 1;
      }
    }
    return out.sort((x, y) => x[0] - y[0]);
  }
  T.trozos = s => {
    const out = [];
    let desde = 0;
    tramos(s).forEach(([a, b]) => {
      out.push({ t: s.slice(desde, a), en: false }, { t: s.slice(a, b).replace(/^['"“]|['"”]$/g, ''), en: true });
      desde = b;
    });
    out.push({ t: s.slice(desde), en: false });
    return out.map(x => ({ t: x.t.replace(/^(?:[\s,.;:)]|->|=>)+/, '').trim(), en: x.en })).filter(x => /[\p{L}\d]/u.test(x.t));
  };

  // ---------- 5. Todo junto ----------
  function palabra(w) {
    const l = w.toLowerCase();
    if (SIGLA[w]) return SIGLA[w];
    if (/^[A-Z][A-Z0-9]*\d[A-Z0-9]*$|^[A-Z]{2,6}s?$/.test(w) && !(w.length > 4 && SUENA[l])) return deletrea(w);
    if (/^(aws|vpc|kms|iam|sts|oidc|ssm|rds|ebs|ec2|s3|sns|sqs|acm|https?|sso|mfa|dns|ssl|tls)$/.test(l))
      return SIGLA[l.toUpperCase()] || deletrea(l.toUpperCase());
    if (SUENA[l]) return SUENA[l];
    if (/[a-z][A-Z]|[A-Z]{2}[a-z]/.test(w)) {
      // CloudTrail, DynamoDB, IMDSv2
      const ps = w
        .replace(/([A-Z]{2,})(v\d)/g, '$1 $2')
        .replace(/([a-z\d])([A-Z])/g, '$1 $2')
        .replace(/([A-Z]{2,})([A-Z][a-z])/g, '$1 $2')
        .split(' ');
      if (ps.length > 1) return ps.map(palabra).join(' ');
    }
    const v = /^v(\d)$/.exec(w);
    if (v) return 'versión ' + CIFRA[v[1]];
    const t = tilde(l);
    if (!t) return w;
    return /^[A-Z]/.test(w) ? t[0].toUpperCase() + t.slice(1) : t;
  }
  // solo pone las tildes que faltan (para textos en pantalla)
  T.tildes = s =>
    String(s).replace(PAL, w => {
      const t = /^[A-Z]{2}/.test(w) ? null : tilde(w.toLowerCase());
      return !t ? w : /^[A-Z]/.test(w) ? t[0].toUpperCase() + t.slice(1) : t;
    });
  T.espanol = s =>
    s
      .replace(/\s*(?:->|=>)\s*/g, ', ')
      .replace(/\bEc2(?=[A-Z:]|\b)/g, 'EC2 ')
      .replace(/([\p{L}\d]):(?=\p{L})/gu, '$1 ')
      .replace(/\bCI\/CD\b/g, 'ce i, ce de')
      .replace(/\bAZ\b/g, 'zona')
      .replace(/\bAZs\b/g, 'zonas')
      .replace(/\b(\d+(?:[.,]\d+)?)\s*ms\b/g, '$1 milisegundos')
      .replace(/\b(\d+)\s*h\b/g, '$1 horas')
      .replace(/\b(\d+)\s*min\b/g, '$1 minutos')
      .replace(/(\d)\s*%/g, '$1 por ciento')
      .replace(/\s\+\s/g, ' más ')
      .replace(/\s=\s/g, ' es ')
      .replace(/≠/g, ' no es ')
      .replace(/≥/g, ' al menos ')
      .replace(/≤/g, ' hasta ')
      .replace(/([\p{L}\d])\/(?=[\p{L}\d])/gu, '$1, ')
      .replace(/[()[\]{}"]/g, ', ')
      .replace(/([\p{L}])[-_](?=\p{L})/gu, '$1 ')
      .replace(/\s*&\s*/g, ' y ')
      .replace(/\s<\s?(?=\d)/g, ' menos de ')
      .replace(/\s>\s?(?=\d)/g, ' más de ')
      .replace(/[=<>_|^~#@*\\+`]/g, ' ')
      .replace(PAL, palabra)
      .replace(/\s+/g, ' ')
      .replace(/ ([,.;:!?])/g, '$1')
      .replace(/,(?:\s*,)+/g, ',')
      .replace(/,\s*([.;:!?])/g, '$1')
      .replace(/^[,\s]+/, '')
      .trim();
  // frases (texto) -> [{ t, en }] listas para leer; sin voz en inglés, todo va en español
  T.leer = (frases, hayIngles) =>
    frases.flatMap(f =>
      (hayIngles ? T.trozos(f) : [{ t: f, en: false }])
        .map(x => (x.en ? x : { t: T.espanol(x.t), en: false }))
        .filter(x => /[\p{L}\d]/u.test(x.t))
    );
})();

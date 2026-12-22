// Database Doctor panel: tabs Overview · Energy · Data · Settings.
import { defineSupport, defineUpdate, supportText } from "./support.js";
import { defineSuggest } from "./suggest.js";

const EN = {
  backupNone: "No backup could be made, so nothing was cleaned up. Try again, or clean up without a backup.",
  cleanRefused: "Cleaned up – {n} were left alone: they came back, are used now or are marked Never touch",
  backupNoDb: "Your automatic backups don't include the database, so a backup now couldn't bring the history back. Turn on the database under Settings → System → Backups, or clean up without a backup.",
  score: "Health",
  grades: {"great": "Very good", "good": "Good", "fair": "Could be better", "poor": "Needs help"},
  scoreOf: "{n} of 100",
  todo: "What you can do",
  actEnergy: "Fix {n} wrong numbers in Energy",
  actClean: "Clean up and save {n}",
  actRates: "Save less often – save {n} a month",
  actValidation: "Clear old statistics",
  actHealth: "See the health check",
  allGood: "Everything looks good",
  allGoodText: "No wrong numbers in Energy and nothing to clean up. Look in again in a week.",
  statSize: "Size",
  statGrowth: "Grows a day",
  statDisk: "Disk full in",
  statNever: "not soon",
  w1t: "Welcome to Database Doctor",
  w1: "It finds wrong numbers in the energy dashboard and shows what fills your database – and how to keep it small.",
  w2t: "Always safe",
  w2: "It only uses Home Assistant's own functions, and nothing that something uses is ever touched.",
  w3t: "It can be undone",
  w3: "Fixes and settings can be undone, and before a clean-up it can make a backup.",
  next: "Next",
  start: "Get started",
  skip: "Skip",
  help: {"history": "History is every value Home Assistant saves, for example every 10 seconds. Statistics are hourly averages that long graphs use – they always stay.", "trim": "Keeping only a few days of history removes the second-by-second detail. Graphs, Energy and hourly statistics are not affected.", "protect": "“Never touch” keeps an entity out of every suggestion – useful when code outside Home Assistant (like AppDaemon) reads its history.", "rates": "Zigbee devices can send less often. Only devices with nothing but sensors are slowed down, and what is used never goes below Normal.", "validation": "Home Assistant keeps statistics for sensors. When a sensor is renamed or removed, its old statistics stay behind and can be cleared."},
  energyAllGood: "Everything is in order in Energy",
  snackUndo: "Undo",
  vinfo: "Harmless: their history is switched off on purpose. Home Assistant keeps warning as long as the sensor makes statistics – there is no old statistics left to delete.",
  keepRule: "Keep it like this – they keep only {k} days from now on (checked every night)",
  keptPill: "Keeps {k} days",
  unkeep: "Keep everything again",
  repackAfter: "Make the file smaller when it is done",
  recFreed: "≈ {n} freed in the database",
  recRepacking: "the file is being made smaller …",
  recSmaller: "the file is {n} smaller",
  recNoRoom: "too little free disk to make the file smaller",
  recByHand: "on MariaDB/PostgreSQL making it smaller locks the database for a while and needs free space as big as it – start it when it suits you",
  repackNow: "Make the file smaller",
  cleaningTitle: "Cleaning up · {p} %",
  cleaningText: "Home Assistant works in the background – on a big database it can take an hour. Avoid restarting Home Assistant meanwhile (if you do, it carries on afterwards).",
  cleanDoneText: "Home Assistant now removes it in the background. On a big database that can take an hour – follow it on Overview. If Home Assistant restarts meanwhile, it carries on afterwards.",
  cleanWhat: "{t} entities keep the last {k} days, and {d} deleted devices are cleaned out.",
  cleanWhatTrim: "{t} entities keep the last {k} days.",
  cleanWhatDeleted: "{d} deleted devices are cleaned out.",
  safeTitle: "Why it's safe",
  safe1: "No graph, the energy dashboard or a history helper uses them",
  safe2: "Automations and templates only use the value now – it stays",
  safe3: "Hourly statistics stay, so long graphs still work",
  safe4: "{n} entities marked “Never touch” are left alone",
  seeWhat: "See what is cleaned ({n})",
  whyGone: "No longer exists",
  whyUnused: "Not used anywhere",
  whyValue: "Only its value now is used: {list}",
  st2: {"history": "History used – keep", "value": "Used – only its value", "value_busy": "Used – old history can go", "protected": "Never touch"},
  protectOn: "Never touch",
  protectOff: "Allow again",
  trimRow: "Clear old history",
  historyTag: "history",
  unseen: "Database Doctor can't see the files of {list}. If they read history, mark those entities “Never touch”.",
  outsideRead: "Also read: {list}",
  stopDone: "{s} stopped at the source in Zigbee2MQTT",
  stopListed: "{l} put on the list “Stop saving”",
  recFilter: "Stop saving: {n} values stopped in Zigbee2MQTT",
  lower: "Lower",
  busyOnly: "Saves a lot",
  loweredOne: "{n} saves less often now",
  vgroups: {"no_state": "{n} entities no longer exist", "entity_no_longer_recorded": "{n} entities are no longer recorded", "entity_not_recorded": "{n} entities are not recorded", "state_class_removed": "{n} entities no longer have a state class"},
  vexplain: {"no_state": "Old names from devices that were renamed or paired again. Their old statistics are still in the database.", "entity_no_longer_recorded": "They are excluded from the recorder (by you or an integration). The statistics from before are still there.", "entity_not_recorded": "They are excluded from the recorder. The statistics from before are still there.", "state_class_removed": "They no longer give statistics. The statistics from before are still there."},
  vclearAll: "Delete old statistics for all {n}",
  vshow: "Show them",
  vnotEnergy: "None of them are used in the energy dashboard.",
  vinEnergy: "{n} of them are used in the energy dashboard – keep those.",
  sizeUnknown: "The size couldn't be read from the database server – the rest works the same.",
  updated: "Updated {n}",
  agoNow: "just now",
  agoMin: "{n} min ago",
  agoHour: "{n} h ago",
  refreshing: "Updating …",
  backupWorking: "Making a backup …",
  backupHint: "Home Assistant's own backup – it can take a few minutes on a big installation.",
  cleaning: "Cleaning up …",
  provisional: "First estimate from the first hours – it gets more precise after a couple of days.",
  title: "Database Doctor",
  tabs: { overview: "Overview", energy: "Energy", data: "Data", settings: "Settings" },
  working: "Looking through the database …",
  workingHint: "A big database takes a minute.",
  fresh: "Check again",
  perDay: "+{n} a day",
  healthy: "Your database is healthy.",
  growing: "Your database grows by {n} a day.",
  diskFull: "The disk is full in about {n}.",
  months: "{n} months", years: "{n} years", days: "{n} days",
  groups: { sensors: "Sensors", energy: "Energy", lights: "Lights", signals: "Signals", other: "Other" },
  graphTitle: "Size over time",
  graphNow: "Now", graphAsIs: "If you do nothing", graphOptimised: "After Optimise",
  graphFew: "The graph fills in day by day.",
  ratesCard: "Save less often",
  ratesNone: "Not set up – everything saves as often as it can.",
  ratesProfile: "Profile: {p}",
  ratesCustom: "Your own choices",
  ratesSave: "Can save {n} a month",
  change: "Change",
  suggestion: "Suggestion",
  save: "Save {n}",
  saveText: "{d} deleted devices still have history, and {t} busy entities that nothing uses keep {k} days instead of all of it.",
  nothingToSave: "Nothing to clean up – well kept!",
  cleanup: "Clean up",
  health: "Health check",
  healthItems: {
    sd_card: "The database is on an SD card. SD cards wear out from many writes – consider an SSD.",
    big: "The database is {size}. That makes starting and backing up Home Assistant slow.",
    keep_days: "The recorder keeps {days} days of history (purge_keep_days).",
    no_auto_purge: "Automatic clean-up (auto_purge) is off, so the database only grows.",
    no_auto_repack: "Automatic repack is off, so the file doesn't shrink after a clean-up.",
    backup: "Latest backup: {size} ({date}).",
  },
  energyErrors: "Wrong numbers in Energy",
  found: "{n} found",
  noErrors: "No wrong numbers in the last 120 days.",
  fix: "Fix", fill: "Fill",
  spike: "{v} {u} in one hour – normal is {e}",
  negative: "{v} {u} – an hour can't be negative",
  gap: "The meter was away for {m} hours – {v} {u} came at once",
  causeUnavailable: "The meter was unavailable just before – that often gives a jump.",
  causeZero: "The meter went to 0 just before (for example at a restart) and started over.",
  costNote: "Its price for the same hour is fixed with it.",
  energyIntro: "Each hour is set to what is normal for that meter, with Home Assistant's own “Adjust sum”. It can be undone.",
  fixN: "Fix {n}",
  fixedN: "{n} hours fixed",
  validation: "Statistics warnings",
  validationNone: "Home Assistant has no warnings about your statistics.",
  vtypes: {
    entity_no_longer_recorded: "Is no longer recorded – old statistics are left",
    entity_not_recorded: "Is not recorded – old statistics are left",
    no_state: "The entity is gone – old statistics are left",
    state_class_removed: "No longer makes statistics – old statistics are left",
    units_changed: "The unit changed from {from} to {to}",
    mean_type_changed: "The kind of average changed",
  },
  vfix: { clear: "Delete old statistics", convert: "Convert to {to}", open: "Open in Home Assistant" },
  clearWarn: "Deleting statistics can't be undone.",
  unaccounted: "Use that no device explains",
  unaccountedText: "{p} of your grid use the last {d} days doesn't come from a device in Energy.",
  unaccountedOk: "The devices in Energy explain your grid use well.",
  addMeters: "Energy meters you can add",
  add: "Add {n}",
  addedN: "{n} added to Energy",
  dataTitle: "Takes up the most",
  filters: { all: "All", clean: "Can be cleaned", used: "Used", deleted: "Deleted" },
  search: "Search",
  status: { clean: "Can be cleaned", busy: "Saves a lot – can be lowered", used: "Used – keep", deleted: "Deleted" },
  usedIn: "Used in",
  unused: "Not used anywhere",
  rows: "{n} rows · {d} a day",
  nEntities: "{n} entities",
  signalsRow: "Signal strength",
  showMore: "Show more",
  remove: "Remove",
  stopSaving: "Stop saving",
  stopAdded: "Added to “Stop saving”",
  ratesTitle: "Save less often",
  ratesIntro: "Zigbee2MQTT devices with only sensors can send less often. Lights, plugs, buttons, motion and door sensors are never slowed down, and anything an automation or graph uses never goes below Normal.",
  profile: "Profile for the whole house",
  profiles: { sparse: "Sparse", balanced: "Balanced", detailed: "Detailed" },
  rgroups: { climate: "Temperature and climate", meters: "Energy meters", sensors: "Other sensors" },
  levels: { often: "Often", normal: "Normal", rare: "Rarely", mixed: "Mixed", group: "Like the group", never: "Never touch" },
  levelHelp: { often: "every change", normal: "at most every 30 s", rare: "at most every 5 min", mixed: "devices differ" },
  nDevices: "{n} devices",
  perMonth: "−{n} a month",
  devicesShow: "Each device",
  signals: "Signal strength (linkquality)",
  signalsText: "{n} of them are used nowhere and can be switched off.",
  on: "On", off: "Off",
  noZ2m: "No Zigbee2MQTT sensor devices found. Other devices can't be slowed down from here – use “Stop saving” on the Data tab.",
  applyRates: "Save",
  ratesDone: "{d} devices and {s} signals changed",
  whyNot: "Why not these?",
  reasons: { instant: "Has {d} – must react at once", not_z2m: "Not Zigbee2MQTT ({d})" },
  retention: "How long details are kept",
  retentionIntro: "Graphs and hourly statistics always stay. Only the second-by-second detail is removed every night. Entities a graph or history helper uses are never touched.",
  keepAll: "All",
  keepDays: "{n} days",
  autoNew: "New devices get the same automatically",
  notifyEnergy: "Tell me about new wrong numbers in Energy",
  weekly: "Weekly report (Mondays)",
  notifications: "Notifications",
  stopList: "Stop saving",
  stopListIntro: "Database Doctor never changes your YAML. Add these lines to configuration.yaml yourself and restart:",
  stopListEmpty: "Nothing yet. Tap “Stop saving” on the Data tab.",
  copy: "Copy", copied: "Copied",
  aiTitle: "AI",
  aiHint: "Pick an AI under Settings → Devices & services → Database Doctor → Configure to have your database explained.",
  explain: "Explain my database",
  explaining: "The AI is thinking …",
  cleanTitle: "Clean up",
  cleanIntro: "This is removed with Home Assistant's own clean-up:",
  cleanDeleted: "All history of {n} deleted devices",
  cleanTrim: "History older than {k} days of {n} busy entities that nothing uses",
  cleanWarn: "Removed data can't be undone.",
  backupFirst: "Make a backup first (Home Assistant's own backup)",
  makeBackup: "Make a backup",
  cleanDo: "Clean up · save {n}",
  cleanDone: "Cleaned up",
  recent: "Recently",
  recEnergy: "{n} hours fixed in Energy",
  recClean: "History removed for {n} entities",
  recSaved: "the database is {n} smaller since",
  recRates: "Save less often: {n} changes",
  recDevices: "{n} meters added to Energy", recStats: "Statistics warnings fixed: {n}",
  undo: "Undo", undone: "Undone",
  back: "Back", home: "Done",
  error: "Something went wrong: {e}",
  saved: "Saved",
};

const DA = {
  backupNone: "Der kunne ikke laves en backup, så der er ikke ryddet op. Prøv igen, eller ryd op uden backup.",
  cleanRefused: "Ryddet op – {n} blev ladt være: de er kommet tilbage, bruges nu eller er markeret Rør aldrig",
  backupNoDb: "Dine automatiske backups indeholder ikke databasen, så en backup nu kan ikke bringe historikken tilbage. Slå databasen til under Indstillinger → System → Sikkerhedskopier, eller ryd op uden backup.",
  score: "Sundhed",
  grades: {"great": "Rigtig god", "good": "God", "fair": "Kan blive bedre", "poor": "Trænger til hjælp"},
  scoreOf: "{n} af 100",
  todo: "Det kan du gøre",
  actEnergy: "Ret {n} forkerte tal i Energi",
  actClean: "Ryd op og spar {n}",
  actRates: "Gem sjældnere – spar {n} om måneden",
  actValidation: "Ryd op i gammel statistik",
  actHealth: "Se sundhedstjekket",
  allGood: "Alt ser godt ud",
  allGoodText: "Ingen forkerte tal i Energi og intet at rydde op. Kig forbi igen om en uge.",
  statSize: "Størrelse",
  statGrowth: "Vokser pr. dag",
  statDisk: "Disk fuld om",
  statNever: "ikke snart",
  w1t: "Velkommen til Database-doktor",
  w1: "Den finder forkerte tal i Energi-dashboardet og viser, hvad der fylder i din database – og hvordan den holdes lille.",
  w2t: "Altid sikkert",
  w2: "Den bruger kun Home Assistants egne funktioner, og det, der bruges, bliver aldrig rørt.",
  w3t: "Det kan fortrydes",
  w3: "Rettelser og indstillinger kan fortrydes, og før en oprydning kan den tage en backup.",
  next: "Næste",
  start: "Kom i gang",
  skip: "Spring over",
  help: {"history": "Historik er alle de målinger, Home Assistant gemmer, fx hvert 10. sekund. Statistik er gennemsnit pr. time, som lange grafer bruger – den bliver altid.", "trim": "Når kun få dages historik gemmes, forsvinder sekund-for-sekund-detaljerne. Grafer, Energi og timeværdier påvirkes ikke.", "protect": "“Rør aldrig” holder en entitet ude af alle forslag – nyttigt, når kode uden for Home Assistant (fx AppDaemon) læser dens historik.", "rates": "Zigbee-enheder kan sende sjældnere. Kun enheder med rene sensorer sættes ned, og det, der bruges, kommer aldrig under Normal.", "validation": "Home Assistant gemmer statistik for sensorer. Når en sensor omdøbes eller fjernes, bliver dens gamle statistik liggende og kan ryddes."},
  energyAllGood: "Alt er i orden i Energi",
  snackUndo: "Fortryd",
  vinfo: "Ufarligt: deres historik er slået fra med vilje. Home Assistant bliver ved med at advare, så længe sensoren laver statistik – der er ingen gammel statistik tilbage at slette.",
  keepRule: "Hold det sådan – de beholder kun {k} dage fremover (tjekkes hver nat)",
  keptPill: "Beholder {k} dage",
  unkeep: "Behold alt igen",
  repackAfter: "Gør filen mindre, når den er færdig",
  recFreed: "≈ {n} frigivet i databasen",
  recRepacking: "filen gøres mindre …",
  recSmaller: "filen er {n} mindre",
  recNoRoom: "for lidt fri plads på disken til at gøre filen mindre",
  recByHand: "på MariaDB/PostgreSQL låser det databasen et stykke tid og kræver lige så meget fri plads, som den fylder – start det, når det passer dig",
  repackNow: "Gør filen mindre",
  cleaningTitle: "Oprydning i gang · {p} %",
  cleaningText: "Home Assistant arbejder i baggrunden – på en stor database kan det tage en time. Genstart helst ikke Home Assistant imens (gør du, fortsætter den bagefter).",
  cleanDoneText: "Home Assistant fjerner det nu i baggrunden. På en stor database kan det tage en time – følg med på Overblik. Genstarter Home Assistant imens, fortsætter den bagefter.",
  cleanWhat: "{t} entiteter beholder de sidste {k} dage, og {d} slettede enheder ryddes væk.",
  cleanWhatTrim: "{t} entiteter beholder de sidste {k} dage.",
  cleanWhatDeleted: "{d} slettede enheder ryddes væk.",
  safeTitle: "Derfor er det sikkert",
  safe1: "Ingen grafer, Energi-dashboardet eller historik-hjælpere bruger dem",
  safe2: "Automationer og templates bruger kun den nuværende værdi – den bliver",
  safe3: "Timeværdier og statistik bliver, så lange grafer virker stadig",
  safe4: "{n} entiteter med “Rør aldrig” bliver ikke rørt",
  seeWhat: "Se hvad der ryddes ({n})",
  whyGone: "Findes ikke længere",
  whyUnused: "Bruges ingen steder",
  whyValue: "Kun den nuværende værdi bruges: {list}",
  st2: {"history": "Historik bruges – behold", "value": "Bruges – kun værdien", "value_busy": "Bruges – gammel historik kan ryddes", "protected": "Rør aldrig"},
  protectOn: "Rør aldrig",
  protectOff: "Må røres igen",
  trimRow: "Ryd gammel historik",
  historyTag: "historik",
  unseen: "Database-doktor kan ikke se filerne fra {list}. Læser de historik, så markér de entiteter som “Rør aldrig”.",
  outsideRead: "Læser også: {list}",
  stopDone: "{s} stoppet ved kilden i Zigbee2MQTT",
  stopListed: "{l} lagt på listen “Stop med at gemme”",
  recFilter: "Gem ikke: {n} værdier stoppet i Zigbee2MQTT",
  lower: "Sæt ned",
  busyOnly: "Gemmer meget",
  loweredOne: "{n} gemmer sjældnere nu",
  vgroups: {"no_state": "{n} entiteter findes ikke længere", "entity_no_longer_recorded": "{n} entiteter gemmes ikke længere", "entity_not_recorded": "{n} entiteter gemmes ikke", "state_class_removed": "{n} entiteter har ikke længere en state class"},
  vexplain: {"no_state": "Gamle navne fra enheder, der er omdøbt eller parret igen. Deres gamle statistik ligger stadig i databasen.", "entity_no_longer_recorded": "De er slået fra i recorderen (af dig eller en integration). Statistikken fra før ligger der stadig.", "entity_not_recorded": "De er slået fra i recorderen. Statistikken fra før ligger der stadig.", "state_class_removed": "De giver ikke længere statistik. Statistikken fra før ligger der stadig."},
  vclearAll: "Slet gammel statistik for alle {n}",
  vshow: "Vis dem",
  vnotEnergy: "Ingen af dem bruges i Energi-dashboardet.",
  vinEnergy: "{n} af dem bruges i Energi-dashboardet – behold dem.",
  sizeUnknown: "Størrelsen kunne ikke læses fra databaseserveren – resten virker på samme måde.",
  updated: "Opdateret {n}",
  agoNow: "lige nu",
  agoMin: "for {n} min. siden",
  agoHour: "for {n} t. siden",
  refreshing: "Opdaterer …",
  backupWorking: "Laver en backup …",
  backupHint: "Home Assistants egen backup – det kan tage nogle minutter på en stor installation.",
  cleaning: "Rydder op …",
  provisional: "Første skøn ud fra de første timer – det bliver mere præcist efter et par dage.",
  title: "Database-doktor",
  tabs: { overview: "Overblik", energy: "Energi", data: "Data", settings: "Indstillinger" },
  working: "Kigger databasen igennem …",
  workingHint: "En stor database tager et minut.",
  fresh: "Tjek igen",
  perDay: "+{n} om dagen",
  healthy: "Din database er sund.",
  growing: "Din database vokser {n} om dagen.",
  diskFull: "Disken er fuld om ca. {n}.",
  months: "{n} måneder", years: "{n} år", days: "{n} dage",
  groups: { sensors: "Sensorer", energy: "Energi", lights: "Lys", signals: "Signaler", other: "Andet" },
  graphTitle: "Størrelse over tid",
  graphNow: "Nu", graphAsIs: "Hvis du ikke gør noget", graphOptimised: "Efter Optimer",
  graphFew: "Grafen fyldes ud dag for dag.",
  ratesCard: "Gem sjældnere",
  ratesNone: "Ikke sat op – alt gemmes så tit, det kan.",
  ratesProfile: "Profil: {p}",
  ratesCustom: "Dine egne valg",
  ratesSave: "Kan spare {n} om måneden",
  change: "Skift",
  suggestion: "Forslag",
  save: "Spar {n}",
  saveText: "{d} slettede enheder har stadig historik, og {t} travle entiteter, som intet bruger, beholder {k} dage i stedet for det hele.",
  nothingToSave: "Intet at rydde op – flot holdt!",
  cleanup: "Ryd op",
  health: "Sundhedstjek",
  healthItems: {
    sd_card: "Databasen ligger på et SD-kort. SD-kort slides af mange skrivninger – overvej en SSD.",
    big: "Databasen fylder {size}. Det gør opstart og backup af Home Assistant langsom.",
    keep_days: "Recorderen gemmer {days} dages historik (purge_keep_days).",
    no_auto_purge: "Automatisk oprydning (auto_purge) er slået fra, så databasen bare vokser.",
    no_auto_repack: "Automatisk komprimering er slået fra, så filen bliver ikke mindre efter oprydning.",
    backup: "Seneste backup: {size} ({date}).",
  },
  energyErrors: "Fejl i Energi",
  found: "{n} fundet",
  noErrors: "Ingen forkerte tal de sidste 120 dage.",
  fix: "Ret", fill: "Udfyld",
  spike: "{v} {u} på én time – normalt er {e}",
  negative: "{v} {u} – en time kan ikke være negativ",
  gap: "Måleren var væk i {m} timer – {v} {u} kom på én gang",
  causeUnavailable: "Måleren var utilgængelig lige før – det giver tit et spring.",
  causeZero: "Måleren gik til 0 lige før (fx ved en genstart) og startede forfra.",
  costNote: "Prisen for samme time rettes med.",
  energyIntro: "Hver time sættes til det normale for måleren, med Home Assistants egen “Juster sum”. Det kan fortrydes.",
  fixN: "Ret {n}",
  fixedN: "{n} timer rettet",
  validation: "Advarsler om statistik",
  validationNone: "Home Assistant har ingen advarsler om din statistik.",
  vtypes: {
    entity_no_longer_recorded: "Gemmes ikke længere – gammel statistik er tilbage",
    entity_not_recorded: "Gemmes ikke – gammel statistik er tilbage",
    no_state: "Entiteten findes ikke længere – gammel statistik er tilbage",
    state_class_removed: "Laver ikke længere statistik – gammel statistik er tilbage",
    units_changed: "Enheden er skiftet fra {from} til {to}",
    mean_type_changed: "Typen af gennemsnit er ændret",
  },
  vfix: { clear: "Slet gammel statistik", convert: "Omregn til {to}", open: "Åbn i Home Assistant" },
  clearWarn: "Sletning af statistik kan ikke fortrydes.",
  unaccounted: "Forbrug, ingen enhed forklarer",
  unaccountedText: "{p} af dit forbrug fra nettet de sidste {d} dage kommer ikke fra en enhed i Energi.",
  unaccountedOk: "Enhederne i Energi forklarer dit forbrug godt.",
  addMeters: "Energimålere, du kan tilføje",
  add: "Tilføj {n}",
  addedN: "{n} tilføjet til Energi",
  dataTitle: "Fylder mest",
  filters: { all: "Alle", clean: "Kan ryddes", used: "Bruges", deleted: "Slettede" },
  search: "Søg",
  status: { clean: "Kan ryddes", busy: "Gemmer meget – kan sættes ned", used: "Bruges – behold", deleted: "Slettet" },
  usedIn: "Bruges i",
  unused: "Bruges ingen steder",
  rows: "{n} rækker · {d} om dagen",
  nEntities: "{n} entiteter",
  signalsRow: "Signalstyrke",
  showMore: "Vis flere",
  remove: "Fjern",
  stopSaving: "Gem ikke",
  stopAdded: "Lagt på listen “Stop med at gemme”",
  ratesTitle: "Gem sjældnere",
  ratesIntro: "Zigbee2MQTT-enheder med kun sensorer kan sende sjældnere. Lys, stik, knapper, bevægelses- og dørsensorer bliver aldrig sat ned, og det, en automation eller graf bruger, kommer aldrig under Normal.",
  profile: "Profil for hele huset",
  profiles: { sparse: "Sparsom", balanced: "Balanceret", detailed: "Detaljeret" },
  rgroups: { climate: "Temperatur og klima", meters: "Energimålere", sensors: "Andre sensorer" },
  levels: { often: "Ofte", normal: "Normal", rare: "Sjældent", mixed: "Blandet", group: "Som gruppen", never: "Rør aldrig" },
  levelHelp: { often: "hver ændring", normal: "højst hvert 30. sek.", rare: "højst hvert 5. min.", mixed: "enhederne er forskellige" },
  nDevices: "{n} enheder",
  perMonth: "−{n} om måneden",
  devicesShow: "Hver enhed",
  signals: "Signalstyrke (linkquality)",
  signalsText: "{n} af dem bruges ingen steder og kan slås fra.",
  on: "Til", off: "Fra",
  noZ2m: "Ingen Zigbee2MQTT-sensorer fundet. Andre enheder kan ikke sættes ned herfra – brug “Gem ikke” på fanen Data.",
  applyRates: "Gem",
  ratesDone: "{d} enheder og {s} signaler ændret",
  whyNot: "Hvorfor ikke disse?",
  reasons: { instant: "Har {d} – skal reagere med det samme", not_z2m: "Ikke Zigbee2MQTT ({d})" },
  retention: "Hvor længe detaljer gemmes",
  retentionIntro: "Grafer og timeværdier bliver altid. Kun sekund-for-sekund-detaljerne fjernes hver nat. Entiteter, som en graf eller historik-hjælper bruger, røres aldrig.",
  keepAll: "Alt",
  keepDays: "{n} dage",
  autoNew: "Nye enheder får automatisk det samme",
  notifyEnergy: "Giv besked om nye fejl i Energi",
  weekly: "Ugentlig rapport (mandag)",
  notifications: "Beskeder",
  stopList: "Stop med at gemme",
  stopListIntro: "Database-doktor ændrer aldrig din YAML. Sæt selv disse linjer ind i configuration.yaml, og genstart:",
  stopListEmpty: "Intet endnu. Tryk “Gem ikke” på fanen Data.",
  copy: "Kopiér", copied: "Kopieret",
  aiTitle: "AI",
  aiHint: "Vælg en AI under Indstillinger → Enheder og tjenester → Database Doctor → Konfigurer, så kan den forklare din database.",
  explain: "Forklar min database",
  explaining: "AI'en tænker …",
  cleanTitle: "Ryd op",
  cleanIntro: "Dette fjernes med Home Assistants egen oprydning:",
  cleanDeleted: "Al historik fra {n} slettede enheder",
  cleanTrim: "Historik ældre end {k} dage fra {n} travle entiteter, som intet bruger",
  cleanWarn: "Slettede data kan ikke fortrydes.",
  backupFirst: "Lav en backup først (Home Assistants egen backup)",
  makeBackup: "Lav en backup",
  cleanDo: "Ryd op · spar {n}",
  cleanDone: "Ryddet op",
  recent: "Seneste",
  recEnergy: "{n} timer rettet i Energi",
  recClean: "Historik fjernet for {n} entiteter",
  recSaved: "databasen er {n} mindre siden",
  recRates: "Gem sjældnere: {n} ændringer",
  recDevices: "{n} målere tilføjet til Energi", recStats: "Statistik-advarsler rettet: {n}",
  undo: "Fortryd", undone: "Fortrudt",
  back: "Tilbage", home: "Færdig",
  error: "Noget gik galt: {e}",
  saved: "Gemt",
};

const DE = {
  backupNone: "Es konnte kein Backup erstellt werden, daher wurde nichts aufgeräumt. Versuche es erneut oder räume ohne Backup auf.",
  cleanRefused: "Aufgeräumt – {n} wurden ausgelassen: sie sind zurück, werden jetzt genutzt oder sind als Nie anfassen markiert",
  backupNoDb: "Deine automatischen Backups enthalten die Datenbank nicht, ein Backup jetzt könnte den Verlauf nicht zurückholen. Schalte die Datenbank unter Einstellungen → System → Backups ein oder räume ohne Backup auf.",
  score: "Gesundheit",
  grades: {"great": "Sehr gut", "good": "Gut", "fair": "Geht besser", "poor": "Braucht Hilfe"},
  scoreOf: "{n} von 100",
  todo: "Das kannst du tun",
  actEnergy: "{n} falsche Werte in Energie korrigieren",
  actClean: "Aufräumen und {n} sparen",
  actRates: "Seltener speichern – {n} pro Monat sparen",
  actValidation: "Alte Statistik aufräumen",
  actHealth: "Gesundheitscheck ansehen",
  allGood: "Alles sieht gut aus",
  allGoodText: "Keine falschen Werte in Energie und nichts aufzuräumen. Schau in einer Woche wieder vorbei.",
  statSize: "Größe",
  statGrowth: "Wächst pro Tag",
  statDisk: "Speicher voll in",
  statNever: "nicht bald",
  w1t: "Willkommen beim Datenbank-Doktor",
  w1: "Er findet falsche Werte im Energie-Dashboard und zeigt, was deine Datenbank füllt – und wie sie klein bleibt.",
  w2t: "Immer sicher",
  w2: "Er nutzt nur Home Assistants eigene Funktionen, und was genutzt wird, bleibt unberührt.",
  w3t: "Alles rückgängig machbar",
  w3: "Korrekturen und Einstellungen lassen sich rückgängig machen, und vor dem Aufräumen kann er ein Backup machen.",
  next: "Weiter",
  start: "Los geht's",
  skip: "Überspringen",
  help: {"history": "Verlauf sind alle Werte, die Home Assistant speichert, z. B. alle 10 Sekunden. Statistik sind Stundenmittel für lange Grafiken – sie bleibt immer.", "trim": "Werden nur wenige Tage Verlauf behalten, verschwinden die sekundengenauen Details. Grafiken, Energie und Stundenwerte bleiben.", "protect": "„Nie anfassen“ hält eine Entität aus allen Vorschlägen heraus – nützlich, wenn Code außerhalb von Home Assistant (z. B. AppDaemon) ihren Verlauf liest.", "rates": "Zigbee-Geräte können seltener senden. Nur Geräte mit reinen Sensoren werden gebremst, und was genutzt wird, geht nie unter Normal.", "validation": "Home Assistant speichert Statistik für Sensoren. Wird ein Sensor umbenannt oder entfernt, bleibt seine alte Statistik übrig und kann gelöscht werden."},
  energyAllGood: "In Energie ist alles in Ordnung",
  snackUndo: "Rückgängig",
  vinfo: "Harmlos: Sie sind absichtlich im Recorder ausgeschlossen. Home Assistant warnt, solange der Sensor eine State-Class hat – es gibt keine alte Statistik mehr zu löschen.",
  keepRule: "So beibehalten – künftig nur {k} Tage behalten (jede Nacht geprüft)",
  keptPill: "Behält {k} Tage",
  unkeep: "Wieder alles behalten",
  repackAfter: "Datei danach verkleinern (komprimieren)",
  recFreed: "≈ {n} in der Datenbank freigegeben",
  recRepacking: "die Datei wird verkleinert …",
  recSmaller: "die Datei ist {n} kleiner",
  recNoRoom: "zu wenig freier Speicher zum Verkleinern",
  recByHand: "bei MariaDB/PostgreSQL sperrt das Verkleinern die Datenbank eine Weile und braucht so viel freien Platz, wie sie groß ist – starte es, wenn es passt",
  repackNow: "Datei verkleinern",
  cleaningTitle: "Aufräumen läuft · {p} %",
  cleaningText: "Der Recorder arbeitet im Hintergrund – bei einer großen Datenbank kann das eine Stunde dauern. Starte Home Assistant möglichst nicht neu (sonst geht es danach weiter).",
  cleanDoneText: "Der Recorder entfernt es jetzt im Hintergrund. Bei einer großen Datenbank kann das eine Stunde dauern – verfolge es in der Übersicht. Bei einem Neustart geht es danach weiter.",
  cleanWhat: "{t} Entitäten behalten die letzten {k} Tage, und {d} gelöschte Geräte werden aufgeräumt.",
  cleanWhatTrim: "{t} Entitäten behalten die letzten {k} Tage.",
  cleanWhatDeleted: "{d} gelöschte Geräte werden aufgeräumt.",
  safeTitle: "Warum das sicher ist",
  safe1: "Keine Grafik, kein Energie-Dashboard und kein Verlaufshelfer nutzt sie",
  safe2: "Automationen und Templates nutzen nur den aktuellen Wert – der bleibt",
  safe3: "Stundenwerte und Statistik bleiben, lange Grafiken funktionieren weiter",
  safe4: "{n} Entitäten mit „Nie anfassen“ bleiben unberührt",
  seeWhat: "Ansehen, was aufgeräumt wird ({n})",
  whyGone: "Gibt es nicht mehr",
  whyUnused: "Wird nirgends genutzt",
  whyValue: "Nur der aktuelle Wert wird genutzt: {list}",
  st2: {"history": "Verlauf genutzt – behalten", "value": "Genutzt – nur der Wert", "value_busy": "Genutzt – alter Verlauf kann weg", "protected": "Nie anfassen"},
  protectOn: "Nie anfassen",
  protectOff: "Wieder erlauben",
  trimRow: "Alten Verlauf löschen",
  historyTag: "Verlauf",
  unseen: "Datenbank-Doktor kann die Dateien von {list} nicht sehen. Lesen sie Verlauf, markiere diese Entitäten mit „Nie anfassen“.",
  outsideRead: "Liest auch: {list}",
  stopDone: "{s} an der Quelle in Zigbee2MQTT gestoppt",
  stopListed: "{l} auf die Liste „Nicht mehr speichern“ gesetzt",
  recFilter: "Nicht speichern: {n} Werte in Zigbee2MQTT gestoppt",
  lower: "Reduzieren",
  busyOnly: "Speichert viel",
  loweredOne: "{n} speichert jetzt seltener",
  vgroups: {"no_state": "{n} Entitäten gibt es nicht mehr", "entity_no_longer_recorded": "{n} Entitäten werden nicht mehr aufgezeichnet", "entity_not_recorded": "{n} Entitäten werden nicht aufgezeichnet", "state_class_removed": "{n} Entitäten haben keine State-Class mehr"},
  vexplain: {"no_state": "Alte Namen von Geräten, die umbenannt oder neu gekoppelt wurden. Ihre alte Statistik liegt noch in der Datenbank.", "entity_no_longer_recorded": "Sie sind im Recorder ausgeschlossen (von dir oder einer Integration). Die Statistik von vorher ist noch da.", "entity_not_recorded": "Sie sind im Recorder ausgeschlossen. Die Statistik von vorher ist noch da.", "state_class_removed": "Sie liefern keine Statistik mehr. Die Statistik von vorher ist noch da."},
  vclearAll: "Alte Statistik für alle {n} löschen",
  vshow: "Anzeigen",
  vnotEnergy: "Keine davon wird im Energie-Dashboard genutzt.",
  vinEnergy: "{n} davon werden im Energie-Dashboard genutzt – behalte diese.",
  sizeUnknown: "Die Größe konnte nicht vom Datenbankserver gelesen werden – der Rest funktioniert gleich.",
  updated: "Aktualisiert {n}",
  agoNow: "gerade eben",
  agoMin: "vor {n} Min.",
  agoHour: "vor {n} Std.",
  refreshing: "Wird aktualisiert …",
  backupWorking: "Backup wird erstellt …",
  backupHint: "Home Assistants eigenes Backup – das kann bei einer großen Installation ein paar Minuten dauern.",
  cleaning: "Wird aufgeräumt …",
  provisional: "Erste Schätzung aus den ersten Stunden – nach ein paar Tagen wird sie genauer.",
  title: "Datenbank-Doktor",
  tabs: { overview: "Übersicht", energy: "Energie", data: "Daten", settings: "Einstellungen" },
  working: "Die Datenbank wird durchgesehen …", workingHint: "Eine große Datenbank dauert eine Minute.",
  fresh: "Erneut prüfen", perDay: "+{n} pro Tag", healthy: "Deine Datenbank ist gesund.",
  growing: "Deine Datenbank wächst um {n} pro Tag.", diskFull: "Der Speicher ist in etwa {n} voll.",
  months: "{n} Monaten", years: "{n} Jahren", days: "{n} Tagen",
  groups: { sensors: "Sensoren", energy: "Energie", lights: "Licht", signals: "Signale", other: "Sonstiges" },
  graphTitle: "Größe im Zeitverlauf", graphNow: "Jetzt", graphAsIs: "Wenn du nichts tust", graphOptimised: "Nach Optimieren",
  graphFew: "Die Grafik füllt sich Tag für Tag.",
  ratesCard: "Seltener speichern", ratesNone: "Nicht eingerichtet – alles speichert so oft es kann.",
  ratesProfile: "Profil: {p}", ratesCustom: "Eigene Auswahl", ratesSave: "Kann {n} pro Monat sparen", change: "Ändern",
  suggestion: "Vorschlag", save: "{n} sparen",
  saveText: "{d} gelöschte Geräte haben noch Verlauf, und {t} aktive Entitäten, die nichts nutzt, behalten {k} Tage statt allem.",
  nothingToSave: "Nichts aufzuräumen – gut gepflegt!", cleanup: "Aufräumen", health: "Gesundheitscheck",
  healthItems: {
    sd_card: "Die Datenbank liegt auf einer SD-Karte. SD-Karten verschleißen durch viele Schreibvorgänge – erwäge eine SSD.",
    big: "Die Datenbank ist {size} groß. Das macht Start und Backup von Home Assistant langsam.",
    keep_days: "Der Recorder behält {days} Tage Verlauf (purge_keep_days).",
    no_auto_purge: "Automatisches Aufräumen (auto_purge) ist aus, die Datenbank wächst nur.",
    no_auto_repack: "Automatisches Komprimieren ist aus, die Datei wird nach dem Aufräumen nicht kleiner.",
    backup: "Letztes Backup: {size} ({date}).",
  },
  energyErrors: "Falsche Werte in Energie", found: "{n} gefunden", noErrors: "Keine falschen Werte in den letzten 120 Tagen.",
  fix: "Korrigieren", fill: "Auffüllen",
  spike: "{v} {u} in einer Stunde – normal sind {e}", negative: "{v} {u} – eine Stunde kann nicht negativ sein",
  gap: "Der Zähler war {m} Stunden weg – {v} {u} kamen auf einmal",
  causeUnavailable: "Der Zähler war kurz davor nicht verfügbar – das gibt oft einen Sprung.",
  causeZero: "Der Zähler ging kurz davor auf 0 (z. B. bei einem Neustart) und begann neu.",
  costNote: "Der Preis derselben Stunde wird mit korrigiert.",
  energyIntro: "Jede Stunde wird auf den normalen Wert des Zählers gesetzt, mit Home Assistants eigenem „Summe anpassen“. Rückgängig machbar.",
  fixN: "{n} korrigieren", fixedN: "{n} Stunden korrigiert",
  validation: "Statistik-Warnungen", validationNone: "Home Assistant hat keine Warnungen zu deiner Statistik.",
  vtypes: {
    entity_no_longer_recorded: "Wird nicht mehr aufgezeichnet – alte Statistik ist übrig",
    entity_not_recorded: "Wird nicht aufgezeichnet – alte Statistik ist übrig",
    no_state: "Die Entität ist weg – alte Statistik ist übrig",
    state_class_removed: "Hat keine State-Class mehr – alte Statistik ist übrig",
    units_changed: "Die Einheit wechselte von {from} zu {to}", mean_type_changed: "Die Art des Mittelwerts hat sich geändert",
  },
  vfix: { clear: "Alte Statistik löschen", convert: "In {to} umrechnen", open: "In Home Assistant öffnen" },
  clearWarn: "Das Löschen von Statistik kann nicht rückgängig gemacht werden.",
  unaccounted: "Verbrauch, den kein Gerät erklärt",
  unaccountedText: "{p} deines Netzbezugs der letzten {d} Tage kommt von keinem Gerät in Energie.",
  unaccountedOk: "Die Geräte in Energie erklären deinen Verbrauch gut.",
  addMeters: "Energiezähler, die du hinzufügen kannst", add: "{n} hinzufügen", addedN: "{n} zu Energie hinzugefügt",
  dataTitle: "Belegt am meisten",
  filters: { all: "Alle", clean: "Aufräumbar", used: "Genutzt", deleted: "Gelöscht" }, search: "Suchen",
  status: { clean: "Aufräumbar", busy: "Speichert viel – kann reduziert werden", used: "Genutzt – behalten", deleted: "Gelöscht" },
  usedIn: "Genutzt in", unused: "Wird nirgends genutzt", rows: "{n} Zeilen · {d} pro Tag", nEntities: "{n} Entitäten",
  signalsRow: "Signalstärke", showMore: "Mehr anzeigen", remove: "Entfernen", stopSaving: "Nicht speichern",
  stopAdded: "Zu „Nicht mehr speichern“ hinzugefügt",
  ratesTitle: "Seltener speichern",
  ratesIntro: "Zigbee2MQTT-Geräte mit nur Sensoren können seltener senden. Licht, Steckdosen, Taster, Bewegungs- und Türsensoren werden nie gebremst, und was eine Automation oder Grafik nutzt, geht nie unter Normal.",
  profile: "Profil für das ganze Haus", profiles: { sparse: "Sparsam", balanced: "Ausgewogen", detailed: "Detailliert" },
  rgroups: { climate: "Temperatur und Klima", meters: "Energiezähler", sensors: "Andere Sensoren" },
  levels: { often: "Oft", normal: "Normal", rare: "Selten", mixed: "Gemischt", group: "Wie die Gruppe", never: "Nie anfassen" },
  levelHelp: { often: "jede Änderung", normal: "höchstens alle 30 s", rare: "höchstens alle 5 min", mixed: "Geräte unterschiedlich" },
  nDevices: "{n} Geräte", perMonth: "−{n} pro Monat", devicesShow: "Jedes Gerät",
  signals: "Signalstärke (linkquality)", signalsText: "{n} davon werden nirgends genutzt und können aus.", on: "An", off: "Aus",
  noZ2m: "Keine Zigbee2MQTT-Sensoren gefunden. Andere Geräte lassen sich hier nicht bremsen – nutze „Nicht speichern“ im Tab Daten.",
  applyRates: "Speichern", ratesDone: "{d} Geräte und {s} Signale geändert",
  whyNot: "Warum nicht diese?", reasons: { instant: "Hat {d} – muss sofort reagieren", not_z2m: "Nicht Zigbee2MQTT ({d})" },
  retention: "Wie lange Details bleiben",
  retentionIntro: "Grafiken und Stundenwerte bleiben immer. Nur die sekundengenauen Details werden jede Nacht entfernt. Entitäten, die eine Grafik oder ein Verlaufshelfer nutzt, bleiben unberührt.",
  keepAll: "Alles", keepDays: "{n} Tage", autoNew: "Neue Geräte bekommen automatisch dasselbe",
  notifyEnergy: "Über neue falsche Werte in Energie informieren", weekly: "Wochenbericht (montags)", notifications: "Benachrichtigungen",
  stopList: "Nicht mehr speichern",
  stopListIntro: "Datenbank-Doktor ändert nie dein YAML. Füge diese Zeilen selbst in configuration.yaml ein und starte neu:",
  stopListEmpty: "Noch nichts. Tippe „Nicht speichern“ im Tab Daten.", copy: "Kopieren", copied: "Kopiert",
  aiTitle: "KI", aiHint: "Wähle eine KI unter Einstellungen → Geräte & Dienste → Database Doctor → Konfigurieren.",
  explain: "Meine Datenbank erklären", explaining: "Die KI denkt nach …",
  cleanTitle: "Aufräumen", cleanIntro: "Das wird mit dem eigenen Aufräumen des Recorders entfernt:",
  cleanDeleted: "Der ganze Verlauf von {n} gelöschten Geräten", cleanTrim: "Verlauf älter als {k} Tage von {n} aktiven Entitäten, die nichts nutzt",
  cleanWarn: "Entfernte Daten lassen sich nicht wiederherstellen.", backupFirst: "Vorher ein Backup machen (Home Assistants eigenes)",
  makeBackup: "Backup machen", cleanDo: "Aufräumen · {n} sparen", cleanDone: "Aufgeräumt",
  recent: "Zuletzt", recEnergy: "{n} Stunden in Energie korrigiert", recClean: "Verlauf für {n} Entitäten entfernt",
  recSaved: "die Datenbank ist seitdem {n} kleiner", recRates: "Seltener speichern: {n} Änderungen", recDevices: "{n} Zähler zu Energie hinzugefügt", recStats: "Statistik-Warnungen behoben: {n}",
  undo: "Rückgängig", undone: "Rückgängig gemacht", back: "Zurück", home: "Fertig", error: "Etwas ging schief: {e}", saved: "Gespeichert",
};

const SV = {
  backupNone: "Ingen säkerhetskopia kunde göras, så inget städades. Försök igen eller städa utan säkerhetskopia.",
  cleanRefused: "Städat – {n} lämnades: de har kommit tillbaka, används nu eller är märkta Rör aldrig",
  backupNoDb: "Dina automatiska säkerhetskopior innehåller inte databasen, så en säkerhetskopia nu kan inte få tillbaka historiken. Slå på databasen under Inställningar → System → Säkerhetskopior, eller städa utan säkerhetskopia.",
  score: "Hälsa",
  grades: {"great": "Mycket bra", "good": "Bra", "fair": "Kan bli bättre", "poor": "Behöver hjälp"},
  scoreOf: "{n} av 100",
  todo: "Det här kan du göra",
  actEnergy: "Rätta {n} felaktiga värden i Energi",
  actClean: "Städa och spara {n}",
  actRates: "Spara mer sällan – spara {n} per månad",
  actValidation: "Rensa gammal statistik",
  actHealth: "Se hälsokontrollen",
  allGood: "Allt ser bra ut",
  allGoodText: "Inga felaktiga värden i Energi och inget att städa. Titta in igen om en vecka.",
  statSize: "Storlek",
  statGrowth: "Växer per dag",
  statDisk: "Disken full om",
  statNever: "inte snart",
  w1t: "Välkommen till Databasdoktorn",
  w1: "Den hittar felaktiga värden i energipanelen och visar vad som fyller din databas – och hur den hålls liten.",
  w2t: "Alltid säkert",
  w2: "Den använder bara Home Assistants egna funktioner, och det som används rörs aldrig.",
  w3t: "Det kan ångras",
  w3: "Rättelser och inställningar kan ångras, och före en städning kan den göra en säkerhetskopia.",
  next: "Nästa",
  start: "Kom igång",
  skip: "Hoppa över",
  help: {"history": "Historik är alla värden Home Assistant sparar, t.ex. var 10:e sekund. Statistik är timmedelvärden som långa grafer använder – den finns alltid kvar.", "trim": "När bara några dagars historik sparas försvinner detaljerna sekund för sekund. Grafer, Energi och timvärden påverkas inte.", "protect": "”Rör aldrig” håller en entitet utanför alla förslag – bra när kod utanför Home Assistant (t.ex. AppDaemon) läser dess historik.", "rates": "Zigbee-enheter kan skicka mer sällan. Bara enheter med enbart sensorer sänks, och det som används går aldrig under Normal.", "validation": "Home Assistant sparar statistik för sensorer. När en sensor byter namn eller tas bort ligger den gamla statistiken kvar och kan rensas."},
  energyAllGood: "Allt är i ordning i Energi",
  snackUndo: "Ångra",
  vinfo: "Ofarligt: de är undantagna i recordern med flit. Home Assistant fortsätter varna så länge sensorn har en state class – det finns ingen gammal statistik kvar att ta bort.",
  keepRule: "Behåll så här – de behåller bara {k} dagar framöver (kontrolleras varje natt)",
  keptPill: "Behåller {k} dagar",
  unkeep: "Behåll allt igen",
  repackAfter: "Gör filen mindre när det är klart (komprimering)",
  recFreed: "≈ {n} frigjort i databasen",
  recRepacking: "filen görs mindre …",
  recSmaller: "filen är {n} mindre",
  recNoRoom: "för lite ledigt diskutrymme för att göra filen mindre",
  recByHand: "på MariaDB/PostgreSQL låser det databasen en stund och kräver lika mycket ledigt utrymme som den tar – starta det när det passar dig",
  repackNow: "Gör filen mindre",
  cleaningTitle: "Städning pågår · {p} %",
  cleaningText: "Recordern arbetar i bakgrunden – på en stor databas kan det ta en timme. Undvik att starta om Home Assistant under tiden (gör du det fortsätter den efteråt).",
  cleanDoneText: "Recordern tar nu bort det i bakgrunden. På en stor databas kan det ta en timme – följ det på Översikt. Startar Home Assistant om under tiden fortsätter den efteråt.",
  cleanWhat: "{t} entiteter behåller de senaste {k} dagarna, och {d} borttagna enheter rensas bort.",
  cleanWhatTrim: "{t} entiteter behåller de senaste {k} dagarna.",
  cleanWhatDeleted: "{d} borttagna enheter rensas bort.",
  safeTitle: "Därför är det säkert",
  safe1: "Ingen graf, energipanelen eller historikhjälpare använder dem",
  safe2: "Automationer och mallar använder bara det nuvarande värdet – det finns kvar",
  safe3: "Timvärden och statistik finns kvar, så långa grafer fungerar fortfarande",
  safe4: "{n} entiteter med ”Rör aldrig” lämnas ifred",
  seeWhat: "Se vad som rensas ({n})",
  whyGone: "Finns inte längre",
  whyUnused: "Används ingenstans",
  whyValue: "Bara det nuvarande värdet används: {list}",
  st2: {"history": "Historik används – behåll", "value": "Används – bara värdet", "value_busy": "Används – gammal historik kan tas bort", "protected": "Rör aldrig"},
  protectOn: "Rör aldrig",
  protectOff: "Tillåt igen",
  trimRow: "Rensa gammal historik",
  historyTag: "historik",
  unseen: "Databasdoktorn kan inte se filerna från {list}. Läser de historik, markera de entiteterna som ”Rör aldrig”.",
  outsideRead: "Läser också: {list}",
  stopDone: "{s} stoppade vid källan i Zigbee2MQTT",
  stopListed: "{l} lagda på listan ”Sluta spara”",
  recFilter: "Spara inte: {n} värden stoppade i Zigbee2MQTT",
  lower: "Sänk",
  busyOnly: "Sparar mycket",
  loweredOne: "{n} sparar mer sällan nu",
  vgroups: {"no_state": "{n} entiteter finns inte längre", "entity_no_longer_recorded": "{n} entiteter spelas inte längre in", "entity_not_recorded": "{n} entiteter spelas inte in", "state_class_removed": "{n} entiteter har inte längre en state class"},
  vexplain: {"no_state": "Gamla namn från enheter som bytt namn eller parats igen. Deras gamla statistik finns kvar i databasen.", "entity_no_longer_recorded": "De är undantagna i recordern (av dig eller en integration). Statistiken från tidigare finns kvar.", "entity_not_recorded": "De är undantagna i recordern. Statistiken från tidigare finns kvar.", "state_class_removed": "De ger inte längre statistik. Statistiken från tidigare finns kvar."},
  vclearAll: "Ta bort gammal statistik för alla {n}",
  vshow: "Visa dem",
  vnotEnergy: "Ingen av dem används i energipanelen.",
  vinEnergy: "{n} av dem används i energipanelen – behåll dem.",
  sizeUnknown: "Storleken kunde inte läsas från databasservern – resten fungerar likadant.",
  updated: "Uppdaterad {n}",
  agoNow: "nyss",
  agoMin: "för {n} min sedan",
  agoHour: "för {n} tim sedan",
  refreshing: "Uppdaterar …",
  backupWorking: "Gör en säkerhetskopia …",
  backupHint: "Home Assistants egen säkerhetskopia – det kan ta några minuter på en stor installation.",
  cleaning: "Städar …",
  provisional: "Första uppskattning från de första timmarna – den blir mer exakt efter ett par dagar.",
  title: "Databasdoktorn",
  tabs: { overview: "Översikt", energy: "Energi", data: "Data", settings: "Inställningar" },
  working: "Går igenom databasen …", workingHint: "En stor databas tar en minut.",
  fresh: "Kontrollera igen", perDay: "+{n} per dag", healthy: "Din databas är frisk.",
  growing: "Din databas växer {n} per dag.", diskFull: "Disken är full om ungefär {n}.",
  months: "{n} månader", years: "{n} år", days: "{n} dagar",
  groups: { sensors: "Sensorer", energy: "Energi", lights: "Ljus", signals: "Signaler", other: "Övrigt" },
  graphTitle: "Storlek över tid", graphNow: "Nu", graphAsIs: "Om du inte gör något", graphOptimised: "Efter Optimera",
  graphFew: "Grafen fylls i dag för dag.",
  ratesCard: "Spara mer sällan", ratesNone: "Inte inställt – allt sparas så ofta det kan.",
  ratesProfile: "Profil: {p}", ratesCustom: "Egna val", ratesSave: "Kan spara {n} per månad", change: "Ändra",
  suggestion: "Förslag", save: "Spara {n}",
  saveText: "{d} borttagna enheter har fortfarande historik, och {t} aktiva entiteter som inget använder behåller {k} dagar i stället för allt.",
  nothingToSave: "Inget att städa – välskött!", cleanup: "Städa", health: "Hälsokontroll",
  healthItems: {
    sd_card: "Databasen ligger på ett SD-kort. SD-kort slits av många skrivningar – överväg en SSD.",
    big: "Databasen är {size}. Det gör start och säkerhetskopiering av Home Assistant långsam.",
    keep_days: "Recordern sparar {days} dagars historik (purge_keep_days).",
    no_auto_purge: "Automatisk rensning (auto_purge) är av, så databasen bara växer.",
    no_auto_repack: "Automatisk komprimering är av, så filen krymper inte efter en rensning.",
    backup: "Senaste säkerhetskopia: {size} ({date}).",
  },
  energyErrors: "Fel i Energi", found: "{n} hittade", noErrors: "Inga felaktiga värden de senaste 120 dagarna.",
  fix: "Rätta", fill: "Fyll i",
  spike: "{v} {u} på en timme – normalt är {e}", negative: "{v} {u} – en timme kan inte vara negativ",
  gap: "Mätaren var borta i {m} timmar – {v} {u} kom på en gång",
  causeUnavailable: "Mätaren var otillgänglig strax innan – det ger ofta ett hopp.",
  causeZero: "Mätaren gick till 0 strax innan (t.ex. vid en omstart) och började om.",
  costNote: "Priset för samma timme rättas också.",
  energyIntro: "Varje timme sätts till det normala för mätaren, med Home Assistants egen ”Justera summa”. Det kan ångras.",
  fixN: "Rätta {n}", fixedN: "{n} timmar rättade",
  validation: "Statistikvarningar", validationNone: "Home Assistant har inga varningar om din statistik.",
  vtypes: {
    entity_no_longer_recorded: "Spelas inte längre in – gammal statistik finns kvar",
    entity_not_recorded: "Spelas inte in – gammal statistik finns kvar",
    no_state: "Entiteten finns inte längre – gammal statistik finns kvar",
    state_class_removed: "Har inte längre en state class – gammal statistik finns kvar",
    units_changed: "Enheten ändrades från {from} till {to}", mean_type_changed: "Typen av medelvärde har ändrats",
  },
  vfix: { clear: "Ta bort gammal statistik", convert: "Räkna om till {to}", open: "Öppna i Home Assistant" },
  clearWarn: "Borttagen statistik kan inte ångras.",
  unaccounted: "Förbrukning som ingen enhet förklarar",
  unaccountedText: "{p} av din förbrukning från nätet de senaste {d} dagarna kommer inte från någon enhet i Energi.",
  unaccountedOk: "Enheterna i Energi förklarar din förbrukning väl.",
  addMeters: "Energimätare du kan lägga till", add: "Lägg till {n}", addedN: "{n} tillagda i Energi",
  dataTitle: "Tar mest plats",
  filters: { all: "Alla", clean: "Kan städas", used: "Används", deleted: "Borttagna" }, search: "Sök",
  status: { clean: "Kan städas", busy: "Sparar mycket – kan sänkas", used: "Används – behåll", deleted: "Borttagen" },
  usedIn: "Används i", unused: "Används ingenstans", rows: "{n} rader · {d} per dag", nEntities: "{n} entiteter",
  signalsRow: "Signalstyrka", showMore: "Visa fler", remove: "Ta bort", stopSaving: "Spara inte",
  stopAdded: "Lagt till i ”Sluta spara”",
  ratesTitle: "Spara mer sällan",
  ratesIntro: "Zigbee2MQTT-enheter med bara sensorer kan skicka mer sällan. Ljus, uttag, knappar, rörelse- och dörrsensorer sänks aldrig, och det en automation eller graf använder går aldrig under Normal.",
  profile: "Profil för hela huset", profiles: { sparse: "Sparsam", balanced: "Balanserad", detailed: "Detaljerad" },
  rgroups: { climate: "Temperatur och klimat", meters: "Energimätare", sensors: "Andra sensorer" },
  levels: { often: "Ofta", normal: "Normal", rare: "Sällan", mixed: "Blandat", group: "Som gruppen", never: "Rör aldrig" },
  levelHelp: { often: "varje ändring", normal: "högst var 30:e sek.", rare: "högst var 5:e min.", mixed: "enheterna skiljer sig" },
  nDevices: "{n} enheter", perMonth: "−{n} per månad", devicesShow: "Varje enhet",
  signals: "Signalstyrka (linkquality)", signalsText: "{n} av dem används ingenstans och kan stängas av.", on: "På", off: "Av",
  noZ2m: "Inga Zigbee2MQTT-sensorer hittades. Andra enheter kan inte sänkas härifrån – använd ”Spara inte” på fliken Data.",
  applyRates: "Spara", ratesDone: "{d} enheter och {s} signaler ändrade",
  whyNot: "Varför inte dessa?", reasons: { instant: "Har {d} – måste reagera direkt", not_z2m: "Inte Zigbee2MQTT ({d})" },
  retention: "Hur länge detaljer sparas",
  retentionIntro: "Grafer och timvärden finns alltid kvar. Bara detaljerna sekund för sekund tas bort varje natt. Entiteter som en graf eller historikhjälpare använder rörs aldrig.",
  keepAll: "Allt", keepDays: "{n} dagar", autoNew: "Nya enheter får automatiskt samma",
  notifyEnergy: "Meddela mig om nya fel i Energi", weekly: "Veckorapport (måndagar)", notifications: "Meddelanden",
  stopList: "Sluta spara",
  stopListIntro: "Databasdoktorn ändrar aldrig din YAML. Lägg själv in dessa rader i configuration.yaml och starta om:",
  stopListEmpty: "Inget ännu. Tryck ”Spara inte” på fliken Data.", copy: "Kopiera", copied: "Kopierat",
  aiTitle: "AI", aiHint: "Välj en AI under Inställningar → Enheter och tjänster → Database Doctor → Konfigurera.",
  explain: "Förklara min databas", explaining: "AI:n tänker …",
  cleanTitle: "Städa", cleanIntro: "Detta tas bort med recorderns egen rensning:",
  cleanDeleted: "All historik från {n} borttagna enheter", cleanTrim: "Historik äldre än {k} dagar från {n} aktiva entiteter som inget använder",
  cleanWarn: "Borttagen data kan inte ångras.", backupFirst: "Gör en säkerhetskopia först (Home Assistants egen)",
  makeBackup: "Gör en säkerhetskopia", cleanDo: "Städa · spara {n}", cleanDone: "Städat",
  recent: "Senaste", recEnergy: "{n} timmar rättade i Energi", recClean: "Historik borttagen för {n} entiteter",
  recSaved: "databasen är {n} mindre sedan dess", recRates: "Spara mer sällan: {n} ändringar", recDevices: "{n} mätare tillagda i Energi", recStats: "Statistikvarningar åtgärdade: {n}",
  undo: "Ångra", undone: "Ångrat", back: "Tillbaka", home: "Klar", error: "Något gick fel: {e}", saved: "Sparat",
};

const NL = {
  backupNone: "Er kon geen back-up worden gemaakt, dus er is niets opgeruimd. Probeer opnieuw of ruim op zonder back-up.",
  cleanRefused: "Opgeruimd – {n} zijn overgeslagen: ze zijn terug, worden nu gebruikt of zijn gemarkeerd als Nooit aanraken",
  backupNoDb: "Je automatische back-ups bevatten de database niet, dus een back-up nu kan de geschiedenis niet terugbrengen. Zet de database aan onder Instellingen → Systeem → Back-ups, of ruim op zonder back-up.",
  score: "Gezondheid",
  grades: {"great": "Heel goed", "good": "Goed", "fair": "Kan beter", "poor": "Heeft hulp nodig"},
  scoreOf: "{n} van 100",
  todo: "Dit kun je doen",
  actEnergy: "{n} foute waarden in Energie herstellen",
  actClean: "Opruimen en {n} besparen",
  actRates: "Minder vaak opslaan – {n} per maand besparen",
  actValidation: "Oude statistiek opruimen",
  actHealth: "Bekijk de gezondheidscheck",
  allGood: "Alles ziet er goed uit",
  allGoodText: "Geen foute waarden in Energie en niets op te ruimen. Kijk over een week nog eens.",
  statSize: "Grootte",
  statGrowth: "Groeit per dag",
  statDisk: "Schijf vol over",
  statNever: "niet snel",
  w1t: "Welkom bij Databasedokter",
  w1: "Hij vindt foute waarden in het energiedashboard en laat zien wat je database vult – en hoe je hem klein houdt.",
  w2t: "Altijd veilig",
  w2: "Hij gebruikt alleen de eigen functies van Home Assistant, en wat gebruikt wordt, blijft onaangeroerd.",
  w3t: "Het kan ongedaan",
  w3: "Herstel en instellingen kunnen ongedaan worden gemaakt, en voor het opruimen kan hij een back-up maken.",
  next: "Volgende",
  start: "Aan de slag",
  skip: "Overslaan",
  help: {"history": "Geschiedenis is elke waarde die Home Assistant opslaat, bijv. elke 10 seconden. Statistiek zijn uurgemiddelden voor lange grafieken – die blijven altijd.", "trim": "Als maar een paar dagen geschiedenis worden bewaard, verdwijnen de details per seconde. Grafieken, Energie en uurwaarden blijven.", "protect": "‘Nooit aanraken’ houdt een entiteit buiten alle voorstellen – handig als code buiten Home Assistant (bijv. AppDaemon) haar geschiedenis leest.", "rates": "Zigbee-apparaten kunnen minder vaak sturen. Alleen apparaten met alleen sensoren worden vertraagd, en wat gebruikt wordt gaat nooit onder Normaal.", "validation": "Home Assistant bewaart statistiek voor sensoren. Wordt een sensor hernoemd of verwijderd, dan blijft de oude statistiek achter en kan worden gewist."},
  energyAllGood: "Alles is in orde in Energie",
  snackUndo: "Ongedaan maken",
  vinfo: "Onschuldig: ze zijn bewust uitgesloten in de recorder. Home Assistant blijft waarschuwen zolang de sensor een state class heeft – er is geen oude statistiek meer om te verwijderen.",
  keepRule: "Zo houden – ze bewaren voortaan alleen {k} dagen (elke nacht gecontroleerd)",
  keptPill: "Bewaart {k} dagen",
  unkeep: "Weer alles bewaren",
  repackAfter: "Bestand daarna kleiner maken (comprimeren)",
  recFreed: "≈ {n} vrijgemaakt in de database",
  recRepacking: "het bestand wordt kleiner gemaakt …",
  recSmaller: "het bestand is {n} kleiner",
  recNoRoom: "te weinig vrije schijfruimte om het bestand kleiner te maken",
  recByHand: "bij MariaDB/PostgreSQL vergrendelt verkleinen de database een tijdje en is er evenveel vrije ruimte nodig als hij groot is – start het wanneer het jou uitkomt",
  repackNow: "Bestand kleiner maken",
  cleaningTitle: "Opruimen bezig · {p} %",
  cleaningText: "De recorder werkt op de achtergrond – bij een grote database kan dat een uur duren. Herstart Home Assistant liever niet ondertussen (doe je dat, dan gaat het daarna verder).",
  cleanDoneText: "De recorder verwijdert het nu op de achtergrond. Bij een grote database kan dat een uur duren – volg het op Overzicht. Herstart Home Assistant ondertussen, dan gaat het daarna verder.",
  cleanWhat: "{t} entiteiten houden de laatste {k} dagen, en {d} verwijderde apparaten worden opgeruimd.",
  cleanWhatTrim: "{t} entiteiten houden de laatste {k} dagen.",
  cleanWhatDeleted: "{d} verwijderde apparaten worden opgeruimd.",
  safeTitle: "Waarom het veilig is",
  safe1: "Geen grafiek, energiedashboard of geschiedenishelper gebruikt ze",
  safe2: "Automatiseringen en templates gebruiken alleen de huidige waarde – die blijft",
  safe3: "Uurwaarden en statistiek blijven, dus lange grafieken werken nog",
  safe4: "{n} entiteiten met ‘Nooit aanraken’ blijven ongemoeid",
  seeWhat: "Bekijk wat wordt opgeruimd ({n})",
  whyGone: "Bestaat niet meer",
  whyUnused: "Nergens gebruikt",
  whyValue: "Alleen de huidige waarde wordt gebruikt: {list}",
  st2: {"history": "Geschiedenis gebruikt – behouden", "value": "Gebruikt – alleen de waarde", "value_busy": "Gebruikt – oude geschiedenis kan weg", "protected": "Nooit aanraken"},
  protectOn: "Nooit aanraken",
  protectOff: "Weer toestaan",
  trimRow: "Oude geschiedenis wissen",
  historyTag: "geschiedenis",
  unseen: "Databasedokter kan de bestanden van {list} niet zien. Lezen ze geschiedenis, markeer die entiteiten dan als ‘Nooit aanraken’.",
  outsideRead: "Leest ook: {list}",
  stopDone: "{s} gestopt bij de bron in Zigbee2MQTT",
  stopListed: "{l} op de lijst ‘Stoppen met opslaan’ gezet",
  recFilter: "Niet opslaan: {n} waarden gestopt in Zigbee2MQTT",
  lower: "Verlagen",
  busyOnly: "Slaat veel op",
  loweredOne: "{n} slaat nu minder vaak op",
  vgroups: {"no_state": "{n} entiteiten bestaan niet meer", "entity_no_longer_recorded": "{n} entiteiten worden niet meer opgenomen", "entity_not_recorded": "{n} entiteiten worden niet opgenomen", "state_class_removed": "{n} entiteiten hebben geen state class meer"},
  vexplain: {"no_state": "Oude namen van apparaten die hernoemd of opnieuw gekoppeld zijn. Hun oude statistiek staat nog in de database.", "entity_no_longer_recorded": "Ze zijn uitgesloten in de recorder (door jou of een integratie). De statistiek van eerder is er nog.", "entity_not_recorded": "Ze zijn uitgesloten in de recorder. De statistiek van eerder is er nog.", "state_class_removed": "Ze geven geen statistiek meer. De statistiek van eerder is er nog."},
  vclearAll: "Oude statistiek voor alle {n} verwijderen",
  vshow: "Toon ze",
  vnotEnergy: "Geen ervan wordt gebruikt in het energiedashboard.",
  vinEnergy: "{n} ervan worden gebruikt in het energiedashboard – houd die.",
  sizeUnknown: "De grootte kon niet van de databaseserver worden gelezen – de rest werkt hetzelfde.",
  updated: "Bijgewerkt {n}",
  agoNow: "zojuist",
  agoMin: "{n} min geleden",
  agoHour: "{n} uur geleden",
  refreshing: "Bijwerken …",
  backupWorking: "Back-up maken …",
  backupHint: "Home Assistants eigen back-up – dat kan op een grote installatie een paar minuten duren.",
  cleaning: "Opruimen …",
  provisional: "Eerste schatting uit de eerste uren – na een paar dagen wordt die nauwkeuriger.",
  title: "Databasedokter",
  tabs: { overview: "Overzicht", energy: "Energie", data: "Data", settings: "Instellingen" },
  working: "De database wordt doorgekeken …", workingHint: "Een grote database duurt een minuut.",
  fresh: "Opnieuw controleren", perDay: "+{n} per dag", healthy: "Je database is gezond.",
  growing: "Je database groeit {n} per dag.", diskFull: "De schijf is over ongeveer {n} vol.",
  months: "{n} maanden", years: "{n} jaar", days: "{n} dagen",
  groups: { sensors: "Sensoren", energy: "Energie", lights: "Lampen", signals: "Signalen", other: "Overig" },
  graphTitle: "Grootte door de tijd", graphNow: "Nu", graphAsIs: "Als je niets doet", graphOptimised: "Na Optimaliseren",
  graphFew: "De grafiek vult zich dag na dag.",
  ratesCard: "Minder vaak opslaan", ratesNone: "Niet ingesteld – alles slaat zo vaak op als het kan.",
  ratesProfile: "Profiel: {p}", ratesCustom: "Eigen keuzes", ratesSave: "Kan {n} per maand besparen", change: "Wijzigen",
  suggestion: "Voorstel", save: "Bespaar {n}",
  saveText: "{d} verwijderde apparaten hebben nog geschiedenis, en {t} drukke entiteiten die niets gebruikt houden {k} dagen in plaats van alles.",
  nothingToSave: "Niets op te ruimen – goed bijgehouden!", cleanup: "Opruimen", health: "Gezondheidscheck",
  healthItems: {
    sd_card: "De database staat op een SD-kaart. SD-kaarten slijten door veel schrijven – overweeg een SSD.",
    big: "De database is {size}. Dat maakt opstarten en back-uppen van Home Assistant traag.",
    keep_days: "De recorder bewaart {days} dagen geschiedenis (purge_keep_days).",
    no_auto_purge: "Automatisch opschonen (auto_purge) staat uit, dus de database groeit alleen.",
    no_auto_repack: "Automatisch comprimeren staat uit, dus het bestand krimpt niet na opruimen.",
    backup: "Laatste back-up: {size} ({date}).",
  },
  energyErrors: "Foute waarden in Energie", found: "{n} gevonden", noErrors: "Geen foute waarden in de laatste 120 dagen.",
  fix: "Herstellen", fill: "Aanvullen",
  spike: "{v} {u} in één uur – normaal is {e}", negative: "{v} {u} – een uur kan niet negatief zijn",
  gap: "De meter was {m} uur weg – {v} {u} kwam in één keer",
  causeUnavailable: "De meter was vlak ervoor niet beschikbaar – dat geeft vaak een sprong.",
  causeZero: "De meter ging vlak ervoor naar 0 (bijv. bij een herstart) en begon opnieuw.",
  costNote: "De prijs van hetzelfde uur wordt meteen hersteld.",
  energyIntro: "Elk uur wordt op het normale niveau van die meter gezet, met Home Assistants eigen ‘Som aanpassen’. Het kan ongedaan worden gemaakt.",
  fixN: "{n} herstellen", fixedN: "{n} uur hersteld",
  validation: "Statistiekwaarschuwingen", validationNone: "Home Assistant heeft geen waarschuwingen over je statistiek.",
  vtypes: {
    entity_no_longer_recorded: "Wordt niet meer opgenomen – oude statistiek is over",
    entity_not_recorded: "Wordt niet opgenomen – oude statistiek is over",
    no_state: "De entiteit is weg – oude statistiek is over",
    state_class_removed: "Heeft geen state class meer – oude statistiek is over",
    units_changed: "De eenheid veranderde van {from} naar {to}", mean_type_changed: "Het soort gemiddelde is veranderd",
  },
  vfix: { clear: "Oude statistiek verwijderen", convert: "Omrekenen naar {to}", open: "Openen in Home Assistant" },
  clearWarn: "Verwijderen van statistiek kan niet ongedaan worden gemaakt.",
  unaccounted: "Verbruik dat geen apparaat verklaart",
  unaccountedText: "{p} van je verbruik van het net de laatste {d} dagen komt niet van een apparaat in Energie.",
  unaccountedOk: "De apparaten in Energie verklaren je verbruik goed.",
  addMeters: "Energiemeters die je kunt toevoegen", add: "{n} toevoegen", addedN: "{n} toegevoegd aan Energie",
  dataTitle: "Neemt het meeste ruimte in",
  filters: { all: "Alle", clean: "Op te ruimen", used: "Gebruikt", deleted: "Verwijderd" }, search: "Zoeken",
  status: { clean: "Op te ruimen", busy: "Slaat veel op – kan omlaag", used: "Gebruikt – behouden", deleted: "Verwijderd" },
  usedIn: "Gebruikt in", unused: "Nergens gebruikt", rows: "{n} rijen · {d} per dag", nEntities: "{n} entiteiten",
  signalsRow: "Signaalsterkte", showMore: "Meer tonen", remove: "Verwijderen", stopSaving: "Niet opslaan",
  stopAdded: "Toegevoegd aan ‘Stoppen met opslaan’",
  ratesTitle: "Minder vaak opslaan",
  ratesIntro: "Zigbee2MQTT-apparaten met alleen sensoren kunnen minder vaak sturen. Lampen, stekkers, knoppen, bewegings- en deursensoren worden nooit vertraagd, en wat een automatisering of grafiek gebruikt gaat nooit onder Normaal.",
  profile: "Profiel voor het hele huis", profiles: { sparse: "Zuinig", balanced: "Gebalanceerd", detailed: "Gedetailleerd" },
  rgroups: { climate: "Temperatuur en klimaat", meters: "Energiemeters", sensors: "Andere sensoren" },
  levels: { often: "Vaak", normal: "Normaal", rare: "Zelden", mixed: "Gemengd", group: "Zoals de groep", never: "Nooit aanraken" },
  levelHelp: { often: "elke wijziging", normal: "hoogstens elke 30 s", rare: "hoogstens elke 5 min", mixed: "apparaten verschillen" },
  nDevices: "{n} apparaten", perMonth: "−{n} per maand", devicesShow: "Elk apparaat",
  signals: "Signaalsterkte (linkquality)", signalsText: "{n} ervan worden nergens gebruikt en kunnen uit.", on: "Aan", off: "Uit",
  noZ2m: "Geen Zigbee2MQTT-sensoren gevonden. Andere apparaten kunnen hier niet worden vertraagd – gebruik ‘Niet opslaan’ op het tabblad Data.",
  applyRates: "Opslaan", ratesDone: "{d} apparaten en {s} signalen gewijzigd",
  whyNot: "Waarom niet deze?", reasons: { instant: "Heeft {d} – moet direct reageren", not_z2m: "Geen Zigbee2MQTT ({d})" },
  retention: "Hoe lang details bewaard blijven",
  retentionIntro: "Grafieken en uurwaarden blijven altijd. Alleen de details per seconde worden elke nacht verwijderd. Entiteiten die een grafiek of geschiedenishelper gebruikt worden nooit aangeraakt.",
  keepAll: "Alles", keepDays: "{n} dagen", autoNew: "Nieuwe apparaten krijgen automatisch hetzelfde",
  notifyEnergy: "Meld nieuwe foute waarden in Energie", weekly: "Weekrapport (maandag)", notifications: "Meldingen",
  stopList: "Stoppen met opslaan",
  stopListIntro: "Databasedokter verandert nooit je YAML. Zet deze regels zelf in configuration.yaml en herstart:",
  stopListEmpty: "Nog niets. Tik op ‘Niet opslaan’ op het tabblad Data.", copy: "Kopiëren", copied: "Gekopieerd",
  aiTitle: "AI", aiHint: "Kies een AI onder Instellingen → Apparaten en diensten → Database Doctor → Configureren.",
  explain: "Leg mijn database uit", explaining: "De AI denkt na …",
  cleanTitle: "Opruimen", cleanIntro: "Dit wordt verwijderd met de eigen opschoning van de recorder:",
  cleanDeleted: "Alle geschiedenis van {n} verwijderde apparaten", cleanTrim: "Geschiedenis ouder dan {k} dagen van {n} drukke entiteiten die niets gebruikt",
  cleanWarn: "Verwijderde data kan niet worden teruggezet.", backupFirst: "Eerst een back-up maken (Home Assistants eigen back-up)",
  makeBackup: "Back-up maken", cleanDo: "Opruimen · bespaar {n}", cleanDone: "Opgeruimd",
  recent: "Recent", recEnergy: "{n} uur hersteld in Energie", recClean: "Geschiedenis verwijderd voor {n} entiteiten",
  recSaved: "de database is sindsdien {n} kleiner", recRates: "Minder vaak opslaan: {n} wijzigingen", recDevices: "{n} meters toegevoegd aan Energie", recStats: "Statistiekwaarschuwingen opgelost: {n}",
  undo: "Ongedaan maken", undone: "Ongedaan gemaakt", back: "Terug", home: "Klaar", error: "Er ging iets mis: {e}", saved: "Opgeslagen",
};

const FR = {
  backupNone: "Aucune sauvegarde n'a pu être faite, donc rien n'a été nettoyé. Réessayez ou nettoyez sans sauvegarde.",
  cleanRefused: "Nettoyé – {n} ont été laissés : ils sont revenus, sont utilisés maintenant ou marqués Ne jamais toucher",
  backupNoDb: "Vos sauvegardes automatiques n'incluent pas la base de données : une sauvegarde maintenant ne pourrait pas restaurer l'historique. Activez la base de données sous Paramètres → Système → Sauvegardes, ou nettoyez sans sauvegarde.",
  score: "Santé",
  grades: {"great": "Très bien", "good": "Bien", "fair": "Pourrait être mieux", "poor": "A besoin d'aide"},
  scoreOf: "{n} sur 100",
  todo: "Ce que vous pouvez faire",
  actEnergy: "Corriger {n} valeurs fausses dans Énergie",
  actClean: "Nettoyer et gagner {n}",
  actRates: "Enregistrer moins souvent – gagner {n} par mois",
  actValidation: "Effacer les anciennes statistiques",
  actHealth: "Voir le bilan de santé",
  allGood: "Tout va bien",
  allGoodText: "Aucune valeur fausse dans Énergie et rien à nettoyer. Revenez dans une semaine.",
  statSize: "Taille",
  statGrowth: "Croît par jour",
  statDisk: "Disque plein dans",
  statNever: "pas de sitôt",
  w1t: "Bienvenue dans Database Doctor",
  w1: "Il trouve les valeurs fausses dans le tableau de bord Énergie et montre ce qui remplit votre base de données – et comment la garder petite.",
  w2t: "Toujours sûr",
  w2: "Il n'utilise que les fonctions de Home Assistant, et ne touche jamais à ce qui est utilisé.",
  w3t: "Tout peut être annulé",
  w3: "Les corrections et les réglages peuvent être annulés, et avant un nettoyage il peut faire une sauvegarde.",
  next: "Suivant",
  start: "Commencer",
  skip: "Passer",
  help: {"history": "L'historique, c'est chaque valeur que Home Assistant enregistre, par exemple toutes les 10 secondes. Les statistiques sont des moyennes horaires utilisées par les longs graphiques – elles restent toujours.", "trim": "Ne garder que quelques jours d'historique enlève le détail seconde par seconde. Les graphiques, Énergie et les statistiques horaires ne sont pas touchés.", "protect": "« Ne jamais toucher » exclut une entité de toutes les suggestions – utile quand du code hors de Home Assistant (comme AppDaemon) lit son historique.", "rates": "Les appareils Zigbee peuvent envoyer moins souvent. Seuls les appareils qui n'ont que des capteurs sont ralentis, et ce qui est utilisé ne descend jamais sous Normal.", "validation": "Home Assistant garde des statistiques pour les capteurs. Quand un capteur est renommé ou supprimé, ses anciennes statistiques restent et peuvent être effacées."},
  energyAllGood: "Tout est en ordre dans Énergie",
  snackUndo: "Annuler",
  vinfo: "Sans danger : leur historique est désactivé exprès. Home Assistant avertit tant que le capteur crée des statistiques – il ne reste pas d'anciennes statistiques à supprimer.",
  keepRule: "Garder ainsi – elles ne gardent que {k} jours à partir de maintenant (vérifié chaque nuit)",
  keptPill: "Garde {k} jours",
  unkeep: "Tout garder à nouveau",
  repackAfter: "Réduire le fichier une fois terminé",
  recFreed: "≈ {n} libérés dans la base de données",
  recRepacking: "le fichier est en cours de réduction …",
  recSmaller: "le fichier est plus petit de {n}",
  recNoRoom: "trop peu d'espace disque libre pour réduire le fichier",
  recByHand: "sur MariaDB/PostgreSQL, la réduction bloque la base de données un moment et demande autant d'espace libre que sa taille – lancez-la quand cela vous convient",
  repackNow: "Réduire le fichier",
  cleaningTitle: "Nettoyage · {p} %",
  cleaningText: "Home Assistant travaille en arrière-plan – sur une grosse base de données cela peut prendre une heure. Évitez de redémarrer Home Assistant pendant ce temps (sinon il reprend ensuite).",
  cleanDoneText: "Home Assistant le supprime maintenant en arrière-plan. Sur une grosse base de données cela peut prendre une heure – suivez-le dans Aperçu. Si Home Assistant redémarre entre-temps, il reprend ensuite.",
  cleanWhat: "{t} entités gardent les {k} derniers jours, et {d} appareils supprimés sont nettoyés.",
  cleanWhatTrim: "{t} entités gardent les {k} derniers jours.",
  cleanWhatDeleted: "{d} appareils supprimés sont nettoyés.",
  safeTitle: "Pourquoi c'est sûr",
  safe1: "Aucun graphique, ni le tableau de bord Énergie, ni un assistant d'historique ne les utilise",
  safe2: "Les automatisations et les modèles n'utilisent que la valeur actuelle – elle reste",
  safe3: "Les statistiques horaires restent, donc les longs graphiques fonctionnent toujours",
  safe4: "{n} entités marquées « Ne jamais toucher » sont laissées tranquilles",
  seeWhat: "Voir ce qui est nettoyé ({n})",
  whyGone: "N'existe plus",
  whyUnused: "Utilisée nulle part",
  whyValue: "Seule sa valeur actuelle est utilisée : {list}",
  st2: {"history": "Historique utilisé – garder", "value": "Utilisée – seulement sa valeur", "value_busy": "Utilisée – l'ancien historique peut partir", "protected": "Ne jamais toucher"},
  protectOn: "Ne jamais toucher",
  protectOff: "Autoriser à nouveau",
  trimRow: "Effacer l'ancien historique",
  historyTag: "historique",
  unseen: "Database Doctor ne voit pas les fichiers de {list}. S'ils lisent l'historique, marquez ces entités « Ne jamais toucher ».",
  outsideRead: "Lit aussi : {list}",
  stopDone: "{s} arrêtées à la source dans Zigbee2MQTT",
  stopListed: "{l} ajoutées à la liste « Ne plus enregistrer »",
  recFilter: "Ne plus enregistrer : {n} valeurs arrêtées dans Zigbee2MQTT",
  lower: "Réduire",
  busyOnly: "Enregistre beaucoup",
  loweredOne: "{n} enregistre moins souvent maintenant",
  vgroups: {"no_state": "{n} entités n'existent plus", "entity_no_longer_recorded": "{n} entités ne sont plus enregistrées", "entity_not_recorded": "{n} entités ne sont pas enregistrées", "state_class_removed": "{n} entités n'ont plus de classe d'état"},
  vexplain: {"no_state": "Anciens noms d'appareils renommés ou appairés à nouveau. Leurs anciennes statistiques sont encore dans la base de données.", "entity_no_longer_recorded": "Elles sont exclues de l'enregistreur (par vous ou une intégration). Les statistiques d'avant sont toujours là.", "entity_not_recorded": "Elles sont exclues de l'enregistreur. Les statistiques d'avant sont toujours là.", "state_class_removed": "Elles ne donnent plus de statistiques. Les statistiques d'avant sont toujours là."},
  vclearAll: "Supprimer les anciennes statistiques des {n}",
  vshow: "Les afficher",
  vnotEnergy: "Aucune n'est utilisée dans le tableau de bord Énergie.",
  vinEnergy: "{n} d'entre elles sont utilisées dans le tableau de bord Énergie – gardez-les.",
  sizeUnknown: "La taille n'a pas pu être lue sur le serveur de base de données – le reste fonctionne de la même façon.",
  updated: "Mis à jour {n}",
  agoNow: "à l'instant",
  agoMin: "il y a {n} min",
  agoHour: "il y a {n} h",
  refreshing: "Mise à jour …",
  backupWorking: "Sauvegarde en cours …",
  backupHint: "La sauvegarde de Home Assistant – cela peut prendre quelques minutes sur une grosse installation.",
  cleaning: "Nettoyage …",
  provisional: "Première estimation sur les premières heures – elle devient plus précise après quelques jours.",
  title: "Database Doctor",
  tabs: { overview: "Aperçu", energy: "Énergie", data: "Données", settings: "Réglages" },
  working: "Analyse de la base de données …",
  workingHint: "Une grosse base de données prend une minute.",
  fresh: "Vérifier à nouveau",
  perDay: "+{n} par jour",
  healthy: "Votre base de données est en bonne santé.",
  growing: "Votre base de données grossit de {n} par jour.",
  diskFull: "Le disque sera plein dans environ {n}.",
  months: "{n} mois", years: "{n} ans", days: "{n} jours",
  groups: { sensors: "Capteurs", energy: "Énergie", lights: "Lumières", signals: "Signaux", other: "Autres" },
  graphTitle: "Taille dans le temps",
  graphNow: "Maintenant", graphAsIs: "Si vous ne faites rien", graphOptimised: "Après optimisation",
  graphFew: "Le graphique se remplit jour après jour.",
  ratesCard: "Enregistrer moins souvent",
  ratesNone: "Non configuré – tout s'enregistre aussi souvent que possible.",
  ratesProfile: "Profil : {p}",
  ratesCustom: "Vos propres choix",
  ratesSave: "Peut gagner {n} par mois",
  change: "Modifier",
  suggestion: "Suggestion",
  save: "Gagner {n}",
  saveText: "{d} appareils supprimés ont encore de l'historique, et {t} entités actives que rien n'utilise gardent {k} jours au lieu de tout.",
  nothingToSave: "Rien à nettoyer – bien entretenu !",
  cleanup: "Nettoyer",
  health: "Bilan de santé",
  healthItems: {
    sd_card: "La base de données est sur une carte SD. Les cartes SD s'usent avec beaucoup d'écritures – pensez à un SSD.",
    big: "La base de données fait {size}. Cela ralentit le démarrage et la sauvegarde de Home Assistant.",
    keep_days: "L'enregistreur garde {days} jours d'historique (purge_keep_days).",
    no_auto_purge: "Le nettoyage automatique (auto_purge) est désactivé, donc la base de données ne fait que grossir.",
    no_auto_repack: "Le repack automatique est désactivé, donc le fichier ne rétrécit pas après un nettoyage.",
    backup: "Dernière sauvegarde : {size} ({date}).",
  },
  energyErrors: "Valeurs fausses dans Énergie",
  found: "{n} trouvées",
  noErrors: "Aucune valeur fausse sur les 120 derniers jours.",
  fix: "Corriger", fill: "Remplir",
  spike: "{v} {u} en une heure – la normale est {e}",
  negative: "{v} {u} – une heure ne peut pas être négative",
  gap: "Le compteur était absent pendant {m} heures – {v} {u} sont arrivés d'un coup",
  causeUnavailable: "Le compteur était indisponible juste avant – cela donne souvent un saut.",
  causeZero: "Le compteur est passé à 0 juste avant (par exemple lors d'un redémarrage) et a recommencé.",
  costNote: "Son prix pour la même heure est corrigé avec.",
  energyIntro: "Chaque heure est ramenée à ce qui est normal pour ce compteur, avec la fonction « Ajuster la somme » de Home Assistant. Cela peut être annulé.",
  fixN: "Corriger {n}",
  fixedN: "{n} heures corrigées",
  validation: "Avertissements sur les statistiques",
  validationNone: "Home Assistant n'a aucun avertissement sur vos statistiques.",
  vtypes: {
    entity_no_longer_recorded: "N'est plus enregistrée – d'anciennes statistiques restent",
    entity_not_recorded: "N'est pas enregistrée – d'anciennes statistiques restent",
    no_state: "L'entité a disparu – d'anciennes statistiques restent",
    state_class_removed: "Ne crée plus de statistiques – d'anciennes statistiques restent",
    units_changed: "L'unité est passée de {from} à {to}",
    mean_type_changed: "Le type de moyenne a changé",
  },
  vfix: { clear: "Supprimer les anciennes statistiques", convert: "Convertir en {to}", open: "Ouvrir dans Home Assistant" },
  clearWarn: "La suppression des statistiques ne peut pas être annulée.",
  unaccounted: "Consommation qu'aucun appareil n'explique",
  unaccountedText: "{p} de votre consommation réseau des {d} derniers jours ne vient d'aucun appareil dans Énergie.",
  unaccountedOk: "Les appareils dans Énergie expliquent bien votre consommation réseau.",
  addMeters: "Compteurs d'énergie que vous pouvez ajouter",
  add: "Ajouter {n}",
  addedN: "{n} ajoutés à Énergie",
  dataTitle: "Ce qui prend le plus de place",
  filters: { all: "Tout", clean: "Peut être nettoyé", used: "Utilisé", deleted: "Supprimé" },
  search: "Rechercher",
  status: { clean: "Peut être nettoyé", busy: "Enregistre beaucoup – peut être réduit", used: "Utilisé – garder", deleted: "Supprimé" },
  usedIn: "Utilisé dans",
  unused: "Utilisé nulle part",
  rows: "{n} lignes · {d} par jour",
  nEntities: "{n} entités",
  signalsRow: "Force du signal",
  showMore: "Afficher plus",
  remove: "Retirer",
  stopSaving: "Ne plus enregistrer",
  stopAdded: "Ajouté à « Ne plus enregistrer »",
  ratesTitle: "Enregistrer moins souvent",
  ratesIntro: "Les appareils Zigbee2MQTT qui n'ont que des capteurs peuvent envoyer moins souvent. Les lumières, prises, boutons, capteurs de mouvement et de porte ne sont jamais ralentis, et ce qu'une automatisation ou un graphique utilise ne descend jamais sous Normal.",
  profile: "Profil pour toute la maison",
  profiles: { sparse: "Économe", balanced: "Équilibré", detailed: "Détaillé" },
  rgroups: { climate: "Température et climat", meters: "Compteurs d'énergie", sensors: "Autres capteurs" },
  levels: { often: "Souvent", normal: "Normal", rare: "Rarement", mixed: "Mixte", group: "Comme le groupe", never: "Ne jamais toucher" },
  levelHelp: { often: "à chaque changement", normal: "au plus toutes les 30 s", rare: "au plus toutes les 5 min", mixed: "les appareils diffèrent" },
  nDevices: "{n} appareils",
  perMonth: "−{n} par mois",
  devicesShow: "Chaque appareil",
  signals: "Force du signal (linkquality)",
  signalsText: "{n} d'entre eux ne sont utilisés nulle part et peuvent être désactivés.",
  on: "Activé", off: "Désactivé",
  noZ2m: "Aucun appareil capteur Zigbee2MQTT trouvé. Les autres appareils ne peuvent pas être ralentis d'ici – utilisez « Ne plus enregistrer » dans l'onglet Données.",
  applyRates: "Enregistrer",
  ratesDone: "{d} appareils et {s} signaux modifiés",
  whyNot: "Pourquoi pas ceux-ci ?",
  reasons: { instant: "A {d} – doit réagir tout de suite", not_z2m: "Pas Zigbee2MQTT ({d})" },
  retention: "Durée de conservation des détails",
  retentionIntro: "Les graphiques et les statistiques horaires restent toujours. Seul le détail seconde par seconde est supprimé chaque nuit. Les entités utilisées par un graphique ou un assistant d'historique ne sont jamais touchées.",
  keepAll: "Tout",
  keepDays: "{n} jours",
  autoNew: "Les nouveaux appareils reçoivent la même chose automatiquement",
  notifyEnergy: "Me prévenir des nouvelles valeurs fausses dans Énergie",
  weekly: "Rapport hebdomadaire (le lundi)",
  notifications: "Notifications",
  stopList: "Ne plus enregistrer",
  stopListIntro: "Database Doctor ne modifie jamais votre YAML. Ajoutez vous-même ces lignes à configuration.yaml et redémarrez :",
  stopListEmpty: "Rien pour l'instant. Touchez « Ne plus enregistrer » dans l'onglet Données.",
  copy: "Copier", copied: "Copié",
  aiTitle: "IA",
  aiHint: "Choisissez une IA dans Paramètres → Appareils et services → Database Doctor → Configurer pour qu'elle vous explique votre base de données.",
  explain: "Expliquer ma base de données",
  explaining: "L'IA réfléchit …",
  cleanTitle: "Nettoyer",
  cleanIntro: "Ceci est supprimé avec le nettoyage de Home Assistant :",
  cleanDeleted: "Tout l'historique de {n} appareils supprimés",
  cleanTrim: "L'historique de plus de {k} jours de {n} entités actives que rien n'utilise",
  cleanWarn: "Les données supprimées ne peuvent pas être récupérées.",
  backupFirst: "Faire d'abord une sauvegarde (sauvegarde de Home Assistant)",
  makeBackup: "Faire une sauvegarde",
  cleanDo: "Nettoyer · gagner {n}",
  cleanDone: "Nettoyé",
  recent: "Récemment",
  recEnergy: "{n} heures corrigées dans Énergie",
  recClean: "Historique supprimé pour {n} entités",
  recSaved: "la base de données est plus petite de {n} depuis",
  recRates: "Enregistrer moins souvent : {n} changements",
  recDevices: "{n} compteurs ajoutés à Énergie", recStats: "Avertissements de statistiques corrigés : {n}",
  undo: "Annuler", undone: "Annulé",
  back: "Retour", home: "Terminé",
  error: "Une erreur s'est produite : {e}",
  saved: "Enregistré",
};

const TEXT = { en: EN, da: DA, de: DE, sv: SV, nl: NL, fr: FR };

// Bring history back, a clean-up that is stuck, moving the database (rescue.py) - texts merged into each language.
const RS = {
  en: {
    rsTitle: "Bring history back", rsIntro: "From a database that broke, a backup, or the old database after a move: the hourly statistics behind long graphs and the energy dashboard are brought in – only hours this database doesn't have.",
    rsNone: "Nothing found to bring back from.", rsCheck: "Check", rsUrl: "Another database (URL)", rsUrlPh: "mysql://user:password@core-mariadb/homeassistant",
    rsKind: { corrupt: "Broken database (put aside by Home Assistant)", old: "Old database file", backup: "Backup" }, rsEncrypted: "Encrypted – take the database out yourself", rsNoDb: "Without the database",
    rsFound: "{n} statistics · {h} hours · {a} – {b}", rsEnergy: "{n} energy meters", rsMissing: "{n} no longer exist here", rsUnit: "{n} changed unit (left out)", rsMore: "and {n} more",
    rsNothing: "Everything in it is already here.", rsBring: "Bring {n} statistics in", rsBackup: "Take a backup first", rsRunning: "Bringing history in … {d} of {t}",
    rsDone: "Brought back: {n} statistics, {h} hours.", rsFailed: "Stopped: {e}", rsDetail: "Detailed history (every value, kept for days) is not brought back – only the hourly statistics.",
    rsErr: { encrypted: "The backup is encrypted. Take home-assistant_v2.db out of it and put it in the config folder.", unreadable: "It couldn't be read.", no_db: "The backup has no database.", not_found: "It's gone." },
    mvTitle: "Move the database", mvSqlite: "The database is SQLite (a file). MariaDB is a database server that handles many writes better.",
    mvSteps: ["Install the MariaDB app and start it.", "Add the recorder line below to configuration.yaml, and the password line to secrets.yaml.", "Restart Home Assistant – it starts on an empty MariaDB.", "Come back here: the old file shows up under Bring history back – bring it in."],
    mvBackSteps: ["Remove db_url from recorder in configuration.yaml.", "Restart Home Assistant – it starts on a new SQLite file.", "Come back here, paste the MariaDB address under Another database and bring it in."],
    mvOther: "The database is {e}. Moving back to SQLite works the same way.", mvAddon: "MariaDB app",
    purgeNow: "Clean up now", purgeStarted: "Home Assistant's clean-up is running – look again in an hour.", rsOpen: "Bring it back",
    hi: { purge_stuck: "History is {days} days old, but only {keep} days should be kept: the nightly clean-up doesn't finish, so the database only grows.", corrupt_found: "Home Assistant found the database broken on {date} and started a new one. The old history can be brought back." },
  },
  da: {
    rsTitle: "Hent historik tilbage", rsIntro: "Fra en database, der gik i stykker, en backup eller den gamle database efter en flytning: timestatistikken bag lange grafer og energi-dashboardet hentes ind – kun timer, denne database ikke har.",
    rsNone: "Intet fundet at hente fra.", rsCheck: "Tjek", rsUrl: "En anden database (URL)", rsUrlPh: "mysql://bruger:adgangskode@core-mariadb/homeassistant",
    rsKind: { corrupt: "Ødelagt database (lagt til side af Home Assistant)", old: "Gammel databasefil", backup: "Backup" }, rsEncrypted: "Krypteret – tag databasen ud selv", rsNoDb: "Uden databasen",
    rsFound: "{n} statistikker · {h} timer · {a} – {b}", rsEnergy: "{n} energimålere", rsMissing: "{n} findes ikke her længere", rsUnit: "{n} har skiftet enhed (springes over)", rsMore: "og {n} mere",
    rsNothing: "Alt i den er her allerede.", rsBring: "Hent {n} statistikker ind", rsBackup: "Tag backup først", rsRunning: "Henter historik ind … {d} af {t}",
    rsDone: "Hentet tilbage: {n} statistikker, {h} timer.", rsFailed: "Stoppede: {e}", rsDetail: "Den detaljerede historik (hver værdi, gemt i dage) hentes ikke – kun timestatistikken.",
    rsErr: { encrypted: "Backuppen er krypteret. Tag home-assistant_v2.db ud af den, og læg den i config-mappen.", unreadable: "Den kunne ikke læses.", no_db: "Backuppen har ingen database.", not_found: "Den er væk." },
    mvTitle: "Flyt databasen", mvSqlite: "Databasen er SQLite (en fil). MariaDB er en databaseserver, der klarer mange skrivninger bedre.",
    mvSteps: ["Installér MariaDB-appen, og start den.", "Sæt recorder-linjen herunder i configuration.yaml og adgangskode-linjen i secrets.yaml.", "Genstart Home Assistant – den starter på en tom MariaDB.", "Kom tilbage hertil: den gamle fil står under Hent historik tilbage – hent den ind."],
    mvBackSteps: ["Fjern db_url under recorder i configuration.yaml.", "Genstart Home Assistant – den starter på en ny SQLite-fil.", "Kom tilbage hertil, indsæt MariaDB-adressen under En anden database, og hent den ind."],
    mvOther: "Databasen er {e}. Tilbage til SQLite foregår på samme måde.", mvAddon: "MariaDB-appen",
    purgeNow: "Ryd op nu", purgeStarted: "Home Assistants oprydning kører – kig igen om en time.", rsOpen: "Hent den tilbage",
    hi: { purge_stuck: "Historikken er {days} dage gammel, men der skal kun gemmes {keep} dage: den natlige oprydning bliver ikke færdig, så databasen bare vokser.", corrupt_found: "Home Assistant fandt databasen ødelagt den {date} og startede en ny. Den gamle historik kan hentes tilbage." },
  },
  de: {
    rsTitle: "Verlauf zurückholen", rsIntro: "Aus einer kaputten Datenbank, einem Backup oder der alten Datenbank nach einem Umzug: die Stundenstatistiken hinter langen Grafiken und dem Energie-Dashboard – nur Stunden, die diese Datenbank nicht hat.",
    rsNone: "Nichts gefunden.", rsCheck: "Prüfen", rsUrl: "Andere Datenbank (URL)", rsUrlPh: "mysql://benutzer:passwort@core-mariadb/homeassistant",
    rsKind: { corrupt: "Kaputte Datenbank (von Home Assistant beiseitegelegt)", old: "Alte Datenbankdatei", backup: "Backup" }, rsEncrypted: "Verschlüsselt – Datenbank selbst herausnehmen", rsNoDb: "Ohne Datenbank",
    rsFound: "{n} Statistiken · {h} Stunden · {a} – {b}", rsEnergy: "{n} Energiezähler", rsMissing: "{n} gibt es hier nicht mehr", rsUnit: "{n} mit anderer Einheit (ausgelassen)", rsMore: "und {n} weitere",
    rsNothing: "Alles darin ist schon hier.", rsBring: "{n} Statistiken zurückholen", rsBackup: "Vorher ein Backup", rsRunning: "Verlauf wird geholt … {d} von {t}",
    rsDone: "Zurückgeholt: {n} Statistiken, {h} Stunden.", rsFailed: "Abgebrochen: {e}", rsDetail: "Der detaillierte Verlauf (jeder Wert, einige Tage) wird nicht geholt – nur die Stundenstatistiken.",
    rsErr: { encrypted: "Das Backup ist verschlüsselt. Nimm home-assistant_v2.db heraus und lege sie in den config-Ordner.", unreadable: "Konnte nicht gelesen werden.", no_db: "Das Backup hat keine Datenbank.", not_found: "Nicht mehr da." },
    mvTitle: "Datenbank umziehen", mvSqlite: "Die Datenbank ist SQLite (eine Datei). MariaDB ist ein Datenbankserver, der viele Schreibvorgänge besser verkraftet.",
    mvSteps: ["MariaDB-App installieren und starten.", "Die recorder-Zeile unten in configuration.yaml, die Passwort-Zeile in secrets.yaml.", "Home Assistant neu starten – es startet mit leerer MariaDB.", "Hierher zurück: die alte Datei steht unter Verlauf zurückholen – holen."],
    mvBackSteps: ["db_url unter recorder in configuration.yaml entfernen.", "Home Assistant neu starten – neue SQLite-Datei.", "Hierher zurück, MariaDB-Adresse unter Andere Datenbank einfügen und holen."],
    mvOther: "Die Datenbank ist {e}. Zurück zu SQLite geht genauso.", mvAddon: "MariaDB-App",
    purgeNow: "Jetzt aufräumen", purgeStarted: "Das Aufräumen von Home Assistant läuft – in einer Stunde wieder schauen.", rsOpen: "Zurückholen",
    hi: { purge_stuck: "Der Verlauf ist {days} Tage alt, behalten werden sollen nur {keep}: das nächtliche Aufräumen wird nicht fertig, die Datenbank wächst nur.", corrupt_found: "Home Assistant fand die Datenbank am {date} kaputt und startete eine neue. Der alte Verlauf kann zurückgeholt werden." },
  },
  sv: {
    rsTitle: "Hämta tillbaka historik", rsIntro: "Från en databas som gick sönder, en säkerhetskopia eller den gamla databasen efter en flytt: timstatistiken bakom långa grafer och energipanelen – bara timmar som den här databasen saknar.",
    rsNone: "Inget hittat att hämta från.", rsCheck: "Kontrollera", rsUrl: "En annan databas (URL)", rsUrlPh: "mysql://användare:lösenord@core-mariadb/homeassistant",
    rsKind: { corrupt: "Trasig databas (undanlagd av Home Assistant)", old: "Gammal databasfil", backup: "Säkerhetskopia" }, rsEncrypted: "Krypterad – ta ut databasen själv", rsNoDb: "Utan databasen",
    rsFound: "{n} statistik · {h} timmar · {a} – {b}", rsEnergy: "{n} energimätare", rsMissing: "{n} finns inte här längre", rsUnit: "{n} har bytt enhet (hoppas över)", rsMore: "och {n} till",
    rsNothing: "Allt i den finns redan här.", rsBring: "Hämta in {n} statistik", rsBackup: "Ta en säkerhetskopia först", rsRunning: "Hämtar historik … {d} av {t}",
    rsDone: "Hämtat tillbaka: {n} statistik, {h} timmar.", rsFailed: "Stoppade: {e}", rsDetail: "Den detaljerade historiken (varje värde, sparad i dagar) hämtas inte – bara timstatistiken.",
    rsErr: { encrypted: "Säkerhetskopian är krypterad. Ta ut home-assistant_v2.db och lägg den i config-mappen.", unreadable: "Den kunde inte läsas.", no_db: "Säkerhetskopian har ingen databas.", not_found: "Den är borta." },
    mvTitle: "Flytta databasen", mvSqlite: "Databasen är SQLite (en fil). MariaDB är en databasserver som klarar många skrivningar bättre.",
    mvSteps: ["Installera MariaDB-appen och starta den.", "Lägg recorder-raden nedan i configuration.yaml och lösenordsraden i secrets.yaml.", "Starta om Home Assistant – den startar på en tom MariaDB.", "Kom tillbaka hit: den gamla filen står under Hämta tillbaka historik – hämta in den."],
    mvBackSteps: ["Ta bort db_url under recorder i configuration.yaml.", "Starta om Home Assistant – ny SQLite-fil.", "Kom tillbaka hit, klistra in MariaDB-adressen under En annan databas och hämta in."],
    mvOther: "Databasen är {e}. Tillbaka till SQLite går till på samma sätt.", mvAddon: "MariaDB-appen",
    purgeNow: "Rensa nu", purgeStarted: "Home Assistants rensning körs – titta igen om en timme.", rsOpen: "Hämta tillbaka",
    hi: { purge_stuck: "Historiken är {days} dagar gammal, men bara {keep} dagar ska sparas: den nattliga rensningen blir inte klar, så databasen bara växer.", corrupt_found: "Home Assistant hittade databasen trasig {date} och startade en ny. Den gamla historiken kan hämtas tillbaka." },
  },
  nl: {
    rsTitle: "Geschiedenis terughalen", rsIntro: "Uit een database die stuk ging, een back-up of de oude database na een verhuizing: de uurstatistieken achter lange grafieken en het energiedashboard – alleen uren die deze database niet heeft.",
    rsNone: "Niets gevonden om uit te halen.", rsCheck: "Controleren", rsUrl: "Een andere database (URL)", rsUrlPh: "mysql://gebruiker:wachtwoord@core-mariadb/homeassistant",
    rsKind: { corrupt: "Kapotte database (opzij gezet door Home Assistant)", old: "Oud databasebestand", backup: "Back-up" }, rsEncrypted: "Versleuteld – haal de database er zelf uit", rsNoDb: "Zonder database",
    rsFound: "{n} statistieken · {h} uur · {a} – {b}", rsEnergy: "{n} energiemeters", rsMissing: "{n} bestaan hier niet meer", rsUnit: "{n} met andere eenheid (overgeslagen)", rsMore: "en {n} meer",
    rsNothing: "Alles erin is hier al.", rsBring: "{n} statistieken terughalen", rsBackup: "Eerst een back-up", rsRunning: "Geschiedenis ophalen … {d} van {t}",
    rsDone: "Teruggehaald: {n} statistieken, {h} uur.", rsFailed: "Gestopt: {e}", rsDetail: "De gedetailleerde geschiedenis (elke waarde, dagen bewaard) komt niet terug – alleen de uurstatistieken.",
    rsErr: { encrypted: "De back-up is versleuteld. Haal home-assistant_v2.db eruit en zet hem in de config-map.", unreadable: "Kon niet gelezen worden.", no_db: "De back-up heeft geen database.", not_found: "Hij is weg." },
    mvTitle: "Database verhuizen", mvSqlite: "De database is SQLite (een bestand). MariaDB is een databaseserver die veel schrijfacties beter aankan.",
    mvSteps: ["Installeer de MariaDB-app en start hem.", "Zet de recorder-regel hieronder in configuration.yaml en de wachtwoordregel in secrets.yaml.", "Herstart Home Assistant – hij start op een lege MariaDB.", "Kom hier terug: het oude bestand staat onder Geschiedenis terughalen – haal het op."],
    mvBackSteps: ["Verwijder db_url onder recorder in configuration.yaml.", "Herstart Home Assistant – nieuw SQLite-bestand.", "Kom hier terug, plak het MariaDB-adres onder Een andere database en haal het op."],
    mvOther: "De database is {e}. Terug naar SQLite gaat op dezelfde manier.", mvAddon: "MariaDB-app",
    purgeNow: "Nu opruimen", purgeStarted: "Het opruimen van Home Assistant loopt – kijk over een uur weer.", rsOpen: "Terughalen",
    hi: { purge_stuck: "De geschiedenis is {days} dagen oud, maar er horen maar {keep} dagen bewaard te worden: het nachtelijke opruimen raakt niet klaar, de database groeit alleen.", corrupt_found: "Home Assistant vond de database op {date} kapot en begon een nieuwe. De oude geschiedenis kan teruggehaald worden." },
  },
  fr: {
    rsTitle: "Récupérer l’historique", rsIntro: "D’une base cassée, d’une sauvegarde ou de l’ancienne base après un déménagement : les statistiques horaires des longs graphiques et du tableau énergie – seulement les heures que cette base n’a pas.",
    rsNone: "Rien trouvé à récupérer.", rsCheck: "Vérifier", rsUrl: "Une autre base (URL)", rsUrlPh: "mysql://utilisateur:motdepasse@core-mariadb/homeassistant",
    rsKind: { corrupt: "Base cassée (mise de côté par Home Assistant)", old: "Ancien fichier de base", backup: "Sauvegarde" }, rsEncrypted: "Chiffrée – sortez la base vous-même", rsNoDb: "Sans la base",
    rsFound: "{n} statistiques · {h} heures · {a} – {b}", rsEnergy: "{n} compteurs d’énergie", rsMissing: "{n} n’existent plus ici", rsUnit: "{n} ont changé d’unité (ignorées)", rsMore: "et {n} de plus",
    rsNothing: "Tout y est déjà ici.", rsBring: "Récupérer {n} statistiques", rsBackup: "Faire une sauvegarde d’abord", rsRunning: "Récupération … {d} sur {t}",
    rsDone: "Récupéré : {n} statistiques, {h} heures.", rsFailed: "Arrêté : {e}", rsDetail: "L’historique détaillé (chaque valeur, gardé quelques jours) n’est pas récupéré – seulement les statistiques horaires.",
    rsErr: { encrypted: "La sauvegarde est chiffrée. Sortez home-assistant_v2.db et mettez-la dans le dossier config.", unreadable: "Illisible.", no_db: "La sauvegarde n’a pas de base.", not_found: "Elle n’est plus là." },
    mvTitle: "Déplacer la base", mvSqlite: "La base est SQLite (un fichier). MariaDB est un serveur de base qui supporte mieux beaucoup d’écritures.",
    mvSteps: ["Installez l’app MariaDB et démarrez-la.", "Mettez la ligne recorder ci-dessous dans configuration.yaml et la ligne du mot de passe dans secrets.yaml.", "Redémarrez Home Assistant – il démarre sur une MariaDB vide.", "Revenez ici : l’ancien fichier apparaît sous Récupérer l’historique – récupérez-le."],
    mvBackSteps: ["Retirez db_url sous recorder dans configuration.yaml.", "Redémarrez Home Assistant – nouveau fichier SQLite.", "Revenez ici, collez l’adresse MariaDB sous Une autre base et récupérez."],
    mvOther: "La base est {e}. Le retour à SQLite se fait de la même façon.", mvAddon: "App MariaDB",
    purgeNow: "Nettoyer maintenant", purgeStarted: "Le nettoyage de Home Assistant tourne – regardez dans une heure.", rsOpen: "Récupérer",
    hi: { purge_stuck: "L’historique a {days} jours, mais seuls {keep} jours doivent être gardés : le nettoyage nocturne ne se termine pas, la base ne fait que grossir.", corrupt_found: "Home Assistant a trouvé la base cassée le {date} et en a créé une nouvelle. L’ancien historique peut être récupéré." },
  },
};
// Advice beyond the one-tap clean-up (doctor._recommend), and what makes the backup big (backupsize.py).
const REC = {
  en: { recTitle: "Recommendations", recKeep: "Keep {d} days of {name} – saves {n}", recKeepWhy: "Only graphs read it, and the longest shows {g} days.",
    recUnprotect: "Nothing reads the history of {name} – remove “Never touch” and keep {d} days – saves {n}", recUnprotectWhy: "It was marked by hand, probably for something that is gone.",
    recAll: "Keep {d} days instead of {k} – saves about {n}", recAllWhy: "Nothing reads more than {d} days of detail. Put this in configuration.yaml and restart:",
    recDo: "Do it", recExternal: "Maybe read from outside Home Assistant: {list} – check before cleaning up.",
    bkTitle: "What makes the backup big", bkLast: "Last backup: {n}", bkDb: "The database: {n}",
    bkKind: { logs: "log files", images: "pictures", cache: "a cache – rebuilt by itself", git: "a code repository", copies: "old copies", other: "" } },
  da: { recTitle: "Anbefalinger", recKeep: "Gem {d} dage af {name} – sparer {n}", recKeepWhy: "Kun grafer læser den, og den længste viser {g} dage.",
    recUnprotect: "Intet læser historikken for {name} – fjern “Rør aldrig” og gem {d} dage – sparer {n}", recUnprotectWhy: "Den blev markeret i hånden, nok for noget, der er væk.",
    recAll: "Gem {d} dage i stedet for {k} – sparer cirka {n}", recAllWhy: "Intet læser mere end {d} dages detaljer. Sæt dette i configuration.yaml, og genstart:",
    recDo: "Gør det", recExternal: "Måske læst uden for Home Assistant: {list} – tjek før du rydder op.",
    bkTitle: "Hvad gør backuppen stor", bkLast: "Seneste backup: {n}", bkDb: "Databasen: {n}",
    bkKind: { logs: "logfiler", images: "billeder", cache: "cache – bygges op igen af sig selv", git: "et kode-repo", copies: "gamle kopier", other: "" } },
  de: { recTitle: "Empfehlungen", recKeep: "{d} Tage von {name} behalten – spart {n}", recKeepWhy: "Nur Grafiken lesen ihn, die längste zeigt {g} Tage.",
    recUnprotect: "Nichts liest den Verlauf von {name} – „Nie anfassen“ entfernen und {d} Tage behalten – spart {n}", recUnprotectWhy: "Von Hand markiert, wohl für etwas, das weg ist.",
    recAll: "{d} statt {k} Tage behalten – spart etwa {n}", recAllWhy: "Nichts liest mehr als {d} Tage Details. In configuration.yaml eintragen und neu starten:",
    recDo: "Machen", recExternal: "Vielleicht von außerhalb gelesen: {list} – vor dem Aufräumen prüfen.",
    bkTitle: "Was das Backup groß macht", bkLast: "Letztes Backup: {n}", bkDb: "Die Datenbank: {n}",
    bkKind: { logs: "Logdateien", images: "Bilder", cache: "ein Cache – baut sich selbst neu auf", git: "ein Code-Repository", copies: "alte Kopien", other: "" } },
  sv: { recTitle: "Rekommendationer", recKeep: "Spara {d} dagar av {name} – sparar {n}", recKeepWhy: "Bara grafer läser den, den längsta visar {g} dagar.",
    recUnprotect: "Inget läser historiken för {name} – ta bort ”Rör aldrig” och spara {d} dagar – sparar {n}", recUnprotectWhy: "Markerad för hand, troligen för något som är borta.",
    recAll: "Spara {d} dagar i stället för {k} – sparar cirka {n}", recAllWhy: "Inget läser mer än {d} dagars detaljer. Lägg detta i configuration.yaml och starta om:",
    recDo: "Gör det", recExternal: "Kanske läst utanför Home Assistant: {list} – kontrollera innan du städar.",
    bkTitle: "Vad gör säkerhetskopian stor", bkLast: "Senaste säkerhetskopian: {n}", bkDb: "Databasen: {n}",
    bkKind: { logs: "loggfiler", images: "bilder", cache: "cache – byggs upp igen av sig själv", git: "ett kodförråd", copies: "gamla kopior", other: "" } },
  nl: { recTitle: "Aanbevelingen", recKeep: "{d} dagen van {name} bewaren – bespaart {n}", recKeepWhy: "Alleen grafieken lezen het, de langste toont {g} dagen.",
    recUnprotect: "Niets leest de geschiedenis van {name} – haal „Nooit aanraken” weg en bewaar {d} dagen – bespaart {n}", recUnprotectWhy: "Met de hand gemarkeerd, waarschijnlijk voor iets dat weg is.",
    recAll: "{d} dagen bewaren in plaats van {k} – bespaart ongeveer {n}", recAllWhy: "Niets leest meer dan {d} dagen detail. Zet dit in configuration.yaml en herstart:",
    recDo: "Doen", recExternal: "Misschien van buiten Home Assistant gelezen: {list} – controleer voor het opruimen.",
    bkTitle: "Wat de back-up groot maakt", bkLast: "Laatste back-up: {n}", bkDb: "De database: {n}",
    bkKind: { logs: "logbestanden", images: "afbeeldingen", cache: "een cache – bouwt zichzelf weer op", git: "een code-repository", copies: "oude kopieën", other: "" } },
  fr: { recTitle: "Recommandations", recKeep: "Garder {d} jours de {name} – économise {n}", recKeepWhy: "Seuls des graphiques le lisent, le plus long montre {g} jours.",
    recUnprotect: "Rien ne lit l’historique de {name} – retirer « Ne jamais toucher » et garder {d} jours – économise {n}", recUnprotectWhy: "Marqué à la main, sans doute pour quelque chose qui n’est plus là.",
    recAll: "Garder {d} jours au lieu de {k} – économise environ {n}", recAllWhy: "Rien ne lit plus de {d} jours de détail. Mettez ceci dans configuration.yaml et redémarrez :",
    recDo: "Le faire", recExternal: "Peut-être lu hors de Home Assistant : {list} – vérifiez avant de nettoyer.",
    bkTitle: "Ce qui rend la sauvegarde grosse", bkLast: "Dernière sauvegarde : {n}", bkDb: "La base : {n}",
    bkKind: { logs: "fichiers journaux", images: "images", cache: "un cache – se reconstruit tout seul", git: "un dépôt de code", copies: "vieilles copies", other: "" } },
};
for (const [l, v] of Object.entries(REC)) Object.assign(TEXT[l], v);
// The Disk tab (disk.py): the whole disk, what grew, the backups and junk in the config folder.
const DISK = {
  en: { tabDisk: "Disk", dkTitle: "The whole disk", dkUsed: "{u} of {t} used · {f} free",
    dkParts: { system: "System and the apps’ programs", apps: "The apps’ own data", backup: "Backups", homeassistant: "Home Assistant", media: "Media", share: "Share", free: "Free" },
    dkNoSup: "Only Home Assistant OS tells what the disk is used for. Free: {f} of {t}.", dkApps: "Biggest apps",
    dkGrowSystem: "System has grown {n} since {d}", dkGrowSystemWhy: "This is often temporary files inside an app – a terminal, a code or build tool. Home Assistant can’t look inside apps, but restarting the app you used clears them. Its own settings and data stay.",
    dkGrowApp: "{name} takes {n} more than on {d}", dkGrowAppWhy: "This is the app’s own data – look in the app for what it keeps.",
    dkRestart: "Restart", dkRestartAsk: "Restart {name}? Anything open in it closes.", dkRestarted: "{name} is restarting – count again in a minute.",
    dkBackups: "Backups", dkBkSummary: "{n} backups · {b} on this disk", dkBkNone: "No backups yet.",
    dkOnlyHere: "All backups are on this disk. If it breaks, they are gone too – add a place outside (Home Assistant Cloud, Google Drive, a NAS …).",
    dkKeepAll: "All {n} automatic backups are kept. Keeping the newest 3 frees {b}.", dkKeep3: "Keep 3", dkKept: "The newest 3 automatic backups are kept from now on.",
    dkOldManual: "Made by hand more than 30 days ago – never removed by itself:", dkDelete: "Delete", dkDeleteAsk: "Delete the backup “{name}” from {d}? It can’t be brought back.", dkDeleted: "Backup deleted.",
    dkSettings: "Backup settings", dkJunk: "Safe to remove in the config folder", dkJunkNone: "Nothing to remove.",
    dkJunkKind: { tts: "Spoken messages kept for reuse – made again when needed", logs: "Old log files", copies: "Old copies (.bak) – yours to decide, not removed here" },
    dkFiles: "{n} files", dkClear: "Remove", dkCleared: "{n} freed.", dkFresh: "Count again", dkCounting: "Counting the disk …",
    notifyDisk: "Tell me when the disk suddenly fills", recDisk: "Disk: {a}",
    dkAct: { restart_app: "app restarted", clear: "files removed", keep_copies: "keep 3 backups", delete_backup: "backup deleted" },
    actDisk: "The disk: {n} more than lately" },
  da: { tabDisk: "Disk", dkTitle: "Hele disken", dkUsed: "{u} af {t} brugt · {f} ledigt",
    dkParts: { system: "System og apps’ programmer", apps: "Apps’ egne data", backup: "Backups", homeassistant: "Home Assistant", media: "Medier", share: "Share", free: "Ledigt" },
    dkNoSup: "Kun Home Assistant OS fortæller, hvad disken bruges til. Ledigt: {f} af {t}.", dkApps: "Største apps",
    dkGrowSystem: "System er vokset {n} siden {d}", dkGrowSystemWhy: "Det er tit midlertidige filer inde i en app – en terminal, et kode- eller byggeværktøj. Home Assistant kan ikke se ind i apps, men en genstart af den app, du brugte, rydder dem. Dens egne indstillinger og data bliver.",
    dkGrowApp: "{name} fylder {n} mere end {d}", dkGrowAppWhy: "Det er appens egne data – se i appen, hvad den gemmer.",
    dkRestart: "Genstart", dkRestartAsk: "Genstart {name}? Det, der er åbent i den, lukkes.", dkRestarted: "{name} genstarter – tæl igen om et minut.",
    dkBackups: "Backups", dkBkSummary: "{n} backups · {b} på denne disk", dkBkNone: "Ingen backups endnu.",
    dkOnlyHere: "Alle backups ligger på denne disk. Går den i stykker, er de også væk – tilføj et sted udenfor (Home Assistant Cloud, Google Drev, en NAS …).",
    dkKeepAll: "Alle {n} automatiske backups gemmes. Gem kun de 3 nyeste, så frigøres {b}.", dkKeep3: "Gem 3", dkKept: "De 3 nyeste automatiske backups gemmes fra nu af.",
    dkOldManual: "Lavet i hånden for over 30 dage siden – fjernes aldrig af sig selv:", dkDelete: "Slet", dkDeleteAsk: "Slet backuppen “{name}” fra {d}? Den kan ikke hentes tilbage.", dkDeleted: "Backuppen er slettet.",
    dkSettings: "Backup-indstillinger", dkJunk: "Kan roligt fjernes i config-mappen", dkJunkNone: "Intet at fjerne.",
    dkJunkKind: { tts: "Indtalte beskeder gemt til genbrug – laves igen, når de skal bruges", logs: "Gamle logfiler", copies: "Gamle kopier (.bak) – dine egne, fjernes ikke herfra" },
    dkFiles: "{n} filer", dkClear: "Fjern", dkCleared: "{n} frigjort.", dkFresh: "Tæl igen", dkCounting: "Tæller disken …",
    notifyDisk: "Giv besked, når disken pludselig fyldes", recDisk: "Disk: {a}",
    dkAct: { restart_app: "app genstartet", clear: "filer fjernet", keep_copies: "gem 3 backups", delete_backup: "backup slettet" },
    actDisk: "Disken: {n} mere end for nylig" },
  de: { tabDisk: "Speicher", dkTitle: "Der ganze Speicher", dkUsed: "{u} von {t} belegt · {f} frei",
    dkParts: { system: "System und Programme der Apps", apps: "Eigene Daten der Apps", backup: "Backups", homeassistant: "Home Assistant", media: "Medien", share: "Share", free: "Frei" },
    dkNoSup: "Nur Home Assistant OS sagt, wofür der Speicher genutzt wird. Frei: {f} von {t}.", dkApps: "Größte Apps",
    dkGrowSystem: "System ist seit {d} um {n} gewachsen", dkGrowSystemWhy: "Oft sind das temporäre Dateien in einer App – ein Terminal, ein Code- oder Build-Werkzeug. Home Assistant kann nicht in Apps schauen, aber ein Neustart der benutzten App räumt sie weg. Ihre Einstellungen und Daten bleiben.",
    dkGrowApp: "{name} belegt {n} mehr als am {d}", dkGrowAppWhy: "Das sind die eigenen Daten der App – schau in der App, was sie speichert.",
    dkRestart: "Neu starten", dkRestartAsk: "{name} neu starten? Was darin offen ist, wird geschlossen.", dkRestarted: "{name} startet neu – in einer Minute neu zählen.",
    dkBackups: "Backups", dkBkSummary: "{n} Backups · {b} auf diesem Speicher", dkBkNone: "Noch keine Backups.",
    dkOnlyHere: "Alle Backups liegen auf diesem Speicher. Geht er kaputt, sind sie auch weg – füge einen Ort außerhalb hinzu (Home Assistant Cloud, Google Drive, ein NAS …).",
    dkKeepAll: "Alle {n} automatischen Backups werden behalten. Nur die 3 neuesten zu behalten gibt {b} frei.", dkKeep3: "3 behalten", dkKept: "Ab jetzt werden die 3 neuesten automatischen Backups behalten.",
    dkOldManual: "Von Hand vor über 30 Tagen erstellt – wird nie von selbst entfernt:", dkDelete: "Löschen", dkDeleteAsk: "Backup „{name}“ vom {d} löschen? Es kann nicht zurückgeholt werden.", dkDeleted: "Backup gelöscht.",
    dkSettings: "Backup-Einstellungen", dkJunk: "Sicher entfernbar im Config-Ordner", dkJunkNone: "Nichts zu entfernen.",
    dkJunkKind: { tts: "Gesprochene Nachrichten zur Wiederverwendung – werden bei Bedarf neu erstellt", logs: "Alte Logdateien", copies: "Alte Kopien (.bak) – deine Entscheidung, hier nicht entfernt" },
    dkFiles: "{n} Dateien", dkClear: "Entfernen", dkCleared: "{n} freigegeben.", dkFresh: "Neu zählen", dkCounting: "Speicher wird gezählt …",
    notifyDisk: "Benachrichtigen, wenn sich der Speicher plötzlich füllt", recDisk: "Speicher: {a}",
    dkAct: { restart_app: "App neu gestartet", clear: "Dateien entfernt", keep_copies: "3 Backups behalten", delete_backup: "Backup gelöscht" },
    actDisk: "Speicher: {n} mehr als zuletzt" },
  sv: { tabDisk: "Disk", dkTitle: "Hela disken", dkUsed: "{u} av {t} använt · {f} ledigt",
    dkParts: { system: "System och apparnas program", apps: "Apparnas egna data", backup: "Säkerhetskopior", homeassistant: "Home Assistant", media: "Media", share: "Share", free: "Ledigt" },
    dkNoSup: "Bara Home Assistant OS berättar vad disken används till. Ledigt: {f} av {t}.", dkApps: "Största apparna",
    dkGrowSystem: "System har vuxit {n} sedan {d}", dkGrowSystemWhy: "Ofta är det tillfälliga filer i en app – en terminal, ett kod- eller byggverktyg. Home Assistant kan inte titta in i appar, men en omstart av appen du använde rensar dem. Dess egna inställningar och data blir kvar.",
    dkGrowApp: "{name} tar {n} mer än {d}", dkGrowAppWhy: "Det är appens egna data – titta i appen på vad den sparar.",
    dkRestart: "Starta om", dkRestartAsk: "Starta om {name}? Det som är öppet i den stängs.", dkRestarted: "{name} startar om – räkna igen om en minut.",
    dkBackups: "Säkerhetskopior", dkBkSummary: "{n} säkerhetskopior · {b} på den här disken", dkBkNone: "Inga säkerhetskopior ännu.",
    dkOnlyHere: "Alla säkerhetskopior ligger på den här disken. Går den sönder försvinner de också – lägg till en plats utanför (Home Assistant Cloud, Google Drive, en NAS …).",
    dkKeepAll: "Alla {n} automatiska säkerhetskopior sparas. Att bara spara de 3 nyaste frigör {b}.", dkKeep3: "Spara 3", dkKept: "De 3 nyaste automatiska säkerhetskopiorna sparas från och med nu.",
    dkOldManual: "Gjord för hand för mer än 30 dagar sedan – tas aldrig bort av sig själv:", dkDelete: "Radera", dkDeleteAsk: "Radera säkerhetskopian ”{name}” från {d}? Den kan inte hämtas tillbaka.", dkDeleted: "Säkerhetskopian är raderad.",
    dkSettings: "Inställningar för säkerhetskopior", dkJunk: "Kan tas bort i config-mappen", dkJunkNone: "Inget att ta bort.",
    dkJunkKind: { tts: "Upplästa meddelanden sparade för återanvändning – görs om vid behov", logs: "Gamla loggfiler", copies: "Gamla kopior (.bak) – ditt beslut, tas inte bort här" },
    dkFiles: "{n} filer", dkClear: "Ta bort", dkCleared: "{n} frigjort.", dkFresh: "Räkna igen", dkCounting: "Räknar disken …",
    notifyDisk: "Meddela mig när disken plötsligt fylls", recDisk: "Disk: {a}",
    dkAct: { restart_app: "app omstartad", clear: "filer borttagna", keep_copies: "spara 3 säkerhetskopior", delete_backup: "säkerhetskopia raderad" },
    actDisk: "Disken: {n} mer än nyligen" },
  nl: { tabDisk: "Schijf", dkTitle: "De hele schijf", dkUsed: "{u} van {t} gebruikt · {f} vrij",
    dkParts: { system: "Systeem en programma’s van apps", apps: "Eigen data van apps", backup: "Back-ups", homeassistant: "Home Assistant", media: "Media", share: "Share", free: "Vrij" },
    dkNoSup: "Alleen Home Assistant OS vertelt waarvoor de schijf gebruikt wordt. Vrij: {f} van {t}.", dkApps: "Grootste apps",
    dkGrowSystem: "Systeem is sinds {d} {n} gegroeid", dkGrowSystemWhy: "Vaak zijn dat tijdelijke bestanden in een app – een terminal, een code- of bouwtool. Home Assistant kan niet in apps kijken, maar een herstart van de app die je gebruikte ruimt ze op. Eigen instellingen en data blijven.",
    dkGrowApp: "{name} neemt {n} meer in dan op {d}", dkGrowAppWhy: "Dit is de eigen data van de app – kijk in de app wat hij bewaart.",
    dkRestart: "Herstarten", dkRestartAsk: "{name} herstarten? Wat erin open staat, wordt gesloten.", dkRestarted: "{name} herstart – tel over een minuut opnieuw.",
    dkBackups: "Back-ups", dkBkSummary: "{n} back-ups · {b} op deze schijf", dkBkNone: "Nog geen back-ups.",
    dkOnlyHere: "Alle back-ups staan op deze schijf. Gaat die kapot, dan zijn ze ook weg – voeg een plek buiten toe (Home Assistant Cloud, Google Drive, een NAS …).",
    dkKeepAll: "Alle {n} automatische back-ups worden bewaard. Alleen de 3 nieuwste bewaren maakt {b} vrij.", dkKeep3: "3 bewaren", dkKept: "Vanaf nu worden de 3 nieuwste automatische back-ups bewaard.",
    dkOldManual: "Met de hand gemaakt, meer dan 30 dagen geleden – wordt nooit vanzelf verwijderd:", dkDelete: "Verwijderen", dkDeleteAsk: "Back-up „{name}” van {d} verwijderen? Hij komt niet terug.", dkDeleted: "Back-up verwijderd.",
    dkSettings: "Back-upinstellingen", dkJunk: "Veilig te verwijderen in de config-map", dkJunkNone: "Niets te verwijderen.",
    dkJunkKind: { tts: "Uitgesproken berichten bewaard voor hergebruik – worden opnieuw gemaakt als nodig", logs: "Oude logbestanden", copies: "Oude kopieën (.bak) – jouw keuze, hier niet verwijderd" },
    dkFiles: "{n} bestanden", dkClear: "Verwijderen", dkCleared: "{n} vrijgemaakt.", dkFresh: "Opnieuw tellen", dkCounting: "Schijf wordt geteld …",
    notifyDisk: "Meld het als de schijf plotseling volloopt", recDisk: "Schijf: {a}",
    dkAct: { restart_app: "app herstart", clear: "bestanden verwijderd", keep_copies: "3 back-ups bewaren", delete_backup: "back-up verwijderd" },
    actDisk: "De schijf: {n} meer dan laatst" },
  fr: { tabDisk: "Disque", dkTitle: "Tout le disque", dkUsed: "{u} sur {t} utilisés · {f} libres",
    dkParts: { system: "Système et programmes des apps", apps: "Données des apps", backup: "Sauvegardes", homeassistant: "Home Assistant", media: "Médias", share: "Share", free: "Libre" },
    dkNoSup: "Seul Home Assistant OS dit à quoi sert le disque. Libre : {f} sur {t}.", dkApps: "Plus grosses apps",
    dkGrowSystem: "Système a grandi de {n} depuis le {d}", dkGrowSystemWhy: "Ce sont souvent des fichiers temporaires dans une app – un terminal, un outil de code ou de compilation. Home Assistant ne voit pas dans les apps, mais redémarrer l’app utilisée les efface. Ses réglages et données restent.",
    dkGrowApp: "{name} prend {n} de plus que le {d}", dkGrowAppWhy: "Ce sont les données de l’app – regardez dans l’app ce qu’elle garde.",
    dkRestart: "Redémarrer", dkRestartAsk: "Redémarrer {name} ? Ce qui y est ouvert sera fermé.", dkRestarted: "{name} redémarre – recomptez dans une minute.",
    dkBackups: "Sauvegardes", dkBkSummary: "{n} sauvegardes · {b} sur ce disque", dkBkNone: "Pas encore de sauvegarde.",
    dkOnlyHere: "Toutes les sauvegardes sont sur ce disque. S’il casse, elles partent aussi – ajoutez un endroit extérieur (Home Assistant Cloud, Google Drive, un NAS …).",
    dkKeepAll: "Les {n} sauvegardes automatiques sont toutes gardées. Ne garder que les 3 plus récentes libère {b}.", dkKeep3: "Garder 3", dkKept: "Les 3 sauvegardes automatiques les plus récentes sont gardées désormais.",
    dkOldManual: "Faites à la main il y a plus de 30 jours – jamais supprimées toutes seules :", dkDelete: "Supprimer", dkDeleteAsk: "Supprimer la sauvegarde « {name} » du {d} ? Elle ne pourra pas être récupérée.", dkDeleted: "Sauvegarde supprimée.",
    dkSettings: "Réglages des sauvegardes", dkJunk: "À supprimer sans risque dans le dossier config", dkJunkNone: "Rien à supprimer.",
    dkJunkKind: { tts: "Messages parlés gardés pour être réutilisés – refaits au besoin", logs: "Anciens journaux", copies: "Anciennes copies (.bak) – à vous de voir, pas supprimées ici" },
    dkFiles: "{n} fichiers", dkClear: "Supprimer", dkCleared: "{n} libérés.", dkFresh: "Recompter", dkCounting: "Comptage du disque …",
    notifyDisk: "Me prévenir quand le disque se remplit soudain", recDisk: "Disque : {a}",
    dkAct: { restart_app: "app redémarrée", clear: "fichiers supprimés", keep_copies: "garder 3 sauvegardes", delete_backup: "sauvegarde supprimée" },
    actDisk: "Le disque : {n} de plus que récemment" },
};
for (const [l, v] of Object.entries(DISK)) { const { tabDisk, ...rest } = v; Object.assign(TEXT[l], rest); TEXT[l].tabs = { ...TEXT[l].tabs, disk: tabDisk }; }
const DISK_COLORS = { homeassistant: "#0b6fa4", apps: "#8b5cf6", system: "#94a3b8", backup: "#f59e0b", media: "#22a06b", share: "#14b8a6" };
for (const [l, v] of Object.entries(RS)) { const { hi, ...rest } = v; Object.assign(TEXT[l], rest); TEXT[l].healthItems = { ...(TEXT[l].healthItems || {}), ...hi }; }
const LOCALE = { en: "en-GB", da: "da-DK", de: "de-DE", sv: "sv-SE", nl: "nl-NL", fr: "fr-FR" };
const COLORS = { sensors: "#0b6fa4", energy: "#f59e0b", lights: "#22a06b", signals: "#8b5cf6", other: "#94a3b8" };
const USE_ICON = { outside: "mdi:application-cog", automation: "mdi:robot", script: "mdi:script-text", scene: "mdi:palette", graph: "mdi:chart-line", dashboard: "mdi:view-dashboard", energy: "mdi:lightning-bolt", helper: "mdi:tools", yaml: "mdi:file-code-outline" };
const GROUP_ICON = { climate: "mdi:thermometer", meters: "mdi:lightning-bolt", sensors: "mdi:motion-sensor", signals: "mdi:signal" };
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const SIGNAL = /(linkquality|_lqi|rssi)$/;

class DatabaseDoctorPanel extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.tab = "overview";
    this.view = "working";
    this.data = null;
    this.extra = null;
    this.rates = null;
    this.history = [];
    this.settings = {};
    this.picked = new Set();
    this.mpicked = new Set();
    this.choice = {};
    this.overrides = {};
    this.openRows = new Set();
    this.openGroups = new Set();
    this.filter = "all";
    this.query = "";
    this.limit = 10;
    this.backup = true;
    this.repack = true;
    this.keepRule = true;
    this.message = "";
    this.aiText = "";
    this.snack = null;
    this.step = 0;
    this.animate = true;
    try {
      this.welcomed = localStorage.getItem("database_doctor_welcomed") === "1";
    } catch (e) {
      this.welcomed = true;
    }
  }

  set hass(hass) {
    const first = !this._hass;
    this._hass = hass;
    if (this._sup) this._sup.hass = hass;
    this.toggleAttribute("dark", !!hass.themes?.darkMode);
    if (first) this.load();
  }

  set narrow(narrow) {
    this._narrow = narrow;
  }

  get lang() {
    const l = (this._hass?.locale?.language || this._hass?.language || "en").split("-")[0];
    if (["da", "nb", "nn", "no"].includes(l)) return "da";
    return TEXT[l] ? l : "en";
  }

  t(key, vars = {}) {
    const find = (table) => key.split(".").reduce((o, k) => o?.[k], table);
    const value = find(TEXT[this.lang]) ?? find(EN) ?? key;
    return String(value).replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? "");
  }

  ws(type, data = {}) {
    return this._hass.callWS({ type: `database_doctor/${type}`, ...data });
  }

  num(n, digits = 1) {
    return Number(n).toLocaleString(LOCALE[this.lang], { maximumFractionDigits: digits });
  }

  bytes(n) {
    if (n == null) return "–";
    if (Math.abs(n) >= 1e9) return `${this.num(n / 1e9)} GB`;
    if (Math.abs(n) >= 1e6) return `${this.num(n / 1e6, 0)} MB`;
    return `${this.num(n / 1e3, 0)} kB`;
  }

  when(ts) {
    return new Date(ts * 1000).toLocaleString(LOCALE[this.lang], { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
  }

  async load(fresh = false, quiet = false) {
    // quiet: keep showing what is there while the new picture loads (after an action).
    if (!quiet) {
      this.view = "working";
      this.render();
    }
    try {
      const [data, history, settings] = await Promise.all([this.ws("overview", { fresh, stale: !fresh }), this.ws("history"), this.ws("settings")]);
      this.data = data;
      this.history = history;
      this.settings = settings;
      this.overrides = { ...(settings.overrides || {}) };
      this.view = "tabs";
      this.render();
      // An older picture opened at once: get a fresh one quietly behind it.
      if (data.stale) {
        this.refreshing = true;
        this.render();
        this.ws("overview", { fresh: true, stale: false }).then((d) => (this.data = d)).catch(() => {}).finally(() => {
          this.refreshing = false;
          this.render();
        });
      }
      // The slower parts come in behind the first picture.
      const [extra, rates] = await Promise.all([
        this.ws("energy_extra").catch((e) => { this.extraError = e.message || String(e); return null; }),
        settings.mqtt ? this.ws("rates").catch((e) => { this.ratesError = e.message || String(e); return null; }) : Promise.resolve(null),
      ]);
      this.extra = extra;
      this.rates = rates;
      this.followCleaning();
      if (!this.disk) this.ws("disk").then((r) => { this.disk = r; this.render(); }).catch(() => {});
      if (rates) this.choice = { ...(rates.chosen || {}) };
      this.render();
    } catch (e) {
      this.message = e.code === "backup_without_database" ? this.t("backupNoDb") : e.code === "no_backup" ? this.t("backupNone") : this.t("error", { e: e.message || e });
      this.view = "tabs";
      this.render();
    }
  }

  // While the recorder cleans up, the progress is fetched again every minute.
  followCleaning() {
    clearTimeout(this._follow);
    if (!this.data?.cleaning) return;
    this._follow = setTimeout(async () => {
      try {
        if (this.isConnected) this.data = await this.ws("overview", { fresh: true, stale: false });
      } catch (e) { /* tried again next minute */ }
      if (this.view === "tabs") this.render();
      this.followCleaning();
    }, 60000);
  }

  disconnectedCallback() {
    clearTimeout(this._follow);
  }

  // ---------- overview ----------

  ring() {
    const d = this.data;
    const order = ["sensors", "energy", "lights", "signals", "other"].filter((g) => d.groups[g]);
    const total = order.reduce((a, g) => a + d.groups[g], 0) || 1;
    const c = 2 * Math.PI * 80;
    let offset = 0;
    const arcs = order.map((g) => {
      const len = (d.groups[g] / total) * c;
      const arc = `<circle cx="98" cy="98" r="80" stroke="${COLORS[g]}" stroke-dasharray="${Math.max(len - 2, 0.1)} ${c}" stroke-dashoffset="${-offset}"></circle>`;
      offset += len;
      return arc;
    }).join("");
    const legend = order.map((g) => `<span class="leg"><i style="background:${COLORS[g]}"></i>${this.t(`groups.${g}`)} ${Math.round((d.groups[g] / total) * 100)} %</span>`).join("");
    let text = d.growth > 0 ? this.t("growing", { n: this.bytes(d.growth) }) : this.t("healthy");
    if (d.growth > 0 && d.free) text += ` ${this.t("diskFull", { n: this.duration(d.free / d.growth) })}`;
    return `<div class="card ringcard">
      <div class="ring"><svg viewBox="0 0 196 196" aria-hidden="true"><g transform="rotate(-90 98 98)" fill="none" stroke-width="22"><circle cx="98" cy="98" r="80" stroke="var(--divider-color,#e8ecf1)"></circle>${arcs}</g></svg>
        <div class="center"><b>${d.size != null ? this.bytes(d.size) : this.num(d.rows, 0)}</b><span>${d.growth != null ? this.t("perDay", { n: this.bytes(Math.max(d.growth, 0)) }) : ""}</span></div></div>
      <div class="legend">${legend}</div>
      <p class="lead">${esc(text)}</p>
      <p class="muted small">${this.refreshing ? `<span class="spinner tiny"></span> ${this.t("refreshing")}` : esc(this.t("updated", { n: this.ago(d.at) }))}</p>
      ${d.size == null ? `<p class="muted small">${this.t("sizeUnknown")}</p>` : ""}
    </div>`;
  }

  ago(ts) {
    if (!ts) return this.t("agoNow");
    const min = Math.max(0, Math.round((Date.now() / 1000 - ts) / 60));
    if (min < 2) return this.t("agoNow");
    if (min < 120) return this.t("agoMin", { n: min });
    return this.t("agoHour", { n: Math.round(min / 60) });
  }

  duration(days) {
    if (days > 730) return this.t("years", { n: this.num(days / 365, 0) });
    if (days > 60) return this.t("months", { n: this.num(days / 30, 0) });
    return this.t("days", { n: this.num(days, 0) });
  }

  help(key) {
    return `<details class="q"><summary aria-label="?">?</summary><div class="tip">${esc(this.t(`help.${key}`))}</div></details>`;
  }

  validationGroups() {
    return new Set((this.extra?.validation || []).filter((v) => v.fix !== "info").map((v) => (["no_state", "entity_no_longer_recorded", "entity_not_recorded", "state_class_removed"].includes(v.type) ? v.type : v.id)));
  }

  score() {
    // A simple 0-100 health score and up to three things to do, most useful first.
    const d = this.data;
    const issues = this.visibleIssues().length;
    const vgroups = this.validationGroups().size;
    const warns = (d.health || []).filter((h) => h.level === "warn").length;
    const save = d.suggestion?.bytes || 0;
    const rates = this.ratesSaving();
    let score = 100;
    score -= Math.min(30, issues * 10);
    score -= Math.min(10, vgroups * 5);
    score -= Math.min(24, warns * 8);
    score -= d.size ? Math.round(Math.min(25, (save / d.size) * 50)) : save > 5e8 ? 10 : 0;
    if (d.growth > 0 && d.free) score -= d.free / d.growth < 90 ? 15 : d.free / d.growth < 365 ? 5 : 0;
    score = Math.max(0, score);
    const todo = [];
    if (issues) todo.push({ icon: "mdi:lightning-bolt", text: this.t("actEnergy", { n: issues }), act: "tab", tab: "energy", tone: "red" });
    if (save > 1e7 && !d.cleaning) todo.push({ icon: "mdi:broom", text: this.t("actClean", { n: this.bytes(save) }), act: "clean", tone: "blue" });
    if (rates > 1e7) todo.push({ icon: "mdi:timer-sand", text: this.t("actRates", { n: this.bytes(rates) }), act: "tab", tab: "settings", tone: "amber" });
    if (vgroups) todo.push({ icon: "mdi:chart-box-outline", text: this.t("actValidation"), act: "tab", tab: "energy", tone: "amber" });
    const grew = Math.max(0, ...(this.disk?.growth || []).map((g) => g.bytes));
    if (grew) todo.push({ icon: "mdi:harddisk", text: this.t("actDisk", { n: this.bytes(grew) }), act: "tab", tab: "disk", tone: "amber" });
    const grade = score >= 90 ? "great" : score >= 75 ? "good" : score >= 50 ? "fair" : "poor";
    return { score, grade, todo: todo.slice(0, 3) };
  }

  scoreCard() {
    const { score, grade, todo } = this.score();
    const d = this.data;
    const c = 2 * Math.PI * 30;
    const tone = { great: "var(--ed-green)", good: "var(--ed-green)", fair: "var(--ed-amber)", poor: "var(--ed-red)" }[grade];
    const days = d.growth > 0 && d.free ? d.free / d.growth : null;
    const tile = (icon, label, value) => `<div class="tile"><ha-icon icon="${icon}"></ha-icon><b>${esc(value)}</b><span>${esc(label)}</span></div>`;
    const list = todo.length
      ? `<div class="todo"><div class="eyebrow muted">${this.t("todo")}</div>${todo.map((x) => `<button class="tdo" data-act="${x.act}" ${x.tab ? `data-tab="${x.tab}"` : ""}><span class="ticon ${x.tone}"><ha-icon icon="${x.icon}"></ha-icon></span><span class="grow">${esc(x.text)}</span><ha-icon class="chev" icon="mdi:chevron-right"></ha-icon></button>`).join("")}</div>`
      : `<div class="empty small-empty"><ha-icon icon="mdi:party-popper"></ha-icon><b>${this.t("allGood")}</b><span class="muted small">${this.t("allGoodText")}</span></div>`;
    return `<div class="card span scorecard">
      <div class="scorehead"><div class="mini"><svg viewBox="0 0 72 72" aria-hidden="true"><g transform="rotate(-90 36 36)" fill="none" stroke-width="8" stroke-linecap="round"><circle cx="36" cy="36" r="30" stroke="var(--ed-track)"></circle><circle class="arc" cx="36" cy="36" r="30" stroke="${tone}" stroke-dasharray="${(score / 100) * c} ${c}"></circle></g></svg><b>${score}</b></div>
        <div class="grow"><div class="eyebrow muted">${this.t("score")}</div><div class="grade">${this.t(`grades.${grade}`)}</div><div class="muted small">${this.t("scoreOf", { n: score })}</div></div></div>
      <div class="tiles">${tile("mdi:database", this.t("statSize"), d.size != null ? this.bytes(d.size) : this.num(d.rows, 0))}${tile("mdi:trending-up", this.t("statGrowth"), d.growth != null ? this.bytes(Math.max(d.growth, 0)) : "–")}${tile("mdi:harddisk", this.t("statDisk"), days == null || days > 3650 ? this.t("statNever") : this.duration(days))}</div>
      ${list}</div>`;
  }

  ratesSaving() {
    if (!this.rates) return 0;
    const groups = this.rates.groups.reduce((a, g) => a + (g.saving.rare || 0), 0);
    return groups + (this.rates.signals?.saving || 0);
  }

  graph() {
    const d = this.data;
    // Days once there are a few; before that the hourly samples, so the graph starts at once.
    const daily = (d.sizes || []).map(([day, size]) => [new Date(`${day}T12:00:00`).getTime() / 86400000, size]);
    const pts = daily.length >= 3 ? daily : (d.samples || []).map(([ts, size]) => [ts / 86400, size]);
    if (pts.length < 2 || d.growth == null) return `<div class="card"><div class="head"><b>${this.t("graphTitle")}</b></div><p class="muted small">${this.t("graphFew")}</p></div>`;
    const last = pts[pts.length - 1];
    const ahead = 90;
    const optimised = Math.max(0, d.growth - this.ratesSaving() / 30);
    const asIs = [last[0] + ahead, last[1] + d.growth * ahead];
    const opt = [last[0] + ahead, Math.max(0, last[1] - (d.suggestion?.bytes || 0)) + optimised * ahead];
    const xs = [pts[0][0], asIs[0]];
    const ys = [Math.min(...pts.map((p) => p[1]), opt[1]) * 0.95, Math.max(...pts.map((p) => p[1]), asIs[1]) * 1.02];
    const W = 320, H = 140;
    const x = (v) => 8 + ((v - xs[0]) / (xs[1] - xs[0] || 1)) * (W - 16);
    const y = (v) => H - 18 - ((v - ys[0]) / (ys[1] - ys[0] || 1)) * (H - 30);
    const line = pts.map((p, i) => `${i ? "L" : "M"}${x(p[0]).toFixed(1)} ${y(p[1]).toFixed(1)}`).join(" ");
    return `<div class="card"><div class="head"><b>${this.t("graphTitle")}</b></div>
      <svg viewBox="0 0 ${W} ${H}" class="graph" role="img" aria-label="${esc(this.t("graphTitle"))}">
        <path d="${line}" fill="none" stroke="var(--primary-color,#0b6fa4)" stroke-width="3" stroke-linejoin="round"></path>
        <path d="M${x(last[0])} ${y(last[1])} L${x(asIs[0])} ${y(asIs[1])}" stroke="#d92d20" stroke-width="2.5" stroke-dasharray="6 5" fill="none"></path>
        <path d="M${x(last[0])} ${y(last[1])} L${x(opt[0])} ${y(opt[1])}" stroke="#22a06b" stroke-width="2.5" stroke-dasharray="6 5" fill="none"></path>
        <circle cx="${x(last[0])}" cy="${y(last[1])}" r="5" fill="var(--primary-color,#0b6fa4)"></circle>
        <text x="${x(asIs[0]) - 4}" y="${y(asIs[1]) - 6}" text-anchor="end" class="gl red">${this.bytes(asIs[1])}</text>
        <text x="${x(opt[0]) - 4}" y="${y(opt[1]) + 16}" text-anchor="end" class="gl green">${this.bytes(opt[1])}</text>
      </svg>
      ${d.provisional ? `<p class="muted small">${this.t("provisional")}</p>` : ""}
      <div class="legend left"><span class="leg"><i style="background:var(--primary-color,#0b6fa4)"></i>${this.t("graphNow")}</span><span class="leg"><i style="background:#d92d20"></i>${this.t("graphAsIs")}</span><span class="leg"><i style="background:#22a06b"></i>${this.t("graphOptimised")}</span></div>
    </div>`;
  }

  ratesCard() {
    if (!this.settings.mqtt) return "";
    const r = this.rates;
    const chosen = r?.chosen || {};
    const profile = r && Object.entries(r.profiles).find(([, lv]) => Object.entries(lv).every(([k, v]) => chosen[k] === v))?.[0];
    const status = !r || !Object.keys(chosen).length ? this.t("ratesNone") : profile ? this.t("ratesProfile", { p: this.t(`profiles.${profile}`) }) : this.t("ratesCustom");
    const save = this.ratesSaving();
    return `<div class="card"><div class="head"><span class="gicon climate"><ha-icon icon="mdi:speedometer-slow"></ha-icon></span><div class="grow"><b>${this.t("ratesCard")}</b>
        <div class="muted small">${esc(status)}${save ? ` · ${this.t("ratesSave", { n: this.bytes(save) })}` : ""}</div></div>
        <button class="soft" data-act="tab" data-tab="settings">${this.t("change")}</button></div></div>`;
  }

  cleaningCard() {
    const c = this.data.cleaning;
    if (!c) return "";
    const pct = Math.round(c.progress * 100);
    return `<div class="card"><div class="head"><span class="spinner tiny"></span><b>${this.t("cleaningTitle", { p: pct })}</b></div>
      <div class="bar big"><div style="width:${Math.max(3, pct)}%;background:var(--primary-color,#0b6fa4)"></div></div>
      <div class="small muted">${this.t("cleaningText")}</div></div>`;
  }

  suggestionCard() {
    const s = this.data.suggestion;
    if (!s.bytes) return `<div class="card okcard"><ha-icon icon="mdi:check-decagram"></ha-icon><span class="grow">${this.t("nothingToSave")}</span></div>`;
    return `<div class="card hero">
      <span class="eyebrow">${this.t("suggestion")}</span>
      <span class="big">${this.t("save", { n: this.bytes(s.bytes) })}</span>
      <span>${esc(this.t("saveText", { d: s.deleted.length, t: s.trim.length, k: s.keep_days }))}</span>
      <div class="row"><button class="white" data-act="clean">${this.t("cleanup")}</button></div>
    </div>`;
  }

  healthCard() {
    const items = this.data.health || [];
    if (!items.length) return "";
    const icon = { warn: "mdi:alert", info: "mdi:information-outline", ok: "mdi:check" };
    const text = (h) => this.t(`healthItems.${h.key}`, { ...h.data, size: this.bytes(h.data?.size), date: h.data?.date ? new Date(h.data.date).toLocaleDateString(LOCALE[this.lang]) : "" });
    return `<div class="card"><div class="head"><b>${this.t("health")}</b></div>
      ${items.map((h) => `<div class="hrow ${h.level}"><ha-icon icon="${icon[h.level]}"></ha-icon><span class="grow">${esc(text(h))}</span>
        ${h.fix === "purge" ? `<button class="soft" data-act="purgeNow">${this.t("purgeNow")}</button>` : h.fix === "rescue" ? `<button class="soft" data-act="rsOpen">${this.t("rsOpen")}</button>` : ""}</div>`).join("")}</div>`;
  }

  recommendCard() {
    const recs = this.data.recommend || [];
    const ext = this.data.usage?.external || [];
    if (!recs.length && !ext.length) return "";
    const row = (r, i) => {
      const n = this.bytes(r.bytes);
      const title = r.kind === "keep" ? this.t("recKeep", { d: r.days, name: r.name, n }) : r.kind === "unprotect" ? this.t("recUnprotect", { d: r.days, name: r.name, n })
        : this.t("recAll", { d: r.days, k: r.from, n });
      const why = r.kind === "keep" ? this.t("recKeepWhy", { g: r.days - 2 }) + (r.why?.length ? ` (${r.why.join(", ")})` : "")
        : r.kind === "unprotect" ? this.t("recUnprotectWhy") : this.t("recAllWhy", { d: r.days });
      return `<div class="irow"><div class="grow"><div class="name">${esc(title)}</div><div class="small muted">${esc(why)}</div>
        ${r.kind === "keep_all" ? `<pre>${esc(r.yaml)}</pre>` : ""}</div>
        ${r.kind === "keep_all" ? `<button class="soft" data-act="recCopy" data-i="${i}">${this.t(this.copied === i ? "copied" : "copy")}</button>` : `<button class="soft" data-act="recDo" data-i="${i}">${this.t("recDo")}</button>`}</div>`;
    };
    return `<div class="card"><div class="head"><b>${this.t("recTitle")}</b></div>${recs.map(row).join("")}
      ${ext.length ? `<div class="hrow warn"><ha-icon icon="mdi:eye-off-outline"></ha-icon><span>${esc(this.t("recExternal", { list: ext.join(", ") }))}</span></div>` : ""}</div>`;
  }

  backupCard() {
    const parts = this.data.backup_parts || [];
    const last = (this.data.health || []).find((h) => h.key === "backup")?.data?.size;
    if (!parts.length) return "";
    return `<div class="card"><div class="head"><b>${this.t("bkTitle")}</b></div>
      ${last ? `<p class="small muted">${esc(this.t("bkLast", { n: this.bytes(last) }))} · ${esc(this.t("bkDb", { n: this.bytes(this.data.size) }))}</p>` : ""}
      ${parts.map((p) => `<div class="drow"><span class="mono small grow">${esc(p.name)}</span><span class="small muted">${esc(this.t(`bkKind.${p.kind}`))}</span><span class="nowrap">${this.bytes(p.bytes)}</span></div>`).join("")}</div>`;
  }

  // ---------- bring history back (rescue.py) ----------

  rescueCard() {
    const r = this.rs || {};
    if (!r.loaded) { this.rsLoad(); return ""; }
    const date = (v) => v ? new Date(typeof v === "number" ? v * 1000 : v).toLocaleDateString(LOCALE[this.lang]) : "";
    const st = r.status || {};
    let body;
    if (st.state === "running") body = `<div class="hrow info"><div class="spinner small-spin"></div><span>${esc(this.t("rsRunning", { d: st.done || 0, t: st.total || "…" }))}</span></div>`;
    else if (r.scanning) body = `<div class="spinner small-spin"></div>`;
    else if (r.scan) {
      const s = r.scan, n = s.items.length + (s.more || 0);
      const energy = s.items.filter((x) => x.sum).length;
      const notes = [energy ? this.t("rsEnergy", { n: energy }) : "", s.missing ? this.t("rsMissing", { n: s.missing }) : "", s.unit_changed ? this.t("rsUnit", { n: s.unit_changed }) : ""].filter(Boolean);
      body = n ? `<p><b>${esc(this.t("rsFound", { n, h: s.items.reduce((a, x) => a + x.hours, 0), a: date(s.from), b: date(s.to) }))}</b></p>
          ${notes.length ? `<p class="muted small">${esc(notes.join(" · "))}</p>` : ""}
          <p class="muted small">${esc(s.items.slice(0, 6).map((x) => x.name).join(", "))}${n > 6 ? " " + esc(this.t("rsMore", { n: n - 6 })) : ""}</p>
          <p class="muted small">${this.t("rsDetail")}</p>
          <label class="irow pick nob"><input type="checkbox" id="rsBackup" ${r.backup !== false ? "checked" : ""}><span class="box"></span><span class="grow">${this.t("rsBackup")}</span></label>
          <div class="row"><button class="ghost" data-act="rsBack">${this.t("back")}</button><button class="primary" data-act="rsBring">${this.t("rsBring", { n })}</button></div>`
        : `<p class="muted">${this.t("rsNothing")}</p><div class="row"><button class="ghost" data-act="rsBack">${this.t("back")}</button></div>`;
    } else {
      const row = (x) => `<div class="drow"><div class="grow"><div>${esc(this.t(`rsKind.${x.kind}`))}</div><div class="muted small">${esc(x.name)} · ${date(x.date)} · ${this.bytes(x.size)}</div></div>
        ${x.encrypted ? `<span class="muted small">${this.t("rsEncrypted")}</span>` : x.has_db === false ? `<span class="muted small">${this.t("rsNoDb")}</span>` : `<button class="soft" data-act="rsScan" data-id="${esc(x.id)}">${this.t("rsCheck")}</button>`}</div>`;
      body = `${(r.sources || []).length ? r.sources.map(row).join("") : `<p class="muted small">${this.t("rsNone")}</p>`}
        <div class="drow"><input id="rsUrl" class="search grow" placeholder="${esc(this.t("rsUrlPh"))}" aria-label="${esc(this.t("rsUrl"))}" value="${esc(r.url || "")}"><button class="soft" data-act="rsScanUrl">${this.t("rsCheck")}</button></div>`;
    }
    return `<div class="card span" id="rescue"><div class="head"><h2>${this.t("rsTitle")}</h2></div><p class="muted small">${this.t("rsIntro")}</p>
      ${r.error ? `<p class="red small">${esc(r.error)}</p>` : ""}${st.state === "done" && !r.scan ? `<p class="green small">${esc(this.t("rsDone", { n: st.done, h: st.hours }))}</p>` : ""}
      ${st.state === "failed" ? `<p class="red small">${esc(this.t("rsFailed", { e: st.error || "" }))}</p>` : ""}${body}</div>`;
  }

  rsLoad() {
    this.rs = { ...(this.rs || {}), loaded: true };
    this.ws("rescue_sources").then((r) => { this.rs.sources = r.sources; this.rs.status = r.status; if (r.status?.state === "running") this.rsPoll(); })
      .catch(() => (this.rs.sources = [])).finally(() => this.render());
  }

  rsPoll() {
    clearTimeout(this._rsT);
    this._rsT = setTimeout(() => this.ws("rescue_status").then((st) => {
      this.rs.status = st;
      if (st.state === "running") this.rsPoll(); else this.rs.scan = null;
      if (this.tab === "data") this.render();
    }).catch(() => {}), 3000);
  }

  rsScan(id) {
    Object.assign(this.rs, { scanning: true, scan: null, error: "", source: id });
    this.render();
    this.ws("rescue_scan", { source: id }).then((s) => (this.rs.scan = s))
      .catch((e) => (this.rs.error = this.t(`rsErr.${e.code}`) !== `rsErr.${e.code}` ? this.t(`rsErr.${e.code}`) : this.t("error", { e: e.message || e.code })))
      .finally(() => { this.rs.scanning = false; this.render(); });
  }

  // ---------- moving the database ----------

  moveCard() {
    const m = this.move;
    if (!m) {
      if (!this._moveAsked) { this._moveAsked = true; this.ws("move_info").then((x) => { this.move = x; this.render(); }).catch(() => {}); }
      return "";
    }
    const yaml = "recorder:\n  db_url: !secret recorder_db_url";
    const secret = "recorder_db_url: mysql://homeassistant:PASSWORD@core-mariadb/homeassistant?charset=utf8mb4";
    const key = m.engine === "sqlite" ? "mvSteps" : "mvBackSteps";
    const steps = (TEXT[this.lang] || EN)[key] || EN[key];
    return `<div class="card"><h2>${this.t("mvTitle")}</h2>
      <p class="muted small">${esc(m.engine === "sqlite" ? this.t("mvSqlite") : this.t("mvOther", { e: m.engine }))}</p>
      <ol class="small">${steps.map((x) => `<li>${esc(x)}</li>`).join("")}</ol>
      ${m.engine === "sqlite" ? `<pre>${esc(yaml)}</pre><pre>${esc(secret)}</pre>
        <div class="row"><a class="soft" href="/hassio/addon/core_mariadb/info" target="_top">${this.t("mvAddon")}</a></div>` : ""}</div>`;
  }

  aiCard() {
    if (!this.settings.ai) return "";
    if (this.aiText) return `<div class="card"><div class="head"><ha-icon icon="mdi:creation"></ha-icon><b>${this.t("explain")}</b></div><p class="lead left">${esc(this.aiText)}</p></div>`;
    return `<button class="ghost aibtn" data-act="explain" ${this.explaining ? "disabled" : ""}><ha-icon icon="mdi:creation"></ha-icon> ${this.t(this.explaining ? "explaining" : "explain")}</button>`;
  }

  recentCard() {
    const list = this.history.slice(0, 5);
    if (!list.length) return "";
    const label = (r) => ({
      energy: () => this.t("recEnergy", { n: r.issues.length }),
      rates: () => this.t("recRates", { n: r.done.throttles.length + r.done.disabled.length + r.done.enabled.length }),
      energy_devices: () => this.t("recDevices", { n: r.added.length }),
      stats: () => this.t("recStats", { n: r.fixed }),
      filter: () => this.t("recFilter", { n: r.entities.length }),
      cleanup: () => this.t("recClean", { n: r.deleted.length + r.trim.length }),
      disk: () => this.t("recDisk", { a: this.t(`dkAct.${r.action}`) }),
    }[r.kind] || (() => r.kind))();
    const extra = (r) => {
      if (r.kind !== "cleanup") return "";
      const bits = [];
      if (r.freed) bits.push(this.t("recFreed", { n: this.bytes(r.freed) }));
      if (r.repack_skipped === "engine") bits.push(this.t("recByHand"));
      else if (r.repack_skipped) bits.push(this.t("recNoRoom"));
      else if (r.repacking) bits.push(this.t("recRepacking"));
      else if (r.saved) bits.push(this.t("recSmaller", { n: this.bytes(r.saved) }));
      return bits.length ? ` · ${esc(bits.join(" · "))}` : "";
    };
    const action = (r) => r.kind === "disk" ? ""
      : r.kind !== "cleanup" && r.kind !== "stats"
      ? (r.undone ? `<span class="muted small">${this.t("undone")}</span>` : `<button class="soft" data-act="undo" data-id="${r.id}">${this.t("undo")}</button>`)
      : r.finished && !r.repacking && !r.saved && (!r.repack_skipped || r.repack_skipped === "engine") ? `<button class="soft" data-act="repackNow" data-id="${r.id}">${this.t("repackNow")}</button>` : "";
    const row = (r) => `<div class="irow"><div class="grow"><div class="name">${esc(label(r))}</div>
        <div class="muted small">${esc(this.when(r.at))}${extra(r)}</div></div>${action(r)}</div>`;
    return `<div class="card"><div class="head"><b>${this.t("recent")}</b></div>${list.map(row).join("")}</div>`;
  }

  overviewTab() {
    return `${this.scoreCard()}${this.ring()}${this.cleaningCard()}${this.aiCard()}${this.suggestionCard()}${this.recommendCard()}${this.ratesCard()}${this.graph()}${this.healthCard()}${this.backupCard()}${this.recentCard()}
      <button class="link center-link" data-act="fresh"><ha-icon icon="mdi:refresh"></ha-icon> ${this.t("fresh")}</button>
      <clahen86-kofi class="span" name="Database Doctor" lang="${esc(this.lang)}"></clahen86-kofi>`;
  }

  // ---------- energy ----------

  issueText(i) {
    const u = i.unit || "";
    if (i.kind === "gap") return this.t("gap", { m: i.missing, v: this.num(i.value), u });
    return i.kind === "spike" ? this.t("spike", { v: this.num(i.value), u, e: `${this.num(i.expected, 2)} ${u}` }) : this.t("negative", { v: this.num(i.value), u });
  }

  issueExtra(i) {
    const cause = i.cause === "unavailable" ? this.t("causeUnavailable") : i.cause === "zero" ? this.t("causeZero") : "";
    const paired = this.data.energy_issues.some((c) => c.cost_of === i.statistic_id && c.start === i.start);
    return `${cause ? `<div class="small muted">${esc(cause)}</div>` : ""}${paired ? `<div class="small muted">${this.t("costNote")}</div>` : ""}`;
  }

  visibleIssues() {
    const all = this.data.energy_issues;
    return all.filter((i) => !i.cost_of || !all.some((e) => e.statistic_id === i.cost_of && e.start === i.start));
  }

  energyTab() {
    const issues = this.visibleIssues();
    const row = (i) => `<label class="irow pick"><input type="checkbox" data-pick="${esc(i.id)}" ${this.picked.has(i.id) ? "checked" : ""}><span class="box"></span>
        <div class="grow"><div class="name">${esc(i.name)}</div><div class="small ${i.kind === "spike" ? "red" : "amber"}">${esc(this.issueText(i))}</div>
        <div class="muted small">${esc(this.when(i.start))}</div>${this.issueExtra(i)}</div></label>`;
    const errors = issues.length
      ? `<div class="card"><div class="head"><i class="dot" style="background:#d92d20"></i><b>${this.t("energyErrors")}</b><span class="muted small right">${this.t("found", { n: issues.length })}</span></div>
          <p class="muted small">${this.t("energyIntro")}</p>${issues.map(row).join("")}
          <button class="primary" data-act="fixPicked" ${this.picked.size ? "" : "disabled"}>${this.t("fixN", { n: this.picked.size })}</button></div>`
      : `<div class="card okcard"><ha-icon icon="mdi:lightning-bolt-circle"></ha-icon><span>${this.t("noErrors")}</span></div>`;
    if (!issues.length && this.extra && !this.validationGroups().size && !(this.extra.unaccounted?.candidates || []).length) {
      return `<div class="card span empty"><ha-icon icon="mdi:lightning-bolt-circle"></ha-icon><b>${this.t("energyAllGood")}</b><span class="muted">${this.t("noErrors")}</span></div>${this.validationCard()}${this.unaccountedCard()}`;
    }
    return `${errors}${this.validationCard()}${this.unaccountedCard()}`;
  }

  validationCard() {
    if (!this.extra) return `<div class="card">${this.extraError ? `<p class="muted">${esc(this.t("error", { e: this.extraError }))}</p>` : `<div class="spinner small-spin"></div>`}</div>`;
    const list = this.extra.validation || [];
    if (!list.length) return `<div class="card okcard"><ha-icon icon="mdi:chart-box-outline"></ha-icon><span>${this.t("validationNone")}</span></div>`;
    // Old statistics of entities that are gone or not recorded: one group each, with one button for all.
    const energy = new Set(list.filter((v) => v.in_energy).map((v) => v.statistic_id));
    const groupTypes = ["no_state", "entity_no_longer_recorded", "entity_not_recorded", "state_class_removed"];
    const groups = groupTypes.map((type) => ({ type, items: list.filter((v) => v.type === type) })).filter((g) => g.items.length);
    const single = list.filter((v) => !groupTypes.includes(v.type));
    const group = (g) => {
      const open = this.openGroups.has(`v:${g.type}`);
      const inEnergy = g.items.filter((v) => energy.has(v.statistic_id));
      const free = g.items.filter((v) => !energy.has(v.statistic_id));
      return `<div class="vgroup"><div class="name">${esc(this.t(`vgroups.${g.type}`, { n: g.items.length }))}</div>
        <div class="small muted">${esc(g.items[0].fix === "info" ? this.t("vinfo") : this.t(`vexplain.${g.type}`))}</div>
        ${g.items[0].fix === "info" ? "" : `<div class="small ${inEnergy.length ? "amber" : "green"}">${esc(inEnergy.length ? this.t("vinEnergy", { n: inEnergy.length }) : this.t("vnotEnergy"))}</div>`}
        <div class="row wrap">${free.length && g.items[0].fix !== "info" ? `<button class="soft redbg" data-act="clearGroup" data-type="${g.type}">${esc(this.t("vclearAll", { n: free.length }))}</button>` : ""}
          <button class="link" data-act="toggleGroup" data-key="v:${g.type}">${this.t("vshow")} <ha-icon icon="${open ? "mdi:chevron-up" : "mdi:chevron-down"}"></ha-icon></button></div>
        ${open ? `<div class="vlist">${g.items.map((v) => `<div class="mono small">${esc(v.statistic_id)}${energy.has(v.statistic_id) ? ` <span class="pill blue">${this.t("groups.energy")}</span>` : ""}</div>`).join("")}</div>` : ""}
      </div>`;
    };
    const row = (v) => {
      const text = this.t(`vtypes.${v.type}`, { from: v.data.metadata_unit || "?", to: v.data.state_unit || "?" });
      const action = v.fix === "open"
        ? `<a class="soft linkbtn" href="/developer-tools/statistics" target="_top">${this.t("vfix.open")}</a>`
        : `<button class="soft ${v.fix === "clear" ? "redbg" : ""}" data-act="fixValidation" data-id="${esc(v.id)}">${esc(this.t(`vfix.${v.fix}`, { to: v.data.state_unit || "" }))}</button>`;
      return `<div class="irow"><div class="grow"><div class="name">${esc(v.name)}</div><div class="small muted">${esc(text)}</div><div class="mono small muted">${esc(v.statistic_id)}</div></div>${action}</div>`;
    };
    return `<div class="card"><div class="head"><i class="dot" style="background:#f59e0b"></i><b>${this.t("validation")}</b>${this.help("validation")}<span class="muted small right">${this.t("found", { n: list.length })}</span></div>
      ${groups.map(group).join("")}${single.map(row).join("")}<p class="muted small">${this.t("clearWarn")}</p></div>`;
  }

  unaccountedCard() {
    const u = this.extra?.unaccounted;
    if (!u) return "";
    const share = u.share != null && u.share > 0.1;
    const sug = u.suggestions || [];
    const row = (s) => `<label class="irow pick"><input type="checkbox" data-meter="${esc(s.statistic_id)}" ${this.mpicked.has(s.statistic_id) ? "checked" : ""}><span class="box"></span>
        <div class="grow"><div class="name">${esc(s.name)}</div><div class="muted small">${this.num(s.kwh)} kWh · <span class="mono">${esc(s.statistic_id)}</span></div></div></label>`;
    return `<div class="card"><div class="head"><span class="gicon meters"><ha-icon icon="mdi:chart-donut"></ha-icon></span><div class="grow"><b>${this.t("unaccounted")}</b>
        <div class="muted small">${esc(share ? this.t("unaccountedText", { p: `${Math.round(u.share * 100)} %`, d: u.days }) : this.t("unaccountedOk"))}</div></div></div>
      ${share ? `<div class="bar big"><div style="width:${Math.round((1 - u.share) * 100)}%;background:#22a06b"></div></div>` : ""}
      ${sug.length ? `<b class="small">${this.t("addMeters")}</b>${sug.map(row).join("")}<button class="primary" data-act="addMeters" ${this.mpicked.size ? "" : "disabled"}>${this.t("add", { n: this.mpicked.size })}</button>` : ""}
    </div>`;
  }

  // ---------- data ----------

  rows() {
    // One row per device (or entity without one); all signal-strength entities together in one row.
    const rows = new Map();
    for (const e of this.data.entities) {
      const key = SIGNAL.test(e.entity_id) && !e.deleted ? "signals" : e.device ? `d:${e.device}` : `e:${e.entity_id}`;
      if (!rows.has(key)) rows.set(key, { key, name: key === "signals" ? this.t("signalsRow") : e.device_name || e.name, entities: [], group: key === "signals" ? "signals" : e.group });
      rows.get(key).entities.push(e);
    }
    return [...rows.values()].map((r) => {
      r.bytes = r.entities.reduce((a, e) => a + e.bytes, 0);
      r.per_day = r.entities.reduce((a, e) => a + e.per_day, 0);
      r.deleted = r.entities.every((e) => e.deleted);
      r.used = r.entities.some((e) => e.used_in.length);
      r.history = r.entities.some((e) => e.history_used);
      r.protected = r.entities.some((e) => e.protected);
      r.kept = Math.max(0, ...r.entities.map((e) => e.keep_days || 0)) || null;
      const busy = r.per_day >= 500;
      r.status = r.deleted ? "deleted" : r.protected ? "protected" : r.history ? "history" : r.used ? (busy ? "value_busy" : "value") : busy ? "busy" : "clean";
      return r;
    }).sort((a, b) => b.bytes - a.bytes);
  }

  // The Zigbee2MQTT sensor device behind a row, when Database Doctor can make it save less often.
  lowerable(r) {
    if (!this.rates || !r.key.startsWith("d:")) return null;
    const id = r.key.slice(2);
    for (const g of this.rates.groups) {
      const d = g.devices.find((x) => x.id === id);
      if (d) return d.level === "rare" || (d.used && d.level === "normal") ? null : d;
    }
    return null;
  }

  dataRow(r, max) {
    const open = this.openRows.has(r.key);
    const pct = Math.max(2, Math.round((r.bytes / (max || 1)) * 100));
    const pill = { deleted: "grey", history: "blue", protected: "grey", value: "blue", value_busy: "amber", busy: "amber", clean: "green" }[r.status];
    const excluded = new Set(this.settings.exclude || []);
    const stop = !r.used && !r.deleted && !r.entities.every((e) => excluded.has(e.entity_id));
    const lower = !r.protected && ["busy", "value", "value_busy"].includes(r.status) ? this.lowerable(r) : null;
    const action = r.deleted
      ? `<button class="soft redbg" data-act="cleanRow" data-key="${esc(r.key)}">${this.t("remove")}</button>`
      : r.status === "value_busy" ? `<button class="soft" data-act="trimRow" data-key="${esc(r.key)}">${this.t("trimRow")}</button>${lower ? `<button class="soft" data-act="lowerRow" data-key="${esc(r.key)}">${this.t("lower")}</button>` : ""}`
      : lower ? `<button class="soft" data-act="lowerRow" data-key="${esc(r.key)}">${this.t("lower")}</button>`
      : stop && !r.protected ? `<button class="soft" data-act="stopRow" data-key="${esc(r.key)}">${this.t("stopSaving")}</button>` : "";
    const statusText = r.status === "busy" && !lower ? this.t("busyOnly") : ["clean", "busy", "deleted"].includes(r.status) ? this.t(`status.${r.status}`) : this.t(`st2.${r.status}`);
    const details = open ? r.entities.map((e) => `<div class="sub">
        <div class="line"><span>${esc(e.name)}</span><span class="nowrap muted">${this.bytes(e.bytes)}</span></div>
        <div class="mono small muted">${esc(e.entity_id)} · ${esc(this.t("rows", { n: this.num(e.rows, 0), d: this.num(e.per_day, 0) }))}</div>
        ${e.used_in.length ? `<div class="chips">${e.used_in.slice(0, 8).map((u) => `<span class="chip ${u.history ? "hist" : ""}"><ha-icon icon="${USE_ICON[u.kind] || "mdi:link"}"></ha-icon>${esc(u.kind === "energy" ? this.t("groups.energy") : u.name)}${u.history ? ` · ${this.t("historyTag")}` : ""}</span>`).join("")}</div>` : `<div class="small muted">${this.t("unused")}</div>`}
        <div class="row wrap">${!e.deleted ? `<button class="link small" data-act="protect" data-id="${esc(e.entity_id)}">${e.protected ? this.t("protectOff") : this.t("protectOn")}</button>${this.help("protect")}` : ""}
        ${e.keep_days ? `<button class="link small" data-act="unkeep" data-id="${esc(e.entity_id)}">${this.t("unkeep")}</button>` : ""}</div>
      </div>`).join("") : "";
    return `<div class="erow">
      <button class="rowhead" data-act="toggleRow" data-key="${esc(r.key)}" aria-expanded="${open}">
        <span class="line"><span class="name">${esc(r.name)}</span><span class="nowrap">${this.bytes(r.bytes)}</span></span>
        <span class="bar"><span style="width:${pct}%;background:${COLORS[r.group] || COLORS.other}"></span></span>
        <span class="meta"><span class="pill ${pill}">${esc(statusText)}</span>${r.kept ? `<span class="pill grey">${esc(this.t("keptPill", { k: r.kept }))}</span>` : ""}${r.entities.length > 1 ? `<span class="muted small">${this.t("nEntities", { n: r.entities.length })}</span>` : ""}<ha-icon class="chev" icon="${open ? "mdi:chevron-up" : "mdi:chevron-down"}"></ha-icon></span>
      </button>
      ${action ? `<div class="rowact">${action}</div>` : ""}
      ${details}
    </div>`;
  }

  dataTab() {
    const q = this.query.trim().toLowerCase();
    const all = this.rows();
    const groupsOf = { clean: ["clean", "busy", "value_busy"], used: ["history", "value", "value_busy", "protected"], deleted: ["deleted"] };
    const inFilter = (r, f) => f === "all" || groupsOf[f].includes(r.status);
    const list = all.filter((r) => inFilter(r, this.filter) && (!q || r.name.toLowerCase().includes(q) || r.entities.some((e) => e.entity_id.includes(q))));
    const max = list[0]?.bytes || 1;
    const chips = ["all", "clean", "used", "deleted"].map((f) => `<button class="fchip ${this.filter === f ? "on" : ""}" data-act="filter" data-filter="${f}">${this.t(`filters.${f}`)} <span>${all.filter((r) => inFilter(r, f)).length}</span></button>`).join("");
    const u = this.data.usage || {};
    const unseen = (u.unseen_addons || []).length ? `<div class="card warncard"><ha-icon icon="mdi:eye-off-outline"></ha-icon><div class="grow small">${esc(this.t("unseen", { list: u.unseen_addons.join(", ") }))}</div></div>` : "";
    return `${unseen}${this.rescueCard()}<div class="card span"><div class="head"><h2>${this.t("dataTitle")}</h2>${this.help("history")}</div>
        ${(u.outside_read || []).length ? `<div class="small muted">${esc(this.t("outsideRead", { list: u.outside_read.join(", ") }))}</div>` : ""}
        <div class="fchips">${chips}</div>
        <input id="q" class="search" type="search" placeholder="${this.t("search")}" value="${esc(this.query)}" aria-label="${this.t("search")}">
        ${this.toast ? `<p class="small green">${esc(this.toast)}</p>` : ""}
        ${list.slice(0, this.limit).map((r) => this.dataRow(r, max)).join("")}
        ${list.length > this.limit ? `<button class="link" data-act="more">${this.t("showMore")} (${list.length - this.limit})</button>` : ""}
      </div>`;
  }

  // ---------- settings ----------

  ratesSection() {
    if (!this.settings.mqtt) return "";
    const r = this.rates;
    if (!r) return `<div class="card"><h2>${this.t("ratesTitle")}</h2>${this.ratesError ? `<p class="muted">${esc(this.t("error", { e: this.ratesError }))}</p>` : `<div class="spinner small-spin"></div>`}</div>`;
    if (!r.groups.length && !r.signals.count) return `<div class="card"><h2>${this.t("ratesTitle")}</h2><p class="muted">${this.t("noZ2m")}</p></div>`;
    const cur = (key, fallback) => this.choice[key] || fallback;
    const seg = (key, options, current) => `<div class="seg" role="radiogroup">${options.map((o) => `<button role="radio" aria-checked="${current === o}" class="${current === o ? "on" : ""}" data-act="level" data-key="${key}" data-level="${o}">${key === "signals" ? this.t(o) : this.t(`levels.${o}`)}</button>`).join("")}</div>`;
    const deviceRow = (d) => `<div class="drow"><span class="grow">${esc(d.name)}${d.used ? ` <span class="pill blue">${this.t("status.used")}</span>` : ""}</span>
        <select data-device="${d.id}" aria-label="${esc(d.name)}">${["group", "often", "normal", "rare", "never"].map((o) => `<option value="${o}" ${(this.overrides[d.id] || "group") === o ? "selected" : ""}>${this.t(`levels.${o}`)}</option>`).join("")}</select></div>`;
    const group = (g) => {
      const level = cur(g.key, g.level);
      const save = g.saving[level] || 0;
      const open = this.openGroups.has(g.key);
      return `<div class="card"><div class="head"><span class="gicon ${g.key}"><ha-icon icon="${GROUP_ICON[g.key]}"></ha-icon></span><div class="grow"><b>${this.t(`rgroups.${g.key}`)}</b>
          <div class="muted small">${this.t("nDevices", { n: g.devices.length })}${save ? ` · ${this.t("perMonth", { n: this.bytes(save) })}` : ""}</div></div></div>
        ${seg(g.key, ["often", "normal", "rare"], level)}
        <div class="muted small">${this.t(`levelHelp.${level}`)}</div>
        <button class="link" data-act="toggleGroup" data-key="${g.key}">${this.t("devicesShow")} <ha-icon icon="${open ? "mdi:chevron-up" : "mdi:chevron-down"}"></ha-icon></button>
        ${open ? g.devices.map(deviceRow).join("") : ""}</div>`;
    };
    const sig = r.signals;
    const profile = Object.entries(r.profiles).find(([, lv]) => Object.entries(lv).every(([k, v]) => this.choice[k] === v))?.[0];
    const skipped = r.skipped || [];
    return `<div class="card"><div class="head"><h2>${this.t("ratesTitle")}</h2>${this.help("rates")}</div><p class="muted small">${this.t("ratesIntro")}</p>
        <b>${this.t("profile")}</b><div class="profiles">${Object.keys(r.profiles).map((p) => `<button class="${profile === p ? "on" : ""}" data-act="profile" data-profile="${p}">${this.t(`profiles.${p}`)}</button>`).join("")}</div></div>
      ${r.groups.map(group).join("")}
      ${sig.count ? `<div class="card"><div class="head"><span class="gicon signals"><ha-icon icon="mdi:signal"></ha-icon></span><div class="grow"><b>${this.t("signals")}</b>
          <div class="muted small">${this.t("signalsText", { n: sig.can_off })}${sig.saving ? ` · ${this.t("perMonth", { n: this.bytes(sig.saving) })}` : ""}</div></div></div>${seg("signals", ["on", "off"], cur("signals", sig.level))}</div>` : ""}
      ${skipped.length ? `<details class="card why"><summary><b>${this.t("whyNot")}</b> <span class="muted small">(${skipped.length})</span></summary>
          ${skipped.map((s) => `<div class="irow"><div class="grow"><div class="name">${esc(s.name)}</div><div class="small muted">${esc(this.t(`reasons.${s.reason}`, { d: s.detail }))}</div></div></div>`).join("")}</details>` : ""}
      <div class="actions"><button class="primary" data-act="applyRates">${this.t("applyRates")}</button></div>`;
  }

  // ---------- the whole disk (disk.py) ----------

  diskTab() {
    const k = this.disk;
    if (!k && this.diskError) return `<div class="card"><p class="red">${esc(this.diskError)}</p><button class="soft" data-act="dkFresh">${this.t("dkFresh")}</button></div>`;
    if (!k) {
      if (!this.diskLoading) this.diskLoad();
      return `<div class="card working"><div class="spinner"></div><b>${this.t("dkCounting")}</b></div>`;
    }
    const date = (v) => v ? new Date(v.length === 10 ? `${v}T12:00:00` : v).toLocaleDateString(LOCALE[this.lang], { day: "numeric", month: "short" }) : "";
    const u = k.usage;
    let top;
    if (u) {
      const total = u.total || k.total;
      const parts = Object.entries(u.parts).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
      const free = Math.max(0, total - u.used);
      top = `<div class="card"><div class="head"><b>${this.t("dkTitle")}</b></div>
        <p class="muted small">${esc(this.t("dkUsed", { u: this.bytes(u.used), t: this.bytes(total), f: this.bytes(free) }))}</p>
        <div class="bar big dstack">${parts.map(([key, n]) => `<div style="width:${(n / total) * 100}%;background:${DISK_COLORS[key] || "#64748b"}"></div>`).join("")}</div>
        ${parts.map(([key, n]) => `<div class="drow"><span class="dot" style="background:${DISK_COLORS[key] || "#64748b"}"></span><span class="grow">${esc(this.t(`dkParts.${key}`) || key)}</span><span class="nowrap">${this.bytes(n)}</span></div>`).join("")}
        <div class="drow"><span class="dot" style="background:var(--secondary-background-color,#eef1f4)"></span><span class="grow">${this.t("dkParts.free")}</span><span class="nowrap">${this.bytes(free)}</span></div></div>`;
    } else {
      top = `<div class="card"><div class="head"><b>${this.t("dkTitle")}</b></div><p class="small">${esc(this.t("dkNoSup", { f: this.bytes(k.free), t: this.bytes(k.total) }))}</p></div>`;
    }
    const grow = (k.growth || []).map((g) => {
      const title = g.kind === "system" ? this.t("dkGrowSystem", { n: this.bytes(g.bytes), d: date(g.since) }) : this.t("dkGrowApp", { name: g.name, n: this.bytes(g.bytes), d: date(g.since) });
      const apps = g.kind === "system" ? (u?.running || []).map((a) => `<div class="drow"><span class="grow">${esc(a.name)}</span><button class="soft" data-act="dkRestart" data-slug="${esc(a.slug)}" data-name="${esc(a.name)}">${this.t("dkRestart")}</button></div>`).join("") : "";
      return `<div class="card"><div class="hrow warn"><ha-icon icon="mdi:alert"></ha-icon><div class="grow"><b>${esc(title)}</b>
        <div class="small muted">${esc(this.t(g.kind === "system" ? "dkGrowSystemWhy" : "dkGrowAppWhy"))}</div></div></div>${apps}</div>`;
    }).join("");
    const appsCard = u?.apps?.length ? `<div class="card"><div class="head"><b>${this.t("dkApps")}</b></div>
      ${u.apps.filter((a) => a.bytes >= 1e7).map((a) => `<div class="drow"><span class="grow">${esc(a.name)}</span><span class="nowrap">${this.bytes(a.bytes)}</span></div>`).join("")}</div>` : "";
    const b = k.backups;
    let bk = "";
    if (b) {
      const f = Object.fromEntries((b.findings || []).map((x) => [x.key, x]));
      const old = (b.items || []).filter((x) => (b.old_manual || []).includes(x.id));
      bk = `<div class="card"><div class="head"><b>${this.t("dkBackups")}</b><button class="soft right" data-act="dkBackupSettings">${this.t("dkSettings")}</button></div>
        <p class="muted small">${esc(b.count ? this.t("dkBkSummary", { n: b.count, b: this.bytes(b.local_bytes) }) : this.t("dkBkNone"))}</p>
        ${f.only_here ? `<div class="hrow warn"><ha-icon icon="mdi:alert"></ha-icon><span class="grow">${esc(this.t("dkOnlyHere"))}</span></div>` : ""}
        ${f.keep_all ? `<div class="hrow info"><ha-icon icon="mdi:information-outline"></ha-icon><span class="grow">${esc(this.t("dkKeepAll", { n: f.keep_all.n, b: this.bytes(f.keep_all.bytes) }))}</span><button class="soft" data-act="dkKeep">${this.t("dkKeep3")}</button></div>` : ""}
        ${old.length ? `<p class="small">${esc(this.t("dkOldManual"))}</p>${old.map((x) => `<div class="drow"><span class="grow">${esc(x.name)} <span class="muted small">${esc(date(x.date))}</span></span><span class="nowrap">${this.bytes(x.bytes)}</span><button class="soft" data-act="dkDelete" data-id="${esc(x.id)}" data-name="${esc(x.name)}" data-date="${esc(date(x.date))}">${this.t("dkDelete")}</button></div>`).join("")}` : ""}</div>`;
    }
    const junk = k.junk || [];
    const removable = junk.filter((j) => j.removable);
    const jk = `<div class="card"><div class="head"><b>${this.t("dkJunk")}</b></div>
      ${junk.length ? junk.map((j) => `<div class="drow"><div class="grow"><div>${esc(this.t(`dkJunkKind.${j.kind}`))}</div><div class="small muted">${esc(this.t("dkFiles", { n: j.count }))}</div></div><span class="nowrap">${this.bytes(j.bytes)}</span></div>`).join("") : `<p class="muted small">${this.t("dkJunkNone")}</p>`}
      ${removable.length ? `<div class="row"><button class="primary" data-act="dkClear" ${this.diskBusy ? "disabled" : ""}>${this.t("dkClear")} · ${this.bytes(removable.reduce((n, j) => n + j.bytes, 0))}</button></div>` : ""}</div>`;
    return `${grow}${top}${appsCard}${bk}${jk}
      <button class="link center-link" data-act="dkFresh"><ha-icon icon="mdi:refresh"></ha-icon> ${this.t("dkFresh")}</button>`;
  }

  diskLoad(fresh = false) {
    this.diskLoading = true;
    this.diskError = "";
    this.ws("disk", { fresh }).then((r) => (this.disk = r)).catch((e) => (this.diskError = this.t("error", { e: e.message || e })))
      .finally(() => { this.diskLoading = false; this.render(); });
  }

  diskAction(data, done) {
    this.diskBusy = true;
    this.render();
    this.ws("disk_action", data).then((r) => { this.snack = { text: done(r) }; this.disk = null; this.diskLoad(true); })
      .catch((e) => (this.message = this.t("error", { e: e.message || e }))).finally(() => { this.diskBusy = false; this.render(); });
  }

  settingsTab() {
    const s = this.settings;
    const toggle = (key, label) => `<label class="trow"><span class="grow">${label}</span><input type="checkbox" class="switch" data-setting="${key}" ${s[key] ? "checked" : ""}></label>`;
    const groups = ["sensors", "signals", "lights", "other", "energy"];
    const keep = (g) => `<div class="drow"><span class="grow">${this.t(`groups.${g}`)}</span><select data-retention="${g}" aria-label="${this.t(`groups.${g}`)}">${[0, 30, 10, 3].map((d) => `<option value="${d}" ${(Number(s.retention?.[g]) || 0) === d ? "selected" : ""}>${d ? this.t("keepDays", { n: d }) : this.t("keepAll")}</option>`).join("")}</select></div>`;
    const exclude = s.exclude || [];
    const yaml = `recorder:\n  exclude:\n    entities:\n${exclude.map((e) => `      - ${e}`).join("\n")}`;
    return `${this.ratesSection()}
      <div class="card"><div class="head"><h2>${this.t("retention")}</h2>${this.help("trim")}</div><p class="muted small">${this.t("retentionIntro")}</p>${groups.map(keep).join("")}</div>
      <div class="card"><h2>${this.t("notifications")}</h2>${toggle("auto_new", this.t("autoNew"))}${toggle("notify_energy", this.t("notifyEnergy"))}${toggle("notify_disk", this.t("notifyDisk"))}${toggle("weekly_report", this.t("weekly"))}</div>
      <div class="card"><h2>${this.t("stopList")}</h2>
        ${exclude.length ? `<p class="muted small">${this.t("stopListIntro")}</p><pre>${esc(yaml)}</pre>
          <div class="row"><button class="soft" data-act="copyYaml">${this.t(this.copied ? "copied" : "copy")}</button></div>
          ${exclude.map((e) => `<div class="drow"><span class="mono small grow">${esc(e)}</span><button class="soft" data-act="unexclude" data-id="${esc(e)}">${this.t("remove")}</button></div>`).join("")}`
        : `<p class="muted small">${this.t("stopListEmpty")}</p>`}</div>
      ${!s.ai ? `<div class="card"><h2>${this.t("aiTitle")}</h2><p class="muted small">${this.t("aiHint")}</p></div>` : ""}
      ${this.moveCard()}`;
  }

  // ---------- other views ----------

  cleanView() {
    const s = this.cleanPlan || this.data.suggestion;
    const items = s.items || [];
    const protectedCount = (this.data.entities || []).filter((e) => e.protected).length;
    const what = s.trim.length && s.deleted.length ? this.t("cleanWhat", { t: s.trim.length, k: s.keep_days, d: s.deleted.length })
      : s.trim.length ? this.t("cleanWhatTrim", { t: s.trim.length, k: s.keep_days }) : this.t("cleanWhatDeleted", { d: s.deleted.length });
    const safe = [
      this.t("safe1"),
      ...(s.trim.length ? [this.t("safe2"), this.t("safe3")] : []),
      ...(protectedCount ? [this.t("safe4", { n: protectedCount })] : []),
    ];
    const why = (i) => i.kind === "deleted" ? this.t("whyGone")
      : !i.uses.length ? this.t("whyUnused")
      : this.t("whyValue", { list: [...new Set(i.uses.map((u) => (u.kind === "energy" ? this.t("groups.energy") : u.name)))].join(", ") });
    const row = (i) => `<div class="citem"><div class="line"><span class="name">${esc(i.name)}</span><span class="nowrap muted">${this.bytes(i.bytes)}</span></div>
        <div class="small muted">${esc(why(i))}</div></div>`;
    return `<div class="card hero">
        <span class="eyebrow">${this.t("cleanTitle")}</span>
        <span class="big">${s.bytes ? this.t("save", { n: this.bytes(s.bytes) }) : this.t("cleanup")}</span>
        <span>${esc(what)}</span>
      </div>
      <div class="card"><b>${this.t("safeTitle")}</b>
        ${safe.map((x) => `<div class="hrow ok"><ha-icon icon="mdi:check-circle"></ha-icon><span>${esc(x)}</span></div>`).join("")}
      </div>
      ${items.length ? `<details class="card clist"><summary><span class="grow"><b>${this.t("seeWhat", { n: items.length })}</b></span><ha-icon icon="mdi:chevron-down"></ha-icon></summary>
        <div class="cscroll">${items.map(row).join("")}</div></details>` : ""}
      <div class="card warncard"><ha-icon icon="mdi:shield-alert-outline"></ha-icon><div class="grow"><span>${this.t("cleanWarn")}</span>
        ${this.settings.backup ? `<label class="irow pick nob"><input type="checkbox" id="backup" ${this.backup ? "checked" : ""}><span class="box"></span><span class="grow">${this.t("backupFirst")}</span></label>` : `<br><a href="/config/backup" target="_top">${this.t("makeBackup")}</a>`}
        <label class="irow pick nob"><input type="checkbox" id="repack" ${this.repack ? "checked" : ""}><span class="box"></span><span class="grow">${this.t("repackAfter")}</span></label></div></div>
      ${s.trim.length ? `<div class="card"><label class="irow pick nob"><input type="checkbox" id="keepRule" ${this.keepRule ? "checked" : ""}><span class="box"></span><span class="grow">${esc(this.t("keepRule", { k: s.keep_days }))}</span></label></div>` : ""}
      <div class="actions"><button class="ghost" data-act="tabs">${this.t("back")}</button>
        <button class="primary" data-act="cleanDo">${s.bytes ? this.t("cleanDo", { n: this.bytes(s.bytes) }) : this.t("cleanup")}</button></div>`;
  }

  welcomeView() {
    const steps = [["mdi:stethoscope", "w1t", "w1"], ["mdi:shield-check", "w2t", "w2"], ["mdi:undo-variant", "w3t", "w3"]];
    const [icon, title, text] = steps[this.step];
    return `<div class="card welcome"><div class="wicon"><ha-icon icon="${icon}"></ha-icon></div><h2>${this.t(title)}</h2><p class="lead">${this.t(text)}</p>
        <div class="dots">${steps.map((_, i) => `<i class="${i === this.step ? "on" : ""}"></i>`).join("")}</div></div>
      <div class="actions"><button class="ghost" data-act="welcomeDone">${this.t("skip")}</button>
        <button class="primary" data-act="${this.step < 2 ? "welcomeNext" : "welcomeDone"}">${this.t(this.step < 2 ? "next" : "start")}</button></div>`;
  }

  doneView() {
    return `<div class="card done"><ha-icon icon="mdi:check-circle"></ha-icon><h2>${esc(this.doneTitle)}</h2>${this.doneText ? `<p class="muted">${esc(this.doneText)}</p>` : ""}</div>
      <div class="actions">${this.doneUndo ? `<button class="ghost" data-act="undo" data-id="${this.doneUndo}">${this.t("undo")}</button>` : ""}<button class="primary" data-act="fresh">${this.t("home")}</button></div>`;
  }

  workingView() {
    const [title, hint] = this.workingText || [this.t("working"), this.t("workingHint")];
    return `<div class="card working"><div class="spinner"></div><b>${esc(title)}</b><span class="muted small">${esc(hint)}</span></div>`;
  }

  render() {
    const tabs = this.view === "tabs";
    let body;
    if (this.data && !this.welcomed && this.view === "tabs") body = this.welcomeView();
    else if (this.view === "working") body = this.workingView();
    else if (this.view === "clean") body = this.cleanView();
    else if (this.view === "done") body = this.doneView();
    else if (this.view === "support") body = `<div id="support-slot"></div>`;
    else if (!this.data) body = `<div class="card"><p class="red">${esc(this.message)}</p><button class="primary" data-act="fresh">${this.t("fresh")}</button></div>`;
    else body = `${this.message ? `<div class="card"><p class="red">${esc(this.message)}</p></div>` : ""}${{ overview: () => this.overviewTab(), energy: () => this.energyTab(), data: () => this.dataTab(), disk: () => this.diskTab(), settings: () => this.settingsTab() }[this.tab]()}`;
    // The badge counts things to look at: each wrong hour, and each group of statistics warnings.
    const vtypes = this.validationGroups();
    const issues = this.data ? this.visibleIssues().length + vtypes.size : 0;
    const tabBar = tabs && this.data && this.welcomed ? `<nav class="tabs" role="tablist">${["overview", "energy", "data", "disk", "settings"].map((t) => `<button role="tab" aria-selected="${this.tab === t}" class="${this.tab === t ? "on" : ""}" data-act="tab" data-tab="${t}">${this.t(`tabs.${t}`)}${t === "energy" && issues ? `<span class="badge">${issues}</span>` : ""}</button>`).join("")}</nav>` : "";
    const y = this.scrollTop;
    this.shadowRoot.innerHTML = `<style>${STYLE}</style>
      <div class="top"><div class="toolbar">${customElements.get("ha-menu-button") ? "<ha-menu-button></ha-menu-button>" : ""}
        ${["clean", "done", "support"].includes(this.view) ? `<button class="tb-back" data-act="tabs" aria-label="${this.t("back")}"><ha-icon icon="mdi:arrow-left"></ha-icon></button>` : ""}
        <div class="tb-title">${this.t("title")}</div>${this.view !== "support" ? `<button class="tb-help" data-act="help">🛟 ${supportText(this._hass, "help")}</button>` : ""}</div>${tabBar}</div>
      <div class="page ${tabs && this.data && this.welcomed && ["overview", "energy"].includes(this.tab) ? "cols" : ""} ${this.animate && this.data ? "anim" : ""}">${body}</div>
      ${this.snack ? `<div class="snack" role="status"><span class="grow">${esc(this.snack.text)}</span>${this.snack.undo ? `<button class="snackbtn" data-act="undo" data-id="${this.snack.undo}">${this.t("snackUndo")}</button>` : ""}<button class="snackx" data-act="snackClose" aria-label="×"><ha-icon icon="mdi:close"></ha-icon></button></div>` : ""}`;
    if (this.data && this.view === "tabs") this.animate = false;
    if (this.view === "tabs") {  // the update card on top, when it's time
      this._upd = this._upd || document.createElement(defineUpdate("database_doctor"));
      this._upd.hass = this._hass;
      this.shadowRoot.querySelector(".page")?.prepend(this._upd);
    }
    this.scrollTop = y;
    const menu = this.shadowRoot.querySelector("ha-menu-button");
    if (menu) {
      menu.hass = this._hass;
      menu.narrow = this._narrow;
    }
    const slot = this.shadowRoot.getElementById("support-slot");
    if (slot) {  // one element kept between renders, so a half-written message isn't lost
      this._sup = this._sup || document.createElement(defineSupport("database_doctor"));
      this._sup.hass = this._hass;
      this._sup.noKofi = true;  // at the bottom of the overview instead
      slot.appendChild(this._sup);
      // "Fits your home too" and "From the same developer" (suggest.js) under Help, kept between renders.
      for (const mode of ["card", "list"]) {
        const k = `_sg_${mode}`;
        if (!this[k]) { this[k] = document.createElement(defineSuggest("database_doctor")); this[k].setAttribute("mode", mode); }
        this[k].hass = this._hass;
        slot.appendChild(this[k]);
      }
    }
    this.bind();
  }

  bind() {
    const root = this.shadowRoot;
    root.querySelectorAll("[data-act]").forEach((el) => el.addEventListener("click", () => this.act(el.dataset)));
    const check = (sel, set, attr) => root.querySelectorAll(sel).forEach((el) => el.addEventListener("change", () => {
      if (el.checked) set.add(el.dataset[attr]);
      else set.delete(el.dataset[attr]);
      this.render();
    }));
    check("input[data-pick]", this.picked, "pick");
    check("input[data-meter]", this.mpicked, "meter");
    const backup = root.getElementById("backup");
    if (backup) backup.addEventListener("change", () => (this.backup = backup.checked));
    const keepRule = root.getElementById("keepRule");
    if (keepRule) keepRule.addEventListener("change", () => (this.keepRule = keepRule.checked));
    const repack = root.getElementById("repack");
    if (repack) repack.addEventListener("change", () => (this.repack = repack.checked));
    const q = root.getElementById("q");
    if (q) q.addEventListener("input", () => {
      this.query = q.value;
      this.limit = 10;
      const pos = q.selectionStart;
      this.render();
      const again = this.shadowRoot.getElementById("q");
      again.focus();
      again.setSelectionRange(pos, pos);
    });
    root.querySelectorAll("select[data-device]").forEach((el) => el.addEventListener("change", () => {
      if (el.value === "group") delete this.overrides[el.dataset.device];
      else this.overrides[el.dataset.device] = el.value;
    }));
    root.querySelectorAll("select[data-retention]").forEach((el) => el.addEventListener("change", () => {
      const retention = { ...(this.settings.retention || {}), [el.dataset.retention]: Number(el.value) || null };
      this.saveSettings({ retention });
    }));
    root.querySelectorAll("input[data-setting]").forEach((el) => el.addEventListener("change", () => this.saveSettings({ [el.dataset.setting]: el.checked })));
  }

  async saveSettings(changes) {
    try {
      this.settings = { ...this.settings, ...(await this.ws("set_settings", changes)) };
    } catch (e) {
      this.message = this.t("error", { e: e.message || e });
    }
    this.render();
  }

  async run(job, title, text = "") {
    this.view = "working";
    this.render();
    const reset = () => (this.workingText = null);
    try {
      const r = await job();
      // Stay where you were, with a short message and Undo at the bottom.
      const t = typeof title === "function" ? title(r) : title;
      this.showSnack(text ? `${t} – ${text}` : t, r?.undoable ? r.id : null);
      this.view = "tabs";
      reset();
      this.render();
      await this.load(true, true);
      return;
    } catch (e) {
      this.message = this.t("error", { e: e.message || e });
      this.view = "tabs";
      reset();
    }
    this.render();
  }

  showSnack(text, undo = null) {
    clearTimeout(this._snackTimer);
    this.snack = { text, undo };
    this._snackTimer = setTimeout(() => {
      this.snack = null;
      this.render();
    }, undo ? 10000 : 6000);
  }

  rowByKey(key) {
    return this.rows().find((r) => r.key === key);
  }

  act(d) {
    const a = d.act;
    this.toast = "";
    if (a === "help") {
      this.view = "support";
      return this.render();
    }
    if (a === "welcomeNext") {
      this.step += 1;
      return this.render();
    }
    if (a === "welcomeDone") {
      this.welcomed = true;
      try {
        localStorage.setItem("database_doctor_welcomed", "1");
      } catch (e) {
        /* private window: shown again next time */
      }
      this.animate = true;
      return this.render();
    }
    if (a === "snackClose") {
      this.snack = null;
      return this.render();
    }
    if (a === "tab") {
      this.tab = d.tab;
      this.view = "tabs";
      if (d.tab === "energy" && !this.picked.size) this.picked = new Set(this.visibleIssues().map((i) => i.id));
      this.scrollTop = 0;
      this.render();
    } else if (a === "tabs") {
      this.view = "tabs";
      this.render();
    } else if (a === "fresh") {
      this.message = "";
      this.load(true);
    } else if (a === "clean") {
      this.cleanPlan = null;
      this.view = "clean";
      this.render();
    } else if (a === "cleanRow") {
      const r = this.rowByKey(d.key);
      this.cleanPlan = { deleted: r.entities.map((e) => e.entity_id), trim: [], keep_days: 0, bytes: r.bytes,
        items: r.entities.map((e) => ({ entity_id: e.entity_id, name: e.name, bytes: e.bytes, kind: "deleted", uses: [] })) };
      this.view = "clean";
      this.render();
    } else if (a === "cleanDo") {
      const s = this.cleanPlan || this.data.suggestion;
      const backup = Boolean(this.settings.backup && this.backup);
      this.run(async () => {
        // Each step says what it is waiting for: the backup can take minutes, the clean-up is quick.
        if (backup) {
          this.workingText = [this.t("backupWorking"), this.t("backupHint")];
          this.render();
          const b = await this.ws("backup");
          if (!b?.backup) throw Object.assign(new Error(this.t("backupNoDb")), { code: "no_backup" });
        }
        this.workingText = [this.t("cleaning"), ""];
        this.render();
        return this.ws("cleanup", { deleted: s.deleted, trim: s.trim, keep_days: s.keep_days, backup: false, repack: this.repack, keep_rule: this.keepRule });
      }, (r) => (r?.refused?.length ? this.t("cleanRefused", { n: r.refused.length }) : this.t("cleanDone")), this.t("cleanDoneText"));
    } else if (a === "fixPicked") {
      const ids = [...this.picked];
      this.run(async () => ({ ...(await this.ws("fix_energy", { issues: ids })), undoable: true }), (r) => this.t("fixedN", { n: r.fixed }));
    } else if (a === "fixValidation") {
      const v = this.extra.validation.find((x) => x.id === d.id);
      if (v?.fix === "clear" && !window.confirm(this.t("clearWarn"))) return;
      this.run(() => this.ws("fix_validation", { issues: [d.id] }), this.t("saved"));
    } else if (a === "clearGroup") {
      const ids = this.extra.validation.filter((v) => v.type === d.type && !v.in_energy).map((v) => v.id);
      if (!window.confirm(this.t("clearWarn"))) return;
      this.run(() => this.ws("fix_validation", { issues: ids }), this.t("saved"));
    } else if (a === "addMeters") {
      const ids = [...this.mpicked];
      this.run(async () => ({ ...(await this.ws("add_to_energy", { statistics: ids })), undoable: true }), (r) => this.t("addedN", { n: r.added }));
    } else if (a === "repackNow") {
      this.run(() => this.ws("repack", { record: d.id }), this.t("recRepacking"));
    } else if (a === "undo") {
      this.run(() => this.ws("undo", { record: d.id }), this.t("undone"));
    } else if (a === "toggleRow") {
      if (this.openRows.has(d.key)) this.openRows.delete(d.key);
      else this.openRows.add(d.key);
      this.render();
    } else if (a === "toggleGroup") {
      if (this.openGroups.has(d.key)) this.openGroups.delete(d.key);
      else this.openGroups.add(d.key);
      this.render();
    } else if (a === "stopRow") {
      const r = this.rowByKey(d.key);
      const ids = r.entities.filter((e) => !e.used_in.length && !e.protected).map((e) => e.entity_id);
      this.run(async () => {
        const res = await this.ws("stop_saving", { entities: ids });
        this.settings = { ...this.settings, ...(await this.ws("settings")) };
        return res;
      }, (res) => [res.stopped ? this.t("stopDone", { s: res.stopped }) : "", res.listed ? this.t("stopListed", { l: res.listed }) : ""].filter(Boolean).join(" · "));
    } else if (a === "trimRow") {
      const r = this.rowByKey(d.key);
      const ids = r.entities.filter((e) => !e.history_used && !e.protected).map((e) => e.entity_id);
      const keep = r.entities.filter((e) => ids.includes(e.entity_id));
      this.cleanPlan = { deleted: [], trim: ids, keep_days: 3, bytes: keep.reduce((a, e) => a + Math.max(0, e.bytes - e.per_day * 3 * 300), 0),
        items: keep.map((e) => ({ entity_id: e.entity_id, name: e.name, bytes: e.bytes, kind: "trim", uses: e.used_in })) };
      this.view = "clean";
      this.render();
    } else if (a === "unkeep") {
      const keep = { ...(this.settings.keep || {}) };
      delete keep[d.id];
      for (const e of this.data.entities) if (e.entity_id === d.id) e.keep_days = null;
      this.saveSettings({ keep });
    } else if (a === "protect") {
      const set = new Set(this.settings.protect || []);
      if (set.has(d.id)) set.delete(d.id);
      else set.add(d.id);
      for (const e of this.data.entities) if (e.entity_id === d.id) e.protected = set.has(d.id);
      this.saveSettings({ protect: [...set] });
    } else if (a === "lowerRow") {
      const r = this.rowByKey(d.key);
      const device = this.lowerable(r);
      if (!device) return;
      // Its own level, as low as is safe ("rare", or "normal" when something uses it); the groups stay as chosen.
      const overrides = { ...(this.settings.overrides || {}), [device.id]: device.used ? "normal" : "rare" };
      this.run(async () => {
        await this.ws("set_settings", { overrides });
        this.overrides = overrides;
        return { ...(await this.ws("set_rates", { levels: { ...(this.rates.chosen || {}) } })), undoable: true };
      }, this.t("loweredOne", { n: r.name }));
    } else if (a === "unexclude") {
      this.saveSettings({ exclude: (this.settings.exclude || []).filter((e) => e !== d.id) });
    } else if (a === "copyYaml") {
      const exclude = this.settings.exclude || [];
      navigator.clipboard?.writeText(`recorder:\n  exclude:\n    entities:\n${exclude.map((e) => `      - ${e}`).join("\n")}\n`);
      this.copied = true;
      this.render();
      setTimeout(() => {
        this.copied = false;
        this.render();
      }, 2000);
    } else if (a === "filter") {
      this.filter = d.filter;
      this.limit = 10;
      this.render();
    } else if (a === "more") {
      this.limit += 20;
      this.render();
    } else if (a === "level") {
      this.choice[d.key] = d.level;
      this.render();
    } else if (a === "profile") {
      this.choice = { ...this.rates.profiles[d.profile] };
      this.render();
    } else if (a === "applyRates") {
      const levels = {};
      for (const g of this.rates.groups) if (this.choice[g.key] && this.choice[g.key] !== "mixed") levels[g.key] = this.choice[g.key];
      if (this.choice.signals) levels.signals = this.choice.signals;
      this.run(async () => {
        await this.ws("set_settings", { overrides: this.overrides });
        return { ...(await this.ws("set_rates", { levels })), undoable: true };
      }, (r) => this.t("ratesDone", { d: r.devices, s: r.signals }));
    } else if (a === "recDo") {
      const r = (this.data.recommend || [])[Number(d.i)];
      if (!r) return;
      this.run(async () => {
        if (r.kind === "unprotect") await this.ws("set_settings", { protect: (this.settings.protect || []).filter((e) => e !== r.entity_id) });
        return await this.ws("cleanup", { trim: [r.entity_id], keep_days: r.days, backup: false, repack: true, keep_rule: true });
      }, () => this.t("recKeep", { d: r.days, name: r.name, n: this.bytes(r.bytes) }));
    } else if (a === "recCopy") {
      const r = (this.data.recommend || [])[Number(d.i)];
      navigator.clipboard?.writeText(r.yaml + "\n");
      this.copied = Number(d.i);
      this.render();
      setTimeout(() => { this.copied = false; this.render(); }, 2000);
    } else if (a === "rsOpen") {
      this.tab = "data";
      this.view = "tabs";
      this.render();
      setTimeout(() => this.shadowRoot.getElementById("rescue")?.scrollIntoView({ behavior: "smooth" }), 50);
    } else if (a === "rsScan") {
      this.rsScan(d.id);
    } else if (a === "rsScanUrl") {
      const url = this.shadowRoot.getElementById("rsUrl")?.value.trim();
      if (url) { this.rs.url = url; this.rsScan(`url:${url}`); }
    } else if (a === "rsBack") {
      this.rs.scan = null;
      this.render();
    } else if (a === "rsBring") {
      const backup = this.shadowRoot.getElementById("rsBackup")?.checked !== false;
      this.ws("rescue_bring", { source: this.rs.source, backup }).then(() => { this.rs.status = { state: "running", done: 0, total: 0 }; this.rs.scan = null; this.rsPoll(); })
        .catch((e) => (this.rs.error = this.t("error", { e: e.message || e.code || e }))).finally(() => this.render());
    } else if (a === "dkFresh") {
      this.disk = null;
      this.diskLoad(true);
      this.render();
    } else if (a === "dkRestart") {
      if (!window.confirm(this.t("dkRestartAsk", { name: d.name }))) return;
      this.diskAction({ action: "restart_app", target: d.slug }, () => this.t("dkRestarted", { name: d.name }));
    } else if (a === "dkKeep") {
      this.diskAction({ action: "keep_copies", target: "3" }, () => this.t("dkKept"));
    } else if (a === "dkDelete") {
      if (!window.confirm(this.t("dkDeleteAsk", { name: d.name, d: d.date }))) return;
      this.diskAction({ action: "delete_backup", target: d.id }, () => this.t("dkDeleted"));
    } else if (a === "dkClear") {
      const kinds = (this.disk?.junk || []).filter((j) => j.removable).map((j) => j.kind);
      this.diskAction({ action: "clear", kinds }, (r) => this.t("dkCleared", { n: this.bytes(r.freed || 0) }));
    } else if (a === "dkBackupSettings") {
      history.pushState(null, "", "/config/backup/settings");
      window.dispatchEvent(new CustomEvent("location-changed"));
    } else if (a === "purgeNow") {
      this.ws("purge_now").then(() => (this.snack = { text: this.t("purgeStarted") })).catch((e) => (this.message = this.t("error", { e: e.message || e }))).finally(() => this.render());
    } else if (a === "explain") {
      this.explaining = true;
      this.render();
      this.ws("explain").then((r) => (this.aiText = r.text)).catch((e) => (this.aiText = this.t("error", { e: e.message || e }))).finally(() => {
        this.explaining = false;
        this.render();
      });
    }
  }
}

const STYLE = `
:host{--ed-green:#22a06b;--ed-amber:#f59e0b;--ed-red:#d92d20;--ed-track:var(--divider-color,#e8ecf1);--ed-green-bg:#e7f6ee;--ed-green-fg:#22663f;--ed-amber-bg:#fef0c7;--ed-amber-fg:#93370d;--ed-blue-bg:#e6f2f9;--ed-blue-fg:#0b4f75;--ed-grey-bg:#eef1f4;--ed-grey-fg:#475467;--ed-red-bg:#fde8e7;--ed-red-fg:#b42318;--ed-warn-bg:#fffaeb;--ed-purple-bg:#f1ecfe;--ed-purple-fg:#6d3fdb}
:host([dark]){--ed-green-bg:rgba(34,160,107,.18);--ed-green-fg:#6fd6a4;--ed-amber-bg:rgba(245,158,11,.18);--ed-amber-fg:#fcc463;--ed-blue-bg:rgba(56,152,214,.2);--ed-blue-fg:#8cc8ee;--ed-grey-bg:rgba(255,255,255,.08);--ed-grey-fg:#c3cad4;--ed-red-bg:rgba(217,45,32,.2);--ed-red-fg:#ff9a91;--ed-warn-bg:rgba(245,158,11,.12);--ed-purple-bg:rgba(139,92,246,.2);--ed-purple-fg:#c4b0fb}
:host{display:block;height:100vh;overflow-y:auto;background:var(--primary-background-color,#f2f4f7);color:var(--primary-text-color,#1c2430);font-family:var(--paper-font-body1_-_font-family,Roboto,system-ui,sans-serif)}
.top{position:sticky;top:0;z-index:3}
.toolbar{height:56px;display:flex;align-items:center;gap:4px;padding:0 8px;background:var(--app-header-background-color,var(--primary-color,#03a9f4));color:var(--app-header-text-color,#fff)}
.tb-title{font-size:20px;font-weight:400;margin-left:8px}.tb-help{margin-left:auto;background:rgba(255,255,255,.18);border:0;color:inherit;font:inherit;font-weight:600;font-size:14px;padding:6px 14px;border-radius:99px;cursor:pointer}.tb-help:hover{background:rgba(255,255,255,.28)}
.tb-back{background:none;border:0;color:inherit;width:44px;height:44px;border-radius:50%;cursor:pointer}
.tabs{display:flex;background:var(--app-header-background-color,var(--primary-color,#03a9f4));overflow-x:auto;scrollbar-width:none}
.tabs button{flex:1 0 auto;min-height:48px;padding:0 14px;border:0;background:none;color:var(--app-header-text-color,#fff);opacity:.75;font-size:14px;font-weight:500;letter-spacing:.3px;border-bottom:3px solid transparent;display:flex;align-items:center;justify-content:center;gap:6px}
.tabs button.on{opacity:1;border-bottom-color:var(--app-header-text-color,#fff)}
.badge{min-width:18px;height:18px;border-radius:9px;background:#d92d20;color:#fff;font-size:11px;display:inline-flex;align-items:center;justify-content:center;padding:0 5px;box-sizing:border-box}
.page{max-width:640px;margin:0 auto;padding:16px;display:flex;flex-direction:column;gap:14px;box-sizing:border-box}
.card{background:var(--card-background-color,#fff);border-radius:var(--ha-card-border-radius,16px);padding:18px;box-shadow:var(--ha-card-box-shadow,0 1px 3px rgba(16,24,40,.08));display:flex;flex-direction:column;gap:10px}
h2{margin:0;font-size:20px;font-weight:500}
.muted{color:var(--secondary-text-color,#5b6676)}.small{font-size:13px}.mono{font-family:ui-monospace,monospace;overflow-wrap:anywhere}
.red{color:var(--error-color,#b42318)}.amber{color:var(--ed-amber-fg)}.green{color:var(--success-color,#22663f)}
.ringcard{align-items:center;text-align:center}
.ring{position:relative;width:196px;height:196px}.ring svg{width:196px;height:196px}
.center{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center}
.center b{font-size:32px;font-weight:700}.center span{font-size:13px;color:var(--secondary-text-color,#5b6676)}
.legend{display:flex;flex-wrap:wrap;gap:6px 14px;justify-content:center;font-size:13px}.legend.left{justify-content:flex-start}
.leg{display:flex;align-items:center;gap:6px}.leg i{width:10px;height:10px;border-radius:5px;display:inline-block}
.lead{margin:0;font-size:15px;line-height:1.45}.lead.left{text-align:left}
.graph{width:100%;height:auto}.gl{font-size:12px;font-weight:500}.gl.red{fill:var(--ed-red-fg)}.gl.green{fill:var(--ed-green-fg)}
.hero{background:var(--primary-color,#0b6fa4);color:var(--text-primary-color,#fff)}
.hero .eyebrow{font-size:13px;font-weight:500;letter-spacing:.4px;text-transform:uppercase;opacity:.85}
.hero .big{font-size:26px;font-weight:700}
.row{display:flex;gap:10px}
button{font-family:inherit;cursor:pointer}
.white{flex:1;height:48px;border-radius:12px;border:0;background:var(--card-background-color,#fff);color:var(--primary-color,#0b6fa4);font-size:16px;font-weight:500}
.primary{flex:1;min-height:52px;border-radius:14px;border:0;background:var(--primary-color,#0b6fa4);color:var(--text-primary-color,#fff);font-size:16px;font-weight:500;padding:0 18px}
.primary:disabled{opacity:.45;cursor:default}
.ghost{min-height:52px;padding:0 18px;border-radius:14px;border:1px solid var(--divider-color,#c4ccd6);background:var(--card-background-color,#fff);color:var(--primary-color,#0b6fa4);font-size:15px;font-weight:500}
.soft{min-height:40px;min-width:64px;padding:0 14px;border-radius:10px;border:0;background:var(--secondary-background-color,#eef1f4);color:var(--primary-text-color);font-size:14px;font-weight:500;flex:none}
.linkbtn{display:inline-flex;align-items:center;text-decoration:none}
.redbg{background:var(--ed-red-bg);color:var(--ed-red-fg)}
.link{background:none;border:0;color:var(--primary-color,#0b6fa4);font-size:14px;padding:8px 0;text-align:left;display:inline-flex;align-items:center;gap:4px;align-self:flex-start}
.center-link{align-self:center}
.head{display:flex;align-items:center;gap:10px}.head b{font-size:17px;font-weight:500}.right{margin-left:auto}
.dot{width:10px;height:10px;border-radius:5px;display:inline-block;flex:none}
.irow{display:flex;align-items:center;gap:12px;padding:10px 0;border-bottom:1px solid var(--divider-color,#eef1f4)}.irow:last-of-type{border-bottom:0}
.hrow{display:flex;gap:10px;align-items:flex-start;font-size:14px;line-height:1.4}.hrow ha-icon{--mdc-icon-size:20px;flex:none}
.hrow.warn ha-icon{color:#b54708}.hrow.ok ha-icon{color:var(--success-color,#22a06b)}
.clist summary{display:flex;align-items:center;gap:8px;cursor:pointer;list-style:none;min-height:28px}.clist summary::-webkit-details-marker{display:none}
.clist[open] summary ha-icon{transform:rotate(180deg)}
.cscroll{max-height:420px;overflow-y:auto;margin-top:6px}.citem{padding:10px 0;border-bottom:1px solid var(--divider-color,#eef1f4)}.citem:last-child{border:0}.hrow.info ha-icon{color:var(--secondary-text-color)}
.grow{flex:1;min-width:0}.name{font-size:15px;font-weight:500;overflow-wrap:anywhere}
.erow{border-bottom:1px solid var(--divider-color,#eef1f4);padding:4px 0 10px}.erow:last-of-type{border-bottom:0}
.rowhead{all:unset;display:flex;flex-direction:column;gap:6px;width:100%;padding:8px 0;cursor:pointer;box-sizing:border-box}
.rowhead:focus-visible{outline:2px solid var(--primary-color);outline-offset:2px;border-radius:8px}
.line{display:flex;justify-content:space-between;gap:12px;font-size:15px}.nowrap{white-space:nowrap}
.bar{display:block;height:6px;border-radius:3px;background:var(--secondary-background-color,#eef1f4)}.bar>span,.bar>div{display:block;height:6px;border-radius:3px}
.bar.big,.bar.big>div{height:10px;border-radius:5px}
.meta{display:flex;align-items:center;gap:8px}.chev{margin-left:auto;--mdc-icon-size:20px;color:var(--secondary-text-color)}
.pill{font-size:12px;font-weight:500;border-radius:12px;padding:3px 10px}
.pill.green{background:var(--ed-green-bg);color:var(--ed-green-fg)}.pill.amber{background:var(--ed-amber-bg);color:var(--ed-amber-fg)}.pill.blue{background:var(--ed-blue-bg);color:var(--ed-blue-fg)}.pill.grey{background:var(--ed-grey-bg);color:var(--ed-grey-fg)}
.rowact{display:flex;justify-content:flex-end;flex-wrap:wrap;gap:8px}
.sub{margin:8px 0 0 12px;padding:8px 0 8px 12px;border-left:3px solid var(--divider-color,#e8ecf1);display:flex;flex-direction:column;gap:4px}
.chip.hist{background:var(--ed-blue-bg);color:var(--ed-blue-fg)}
.chips{display:flex;flex-wrap:wrap;gap:6px}.chip{display:inline-flex;align-items:center;gap:4px;background:var(--secondary-background-color,#eef1f4);border-radius:14px;padding:4px 10px 4px 6px;font-size:12px}.chip ha-icon{--mdc-icon-size:16px}
.fchips{display:flex;gap:8px;overflow-x:auto;scrollbar-width:none}
.fchip{flex:none;min-height:36px;border-radius:18px;border:1px solid var(--divider-color,#d6dce4);background:var(--card-background-color,#fff);color:var(--primary-text-color);font-size:14px;padding:0 14px}
.fchip span{color:var(--secondary-text-color);margin-left:2px}.fchip.on{background:var(--primary-color,#0b6fa4);border-color:var(--primary-color,#0b6fa4);color:#fff}.fchip.on span{color:#fff;opacity:.8}
.search{height:44px;border-radius:12px;border:1px solid var(--divider-color,#d6dce4);padding:0 14px;font-size:15px;background:var(--card-background-color,#fff);color:var(--primary-text-color);font-family:inherit}
pre{margin:0;padding:12px;border-radius:10px;background:var(--secondary-background-color,#eef1f4);font-size:12px;overflow-x:auto}
.okcard{flex-direction:row;align-items:center;gap:12px;color:var(--success-color,#22663f)}
.warncard{flex-direction:row;gap:12px;background:var(--ed-warn-bg);color:var(--ed-amber-fg)}.warncard a{color:var(--ed-amber-fg);font-weight:500}
.actions{display:flex;gap:10px;position:sticky;bottom:12px}
.pick{cursor:pointer}.pick input{position:absolute;opacity:0}
.box{width:22px;height:22px;flex:none;border-radius:6px;border:2px solid var(--secondary-text-color,#8a94a3);box-sizing:border-box}
.pick input:checked+.box{background:var(--primary-color,#0b6fa4);border-color:var(--primary-color,#0b6fa4);box-shadow:inset 0 0 0 3px var(--card-background-color,#fff)}
.pick input:focus-visible+.box{outline:2px solid var(--primary-color)}
.nob{border:0;padding:8px 0 0}
.seg{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);background:var(--secondary-background-color,#eef1f4);border-radius:10px;padding:3px;gap:3px}
.seg button{min-height:40px;border:0;border-radius:8px;background:transparent;color:var(--primary-text-color);font-size:14px}
.seg button.on{background:var(--card-background-color,#fff);color:var(--primary-color,#0b6fa4);font-weight:500;box-shadow:0 1px 2px rgba(16,24,40,.12)}
.profiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.profiles button{min-height:52px;border-radius:12px;border:1px solid var(--divider-color,#d6dce4);background:var(--card-background-color,#fff);color:var(--primary-text-color);font-size:15px}
.profiles button.on{border:2px solid var(--primary-color,#0b6fa4);background:rgba(11,111,164,.08);color:var(--primary-color,#0b6fa4);font-weight:500}
.gicon{width:40px;height:40px;border-radius:12px;display:flex;align-items:center;justify-content:center;flex:none}
.gicon.climate{background:var(--ed-blue-bg);color:var(--ed-blue-fg)}.gicon.meters{background:var(--ed-amber-bg);color:var(--ed-amber-fg)}.gicon.sensors{background:var(--ed-green-bg);color:var(--ed-green-fg)}.gicon.signals{background:var(--ed-purple-bg);color:var(--ed-purple-fg)}
.drow{display:flex;align-items:center;gap:10px;padding:8px 0;border-top:1px solid var(--divider-color,#eef1f4)}
.dstack{display:flex;overflow:hidden}.dstack>div{border-radius:0}
select{height:40px;border-radius:10px;border:1px solid var(--divider-color,#d6dce4);background:var(--card-background-color,#fff);color:var(--primary-text-color);font-family:inherit;font-size:14px;padding:0 8px;max-width:50%}
.trow{display:flex;align-items:center;gap:12px;min-height:48px;cursor:pointer;border-top:1px solid var(--divider-color,#eef1f4)}
.switch{appearance:none;width:44px;height:26px;border-radius:13px;background:var(--divider-color,#c4ccd6);position:relative;cursor:pointer;flex:none;margin:0}
.switch::after{content:"";position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#fff;transition:left .15s}
.switch:checked{background:var(--primary-color,#0b6fa4)}.switch:checked::after{left:21px}
.switch:focus-visible{outline:2px solid var(--primary-color);outline-offset:2px}
.why summary{cursor:pointer;min-height:24px}
.vgroup{display:flex;flex-direction:column;gap:6px;padding:12px 0;border-bottom:1px solid var(--divider-color,#eef1f4)}
.row.wrap{flex-wrap:wrap;align-items:center}.vlist{max-height:240px;overflow-y:auto;display:flex;flex-direction:column;gap:4px;padding:8px;border-radius:10px;background:var(--secondary-background-color,#eef1f4)}
.aibtn{align-self:stretch;display:flex;align-items:center;justify-content:center;gap:8px}
.working{align-items:center;text-align:center;padding:48px 18px}
.spinner{width:40px;height:40px;border-radius:50%;border:4px solid var(--divider-color,#e8ecf1);border-top-color:var(--primary-color,#0b6fa4);animation:spin 1s linear infinite}
.small-spin{width:24px;height:24px;border-width:3px;align-self:center}
.spinner.tiny{display:inline-block;width:12px;height:12px;border-width:2px;vertical-align:-2px}
@keyframes spin{to{transform:rotate(360deg)}}
.eyebrow{font-size:12px;font-weight:500;letter-spacing:.5px;text-transform:uppercase}
.scorehead{display:flex;align-items:center;gap:16px}
.mini{position:relative;width:72px;height:72px;flex:none}.mini svg{width:72px;height:72px}.mini b{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:22px;font-weight:700}
.grade{font-size:22px;font-weight:600}
.tiles{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.tile{background:var(--secondary-background-color,#eef1f4);border-radius:12px;padding:10px;display:flex;flex-direction:column;gap:2px;min-width:0}
.tile ha-icon{--mdc-icon-size:20px;color:var(--primary-color,#0b6fa4)}.tile b{font-size:16px;font-weight:600;line-height:1.2;overflow-wrap:anywhere}.tile span{font-size:12px;color:var(--secondary-text-color)}
.todo{display:flex;flex-direction:column;gap:4px}
.tdo{all:unset;display:flex;align-items:center;gap:12px;min-height:52px;padding:4px 6px;border-radius:12px;cursor:pointer;font-size:15px;box-sizing:border-box}
.tdo:hover{background:var(--secondary-background-color,#eef1f4)}.tdo:focus-visible{outline:2px solid var(--primary-color)}
.ticon{width:36px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center;flex:none}.ticon ha-icon{--mdc-icon-size:20px}
.ticon.red{background:var(--ed-red-bg);color:var(--ed-red-fg)}.ticon.amber{background:var(--ed-amber-bg);color:var(--ed-amber-fg)}.ticon.blue{background:var(--ed-blue-bg);color:var(--ed-blue-fg)}
.empty{align-items:center;text-align:center;gap:6px;padding:32px 18px}.empty ha-icon{--mdc-icon-size:48px;color:var(--ed-green)}.empty b{font-size:18px;font-weight:600}
.small-empty{padding:12px 0 4px}.small-empty ha-icon{--mdc-icon-size:36px}
.q{position:relative;display:inline-block}.q summary{list-style:none;width:22px;height:22px;border-radius:50%;background:var(--secondary-background-color,#eef1f4);color:var(--secondary-text-color);font-size:13px;font-weight:600;display:flex;align-items:center;justify-content:center;cursor:pointer}
.q summary::-webkit-details-marker{display:none}.q[open] summary{background:var(--primary-color,#0b6fa4);color:#fff}
.tip{position:absolute;z-index:4;top:28px;left:-120px;width:260px;max-width:78vw;padding:12px 14px;border-radius:12px;background:var(--card-background-color,#fff);color:var(--primary-text-color);box-shadow:0 8px 24px rgba(16,24,40,.18);font-size:13px;line-height:1.45;font-weight:400;text-transform:none;letter-spacing:0}
.welcome{align-items:center;text-align:center;padding:36px 22px;gap:14px}
.wicon{width:84px;height:84px;border-radius:26px;background:var(--ed-blue-bg);color:var(--ed-blue-fg);display:flex;align-items:center;justify-content:center}.wicon ha-icon{--mdc-icon-size:44px}
.dots{display:flex;gap:6px}.dots i{width:8px;height:8px;border-radius:4px;background:var(--divider-color,#d6dce4);transition:width .2s}.dots i.on{width:22px;background:var(--primary-color,#0b6fa4)}
.snack{position:fixed;left:50%;bottom:20px;transform:translateX(-50%);z-index:6;width:min(560px,calc(100% - 32px));box-sizing:border-box;display:flex;align-items:center;gap:8px;padding:8px 8px 8px 16px;border-radius:12px;background:#1f2937;color:#fff;font-size:14px;box-shadow:0 8px 24px rgba(0,0,0,.25);animation:rise .2s ease-out}
.snackbtn{background:none;border:0;color:#8cc8ee;font-size:14px;font-weight:600;min-height:40px;padding:0 10px}.snackx{background:none;border:0;color:#cbd5e1;width:40px;height:40px;border-radius:50%}
.bar>span,.bar>div{transition:width .6s ease}
@media (min-width:1000px){.page.cols{max-width:1120px;display:block;column-count:2;column-gap:16px}.page.cols>*{break-inside:avoid;margin-bottom:16px;width:100%;box-sizing:border-box}.page.cols>.span{column-span:all}.page.cols>.center-link{display:flex;margin:0 auto}}
@keyframes rise{from{opacity:0;transform:translate(var(--tx,0),8px)}to{opacity:1;transform:translate(var(--tx,0),0)}}
@keyframes draw{from{stroke-dasharray:0 999}}
.page.anim>.card{animation:rise .3s ease-out both}.page.anim>.card:nth-child(2){animation-delay:.04s}.page.anim>.card:nth-child(3){animation-delay:.08s}.page.anim>.card:nth-child(n+4){animation-delay:.12s}
.page.anim .ring circle+circle,.page.anim .arc{animation:draw .8s ease-out both}
.snack{--tx:-50%}
@media (prefers-reduced-motion:reduce){.page.anim>.card,.snack,.page.anim .ring circle,.page.anim .arc{animation:none}.bar>span,.bar>div{transition:none}}
.done{align-items:center;text-align:center}.done ha-icon{--mdc-icon-size:56px;color:var(--success-color,#22a06b)}
`;

customElements.define("database-doctor-panel", DatabaseDoctorPanel);

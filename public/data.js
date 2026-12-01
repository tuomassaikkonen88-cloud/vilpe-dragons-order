(function(root){
// The Frost King's Order: a VILPE USA Christmas party adventure. English only.
// Skill modifiers per class (D&D archetypes): one each of +3, +2, +1, 0, -1, -2.
// hp = hit points, luck = Yule Luck rerolls. Fragile classes carry more luck.
const CLASSES=[
 {id:'paladin', loot:'insp',tag:'might',  ic:'🛡️',hp:5,luck:0,en:'Mission Critical Paladin',d:'Guards the vaults that must never stop.',sk:{might:3,charm:2,craft:1,scout:0,arcane:-1,cunning:-2}},
 {id:'dwarf',   loot:'coin',tag:'craft',  ic:'⚒️',hp:5,luck:0,en:'Forge Dwarf',d:'Builds the new forge in the New Land.',sk:{craft:3,might:2,arcane:1,cunning:0,charm:-1,scout:-2}},
 {id:'ranger',  loot:'coin',tag:'scout',  ic:'🏹',hp:4,luck:1,en:'Roofing Ranger',d:'Knows every roof, seam and ladder.',sk:{scout:3,might:2,cunning:1,craft:0,arcane:-1,charm:-2}},
 {id:'rogue',   loot:'coin',tag:'cunning',ic:'🗝️',hp:4,luck:1,en:'Operations Rogue',d:'Gets anything anywhere, somehow.',sk:{cunning:3,scout:2,charm:1,craft:0,might:-1,arcane:-2}},
 {id:'bard',    loot:'insp',tag:'charm',  ic:'🎻',hp:3,luck:3,en:'Sales Bard',d:'Could sell a snowball to the Frost King.',sk:{charm:3,cunning:2,arcane:1,scout:0,craft:-1,might:-2}},
 {id:'sorcerer',loot:'insp',tag:'arcane', ic:'🔮',hp:3,luck:3,en:'Sensor Wizard',d:'Reads the roof through the Sense crystal.',sk:{arcane:3,cunning:2,craft:1,scout:0,charm:-1,might:-2}}
];
const TAGS={might:{en:'Might'},scout:{en:'Scouting'},charm:{en:'Charm'},cunning:{en:'Cunning'},arcane:{en:'Arcane'},craft:{en:'Craft'}};
const SCENES=[
{dc:13,id:'scene1',
 en:{t:"The Frost King's Order",n:"A week before Yule at the VILPE USA guildhall in Masonhold, deep in the Buckeye Vale. The coffee is hot, the snow is falling and the team is arguing about the office playlist, when every window frosts over at once. Ducking under the door frame steps Hrimbeard, herald of the Frost King, with a beard made of icicles. His order scroll unrolls across the floor, out the door and into the parking lot. The Frost King's Ice Palace is sweating: a thousand feast-hall kitchens fill it with steam, the steam freezes in the roof, and every night icicles rain down on the royal guests. His Majesty wants 10,000 VILPE Sense sensors on the palace roof before Yule Eve, and he is known to turn late suppliers into very decorative statues. How does the guild answer?"},
 o:[
  {tag:'charm',win:{g:0,v:0,m:15},lose:{g:0,v:0,m:-10},
   en:{t:"Welcome the herald with a dazzling sales pitch",w:"The herald thaws by a full degree. Nobody has ever called his king a strategic key account before. He signs the order with an icicle, and it only drips a little.",l:"The pitch includes the words synergy, leverage and ice-breaker. The herald freezes the brochure solid, and the presenter's coffee with it. The order still stands, but the Frost King will hear about this."}},
  {tag:'cunning',win:{g:150,v:0,m:-5},lose:{g:0,v:0,m:-20},
   en:{t:"Negotiate payment up front",w:"After a long, frosty silence, a chest of royal gold lands on the table with a thud. The herald is impressed and slightly offended. Somewhere in the back office, finance quietly opens the eggnog.",l:"The Frost King does not pay in advance. He does, however, freeze in advance. The invoice template is now an ice sculpture, and the herald is watching the guild very closely."}},
  {tag:'arcane',win:{g:50,v:0,m:10},lose:{g:-20,v:0,m:-5},
   en:{t:"Scan the palace roof with the Sense crystal first",w:"The crystal glows blue: humidity 97 percent, roof deck soaked, icicles forming indoors at four per minute. The herald is moved that someone finally measured his king's problem, and he pays a generous deposit on the spot.",l:"The crystal connects to the wrong palace and streams a snow troll's sauna. Live. On the big screen. The herald is not amused, and the Sensor Wizard is asked to stay after the meeting."}}
 ]},
{id:'scene-sea',dc:14,
 en:{t:"Crossing the Grey Sea",n:"The first sensors for the palace are already built, far away in the Old Northern Workshop. Two thousand of them are packed into crates and loaded onto the good ship Northern Gust, bound for the New Land. Three days out, a winter storm rolls in, and out of the waves rises a sea serpent the size of a church tower. It wraps itself around the hull and takes a very keen interest in the cargo. How does the guild get the sensors across?"},
 o:[
  {tag:'might',win:{g:0,v:1000,m:0},lose:{g:-20,v:0,m:-5},
   en:{t:"Fight off the serpent with oars and harpoons",w:"The paladins and dwarves line the rails and give the serpent the beating of its life. It lets go and sulks off into the deep, and the Northern Gust sails into harbour with every crate intact. Captain Grimtoll, the harbour master, is so impressed that he waives his toll.",l:"The serpent loses the fight, but not before it swallows half the crates as a souvenir. Somewhere at the bottom of the Grey Sea, a very confused serpent now reports its own humidity."}},
  {tag:'charm',win:{g:0,v:750,m:5},lose:{g:0,v:0,m:-5},
   en:{t:"Sing the serpent a sea shanty",w:"The bard climbs the rigging and starts a sea shanty. The whole crew joins in, the serpent sways along, and by the fifth verse it is gently nudging the ship towards harbour. Word of the singing ship reaches the Ice Palace before the cargo does.",l:"The bard starts the shanty in the wrong key. The serpent covers its ears, thrashes about and sends a good part of the cargo into the waves. The crew agrees never to speak of the second verse."}},
  {tag:'cunning',win:{g:20,v:1000,m:0},lose:{g:-20,v:0,m:-5},
   en:{t:"Throw a decoy crate overboard and slip away",w:"The rogues fill an empty crate with herring, paint a big snowflake on it and heave it overboard. The serpent dives after it, and the Northern Gust slips away into the fog. Captain Grimtoll at the harbour charges his toll anyway, but only a small one.",l:"The decoy works too well: in the dark, the rogues throw a real crate of sensors overboard and keep the herring. The serpent is delighted. The Frost King, less so."}}
 ]},
{dc:14,id:'scene2',
 en:{t:"The Trial of the Seal",n:"No enchanted device may enter a royal palace in the New Land without the Seal of the Underwriters. Their lodge is a fortress of paperwork. Its examiners have tested the guild's sensors with fire, frost, lightning and one very angry goat, and they do not hurry for anyone. Worse, the guild's test report has gone missing somewhere in the lodge's endless archive. The order is due by Yule. The lodge's standard waiting time is eventually. Without the Seal, not a single sensor may touch the palace roof. How does the guild win the Seal in time?"},
 o:[
  {tag:'cunning',win:{g:60,v:0,m:0},lose:{g:-40,v:-1500,m:0},
   en:{t:"Find a loophole in the 900-page rulebook",w:"Page 612, footnote 9: devices delivered to royalty during the Yule season may be examined in the field. The examiners grumble, pack their goat and ride north with the guild. The Seal is stamped on the palace roof itself.",l:"The loophole on page 612 is closed by an amendment on page 613, which refers back to page 1. The guild spends the night in the archive, and the first wagons leave without their paperwork and are turned back at the border."}},
  {tag:'charm',win:{g:0,v:500,m:5},lose:{g:0,v:-1500,m:-5},
   en:{t:"Charm the Grand Examiner",w:"The Grand Examiner has not been offered a cookie in forty years. By the third gingerbread man she is telling stories about her own first certification, and by the fourth she has stamped the Seal herself. Shipping can start at once.",l:"The Grand Examiner considers cookies a bribery attempt and opens a formal inquiry. The inquiry is very thorough. It includes the cookies, which are found to contain unapproved sprinkles."}},
  {tag:'scout',win:{g:20,v:500,m:0},lose:{g:0,v:-2000,m:0},
   en:{t:"Track down the lost test report",w:"The test report was filed under S for Sensors, probably fine. The rangers find it in record time, along with a goat that went missing in 1987. The examiners are so grateful for the goat that they fast-track everything.",l:"The rangers search every shelf in the lodge and find the report at dawn, in the outbox, where it had been all along. The examiners send the guild back to the end of the queue."}}
 ]},
{dc:14,id:'scene3',
 en:{t:"The Wandering Forge",n:"The first sensors made it across the Grey Sea, but the Old Northern Workshop is already working day and night, and ships alone will never carry ten thousand before Yule. The guild needs its own forge here in the New Land, and it needs it now. The scouts have marked ten possible sites on the map: an old mill, an abandoned castle, a suspicious cave and seven very similar-looking warehouses, each with about 55,000 square feet of potential. How does the guild get a forge running in time?"},
 o:[
  {tag:'craft',win:{g:0,v:6500,m:0},lose:{g:-30,v:1500,m:0},
   en:{t:"Raise the forge with your own hands",w:"The Forge Dwarves pick the best site, roll up their sleeves and build a forge in a single night. By morning the first sensors roll off the line, perfectly calibrated and still warm. Somewhere, a site selection consultant weeps with joy.",l:"The forge is built, but on the wrong site: the suspicious cave, which belongs to a family of bears who would like it back. Production starts late and in small batches, while the bears supervise."}},
  {tag:'charm',win:{g:-20,v:6000,m:0},lose:{g:-40,v:2000,m:0},
   en:{t:"Rally the townsfolk to help",w:"The guild knocks on doors with hot cocoa and a good story. By midnight the whole town has joined in: the mayor runs the conveyor, the bakers run quality control, and the forge produces sensors and cinnamon rolls in equal measure.",l:"The townsfolk are delighted to help, but first they need a town hall meeting, then a vote, then a potluck. The forge starts at dawn with half the crew still eating."}},
  {tag:'arcane',win:{g:0,v:7500,m:0},lose:{g:0,v:500,m:-10},
   en:{t:"Summon a sensor-forging golem",w:"The Sensor Wizards draw the runes, and a great clay golem awakens and forges sensors at a frightening pace. It never sleeps, never complains and only asks for a firmware update once a week.",l:"The golem awakens, looks around and decides it would rather be an artist. It makes three exquisite sensors and a sculpture of the Frost King that is not flattering. The king hears about the sculpture."}}
 ]},
{id:'scene-fellowship',dc:14,
 en:{t:"Raising the Fellowship",n:"Ten thousand sensors will not install themselves, and the guild in Masonhold is only a handful of heroes strong. Notices go up across the New Land: on the sunny Golden Coast, in the Peach Kingdom and across the Lone Star Reach. Heroes wanted: must not be afraid of heights, ice or Frost Kings. By morning a queue of hopefuls stretches around the guildhall: surfers, peach farmers, cowboys and one man who insists he is a wizard. The guild has one day to pick its crews. How does it find the right people?"},
 o:[
  {tag:'charm',win:{g:0,v:500,m:5},lose:{g:-30,v:-1000,m:0},
   en:{t:"Give a rousing speech at the hiring fair",w:"The Sales Bard climbs onto a barrel and talks about the palace, the mission and the dental plan. By the end half the queue is cheering, and the best roofers in the New Land sign up on the spot.",l:"The speech is so rousing that everyone signs up, including the man who thinks he is a wizard. He is not a wizard. He spends the week setting the practice roof on fire."}},
  {tag:'arcane',win:{g:0,v:500,m:0},lose:{g:-40,v:-1000,m:-5},
   en:{t:"Enchant the job notices to find the best roofers",w:"The Sensor Wizards enchant the job notices to seek out people who love roofs, climbing and cold weather. Three excellent crews arrive by noon: one from the Golden Coast, one from the Peach Kingdom and one from the Lone Star Reach.",l:"The enchanted notices fly to everyone who has ever looked at a roof. The guildhall receives four thousand applications, two marriage proposals and a very angry letter from a pigeon."}},
  {tag:'craft',win:{g:0,v:750,m:0},lose:{g:0,v:-1500,m:0},
   en:{t:"Hold a hands-on tryout on a practice roof",w:"The dwarves build a practice roof in the square and ask every candidate to install one sensor. The best stand out within minutes. The guild hires a dozen crews and buys everyone else hot cocoa.",l:"The practice roof collapses under eighty candidates and three dwarves. Nobody is hurt, but the day is lost, and the best roofer goes home to the Golden Coast in a huff."}}
 ]},
{dc:14,id:'scene4',
 en:{t:"The Lone Star Outpost",n:"Before any sensor goes north, it must be tested where the weather is at its worst, and in the New Land that means the scorching south. The guild's brand-new Mission Critical outpost between the Twin Forts of Dalhallow and Fort Wyrth is barely a week old: one desk, one coffee machine and one very large hat. Now a whole wagon train of sensors has arrived in a Lone Star heatwave. The poor things have never felt the sun before, and they are reporting MELTDOWN in every direction. The Frost King's inspectors arrive tomorrow. What does the guild do?"},
 o:[
  {tag:'craft',win:{g:0,v:1500,m:0},lose:{g:-20,v:-2000,m:0},
   en:{t:"Recalibrate every sensor by hand",w:"The dwarves set up a workbench in the shade of the water tower and recalibrate every sensor one by one with tiny screwdrivers. By sunset the sensors are calm, accurate and wearing tiny hats.",l:"The recalibration works, but nobody notes which sensors are already done. Half the batch is calibrated twice and now reports the weather back in the Old North."}},
  {tag:'charm',win:{g:0,v:1000,m:10},lose:{g:0,v:-1500,m:-5},
   en:{t:"Charm a local rancher into lending his cool barn",w:"A rancher called Big Earl hears about the guild's trouble and lends his barn, his air conditioning and his entire family. The sensors cool down, and the inspectors leave with barbecue and a glowing report.",l:"Lone Star hospitality is generous. Very generous. Big Earl invites the guild to a barbecue, a rodeo and a cousin's wedding, and nobody manages to say no. The sensors wait in the sun."}},
  {tag:'cunning',win:{g:0,v:1500,m:0},lose:{g:0,v:-2500,m:0},
   en:{t:"Run the tests at 2 a.m., when it's cool",w:"The rogues move every test to two in the morning, when the Lone Star Reach briefly remembers what cool air is. The sensors pass with flying colours, and nobody has to explain the schedule to the inspectors.",l:"The 2 a.m. plan works perfectly, until the guild learns that 2 a.m. is when the local armadillos hold their meetings. Test racks are knocked over and several sensors are carried off into the night."}}
 ]},
{dc:15,id:'scene5',
 en:{t:"The Crystal Vaults",n:"Beneath the Ice Palace lie the Crystal Vaults, where the Frost King's Thinking Crystals hum day and night. They hold the kingdom's records, the guest lists and the royal gingerbread recipe, and they must never, ever stop. Not for a second. The sensors have to go into the roof right above them. The vault keepers refuse to let anything new touch their crystal network, and the head keeper has a clipboard and no sense of humour. How does the guild install sensors over a vault that can never stop?"},
 o:[
  {tag:'might',win:{g:30,v:4000,m:0},lose:{g:0,v:-1000,m:0},
   en:{t:"Shield the crystals and install at full speed",w:"The paladins hold enormous shields over the crystals while the crews work above them at full speed. Not one drop, not one speck of dust, not one second of downtime. The head keeper lowers his clipboard and almost smiles.",l:"The shield wall holds, but a paladin sneezes at the worst possible moment. The crystals flicker for one terrifying second, and the head keeper writes something long on his clipboard. Work slows to a crawl."}},
  {tag:'scout',win:{g:0,v:4500,m:0},lose:{g:0,v:500,m:0},
   en:{t:"Map the roof first, then install with surgical precision",w:"The rangers crawl the roof spaces with lanterns and chalk and map every seam and drip path. With the map in hand, each sensor goes exactly where it matters, one for every 150 to 400 square feet. Fast, precise and textbook.",l:"The map is beautiful, detailed and colour-coded. It also takes all night to draw. Only a handful of sensors go in before dawn."}},
  {tag:'cunning',win:{g:40,v:3500,m:10},lose:{g:-50,v:0,m:0},
   en:{t:"Show the keepers the sensors don't need their network",w:"The rogues reveal the trick: the guild's base stations talk to the sky through their own cellular ravens and never touch the crystal network at all. The head keeper checks twice, then three times, then signs the approval with a trembling hand. Installation flies.",l:"The cellular ravens work perfectly, until one of them flies into the vault and perches on a Thinking Crystal. Getting it out takes three hours, a ladder and a great deal of birdseed."}}
 ]},
{dc:15,id:'scene6',
 en:{t:"The Great Conclave",n:"A snowy owl brings news: the Great Conclave of Roof Sages is gathering in the mission city of San Alamo, and the Frost King's chancellor will be there. So will the Brotherhood of the Electric Probe, the guild's oldest rival. Their method is ancient: wait for the roof to leak, flood it with water, then poke it with long electric probes until something buzzes. They call VILPE's sensors a passing fad and want the palace contract for themselves. If the chancellor believes them, the whole order could melt away. How does the guild respond?"},
 o:[
  {tag:'scout',win:{g:0,v:0,m:15},lose:{g:0,v:0,m:-15},
   en:{t:"Show the chancellor the Brotherhood's soggy track record",w:"The rangers ride ahead and come back with proof: a list of every roof the Brotherhood probed last winter, and the buckets still standing under them. The chancellor reads it twice, then politely asks the Brotherhood to leave the buffet.",l:"The rangers take the scenic route through the rolling hills and arrive just as the Brotherhood's presentation reaches slide 47. The chancellor is nodding along."}},
  {tag:'might',win:{g:80,v:0,m:10},lose:{g:-30,v:0,m:-10},
   en:{t:"Challenge the Brotherhood to a race up an icy roof",w:"Two champions, two ladders, one icy roof. The guild's champion reaches the ridge while the Brotherhood's champion is still untangling his probe cables. The Conclave cheers, and the chancellor pays a bonus for the entertainment.",l:"Both champions slip on the same patch of ice and slide gracefully into the Conclave's punch bowl. The Brotherhood uses the confusion to corner the chancellor."}},
  {tag:'craft',win:{g:0,v:0,m:20},lose:{g:0,v:0,m:-15},
   en:{t:"Run a side-by-side leak test",w:"The dwarves build two identical roofs and pour a bucket of water into each. The VILPE sensors report the leak within minutes, straight to a phone, for less coin than the Brotherhood's travel expenses. The Brotherhood is still unpacking its probes. The chancellor laughs so hard his crown slips.",l:"The test rig is built in a hurry, and the VILPE roof ends up upside down. The Brotherhood wins round one. The dwarves demand a rematch, but the damage is done."}}
 ]},
{dc:15,id:'scene7',
 en:{t:"The Weeping Seams",n:"The first sensors go live on the palace roof, and the dashboard lights up like a Christmas tree. Moisture everywhere! The roof is full of leaking T-joints, hundreds of them, weeping meltwater into the feast hall below. The palace roofers admit they would never have found them all by hand before spring. The great feast is two days away, and the sensors already installed are getting soaked. How does the guild stop the leaks?"},
 o:[
  {tag:'scout',win:{g:0,v:2000,m:10},lose:{g:0,v:-2000,m:0},
   en:{t:"Follow the sensor alerts seam by seam",w:"The rangers follow the alerts like a treasure map, from one red dot to the next, and the roofers seal every weeping T-joint behind them. Reaction time: minutes, not months. Even the roofers are impressed, and roofers are never impressed.",l:"The rangers follow the alerts, but someone is holding the phone upside down. They spend the night sealing a perfectly healthy chimney while the real seams keep weeping."}},
  {tag:'might',win:{g:0,v:2500,m:0},lose:{g:-30,v:-1500,m:0},
   en:{t:"Haul tar cauldrons up and patch every seam",w:"The paladins and dwarves carry the great tar cauldrons up the frozen walls on their backs. The roofers patch seam after seam with hot tar, and by dawn the feast hall is dry.",l:"Halfway up the wall, a cauldron slips. The good news: the roof below is now very well sealed. The bad news: so are three sensors, two roofers and a confused owl."}},
  {tag:'arcane',win:{g:0,v:1500,m:15},lose:{g:0,v:-1000,m:-10},
   en:{t:"Use the Sense data to fix the worst seams first",w:"The Sensor Wizards read the humidity trends like tea leaves and send the crews to the worst seams first, some of them before they even start to drip. The Frost King watches the dashboard over breakfast and asks if he can have the app.",l:"The crystal ranks the seams with total confidence. Its top priority turns out to be the royal bathroom, during the royal bath. The king is not amused, and the feast hall keeps dripping."}}
 ]},
{id:'scene-fans',dc:16,
 en:{t:"The Great Fans",n:"With the sensors live, the dashboard finally shows the Frost King where all the moisture comes from: steam from a thousand feast kitchens, rising into the roof every night. Your sensors tell me where it is wet, he rumbles. Now make it dry. The guild has just the thing: VILPE's humidity-control roof fans, which have kept roofs dry in the Old North for years. There is one small problem. In the New Land the fans are still waiting for their Seal from the Underwriters, and the examiners promise it any day now. The feast is in two days. What does the guild do?"},
 o:[
  {tag:'scout',win:{g:0,v:0,m:10},lose:{g:0,v:0,m:-15},
   en:{t:"Ride to the Underwriters and fetch the Seal in person",w:"The rangers ride through the night, find the Grand Examiner at breakfast and wait politely until the stamp comes down. They are back on the palace roof by noon with the Seal, a receipt and a goat that followed them home.",l:"The rangers reach the lodge, only to hear that the Seal went to the palace by owl that morning. They ride back, the owl gets lost, and the fans spend two more days in their crates."}},
  {tag:'arcane',win:{g:0,v:0,m:10},lose:{g:0,v:0,m:-15},
   en:{t:"Show the king the fans already drying roofs in the Old North",w:"The Sensor Wizards open the crystal and show the king live readings from roofs in the Old North, where the fans have been quietly drying roofs for years. He watches the humidity fall, nods slowly and agrees that the Seal is worth the wait.",l:"The crystal connects to the Old North at three in the morning, local time. The king spends ten minutes watching a dark roof and a sleeping owl, and is not convinced of anything."}},
  {tag:'cunning',win:{g:50,v:0,m:10},lose:{g:-30,v:0,m:-15},
   en:{t:"Get everything ready so the fans start the moment the Seal arrives",w:"The rogues plan every step: fans on the roof, wiring in place, crews on standby, all of it waiting for one stamp. When the Seal arrives the fans spin up within the hour, and the roof is drying before the king has finished his breakfast.",l:"Everything is ready, down to the last bolt, but the fans are mounted facing the wrong way. When the Seal arrives they blow the steam straight back into the feast hall. The king's soup develops a fog."}}
 ]},
{dc:16,id:'scene8',
 en:{t:"Blizzard on the Palace Roof",n:"It is Yule Eve, and the last sensors must go onto the highest towers of the Ice Palace. Just as the crews start to climb, a howling blizzard rolls down from the mountains. The wind can knock a dwarf off his feet, the towers are glazed with ice, and the feast begins at sunset. Somewhere below, the Frost King is pacing back and forth. How does the guild finish the job?"},
 o:[
  {tag:'might',win:{g:0,v:500,m:5},lose:{g:0,v:-2500,m:0},
   en:{t:"Form a human chain up the towers",w:"The paladins and dwarves form a human chain up the icy towers and pass every crate from hand to hand. It takes three hours and every ounce of their strength, but not a single sensor is lost to the wind.",l:"Halfway up, a gust snatches a crate of sensors and sends it sledding down the palace slopes and into town. Several townsfolk now have very well monitored roofs."}},
  {tag:'scout',win:{g:0,v:0,m:10},lose:{g:0,v:-2000,m:-5},
   en:{t:"Scout a sheltered way up the towers",w:"The rangers find a narrow servants' stair on the sheltered side of the towers. The crews climb it in single file, out of the wind, and finish early. Even the palace servants are impressed.",l:"The servants' stair is real, but so are the servants, and this is their busiest night of the year. The crews are swept back down by a tide of roast geese and trays of mulled wine."}},
  {tag:'craft',win:{g:0,v:500,m:0},lose:{g:0,v:-2500,m:0},
   en:{t:"Build a crane out of spare vent pipes",w:"The Forge Dwarves bolt spare VILPE vent pipes together into a magnificent crane and winch the crates straight up the towers. The Frost King looks out of his window, sees the crane and asks whether it is for sale.",l:"The crane works perfectly for the first ten crates. Then the wind catches it, and it spins slowly like a weathervane, scattering sensors all over the courtyard."}}
 ]},
{dc:17,id:'scene9',
 en:{t:"The Frost King's Inspection",n:"The sun sets on Yule Eve, and the great feast is about to begin. The Frost King himself climbs onto the palace roof, twelve feet tall and crowned with icicles, and inspects the work with eyes like frozen lakes. Below, a nervous project manager clutches a checklist and tries to remember whether the warranty covers royal blizzards. The whole guild holds its breath. One last chance to win him over."},
 o:[
  {tag:'charm',win:{g:100,v:0,m:25},lose:{g:0,v:0,m:-20},
   en:{t:"Give an epic handover speech",w:"The handover speech covers the palace's history, the king's dreams and the roof's humidity readings. It brings a tear to his eye. The tear freezes instantly, but it counts, and he pays a generous bonus.",l:"The speech runs forty minutes over and includes a slide titled Vision 2045. The Frost King falls asleep and snores a small blizzard onto the invoice. When he wakes up, he is not in a good mood."}},
  {tag:'craft',win:{g:80,v:0,m:20},lose:{g:-50,v:0,m:-25},
   en:{t:"Show off the flawless installation",w:"Every sensor is level, sealed and perfectly placed. The Frost King inspects them one by one and finds nothing to fault. He has never seen such craftsmanship, and he has seen a lot of snowflakes.",l:"One sensor is upside down. The Frost King notices. Kings always notice. He spends the next half hour pointing at it, and the installer will be telling this story for years."}},
  {tag:'arcane',win:{g:0,v:0,m:30},lose:{g:0,v:0,m:-15},
   en:{t:"Show the live VILPE Sense data",w:"The dashboard lights up and the humidity in the great hall drops in real time. Not a single icicle falls on the feast. The Frost King orders a dashboard for every palace he owns and asks for the app on his phone.",l:"The demo freezes on the loading screen. It worked this morning, says the wizard. The Frost King stares at the spinning wheel for a long time, and the temperature on the roof drops ten degrees."}}
 ]}
];
const ENDINGS={
 legendary:{en:{t:"Legend of the Ice Palace",n:"As the first stars come out, the Frost King raises his goblet in the great hall, and for a long moment nobody breathes. Then he looks up. Ten thousand VILPE Sense sensors keep quiet watch in the roof above him, the air is dry, and not a single icicle falls into the soup. For the first time in three hundred years, the Yule feast is perfect. He pays double, signs a framework agreement for every palace in the north and asks whether the guild also does service contracts. Bards will sing of this Yule for generations, mostly about the sensors. Somewhere a project manager quietly marks the order: delivered to spec."}},
 success:{en:{t:"Paid in Full",n:"Yule Eve finds all ten thousand sensors in place. The Frost King walks the length of the great hall twice, sniffing suspiciously, but the air is dry and the icicles have stopped falling. He grumbles that the delivery note was smudged, then pays the invoice in full, with only a little frost on the corners. On his way to the feast he asks for a brochure for a cousin down south with a mould problem. The guild sleighs home to sleep until New Year. Another satisfied customer for VILPE USA."}},
 short:{en:{t:"Almost to Spec",n:"When the feast begins, the Frost King counts. Then he counts again. The sensors that arrived are excellent, he admits, but a king knows exactly how many of anything he owns, and this is not ten thousand. One wing of the palace still drips, and a lone icicle lands in the gravy. He pays for what was delivered, keeps the deposit for the rest and books a follow-up installation for January, with a penalty clause written in frost. Not a disaster, but not VILPE spec either. The project manager is already drafting the root cause analysis."}},
 grumpy:{en:{t:"Grudgingly Paid",n:"Every one of the ten thousand sensors is in place, but the season has tested the Frost King's patience to the limit. Too many surprises, too many slideshows and far too much waiting. He inspects the roof in stony silence, finds nothing wrong, and is clearly annoyed about that too. He pays the invoice minus a hefty emotional damages fee and drops one small blizzard on the guild's parking lot for good measure. The order meets spec. The customer relationship does not."}},
 messy:{en:{t:"A Bit Frostbitten",n:"Yule Eve comes, and so does the reckoning. Too few sensors, too many surprises, and a king whose patience was thin to begin with. The Frost King roars once, mostly for effect, and every window in Masonhold frosts over. He pays half, demands a five-year service contract and insists that the Sense dashboard supervise every future delivery. The guild survives with slightly frozen eyebrows and a very long list of lessons learned. Not bad for one season's work. Not good either."}},
 disaster:{en:{t:"A Glorious Disaster",n:"The feast begins in disaster. Half the sensors are missing, the roof is still weeping, and the Frost King is not in the mood for excuses. Icicles rain onto the royal table, the gravy freezes solid, and the guild's sleighs are turned into ice sculptures. Very nice ice sculptures, to be fair. When the blizzard finally clears, the guild gathers in the snow and agrees on one thing: next year, the sensors go in before Thanksgiving."}},
};
const T={
en:{title:"The Frost King's Order",sub:"A VILPE USA Yuletide adventure",run:"Run the game (big screen + DM)",join:"Join as a player",
 connecting:"Connecting to the guildhall…",noRoom:"Can't connect to the live game. Check the link and try again.",
 yourName:"Your hero's name",namePh:"e.g. Sir Sensalot",pickClass:"Pick your class",joinBtn:"Join the guild",bonusOn:"+3 on",
 waitDM:"Waiting for the Dungeon Master…",inLobby:"You're in the guild! Watch the big screen, the adventure starts soon.",change:"Change hero",
 listen:"Listen to the Dungeon Master…",voteNow:"Vote for the guild's plan",voted:"Vote cast. You can still change it.",yourBonus:"for you",
 rollNow:"Roll for the guild!",tapRoll:"Tap the die",chosen:"The guild chose",rolled:"Your roll",bonus:"class bonus",nat20:"NATURAL 20! Legendary!",nat1:"NATURAL 1… the Frost King saw that.",
 waitReveal:"Waiting for the DM to reveal the guild's fate…",groupAvg:"Guild average",dc:"Difficulty",
 tier_legendary:"Legendary success!",tier_success:"Success",tier_partial:"Partial success",partialNote:"Below the difficulty, but close: the plan only partly works. Reduced rewards.",tier_fail:"Failure",
 gold:"Gold",vents:"Sensors installed",mood:"Frost King's mood",of:"of",
 mood0:"Raging blizzard",mood1:"Frosty",mood2:"Chilly",mood3:"Thawing",mood4:"Jolly",
 scene:"Scene",theEnd:"The End",awards:"Guild awards",
 aw_mvp:"Guild MVP",aw_luck:"Luckiest roller",aw_fumble:"Critical fumbler",aw_snack:"The Frost King's favourite snowman",youWon:"That's you!",
 scanJoin:"Scan to join the guild",openLink:"Open the game link on your phone",heroes:"Heroes in the guild",noHeroes:"No heroes yet. Scan the code!",
 voteOnPhones:"Vote on your phones!",rollOnPhones:"Grab your phone and roll the d20!",votesCast:"votes",rolledN:"rolled",
 begin:"Begin the adventure",openVote:"Open voting",closeVote:"Close voting",reveal:"Reveal the guild's fate",next:"Next scene",finale:"Final judgement",showAwards:"Show the awards",newGame:"New game",sure:"Sure? Click again",
 guildDie:"Roll a guild die",guild:"Guild die",hands:"Hands",fullscreen:"Fullscreen",live:"Live",offline:"Offline",
 crits:"Natural 20s",fumbles:"Natural 1s",best:"Top roll",tieBreak:"A tie! The dice decided.",
 prologue:"A week before Yule, the VILPE USA guild takes on its coldest customer yet. Create your hero on your phone: every class has its own strengths and weaknesses from +3 to −2, its own hit points ❤️ and its own Yule Luck 🍀. Earn gold for the Yule Market, XP for new powers, and diamonds to thaw your friends.",
 tagHelp:"Bonus classes",joinErr:"Couldn't join. Check your name and try again.",joinFull:"The guild is full.",showRules:"Show the rules",showStory:"Tell the tale",storyWatch:"The tale of your guild is being told on the big screen. Here is your own copy to keep:",storyNav:"Chapter",
 aw_streak:"On Fire",aw_cold:"Ice Cube",aw_rebel:"The Rebel",aw_tough:"Unbreakable",mvpSuspense:"And the guild MVP is…",awardsWatch:"The awards are being handed out on the big screen! 👀",statsTitle:"Hero stats",yourStats:"Your stats",colAvg:"avg d20",colPts:"pts",
 av_pts:"points",av_n1:"natural 1s",av_n20:"natural 20s",av_hi:"best roll",av_cd:"misses in a row",av_st:"hits in a row",av_rb:"votes for losing plans",av_gv:"rescue points",av_sv:"frostbite saves",
 coins:"Gold",insp:"Inspiration",coinsShort:"gold",inspShort:"inspiration",tier_severe:"Total collapse",tl_severe:"Collapse",severeNote:"Too deep a hole: no treasure can save this. Penalties are 1.5× and nobody earns loot.",
 rescueTitle:"Rescue!",rescueSub:"Throw your inspiration into the fight on your phones!",rescueNeed:"Still needed",rescuePts:"points",rescued:"Rescued!",rescueShort:"Not enough… yet!",rescueTo:"Push the guild up to",rescueHelp:"Your first gift costs 5 ✨ and each further gift 2 more: +1 to the guild's total each time.",giveCoins:"",giveInsp:"Give 5 ✨",rescueDone:"Done",rescueDoneMsg:"Done. Watch the big screen!",gaveTotal:"You've given",yourStash:"Your stash",lootGot:"Loot",streakHot:"Hot streak",streakCold:"Cold streak",noLoot:"No loot this time.",rescuedNote:"Rescued with",withoutRescue:"without the rescue",endRescue:"End rescue",
 aw_rich:"Richest adventurer",aw_insp:"Most inspiring",aw_shop:"Best customer",aw_angel:"Guardian angel",aw_phoenix:"The Phoenix",aw_sage:"Most experienced",av_sp:"gold spent",av_rv:"teammates thawed",av_rd:"times thawed",av_lvl:"level",aw_gen:"Most generous",lootClass:"Collects",allGave:"Everyone is done!",allVoted:"Everyone has voted! Moving on…",allRolled:"Everyone has rolled! The guild's fate is sealed…",fateRolling:"The guild's fate is being decided…",
 questLog:"Quest log",sceneHero:"Hero of the scene",vsWord:"vs",tl_fail:"Failure",tl_partial:"Partial",tl_success:"Success",tl_legendary:"Legendary",nowPlaying:"Now",endStats:"Installed",ofOrder:"of 10,000 sensors",reconnecting:"Reconnecting…",inRoom:"connected",waking:"Waking up the guildhall… (can take up to a minute)",hostKeyBad:"Wrong DM key. Open the DM link with the correct ?key=",joinUrl:"or open",onlineN:"online",kick:"Remove",
 // HP, frostbite and Yule Luck
 hp:"Hit points",luck:"Yule Luck",standing:"Heroes standing",luckUse:"🍀 Use Yule Luck",luckHelp:"Reroll and keep the better result",keepRoll:"Keep this roll",kept:"Roll locked in.",luckUsed:"Yule Luck used! 🍀",luckLeft:"left",
 vsDc:"vs difficulty",belowDc:"Below the difficulty. Your Yule Luck could help the guild…",
 frostTitle:"Frostbite!",frostSub:"The cold reaches the guild. Resist it on your phones!",frostNeed:"Roll {n} or higher to resist",frostSevere:"A total collapse: the cold reaches everyone!",
 frostYou:"Frostbite save!",frostRoll:"Roll to resist the cold",frostSaved:"You shrug off the cold!",frostHit:"Frostbite! −1 ❤️",frostFell:"You froze solid! 🧊",frostTake:"Take the frostbite",frostSafe:"You rolled high enough. The cold can't touch you this time. ☕",
 frostWait:"Resisting…",frostDone:"The frost has passed.",savedN:"resisted",bitN:"bitten",frozenN:"frozen solid",frostAll:"Every save is in!",frostEnd:"Frostbite saves",
 frozenMe:"You are frozen solid",frozenHelp:"Your hero is an ice statue now, but your spirit lives on: you can still vote on every plan. You just can't roll.",frozenVote:"Frozen spirits can still vote.",frozenRoll:"Frozen solid: the guild rolls without you this time.",
 fallen:"Frozen solid",spirits:"Frozen spirits",noRisk:"Nobody is in danger this time.",toFrost:"Frostbite saves ❄️",settleFrost:"Settle the frost",savesRolled:"saves rolled"}
};
T.fi=T.en;

const cls=id=>CLASSES.find(c=>c.id===id);
const d20=()=>1+Math.floor(Math.random()*20);
const modOf=(clsId,tag)=>{const c=cls(clsId);return c&&c.sk?(c.sk[tag]||0):0;};
const rollTotal=(r,clsId,tag)=>r===1?0:Math.max(0,r+modOf(clsId,tag))+(r===20?5:0);
// Result bands vs difficulty: legendary +2, success 0, partial −3, failure −5, collapse below.
const tierOf=(avg,dc)=>avg>=dc+2?'legendary':avg>=dc?'success':avg>=dc-3?'partial':avg>=dc-5?'fail':'severe';
const TIERS=['severe','fail','partial','success','legendary'];
const lootOf=(r,clsId)=>{if(r===1)return{c:0,i:0};const c=cls(clsId);let co=Math.floor(r/2)+(c&&c.loot==='coin'?3:0),ins=Math.floor(r/5)+(c&&c.loot==='insp'?2:0);if(r===20){co*=2;ins*=2;}return{c:co,i:ins};};
const streakMult=s=>s>=4?2:s>=2?1.5:1;
// Frostbite (v2.3): the cold reaches more heroes, but every miss costs only 1 heart (2 on a natural 1).
// Missed the difficulty yourself: you face the frost after anything but a legendary result (FROST_BELOW).
// Beat it: you face the frost only when the plan went partial or worse (FROST_ABOVE).
// A legendary result instead warms everyone standing: +1 heart. Natural 20 always resists; Yule Luck rerolls keep the better die.
// Simulated with realistic play (8 players): heroes lose ~3.4 hearts per game, ~14% freeze at some point, ~5% stay frozen.
const FROST_BELOW={success:12,partial:15,fail:17,severe:19};
const FROST_ABOVE={partial:9,fail:11,severe:13};
const FROST=FROST_BELOW;
const frostNeed=(tier,below)=>(below===false?FROST_ABOVE:FROST_BELOW)[tier]||0;
const frostDmg=(tier,r)=>r===1?2:1;

// ---- v2: gold, XP and levels, the Yule Market, subclasses, feats, legendary boosts, diamonds ----
const START_GOLD=20;        // every hero starts with a small purse
const RESCUE_COST=5;        // inspiration for your first rescue point in a rescue (gold no longer buys rescues)
const RESCUE_STEP=2;        // each further gift from the same hero in the same rescue costs 2 more (5, 7, 9 ...)
const giveCost=k=>RESCUE_COST+RESCUE_STEP*(k||0);
const REVIVE_HP=2;          // a diamond thaws a frozen teammate with this many hearts
// small guilds: hireling dice fill the guild up to HIRE_MIN rolls (d20 + HIRE_MOD), so one hero's bonuses can't carry a tiny guild
const HIRE_MIN=5, HIRE_MOD=3;
// the Frost King's bar: after a legendary result the next difficulty is +1, after a failure or collapse it is -1
const barAfter=tier=>tier==='legendary'?1:(tier==='fail'||tier==='severe')?-1:0;
// v2.1 balance (simulated with realistic party play: most heroes vote their best skill, use Yule Luck when asked and shop):
// v2.3, 8 players: ~23% legendary / ~29% success / ~16% disaster; ~14% of heroes freeze at some point, ~5% stay frozen.
// XP needed to reach each level (index = level - 1)
const LEVELS=[0,7,16,30,50,62,75];
const levelOf=xp=>{let l=1;for(let i=1;i<LEVELS.length;i++)if(xp>=LEVELS[i])l=i+1;return l;};
// XP rewards the guild's result, your own heroics and teamwork (gold and inspiration only follow the dice)
const XPV={tier:{legendary:3,success:2,partial:2,fail:1,severe:1},beat:2,nat20:2,save:1,give:1,revive:3};
const ITEMS=[
 {id:'potion', ic:'🧪',en:'Healing Potion',       d:'Drink it at once: +1 ❤️ (never above your max). One per visit.',price:18,step:6,use:'hp'},
 {id:'pearl',  ic:'🫧',en:'Pearl of Power',       d:'+1 🍀 Yule Luck (never above your max).',price:12,step:6,use:'luck'},
 {id:'heroism',ic:'⚔️',en:'Potion of Heroism',    d:'+3 on your next task roll.',price:10,step:5,use:'hero'},
 {id:'shield', ic:'💙',en:'Cloak of Protection',  d:'A shield heart 💙 that takes the next frostbite for you.',price:20,use:'shield'},
 {id:'ring',   ic:'💍',en:'Ring of Invisibility', d:"The cold can't find you: +3 on frostbite saves.",price:25,fx:{frost:3}},
 {id:'ioun',   ic:'💠',en:'Ioun Stone',           d:'+1 on every task roll.',price:35,fx:{all:1}},
 {id:'bag',    ic:'👜',en:'Bag of Holding',       d:'+50% gold from your rolls.',price:20,fx:{gold:.5}},
 {id:'cloak',  ic:'🧥',en:'Cloak of Many Fashions',d:'+50% inspiration from your rolls.',price:20,fx:{insp:.5}},
 {id:'tome',   ic:'📘',en:'Tome of Clear Thought',d:'+50% XP from now on.',price:25,fx:{xp:.5}}
];
const SUBS={
 paladin:[{id:'warmth',en:'Oath of Warmth',d:'Aura: while you stand, you and every teammate get +2 on frostbite saves.',fx:{aura:2}},
          {id:'uptime',en:'Oath of Uptime',d:'+1 max ❤️ and +1 on every task roll.',fx:{hp:1,all:1}}],
 dwarf:  [{id:'runesmith',en:'Runesmith',d:'Everything in the Yule Market costs 25% less for you.',fx:{disc:.25}},
          {id:'mountain',en:'Mountain Heart',d:'+1 max ❤️ and +2 on frostbite saves.',fx:{hp:1,frost:2}}],
 ranger: [{id:'ridge',en:'Ridge Walker',d:'+2 on Scouting and Might rolls.',fx:{sk:{scout:2,might:2}}},
          {id:'owl',en:'Owl Keeper',d:'+2 max Yule Luck 🍀, and you get them right away.',fx:{luck:2}}],
 rogue:  [{id:'quarter',en:'Quartermaster',d:'+50% gold from your rolls, plus a 15 gold signing bonus.',fx:{gold:.5},gold:15},
          {id:'shadow',en:'Shadowblade',d:'A natural 19 counts as a natural 20: +5 and a diamond 💎.',fx:{crit:19}}],
 bard:   [{id:'valor',en:'College of Valor',d:'Every rescue point you give counts double, and +2 on frostbite saves.',fx:{valor:1,frost:2}},
          {id:'hype',en:'College of Hype',d:'After every scene, every standing teammate gets +1 ✨ inspiration.',fx:{hype:1}}],
 sorcerer:[{id:'diviner',en:'Diviner',d:'You see the cold coming: roll frostbite saves twice and keep the better.',fx:{adv:1}},
          {id:'abjurer',en:'Abjurer',d:'Arcane Ward: a shield heart 💙 that recharges after every successful scene.',fx:{ward:1}}]
};
const FEATS=[
 {id:'tough',    en:'Tough',             d:'+2 max ❤️, and you get them right away.',fx:{hp:2}},
 {id:'lucky',    en:'Lucky',             d:'+2 max Yule Luck 🍀, and you get them right away.',fx:{luck:2}},
 {id:'resilient',en:'Resilient',         d:'+3 on frostbite saves.',fx:{frost:3}},
 {id:'jack',     en:'Jack of All Trades',d:'Your −1 and −2 skills count as +0.',fx:{jack:1}},
 {id:'champion', en:'Champion',          d:'+2 on your best skill (your +3 becomes +5).',fx:{champ:2}},
 {id:'leader',   en:'Inspiring Leader',  d:'Every rescue starts with 2 free points from you.',fx:{lead:2}}
];
// level 7 before the final scene: a legendary boost for the whole guild
const LEGEND={
 paladin: {id:'oath', en:'Unbreakable Oath',   d:'Every frozen hero thaws with 1 ❤️, and every standing hero heals 1 ❤️.'},
 dwarf:   {id:'forge',en:'Masterwork Forge',   d:'+1,000 sensors installed at once.'},
 ranger:  {id:'eagle',en:"Eagle's Eye",        d:'For the rest of the adventure, every hero gets +1 on every task roll.'},
 rogue:   {id:'heist',en:'Heist of the Century',d:'Every hero in the guild gets 15 gold and 5 ✨ inspiration.'},
 bard:    {id:'ballad',en:'Ballad of the Ages',d:"The Frost King's mood rises by 20."},
 sorcerer:{id:'wish', en:'Wish',               d:"The guild's next result is raised by one level."}
};
const itemOf=id=>ITEMS.find(x=>x.id===id);
const subOf=(c,id)=>(SUBS[c]||[]).find(x=>x.id===id);
const featOf=id=>FEATS.find(x=>x.id===id);
// all permanent bonuses of a hero: owned items + subclass + feat (+ guild-wide boosts passed in g)
function fxOf(h,g){const o={sk:{}};const add=f=>{if(!f)return;for(const k in f){if(k==='sk'){for(const t in f.sk)o.sk[t]=(o.sk[t]||0)+f.sk[t];}else if(k==='crit')o.crit=Math.min(o.crit||20,f.crit);else o[k]=(o[k]||0)+f[k];}};
 (h.inv||[]).forEach(id=>{const it=itemOf(id);if(it)add(it.fx);});
 if(h.sub)add((subOf(h.c,h.sub)||{}).fx);if(h.feat)add((featOf(h.feat)||{}).fx);if(g)add(g);return o;}
const maxHpOf=h=>{const c=cls(h.c);return c?c.hp+(fxOf(h).hp||0):0;};
const maxLuckOf=h=>{const c=cls(h.c);return c?c.luck+(fxOf(h).luck||0):0;};
// potions and pearls get dearer every time the same hero buys one (step), so nobody can buy +3 every scene
const priceOf=(it,fx,n)=>Math.ceil((it.price+(it.step||0)*(n||0))*(1-((fx&&fx.disc)||0)));
const isCrit=(r,fx)=>r===20||!!(fx&&fx.crit&&r>=fx.crit);
// extra task-roll bonus on top of the class skill
const bonusOf=(fx,clsId,tag)=>{if(!fx)return 0;let b=(fx.all||0)+((fx.sk&&fx.sk[tag])||0);const m=modOf(clsId,tag);if(fx.jack&&m<0)b-=m;const c=cls(clsId);if(fx.champ&&c&&c.tag===tag)b+=fx.champ;return b;};
// for display: a hero's effective skill (class skill + Ridge Walker, Champion, Jack of All Trades) ...
const skillOf=(h,tag,g)=>{const F=fxOf(h,g),m=modOf(h.c,tag),c=cls(h.c);let v=m+((F.sk&&F.sk[tag])||0);if(F.jack&&m<0)v-=m;if(F.champ&&c&&c.tag===tag)v+=F.champ;return v;};
// ... and the flat bonuses that count on every roll, each with its source (Ioun Stone, Oath of Uptime, Eagle's Eye)
const flatParts=(h,eagle)=>{const out=[];(h.inv||[]).forEach(id=>{const it=itemOf(id);if(it&&it.fx&&it.fx.all)out.push({l:it.en,n:it.fx.all});});
  const sb=h.sub&&subOf(h.c,h.sub);if(sb&&sb.fx&&sb.fx.all)out.push({l:sb.en,n:sb.fx.all});const ft=h.feat&&featOf(h.feat);if(ft&&ft.fx&&ft.fx.all)out.push({l:ft.en,n:ft.fx.all});
  if(eagle)out.push({l:"Eagle's Eye",n:1});return out;};
// full task total: natural 1 = 0, critical (natural 20, or 19 for a Shadowblade) = +5
const taskTotal=(r,clsId,tag,fx,extra)=>r===1?0:Math.max(0,r+modOf(clsId,tag)+bonusOf(fx,clsId,tag)+(extra||0))+(isCrit(r,fx)?5:0);

// ---- storyteller: builds the guild's chronicle from the game log ----
const STORY={
en:{unan:'The guild is unanimous: "{o}".',tie:'The guild is split down the middle, and the dice decide: "{o}".',close:'By a narrow {a}–{b} vote, the guild chooses: "{o}".',
 none:'Nobody manages to vote, so fate chooses: "{o}".',plain:['The guild decides: "{o}".','After a long argument, the guild chooses: "{o}".','The plan is set: "{o}".'],
 tier:{legendary:['The dice sing.','Ballads will be written about this.','Even the Frost King raises an icy eyebrow.'],success:['The plan works.','Everything goes by the VILPE quality handbook.','The guild breathes a sigh of relief.'],
  partial:['It works… almost.','Half a victory is still a victory.','The result is a little crooked, but it stands.'],fail:['It does not go according to plan.','The dice have other ideas.','Nobody volunteers to write the incident report.'],
  severe:['It is never to be spoken of again.','The minutes describe what happens as "unfortunate".']},
 rescued:'Only when {d} and the others throw their inspiration into the fight (+{p}) is the day saved.',rescueFail:'The guild throws in {p} points of inspiration, but it is not enough.',
 rev:'{a} thaws {b} with a diamond.',leg:'{n} reaches level 7 and unleashes the {l}!',wish:'A wish bends fate in the guild\'s favour.',
 hero:['The hero of the hour is {h}, whose roll reaches {t}.','{h} saves the day with a mighty roll of {t}.','All eyes turn to {h}, whose roll comes to {t}.'],
 crit1:'{n} rolls a natural 20!',critN:'{n} roll natural 20s!',fum1:'{n}, meanwhile, stumbles on a natural 1.',fumN:'{n}, meanwhile, stumble on natural 1s.',
 bit1:'The cold bites {n}.',bitN:'The cold bites {n}.',fell1:'{n} freezes solid!',fellN:'{n} freeze solid!',
 and:' and ',chap:'Chapter {i}',proT:'The Tale of the Guild',
 pro:'It was a week before Yule when {n} heroes gathered at the VILPE USA guildhall in Masonhold. None of them yet knew that before Yule Eve they would face the Frost King, a sea serpent, a lodge of examiners, a Lone Star heatwave, the Brotherhood of the Electric Probe and, most terrifying of all, hundreds of leaking T-joints.',
 epiT:'Epilogue',epi:'When the Yule feast begins, the guild has installed {v} sensors, and the Frost King\'s mood is "{m}". From now on the tale is known as "{e}". Along the way there were {c20}, {c1}, {r}, {f} and {rv}. The guild MVP is {mvp}.',
 fin:'But as every adventurer knows, it was never about the destination. It was about the journey, and the stories that will still be told next Yule.'}};
const hashStr=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;};
const firstSentence=s=>{const m=String(s).match(/^.*?[.!?…](?=\s|$)/);return m?m[0]:s;};
function storyOf(log,lang,info){
  lang='en';
  const P=STORY.en,seed=String(info.seed||''),pick=(a,k)=>Array.isArray(a)?a[hashStr(seed+k)%a.length]:a;
  const fill=(s,o)=>s.replace(/\{(\w+)\}/g,(_,k)=>o[k]!=null?o[k]:'');
  const list=ns=>ns.length<2?ns.join(''):ns.slice(0,-1).join(', ')+P.and+ns[ns.length-1];
  const chapters=(log||[]).map(e=>{
    const sc=SCENES[e.s],o=sc.o[e.w],L=o.en,tl=e.tally||[0,0,0],tot=tl.reduce((a,b)=>a+b,0),sorted=tl.slice().sort((a,b)=>b-a);
    const parts=[];
    const ot=L.t;
    if(!tot)parts.push(fill(P.none,{o:ot}));
    else if(e.tie)parts.push(fill(P.tie,{o:ot}));
    else if(tl[e.w]===tot&&tot>1)parts.push(fill(P.unan,{o:ot}));
    else if(sorted[0]-sorted[1]<=1&&tot>2)parts.push(fill(P.close,{o:ot,a:sorted[0],b:sorted[1]}));
    else parts.push(fill(pick(P.plain,'p'+e.s),{o:ot}));
    parts.push(pick(P.tier[e.tier],'t'+e.s));
    parts.push(firstSentence(e.tier==='fail'||e.tier==='severe'?L.l:L.w));
    if(e.rescued)parts.push(fill(P.rescued,{d:e.donor||'?',p:e.pts}));
    else if(e.resc&&e.pts>0)parts.push(fill(P.rescueFail,{p:e.pts}));
    if(e.hero)parts.push(fill(pick(P.hero,'h'+e.s),{h:e.hero.n,t:e.hero.t}));
    if(e.crit&&e.crit.length)parts.push(fill(e.crit.length>1?P.critN:P.crit1,{n:list(e.crit)}));
    if(e.fum&&e.fum.length)parts.push(fill(e.fum.length>1?P.fumN:P.fum1,{n:list(e.fum)}));
    const bit=(e.bit||[]).filter(n=>!(e.fell||[]).includes(n));
    if(bit.length)parts.push(fill(bit.length>1?P.bitN:P.bit1,{n:list(bit)}));
    if(e.fell&&e.fell.length)parts.push(fill(e.fell.length>1?P.fellN:P.fell1,{n:list(e.fell)}));
    if(e.wished)parts.push(P.wish);
    (e.rev||[]).forEach(r=>parts.push(fill(P.rev,{a:r.a,b:r.b})));
    (e.leg||[]).forEach(l=>{const L=Object.values(LEGEND).find(x=>x.id===l.lid);parts.push(fill(P.leg,{n:l.n,l:L?L.en:'legendary boost'}));});
    return {s:e.s,i:e.s+1,label:fill(P.chap,{i:e.s+1}),t:sc.en.t,tier:e.tier,hero:e.hero,p:parts.join(' ')};
  });
  const c20=(log||[]).reduce((a,e)=>a+(e.crit||[]).length,0),rv=(log||[]).reduce((a,e)=>a+(e.rev||[]).length,0),c1=(log||[]).reduce((a,e)=>a+(e.fum||[]).length,0),r=(log||[]).filter(e=>e.rescued).length,f=(log||[]).reduce((a,e)=>a+(e.fell||[]).length,0);
  const mood=(T.en['mood'+Math.min(4,Math.floor((info.mood||0)/20.001))]||'').toLowerCase();
  const end=info.ending&&ENDINGS[info.ending]?ENDINGS[info.ending].en:null;
  const cnt=(n,e1,en)=>n===0?'no '+en:(n===1?'one '+e1:n+' '+en);
  return {
    prologue:{t:P.proT,p:fill(P.pro,{n:info.players||0})},
    chapters,
    epilogue:{t:end?end.t:P.epiT,label:P.epiT,p:fill(P.epi,{v:Math.round(info.vents||0).toLocaleString('en-US'),m:mood,e:end?end.t:'',mvp:info.mvp||'?',
      c20:cnt(c20,'natural 20','natural 20s'),c1:cnt(c1,'natural 1','natural 1s'),r:cnt(r,'rescue operation','rescue operations'),f:cnt(f,'hero frozen solid','heroes frozen solid'),rv:cnt(rv,'diamond thaw','diamond thaws')}),fin:P.fin}
  };
}
const RULES={
 title:{en:"The Adventurer's Guide"},
 quest:{en:"Your quest: install 10,000 VILPE Sense sensors on the Frost King's Ice Palace before Yule Eve, and keep His Majesty happy. Every choice and every roll affects how many sensors go in and what mood the king is in when the feast begins. Those two decide how the tale ends."},
 cards:[
  {ic:'🗳️',en:{t:"Vote",p:"In every scene you vote on your phone for the guild's plan. Each plan tests one skill, and your phone shows how well it suits your class (+3 … −2)."}},
  {ic:'🎲',en:{t:"Roll",p:"Everyone rolls a d20. Roll + skill + gear = your result. The guild's average decides: collapse, failure, partial, success or legendary. Natural 20 = +5, natural 1 = 0. A guild of fewer than five gets hireling dice."}},
  {ic:'❤️',en:{t:"Frostbite",p:"Miss the difficulty and you make a frostbite save after any result short of legendary. When the plan goes partial or worse, everyone saves. A miss costs 1 ❤️ (2 on a natural 1). A legendary result heals everyone 1 ❤️. At 0 you freeze solid: you still vote, but can't roll."}},
  {ic:'🍀',en:{t:"Yule Luck",p:"Bards and Wizards carry 3 Yule Luck, Rangers and Rogues 1. Spend one to reroll and keep the better result: on a task roll for the guild, or on a frostbite save for yourself."}},
  {ic:'🛒',en:{t:"The Yule Market",p:"While the DM narrates, your phone is a shop. Good rolls and the story earn gold 🪙. Spend it on rings, cloaks, tomes and potions. Potions and pearls cost more every time you buy one."}},
  {ic:'✨',en:{t:"Inspiration & rescue",p:"Rolls also earn inspiration. After a failure or partial, a 20-second rescue opens: each gift adds +1 to the guild's total. Your first gift costs 5 ✨, each further one 2 more."}},
  {ic:'⭐',en:{t:"XP & levels",p:"XP comes from the guild's result, beating the difficulty, frost saves, rescues and revives. Level 3: a subclass. Level 5: a feat. Level 7 before the finale: a legendary boost. Levels 2, 4 and 6 heal 1 ❤️."}},
  {ic:'💎',en:{t:"Diamonds",p:"A natural 20 on a task roll gives you a diamond. Diamonds can't be bought. Use one on your phone to thaw a frozen teammate back to 2 ❤️."}}
 ],
 stake:{en:"📡 Sensors + 👑 the Frost King's mood = the ending. After a legendary result he raises the bar (+1 difficulty); after a failure he lowers it (−1)."}
};
// what the Frost King says when a result lands (picked per scene so a replay doesn't repeat the same line)
const REACT={
 legendary:["Hmph. Even I could not have done that better. And I am a king.","Splendid! I may have to thaw my opinion of you.","Write this down, herald. No, carve it. In ice.","Magnificent. I feel a warm feeling. I do not like it, but I feel it."],
 success:["Acceptable. Very acceptable. Do not let it go to your heads.","Good. My icicles approve.","Carry on. Warmly. Well, coolly.","That is how we do things in the north. Precisely and on time."],
 partial:["Half done is half frozen. I expected the whole icicle.","I will call that a work in progress.","Not bad. Not good either. Somewhere in the slush between.","Hmm. My beard is undecided."],
 fail:["I have seen better work from snowmen.","Do you know how many statues I have in my garden? Do not become one.","This goes in the minutes. In very cold ink.","I am not angry. I am simply lowering the temperature."],
 severe:["Fetch my statue polish. We may need new decorations.","My ancestors are spinning in their glaciers.","Herald, cancel their dessert. And their spring.","I have frozen suppliers for less. Much less."]
};
const GAME={REACT,RULES,CLASSES,TAGS,SCENES,ENDINGS,T,cls,d20,rollTotal,tierOf,modOf,TIERS,lootOf,streakMult,storyOf,FROST,frostNeed,frostDmg,FROST_BELOW,FROST_ABOVE,RESCUE_STEP,giveCost,HIRE_MIN,HIRE_MOD,barAfter,
 START_GOLD,RESCUE_COST,REVIVE_HP,LEVELS,levelOf,XPV,ITEMS,SUBS,FEATS,LEGEND,itemOf,subOf,featOf,fxOf,maxHpOf,maxLuckOf,priceOf,isCrit,bonusOf,taskTotal,skillOf,flatParts};
if(typeof module!=='undefined'&&module.exports)module.exports=GAME;else root.GAME=GAME;
})(this);

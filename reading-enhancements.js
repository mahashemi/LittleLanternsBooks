/* Little Lanterns reading improvements: richer vocabulary, syllables and searchable science library. */
(function () {
  "use strict";
  const initialLessonHash = window.__initialLessonHash || location.hash;

  const extraMeanings = {
    absorb:"To take something in, such as a sponge taking in water or a plant taking in light.",
    adaptation:"A feature or behaviour that helps a living thing survive in its surroundings.",
    atmosphere:"The layer of gases surrounding Earth.",
    bacteria:"Tiny living organisms. Some cause illness, while many are useful.",
    balance:"A state in which different parts are steady or in the right amounts.",
    biodegradable:"Able to break down naturally with the help of living organisms.",
    biodiversity:"The variety of living things in a place or on Earth.",
    carbon:"An element found in all living things and in many materials.",
    climate:"The usual pattern of weather in a place over many years.",
    climatechange:"A long-term change in Earth's temperatures and weather patterns.",
    compost:"Decayed plant and food material that can help soil become healthy.",
    conserve:"To protect something and avoid wasting it.",
    conservation:"The careful protection of nature, wildlife and natural resources.",
    consumer:"A living thing that gets energy by eating plants or other living things.",
    coral:"A tiny sea animal that can build hard structures called reefs.",
    ecosystem:"A community of living things interacting with one another and their surroundings.",
    electricity:"A form of energy that can power lights, machines and devices.",
    energy:"The ability to make things happen or cause change.",
    environment:"The air, water, land, plants, animals and conditions around us.",
    evaporate:"To change from a liquid into a gas.",
    experiment:"A careful test used to investigate a question.",
    extinct:"When no members of a kind of living thing remain alive anywhere.",
    fertiliser:"A substance added to soil to help plants grow.",
    foodchain:"A sequence showing how energy passes from one living thing to another.",
    fossil:"The preserved remains or trace of an ancient living thing.",
    habitat:"The natural home of a plant or animal.",
    herbivore:"An animal that eats plants.",
    insect:"A small animal with six legs and usually three main body sections.",
    insulation:"A material or layer that slows the movement of heat or sound.",
    investigate:"To study something carefully to discover facts.",
    litter:"Rubbish left in a place where it does not belong.",
    mammal:"An animal whose young drink milk from their mother.",
    microorganism:"A living thing so small that it usually needs a microscope to be seen.",
    microscope:"An instrument that makes very small objects look larger.",
    mineral:"A naturally occurring substance found in rocks and in the ground.",
    molecule:"A group of atoms joined together.",
    nature:"The living world and physical features that are not made by people.",
    nutrients:"Substances living things need to grow and stay healthy.",
    organism:"An individual living thing, such as a plant, animal or bacterium.",
    oxygen:"A gas in the air that humans and many other living things need to breathe.",
    photosynthesis:"The process by which green plants use light energy to make food from water and carbon dioxide.",
    pollution:"Harmful substances or waste entering air, water or land.",
    predator:"An animal that hunts and eats another animal.",
    prey:"An animal that is hunted and eaten by another animal.",
    recycle:"To process used materials so they can be made into new products.",
    renewable:"Able to be replaced naturally in a relatively short time.",
    resource:"Something useful that people or living things can use.",
    respiration:"The process in cells that releases energy from food.",
    reuse:"To use something again instead of throwing it away.",
    seedling:"A very young plant that has grown from a seed.",
    species:"A group of similar living things that can reproduce with one another.",
    temperature:"A measure of how hot or cold something is.",
    tissue:"A group of similar cells working together in a living thing.",
    waste:"Something no longer wanted or needed.",
    wildlife:"Animals and plants living in nature, away from being kept as pets or crops.",
    watercycle:"The continuous movement of water between Earth's surface and the atmosphere.",
    weather:"The conditions outside at a particular time, such as rain, wind or sunshine.",
    adaptation:"A feature or behaviour that helps a living thing survive.",
    algae:"Simple organisms, often found in water, that can use light to make food.",
    amphibian:"A cold-blooded animal such as a frog that usually lives part of its life in water.",
    atom:"A tiny basic unit that makes up ordinary matter.",
    cell:"The smallest unit that can carry out the basic activities of life.",
    chlorophyll:"The green substance in plants that absorbs light for photosynthesis.",
    community:"Different populations of living things living in the same area.",
    condensation:"The change of a gas into a liquid, such as water droplets forming on a cold glass.",
    decomposer:"An organism that breaks down dead material and returns nutrients to the environment.",
    drought:"A long period with much less rain than usual.",
    herbivore:"An animal that mainly eats plants.",
    life_cycle:"The stages a living thing passes through as it grows and reproduces.",
    parasite:"An organism that lives on or in another organism and takes resources from it.",
    population:"All the members of one species living in a particular area.",
    producer:"A living thing, such as a green plant, that makes its own food.",
    solar:"Related to the Sun.",
    solar_energy:"Energy from sunlight that can be used to produce heat or electricity.",
    sustainable:"Able to continue over time without using up resources or causing lasting harm.",
    volcano:"An opening in Earth's crust through which hot rock, ash and gases may escape.",
    volcanoes:"Openings in Earth's crust through which hot rock, ash and gases may escape.",
    absorb:"To take in or soak up.",
    across:"From one side to the other.",
    ancient:"Very old; belonging to a time long ago.",
    area:"A particular part or region of a place.",
    branch:"A part that grows out from the trunk of a tree.",
    bright:"Giving out or reflecting a lot of light; clever or lively.",
    change:"To become or make something different.",
    collect:"To bring things together in one place.",
    compare:"To look at two or more things to find what is similar or different.",
    create:"To make something new.",
    danger:"The possibility that someone or something may be harmed.",
    different:"Not the same as another person or thing.",
    discover:"To find or learn something for the first time.",
    distance:"The amount of space between two places or things.",
    earth:"The planet on which we live; also the soil beneath our feet.",
    example:"Something that helps explain a rule or idea.",
    explore:"To look around and learn about a place or subject.",
    explain:"To make an idea clear by giving information.",
    fresh:"New, clean or recently made; not stale.",
    future:"The time that is still to come.",
    healthy:"In a good state of health or working well.",
    increase:"To become or make greater in number, size or amount.",
    measure:"To find the size, amount or length of something.",
    observe:"To watch something carefully in order to learn about it.",
    protect:"To keep someone or something safe from harm.",
    reduce:"To make something smaller or less.",
    result:"The outcome of an action, test or event.",
    science:"The study of the natural world through questions, observations and tests.",
    scientist:"A person who studies the natural world and investigates questions.",
    simple:"Easy to understand or not complicated.",
    surface:"The outside or top layer of something.",
    system:"A group of connected parts that work together.",
    useful:"Helpful or able to be used for a purpose.",
    variety:"A number of different kinds of something.",
    wonder:"A feeling of curiosity or amazement.",
    carefully:"With attention and care.",
    challenge:"A task or problem that takes effort to complete.",
    choice:"An act of selecting between possibilities.",
    community:"People, plants or animals living or working in the same place.",
    healthy:"Well and not ill; working as it should.",
    natural:"Found in nature or not made by people.",
    rubbish:"Things that are thrown away because they are no longer wanted.",
    save:"To keep something safe or prevent it from being lost or wasted.",
    share:"To use or enjoy something with another person, or give part to them.",
    soil:"The upper layer of earth where many plants grow.",
    tap:"A device that controls the flow of water from a pipe.",
    tree:"A tall plant with a woody trunk, branches and leaves.",
    water:"A clear liquid that living things need to survive.",
    world:"The Earth and all the people and living things on it.",
    young:"Having lived or existed for only a short time.",

    tiny:"Very small.",
    rested:"Stayed still or relaxed for a while.",
    cloud:"A mass of tiny water droplets or ice crystals floating in the sky.",
    mountain:"A very high natural area of land, higher than a hill.",
    rain:"Water that falls from clouds in drops.",
    began:"Started; the past form of begin.",
    landed:"Came down onto the ground or another surface.",
    stream:"A small, flowing body of water.",
    travelled:"Moved from one place to another.",
    wide:"Measuring a large distance from side to side.",
    later:"After some time; not now.",
    warmed:"Made or became warmer.",
    invisible:"Unable to be seen with the eyes.",
    gas:"A state of matter that spreads out to fill the space around it.",
    vapour:"A gas formed when a liquid changes into a gas.",
    rose:"Moved upwards; the past form of rise.",
    cooler:"At a lower temperature; less warm.",
    formed:"Took shape or was made.",
    droplets:"Very small drops of liquid.",
    joined:"Came together or connected.",
    heavy:"Having a lot of weight.",
    snow:"Soft white ice crystals that fall from clouds in cold weather.",
    repeating:"Happening again and again.",
    precious:"Very valuable or important and deserving care.",
    avoid:"To keep away from something or stop it from happening.",
    wasting:"Using more of something than needed or using it carelessly.",
    forest:"A large area covered mainly with trees and other plants.",
    trees:"Tall plants with woody trunks, branches and leaves.",
    birds:"Animals with feathers, wings and beaks.",
    fungi:"Living things such as mushrooms and moulds; they are not plants or animals.",
    mammals:"Animals whose young drink milk from their mother.",
    depends:"Needs or relies on someone or something.",
    surroundings:"The things and conditions around a person, plant or animal.",
    carbon:"An element found in living things and many materials.",
    dioxide:"A compound containing two oxygen atoms joined to another element.",
    provide:"To give or make something available.",
    branches:"Parts that grow out from the trunk of a tree.",
    fallen:"Dropped down from a higher place.",
    leaves:"Flat parts of a plant that often collect sunlight.",
    decomposers:"Organisms that break down dead material.",
    nutrients:"Substances living things need to grow and stay healthy.",
    caring:"Showing kindness and looking after someone or something.",
    connected:"Joined or linked together.",
    bee:"A flying insect that visits flowers and helps pollination.",
    hive:"A home where a group of bees lives.",
    nectar:"A sweet liquid made by flowers that attracts pollinators.",
    grains:"Very small pieces or particles.",
    pollen:"A fine powder made by flowers that helps plants reproduce.",
    pollination:"The transfer of pollen from one flower to another flower of the same kind.",
    reproduce:"To make more living things of the same kind.",
    rub:"To move against a surface while pressing lightly.",
    pollinators:"Animals that carry pollen between flowers.",
    butterflies:"Insects with large colourful wings.",
    moths:"Insects related to butterflies, often active at night.",
    bats:"Mammals with wings that can fly.",
    gardens:"Places where people grow flowers, vegetables or other plants.",
    shelter:"A safe place that protects from weather or danger.",
    breathe:"To take air into the lungs and let it out again.",
    windpipe:"The tube that carries air from the throat towards the lungs.",
    lungs:"Two organs in the chest that help us breathe.",
    sacs:"Small bag-shaped spaces.",
    oxygen:"A gas in the air that the body needs to release energy from food.",
    blood:"The red liquid that travels through the body and carries oxygen and nutrients.",
    cells:"The tiny basic units that make up living things.",
    release:"To let something out or set it free.",
    carbon:"An element found in all living things and many materials.",
    muscles:"Parts of the body that contract to help us move.",
    skeleton:"The framework of bones inside the body.",
    framework:"A supporting structure made of connected parts.",
    skull:"The set of bones in the head that protects the brain.",
    ribs:"Curved bones in the chest that help protect the heart and lungs.",
    backbone:"The line of bones down the back; it supports the body.",
    spinal:"Related to the spine or backbone.",
    cord:"A long, thin structure; the spinal cord carries messages between the brain and body.",
    joints:"Places where two or more bones meet.",
    balanced:"Having the right amounts of different things.",
    diet:"The food and drink a person usually has.",
    active:"Moving around or doing physical activity.",
    muddy:"Covered with or mixed with mud.",
    heavy:"Having a lot of weight.",
    contains:"Has something inside it.",
    treatment:"A process used to make something better or safer.",
    gravel:"Small loose stones.",
    sand:"Very small grains of rock.",
    filter:"A material or device that lets some things pass while trapping others.",
    filtration:"The process of passing a liquid or gas through a filter.",
    trapped:"Caught and unable to get out.",
    clearer:"Easier to see through or understand.",
    germs:"Tiny organisms or agents that can cause disease.",
    chemicals:"Substances with particular properties and compositions.",
    testing:"Checking something carefully to find out whether it works or is safe.",
    centre:"The middle point or part of something.",
    solar:"Connected with the Sun.",
    panels:"Flat sections or boards; solar panels turn sunlight into electricity.",
    devices:"Tools or pieces of equipment made for a purpose.",
    supplied:"Provided or made available.",
    conditions:"The circumstances or surroundings in which something happens.",
    shade:"An area protected from direct sunlight.",
    direction:"The way in which something points or moves.",
    seed:"The part of a plant from which a new plant can grow.",
    stored:"Kept for use later.",
    warmth:"A comfortable amount of heat.",
    germination:"The process in which a seed begins to grow.",
    coat:"An outer covering or layer.",
    shoot:"A young stem growing from a plant.",
    upwards:"Towards a higher place.",
    roots:"The parts of a plant that usually grow underground and take in water.",
    minerals:"Natural substances found in rocks and soil.",
    packaging:"Materials used to wrap or protect products.",
    reusable:"Able to be used more than once.",
    unnecessary:"Not needed or required.",
    waste:"Something that is no longer wanted or useful.",
    useful:"Helpful or able to be used for a purpose.",
    attracted:"Pulled towards something or made interested in it.",
    magnet:"An object that creates a magnetic force and attracts some materials.",
    magnetic:"Related to magnets or the force they create.",
    force:"A push or pull that can change how something moves.",
    iron:"A strong metal used in many tools and structures.",
    steel:"A strong material made mainly from iron and carbon.",
    predict:"To say what you think will happen before it happens.",
    prediction:"A statement about what may happen in the future.",
    pencil:"A tool used for writing or drawing.",
    ruler:"A tool used to measure length or draw straight lines.",
    coin:"A small, flat piece of metal used as money.",
    record:"To write down or save information.",
    fairly:"In a way that is reasonable and treats things equally.",
    observations:"Things noticed by watching carefully.",
    attracted:"Pulled towards something by a force.",
    metal:"A material such as iron, copper or aluminium.",
    sunlight:"Light that comes from the Sun.",
    atmosphere:"The layer of gases surrounding Earth.",
    evaporation:"The process in which a liquid changes into a gas.",
    condensation:"The process in which a gas changes into a liquid.",
    photosynthesis:"The process by which green plants use light to make food.",
    pollination:"The transfer of pollen that helps flowering plants make seeds.",
    ecosystem:"A community of living things and their surroundings.",
    habitat:"The natural home of a plant or animal.",
    photon:"A tiny packet of light energy.",
    electron:"A very small particle found in atoms.",
    nucleus:"The small centre of an atom. It contains protons and neutrons.",
    quantum:"A word scientists use for the special rules that describe very tiny things, such as atoms and light.",
    laser:"A device that makes a narrow, focused beam of light.",
    asteroid:"A small rocky object that travels around the Sun.",
    comet:"An object made mostly of ice, dust and rock. Near the Sun, it can form a glowing cloud and tail.",
    galaxy:"A huge group of stars, gas and dust held together by gravity.",
    hubble:"The Hubble Space Telescope, which takes pictures and measurements of objects in space.",
    jupiter:"The largest planet in our solar system.",
    nebula:"A large cloud of gas and dust in space.",
    orbit:"The path one object follows around another object in space.",
    quasar:"An extremely bright centre of a distant galaxy, powered by matter falling toward a supermassive black hole.",
    telescope:"A tool that collects light so we can study faraway objects.",
    vacuum:"A space with very few particles in it.",
    infrared:"A kind of light that our eyes cannot see; it is often felt as heat.",
    zenith:"The point in the sky directly above an observer.",
    scientist:"A person who asks questions and uses observations and tests to learn about the world.",
    sensor:"A part of a machine that detects something, such as light, touch or distance.",
    robot:"A machine designed by people to carry out tasks.",
    ai:"Short for artificial intelligence: computer methods that can find patterns or help with tasks.",
    gene:"A section of DNA that carries information used by cells.",
    dna:"A molecule that carries genetic information in living things.",
    exoplanet:"A planet that travels around a star beyond our solar system.",
    transit:"When one object passes in front of another. Astronomers can spot a planet when it briefly blocks some starlight.",
    wobble:"A small back-and-forth movement. A planet's gravity can make its star wobble slightly.",
    helix:"In double helix: the twisted ladder shape of a DNA molecule.",
    planet:"A large, nearly round object that travels around a star or stellar remnant.",
    atoms:"Tiny basic units that make up ordinary matter.",
    electrons:"Very small particles found in atoms.",
    photons:"Tiny packets of light energy.",
    lasers:"Devices that make narrow, focused beams of light.",
    galaxies:"Huge groups of stars, gas and dust held together by gravity.",
    nebulae:"Large clouds of gas and dust in space.",
    exoplanets:"Planets that travel around stars beyond our solar system.",
    orbits:"Paths one object follows around another object in space.",
    planets:"Large, nearly round objects that travel around stars.",
    robots:"Machines designed by people to carry out tasks.",
    sensors:"Parts of machines that detect things such as light, touch or distance.",
    genes:"Sections of DNA that carry information used by cells.",
    habitats:"Natural homes of plants or animals.",
    nutrient:"A substance a living thing needs to grow and stay healthy.",
    scientists:"People who ask questions and use observations and tests to learn about the world.",
    gravity:"A force that pulls objects toward one another.",
    bark:"The tough outer covering of a tree trunk or branch. Paper makers remove it before turning the wood into pulp.",
    chip:"A small piece cut or broken from a larger piece of wood.",
    fibre:"A thin, thread-like part of a plant. Many fibres join together to make a sheet of paper.",
    fiber:"A thin, thread-like part of a plant. Many fibers join together to make a sheet of paper.",
    log:"A cut section of a tree trunk, often used as wood in paper making.",
    pulp:"A wet mixture of separated plant fibres used to make paper.",
    press:"A machine that pushes or squeezes something with force; in paper making, it removes water from a wet sheet.",
    roller:"A round moving part that turns and helps press or move paper.",
    screen:"A fine mesh that lets water drain through while holding paper fibres together.",
    sheet:"A thin, flat piece of paper.",
    wood:"The hard material that makes up the trunk and branches of a tree.",
  };
  Object.assign(meanings, extraMeanings);

  const reviewedSyllables = {
    photon:["pho","ton"], electron:["e","lec","tron"], quantum:["quan","tum"],
    asteroid:["as","ter","oid"], comet:["com","et"], galaxy:["gal","ax","y"],
    nebula:["neb","u","la"], orbit:["or","bit"], planet:["plan","et"],
    quasar:["qua","sar"], telescope:["tel","e","scope"], universe:["u","ni","verse"],
    vacuum:["vac","u","um"], infrared:["in","fra","red"], zenith:["ze","nith"],
    scientist:["sci","en","tist"], prediction:["pre","dic","tion"], sensor:["sen","sor"],
    artificial:["ar","ti","fi","cial"], intelligence:["in","tel","li","gence"],
    molecule:["mol","e","cule"], exoplanet:["ex","o","plan","et"], transit:["tran","sit"],

    environment:["en","vi","ron","ment"], environmental:["en","vi","ron","men","tal"],
    biodiversity:["bi","o","di","ver","si","ty"], ecosystem:["e","co","sys","tem"],
    ecosystems:["e","co","sys","tems"], conservation:["con","ser","va","tion"],
    photosynthesis:["pho","to","syn","the","sis"], microorganism:["mi","cro","or","gan","ism"],
    microorganisms:["mi","cro","or","gan","isms"], electricity:["e","lec","tric","i","ty"],
    renewable:["re","new","a","ble"], biodegradable:["bi","o","de","grad","a","ble"],
    atmosphere:["at","mos","phere"], temperature:["tem","per","a","ture"],
    experiment:["ex","per","i","ment"], investigation:["in","ves","ti","ga","tion"],
    investigate:["in","ves","ti","gate"], scientist:["sci","en","tist"],
    science:["sci","ence"], scientific:["sci","en","tif","ic"],
    pollution:["pol","lu","tion"], "pollution's":["pol","lu","tion"],
    recycling:["re","cy","cling"], recycle:["re","cy","cle"],
    resources:["re","sourc","es"], resource:["re","source"],
    conservationist:["con","ser","va","tion","ist"], temperature:["tem","per","a","ture"],
    microscope:["mi","cro","scope"], "microscope's":["mi","cro","scope"],
    organism:["or","gan","ism"], organisms:["or","gan","isms"],
    respiration:["res","pi","ra","tion"], adaptation:["ad","ap","ta","tion"],
    adaptations:["ad","ap","ta","tions"], biodiversity:["bi","o","di","ver","si","ty"],
    electricity:["e","lec","tric","i","ty"], community:["com","mu","ni","ty"],
    communities:["com","mu","ni","ties"], population:["pop","u","la","tion"],
    populations:["pop","u","la","tions"], producer:["pro","duc","er"],
    consumer:["con","sum","er"], decomposer:["de","com","pos","er"],
    decomposers:["de","com","pos","ers"], herbivore:["her","bi","vore"],
    herbivores:["her","bi","vores"], amphibian:["am","phib","i","an"],
    amphibians:["am","phib","i","ans"], molecule:["mol","e","cule"],
    molecules:["mol","e","cules"], chlorophyll:["chlo","ro","phyll"],
    condensation:["con","den","sa","tion"], evaporation:["e","vap","o","ra","tion"],
    evaporate:["e","vap","o","rate"], sustainable:["sus","tain","a","ble"],
    sustainability:["sus","tain","a","bil","i","ty"], renewable:["re","new","a","ble"],
    energy:["en","er","gy"], "energy's":["en","er","gy"],
    animal:["an","i","mal"], animals:["an","i","mals"],
    plants:["plants"], habitats:["hab","i","tats"], habitat:["hab","i","tat"],
    dangerous:["dan","ger","ous"], important:["im","por","tant"],
    beautiful:["beau","ti","ful"], different:["dif","fer","ent"],
    carefully:["care","ful","ly"], naturally:["nat","ur","al","ly"],
    natural:["nat","ur","al"], protection:["pro","tec","tion"],
    protecting:["pro","tect","ing"], pollution:["pol","lu","tion"],
    plastic:["plas","tic"], plastics:["plas","tics"], rubbish:["rub","bish"],
    rubbishy:["rub","bish","y"], watercycle:["wa","ter","cy","cle"],
    water:["wa","ter"], cycle:["cy","cle"], sunlight:["sun","light"],
    "sunlight's":["sun","light"], sunlight:["sun","light"],
    temperature:["tem","per","a","ture"], colourful:["col","our","ful"],
    colourful:["col","our","ful"], recycle:["re","cy","cle"], reuse:["re","use"],
    reduce:["re","duce"], compost:["com","post"], composting:["com","post","ing"],
    biodegradable:["bi","o","de","grad","a","ble"], wildlife:["wild","life"],
    rainforest:["rain","for","est"], rainforests:["rain","for","ests"],
    ocean:["o","cean"], oceans:["o","ceans"], coral:["cor","al"],
    coralreef:["cor","al","reef"], volcano:["vol","ca","no"], volcanoes:["vol","ca","noes"],
    planet:["plan","et"], planets:["plan","ets"], galaxy:["gal","ax","y"],
    galaxies:["gal","ax","ies"], universe:["u","ni","verse"], gravity:["grav","i","ty"],
    magnetic:["mag","net","ic"], magnetism:["mag","net","ism"],
    electricity:["e","lec","tric","i","ty"], electrical:["e","lec","tri","cal"],
    experiment:["ex","per","i","ment"], observe:["ob","serve"], observation:["ob","ser","va","tion"],
    measure:["meas","ure"], measurement:["meas","ure","ment"],
    materials:["ma","te","ri","als"], material:["ma","te","ri","al"],
    inventions:["in","ven","tions"], invention:["in","ven","tion"],
    technology:["tech","nol","o","gy"], machines:["ma","chines"], machine:["ma","chine"],
    computer:["com","put","er"], computers:["com","put","ers"],
    information:["in","for","ma","tion"], communication:["com","mu","ni","ca","tion"],
    communicate:["com","mu","ni","cate"], temperature:["tem","per","a","ture"],
    scientists:["sci","en","tists"], discovery:["dis","cov","er","y"],
    discoveries:["dis","cov","er","ies"], discovery:["dis","cov","er","y"],
    question:["ques","tion"], questions:["ques","tions"], answer:["an","swer"],
    answers:["an","swers"], explain:["ex","plain"], explanation:["ex","pla","na","tion"],
    explained:["ex","plained"], curious:["cu","ri","ous"], curiosity:["cu","ri","os","i","ty"],
    wonderful:["won","der","ful"], remember:["re","mem","ber"], rememberd:["re","mem","bered"],
    together:["to","geth","er"], another:["a","noth","er"], several:["sev","er","al"],
    usually:["u","su","al","ly"], different:["dif","fer","ent"], between:["be","tween"],
    around:["a","round"], inside:["in","side"], outside:["out","side"],
    because:["be","cause"], become:["be","come"], becoming:["be","com","ing"],
    energy:["en","er","gy"], matter:["mat","ter"], oxygen:["ox","y","gen"],
    carbon:["car","bon"], dioxide:["di","ox","ide"], hydrogen:["hy","dro","gen"],
    nitrogen:["ni","tro","gen"], rainfall:["rain","fall"], "rainfall's":["rain","fall"],
    evaporation:["e","vap","o","ra","tion"], condensation:["con","den","sa","tion"],
    precipitation:["pre","cip","i","ta","tion"], surface:["sur","face"],
    natural:["nat","ur","al"], nature:["na","ture"], resources:["re","sourc","es"],
    resource:["re","source"], careful:["care","ful"], useful:["use","ful"],
    harmful:["harm","ful"], helpful:["help","ful"], protect:["pro","tect"],
    protection:["pro","tec","tion"], community:["com","mu","ni","ty"],
    healthy:["health","y"], healthily:["health","i","ly"], dangerous:["dan","ger","ous"],
    slowly:["slow","ly"], quickly:["quick","ly"], beautiful:["beau","ti","ful"],
    amazing:["a","maz","ing"], amazing:["a","maz","ing"], important:["im","por","tant"],
    animal:["an","i","mal"], animals:["an","i","mals"], insect:["in","sect"],
    insects:["in","sects"], butterfly:["but","ter","fly"], butterflies:["but","ter","flies"],
    caterpillar:["cat","er","pil","lar"], caterpillars:["cat","er","pil","lars"],
    elephant:["el","e","phant"], elephants:["el","e","phants"], giraffe:["gi","raffe"],
    giraffes:["gi","raffes"], penguin:["pen","guin"], penguins:["pen","guins"],
    dolphin:["dol","phin"], dolphins:["dol","phins"], octopus:["oc","to","pus"],
    octopuses:["oc","to","pus","es"], amphibian:["am","phib","i","an"],
    skeleton:["skel","e","ton"], skeletons:["skel","e","tons"],
    stomach:["stom","ach"], stomachs:["stom","achs"], intestine:["in","tes","tine"],
    intestines:["in","tes","tines"], digestive:["di","ges","tive"],
    digestion:["di","ges","tion"], circulation:["cir","cu","la","tion"],
    circulatory:["cir","cu","la","to","ry"], heartbeat:["heart","beat"],
    heartbeats:["heart","beats"], breathing:["breath","ing"], breathe:["breathe"],
    lungs:["lungs"], muscle:["mus","cle"], muscles:["mus","cles"],
    skeleton:["skel","e","ton"], skeletons:["skel","e","tons"],
    brain:["brain"], nervous:["ner","vous"], nervoussystem:["ner","vous","sys","tem"],
    system:["sys","tem"], systems:["sys","tems"], body:["bod","y"],
    bodies:["bod","ies"], healthy:["health","y"], vitamin:["vit","a","min"],
    vitamins:["vit","a","mins"], protein:["pro","tein"], proteins:["pro","teins"],
    carbohydrate:["car","bo","hy","drate"], carbohydrates:["car","bo","hy","drates"],
    digestion:["di","ges","tion"], exercise:["ex","er","cise"],
    "exercise's":["ex","er","cise"], oxygen:["ox","y","gen"], blood:["blood"],
    cells:["cells"], cell:["cell"], tissue:["tis","sue"], tissues:["tis","sues"],
    microscope:["mi","cro","scope"], microscopic:["mi","cro","scop","ic"],
    magnify:["mag","ni","fy"], magnified:["mag","ni","fied"],
    magnification:["mag","ni","fi","ca","tion"], bacteria:["bac","te","ri","a"],
    bacterial:["bac","te","ri","al"], virus:["vi","rus"], viruses:["vi","rus","es"],
    disease:["dis","ease"], diseases:["dis","eas","es"], immune:["im","mune"],
    immunity:["im","mu","ni","ty"], medicine:["med","i","cine"], medical:["med","i","cal"]
  };
  Object.assign(syllables, reviewedSyllables);

  function heuristicSyllables(word) {
    const lower = word.toLowerCase().replace(/[^a-z]/g, "");
    if (syllables[lower]) return syllables[lower];
    if (oneSyllable.has(lower) || lower.length < 5) return null;
    let wordBody = lower;
    let suffix = "";
    if (/[td]ed$/.test(wordBody)) {
      suffix = "ed"; wordBody = wordBody.slice(0, -2);
    } else if (/ed$/.test(wordBody)) {
      suffix = "";
    } else if (/(?:s|x|z|ch|sh)es$/.test(wordBody)) {
      suffix = "es"; wordBody = wordBody.slice(0, -2);
    } else if (/(?:ing|ly|ful|less|ness|ment|tion|sion|able|ible|ous|ive|al|er|or)$/.test(wordBody)) {
      const match = wordBody.match(/(ing|ly|ful|less|ness|ment|tion|sion|able|ible|ous|ive|al|er|or)$/);
      if (match && wordBody.length - match[0].length >= 3) { suffix = match[0]; wordBody = wordBody.slice(0, -suffix.length); }
    }
    // Count vowel nuclei, treating adjacent vowel letters as one team.
    const nuclei = [...wordBody.matchAll(/[aeiouy]+/g)];
    if (nuclei.length < 2) {
      if (suffix === "ed" && /[td]$/.test(lower.slice(0, -2))) return [wordBody, "ed"];
      if (suffix && suffix !== "ed") return [wordBody, suffix];
      return null;
    }
    let pieces = [];
    let start = 0;
    for (let i = 0; i < nuclei.length - 1; i++) {
      const leftEnd = nuclei[i].index + nuclei[i][0].length;
      const rightStart = nuclei[i + 1].index;
      const cluster = wordBody.slice(leftEnd, rightStart);
      let split = leftEnd;
      if (cluster.length === 1) split = leftEnd;
      else if (cluster.length >= 2) {
        const digraphs = ["th","sh","ch","ph","wh","ck","ng","qu"];
        if (digraphs.includes(cluster.slice(-2))) split = rightStart - 2;
        else split = leftEnd + 1;
      }
      split = Math.max(start + 1, Math.min(split, rightStart));
      pieces.push(wordBody.slice(start, split));
      start = split;
    }
    pieces.push(wordBody.slice(start));
    // Do not show implausible fragments; reviewed exceptions above take priority.
    if (pieces.some(part => part.length < 1) || pieces.length > 5) return null;
    if (suffix) pieces.push(suffix);
    if (pieces.length < 2) return null;
    return pieces;
  }

  function getParts(word) {
    const clean = word.toLowerCase().replace(/[^a-z]/g, "");
    return syllables[clean] || heuristicSyllables(clean);
  }

  const meaningFallback = "A child-friendly definition for this word is not in the vocabulary yet.";
  function contextualGlossaryMeaning(word, paragraph) {
    const text=String(paragraph||"").toLowerCase();
    if((word==="black"||word==="hole") && /black\s+hole/.test(text)) return "In the phrase black hole: a region of space whose gravity is so strong that light cannot escape from inside its boundary.";
    if(word==="light" && /light[- ]year/.test(text)) return "In the phrase light-year: a distance equal to how far light travels in one year. It is not a measure of time.";
    if((word==="double"||word==="helix") && /double\s+helix/.test(text)) return "In double helix: the twisted ladder shape of a DNA molecule.";
    if((word==="artificial"||word==="intelligence") && /artificial intelligence/.test(text)) return "In artificial intelligence: computer methods that can find patterns or help with certain tasks.";
    if(word==="space" && /international space station/.test(text)) return "In International Space Station: a science laboratory that travels around Earth.";
    if(word==="belt" && /kuiper belt/.test(text)) return "In Kuiper Belt: a region beyond Neptune that contains many icy objects.";
    if(word==="dwarf" && /dwarf planet/.test(text)) return "In dwarf planet: a small world that orbits the Sun but has not cleared its orbital neighbourhood.";
    if(word==="bark" && /tree|wood|log|paper|mill|trunk|branch/.test(text)) return meanings.bark;
    if(word==="screen" && /pulp|paper|sheet|water|mill/.test(text)) return "A fine mesh that lets water drain through while holding paper fibres together.";
    if(word==="press" && /paper|pulp|wet sheet|mill/.test(text)) return "A machine that squeezes water out of a wet paper sheet.";
    if(word==="roll" && /paper|mill|sheet/.test(text)) return "To wind a long sheet of paper around a cylinder.";

    return "";
  }

  const keyConceptWords = new Set([
    "atom","atoms","electron","electrons","photon","photons","quantum","laser","lasers",
    "galaxy","galaxies","nebula","nebulae","exoplanet","exoplanets","orbit","orbits",
    "gravity","black","hole","telescope","asteroid","comet","planet","planets",
    "robot","robots","sensor","sensors","artificial","intelligence","dna","gene","genes",
    "cell","cells","helix","ecosystem","photosynthesis","pollination","evaporation",
    "condensation","watercycle","biodiversity","habitat","habitats","nutrient","nutrients",
    "experiment","prediction","observe","scientist","scientists","energy","electricity"
  ]);
  function renderParagraph(paragraph) {
    let speechSearchFrom = 0;
    return paragraph.split(/(\s+)/).map(function (piece) {
      if (/^\s+$/.test(piece)) return piece;
      const match = piece.match(/[A-Za-z]+(?:['’\-][A-Za-z]+)*/);
      if (!match) return escapeHtml(piece);
      const original = match[0], lower = original.toLowerCase();
      const speechStart = paragraph.indexOf(original, speechSearchFrom);
      const speechEnd = speechStart + original.length;
      speechSearchFrom = speechEnd;
      const base = lower.replace(/'s$/i, "");
      const parts = getParts(base);
      const isKnownOne = oneSyllable.has(base);
      const shouldBreak = mode === "syllables" ? !!(parts && parts.length > 1) :
        mode === "mixed" ? !!(parts && parts.length > 1 && base.length >= 6) : false;
      const before = piece.slice(0, piece.indexOf(original));
      const after = piece.slice(piece.indexOf(original) + original.length);
      const displayed = shouldBreak ? parts.join("-") + (lower.endsWith("'s") ? "'s" : "") : original;
      const guide = soundGuides[base] || "";
      const breakdown = (parts ? parts.join("-") + (lower.endsWith("'s") ? "'s" : "") : (isKnownOne ? "1 syllable" : ""))
        + (guide ? (parts ? " · " : "") + guide : "");
      const localMeaning = contextualGlossaryMeaning(base, paragraph) || meanings[base] || "";
      const meaning = localMeaning || "Looking up a learner-friendly dictionary meaning…";

      const classes = [];
      if (shouldBreak) classes.push(mode === "mixed" ? "mixed-word" : "syllabified");
      const isKeyConcept = keyConceptWords.has(base);
      if (localMeaning || isKeyConcept) {
        const tone = (base.split("").reduce(function(sum,ch){return sum+ch.charCodeAt(0);},0)%4)+1;
        classes.push("vocab-highlight","vocab-tone-"+tone);
      }
      if (isKeyConcept) classes.push("key-concept");
      return escapeHtml(before) + '<span class="story-word ' + classes.join(" ") + '" tabindex="0" role="button" data-word="' +
        escapeHtml(original) + '" data-char-start="' + speechStart + '" data-char-end="' + speechEnd + '" data-parts="' + escapeHtml(breakdown) + '" data-meaning="' + escapeHtml(meaning) +
        '" data-lookup="' + (localMeaning ? "false" : "true") + '" aria-label="' + escapeHtml(original) + '">' + escapeHtml(displayed) + '</span>' + escapeHtml(after);
    }).join("");
  }
  window.renderParagraph = renderParagraph;

  // For words outside the local child-friendly glossary, look up a real definition on demand.
  // Only the selected word is sent; no learner information is transmitted.
  selectWord = function (target) {
    if (isReadingStory) stopReading();
    const word = target.dataset.word || "";
    const lookupWord = word.replace(/'s$/i, "");
    const meaningNode = document.getElementById("wordMeaning");
    openWordModal(target);
    const initialMeaning = target.dataset.meaning || meaningFallback;
    meaningNode.dataset.englishMeaning = initialMeaning;
    meaningNode.textContent = window.LittleLanternsLanguage
      ? window.LittleLanternsLanguage.translateMeaning(word, initialMeaning)
      : initialMeaning;
    if (target.dataset.lookup !== "true") return;
    const requestWord = lookupWord.toLowerCase();
    meaningNode.textContent = "Finding a simple dictionary definition…";
    document.getElementById("hearMeaning").disabled = true;
    fetch("https://api.dictionaryapi.dev/api/v2/entries/en/" + encodeURIComponent(requestWord))
      .then(function (response) {
        if (!response.ok) throw new Error("No dictionary entry");
        return response.json();
      })
      .then(function (entries) {
        const context = (target.closest("p")?.textContent || "") + " " + (document.getElementById("storyTitle")?.textContent || "");
        const contextWords = new Set(context.toLowerCase().match(/[a-z]{3,}/g) || []);
        const stopWords = new Set(["the","and","that","with","from","into","when","then","they","them","this","than","which","were","been","have","has","for","are","was","you","your","their","there","here","about","before","after","paper","lesson"]);
        const candidates = entries.flatMap(function (entry) {
          return (entry.meanings || []).flatMap(function (meaning) {
            return (meaning.definitions || []).map(function (item) {
              const searchable = (item.definition || "") + " " + (item.example || "") + " " + (meaning.partOfSpeech || "");
              const words = searchable.toLowerCase().match(/[a-z]{3,}/g) || [];
              const score = words.reduce(function (total, token) {
                return total + (contextWords.has(token) && !stopWords.has(token) ? 1 : 0);
              }, 0);
              return { definition:item.definition, score:score };
            });
          });
        }).filter(function (item) { return !!item.definition; }).sort(function (a,b) { return b.score-a.score; });
        const definition = candidates.length && (candidates[0].score > 0 || candidates.length === 1)
          ? candidates[0].definition
          : candidates.length
            ? "This word has more than one possible meaning. Look at the whole sentence and ask a parent or teacher which meaning fits best."
            : "";
        if (!definition) throw new Error("No definition found");
        if (document.getElementById("wordDisplay").textContent === word && document.getElementById("wordPanel").open) {
          meaningNode.dataset.englishMeaning = definition;
          meaningNode.textContent = window.LittleLanternsLanguage
            ? window.LittleLanternsLanguage.translateMeaning(word, definition)
            : definition;
          document.getElementById("hearMeaning").disabled = false;
        }
      })
      .catch(function () {
        if (document.getElementById("wordDisplay").textContent === word && document.getElementById("wordPanel").open) {
          const fallbackMeaning = "This word is not in the offline glossary, and its online dictionary entry could not be loaded. Please try again when connected.";
          meaningNode.dataset.englishMeaning = fallbackMeaning;
          meaningNode.textContent = window.LittleLanternsLanguage
            ? window.LittleLanternsLanguage.translateMeaning(word, fallbackMeaning)
            : fallbackMeaning;
          document.getElementById("hearMeaning").disabled = false;
        }
      });
  };

  // Extend the QA helper with the fallback syllable suggestions, while marking them as suggestions.
  const previousInspect = window.littleLanternsQA && window.littleLanternsQA.inspect;
  if (window.littleLanternsQA) {
    window.littleLanternsQA.inspect = function (text) {
      return String(text).match(/[A-Za-z]+(?:'[A-Za-z]+)?/g)?.map(function (word) {
        const clean = word.toLowerCase().replace(/'s$/, "");
        const parts = getParts(clean);
        const reviewed = !!syllables[clean];
        return {
          word: word,
          syllables: parts ? parts.join("-") : (oneSyllable.has(clean) ? "1" : null),
          status: reviewed ? "reviewed" : parts ? "suggested — check pronunciation" : "REVIEW",
          note: reviewed ? "Editorial syllable annotation" : parts ? "Rule-based suggestion; verify with a spoken dictionary" : "Needs review"
        };
      }) || [];
    };
    window.littleLanternsQA.storyAudit = function () {
      return storyPages.flatMap(function (item, index) {
        return item.paragraphs.flatMap(function (text) {
          return window.littleLanternsQA.inspect(text).map(function (word) {
            return Object.assign({}, word, { page: index + 1, chapter: item.chapterTitle || item.title });
          });
        });
      });
    };
    window.littleLanternsQA.syllabify = getParts;
  }
  window.LittleLanternsReading = { requestDriven: true };
})();

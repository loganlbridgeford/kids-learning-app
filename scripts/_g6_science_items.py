#!/usr/bin/env python3
"""Grade 6 science bank: 150 new unique multiple-choice items."""

ITEMS = [
    (
        "Which structure do plant cells have that typical animal cells lack?",
        "A stiff cell wall outside the membrane",
        [
            "A nucleus that stores DNA",
            "Mitochondria that release energy from food",
            "Cytoplasm that fills the cell",
        ],
        "Plant cells wrap a cellulose wall around the membrane for support. Animal cells have a membrane and organelles, but they do not build that rigid outer wall.",
        2,
    ),
    (
        "A leaf cell can build sugar from light because it contains which organelle?",
        "Chloroplasts",
        [
            "Lysosomes that digest worn-out parts",
            "Centrioles used in animal cell division",
            "Golgi bodies that package proteins",
        ],
        "Chloroplasts hold chlorophyll and run photosynthesis. Animal cells lack chloroplasts, so they cannot make sugar from sunlight.",
        2,
    ),
    (
        "Where does a typical animal cell keep most of its DNA?",
        "Inside the nucleus",
        [
            "Built into the cell wall",
            "Packed into chloroplasts",
            "Dissolved in the cell membrane",
        ],
        "The nucleus is a membrane-bound compartment that stores chromosomes. DNA instructions stay there so the cell can control growth and activity.",
        2,
    ),
    (
        "Cellular respiration that releases energy from sugar happens mainly in which organelle?",
        "The mitochondrion",
        [
            "The chloroplast",
            "The cell wall",
            "The central vacuole",
        ],
        "Mitochondria break down sugar with oxygen and transfer the energy into ATP. Chloroplasts make sugar; they are not the main site that spends it.",
        2,
    ),
    (
        "What is the main job of the cell membrane?",
        "It controls which materials enter and leave the cell",
        [
            "It stores the cell’s chromosomes",
            "It captures sunlight to build sugar",
            "It gives leaves their green color",
        ],
        "The membrane is selectively permeable: some molecules pass and others are blocked or pumped. That boundary keeps the cell’s interior different from the outside.",
        2,
    ),
    (
        "What is cytoplasm?",
        "The jellylike fluid that fills a cell and holds the organelles",
        [
            "The hard outer wall of every animal cell",
            "The green pigment that traps light",
            "A calcium crystal inside bone",
        ],
        "Cytoplasm is the jellylike material between the membrane and the nucleus. Organelles sit in it, and many chemical reactions happen there.",
        2,
    ),
    (
        "Why can a spinach cell make food while a human muscle cell cannot?",
        "The spinach cell has chloroplasts; the muscle cell does not",
        [
            "The muscle cell has no nucleus",
            "The spinach cell has no membrane",
            "Muscle cells cannot use oxygen",
        ],
        "Chloroplasts let plant cells run photosynthesis. Muscle cells have mitochondria to use sugar, but they have no chloroplasts for making that sugar.",
        2,
    ),
    (
        "A huge central vacuole that stores water and helps the cell stay firm is typical of which cell?",
        "A plant cell",
        [
            "A mature human red blood cell",
            "A bacterium that has no DNA",
            "A nerve cell in the brain",
        ],
        "Most plant cells have one large central vacuole. Water pressure in that sac presses the cytoplasm against the wall and helps the plant stand upright.",
        2,
    ),
    (
        "Plant cell walls are built mostly from which carbohydrate?",
        "Cellulose",
        [
            "Hemoglobin",
            "Keratin",
            "Chlorophyll",
        ],
        "Cellulose is a tough carbohydrate that stacks into fibers in the plant cell wall. Hemoglobin carries oxygen in blood; chlorophyll is the green light-catching pigment.",
        3,
    ),
    (
        "What are organelles?",
        "Specialized structures inside a cell that each perform a job",
        [
            "Whole organs such as the heart or liver",
            "Tissues stacked into a body system",
            "Gases mixed in the atmosphere",
        ],
        "Organelles are tiny working parts inside one cell, such as the nucleus or mitochondria. An organ is a much larger body part made of many tissues.",
        2,
    ),
    (
        "Why is the nucleus often called a cell’s control center?",
        "It holds DNA instructions that direct the cell’s activities",
        [
            "It pumps blood through the body",
            "It traps sunlight to make sugar",
            "It breaks down dead leaves in soil",
        ],
        "Genes in the nucleus tell the cell which proteins to make. Those proteins then run the cell’s chemistry, so the nucleus directs the work.",
        2,
    ),
    (
        "Which set of parts do typical plant cells and animal cells both have?",
        "Nucleus, cytoplasm, cell membrane, and mitochondria",
        [
            "Cell wall, chloroplasts, and a huge central vacuole",
            "Roots, stems, and leaves",
            "Gills, scales, and fins",
        ],
        "Both cell types are eukaryotic: they share a nucleus, membrane, cytoplasm, and mitochondria. Cell walls and chloroplasts are plant extras.",
        2,
    ),
    (
        "Why is chlorophyll useful inside a chloroplast?",
        "It absorbs light energy used in photosynthesis",
        [
            "It carries oxygen in blood",
            "It hardens the cell wall",
            "It stores fat for winter",
        ],
        "Chlorophyll is the green pigment that captures certain wavelengths of light. That trapped energy drives the reactions that build sugar from carbon dioxide and water.",
        2,
    ),
    (
        "A membrane that is selectively permeable does what?",
        "Lets some substances pass and blocks others",
        [
            "Lets every molecule rush in freely",
            "Blocks water along with all other materials",
            "Dissolves the cell wall after each division",
        ],
        "Selectively permeable means the membrane is choosy. Water and small molecules may slip through, while many ions and large molecules need help or stay out.",
        3,
    ),
    (
        "Which pair of structures is missing from a typical animal cell?",
        "A cell wall and chloroplasts",
        [
            "A nucleus and mitochondria",
            "A cell membrane and cytoplasm",
            "Ribosomes and DNA",
        ],
        "Animal cells have a membrane, nucleus, cytoplasm, and mitochondria. They do not build a cellulose wall or chloroplasts for photosynthesis.",
        2,
    ),
    (
        "After a plant makes sugar, which organelle helps it release energy from that sugar?",
        "Mitochondria",
        [
            "The cellulose wall",
            "Chlorophyll sitting by itself",
            "Chromosomes floating outside the cell",
        ],
        "Plants both make sugar and burn it. Chloroplasts store energy in sugar; mitochondria later break that sugar down so the plant can grow and repair.",
        3,
    ),
    (
        "Body cells copy their chromosomes and split into two matching cells during which process?",
        "Mitosis",
        [
            "Meiosis",
            "Photosynthesis",
            "Evaporation",
        ],
        "Mitosis makes two body cells with the same chromosome set as the parent cell. Growth, skin repair, and replacing worn-out cells all depend on mitosis.",
        2,
    ),
    (
        "Why does a scraped knee grow new skin cells that match the nearby tissue?",
        "Mitosis makes new body cells with the same DNA",
        [
            "Meiosis cuts the chromosome number in half",
            "Osmosis copies chromosomes across a cut",
            "Diffusion builds a second skeleton",
        ],
        "Skin cells divide by mitosis, so each daughter cell gets a full matching copy of the DNA. Meiosis is reserved for making sperm or egg cells.",
        2,
    ),
    (
        "Sperm and egg cells are formed by which process?",
        "Meiosis, which halves the chromosome number",
        [
            "Mitosis, which keeps the full chromosome set",
            "Diffusion across a membrane",
            "Condensation of water in a cloud",
        ],
        "Meiosis produces sex cells with half the usual chromosomes. Fertilization then restores the full set when sperm and egg join.",
        2,
    ),
    (
        "If a human body cell has 46 chromosomes, how many chromosomes should a human egg have after meiosis?",
        "23",
        [
            "46",
            "92",
            "2",
        ],
        "Meiosis divides the chromosome number in half, so a human egg has 23. Joining a 23-chromosome sperm brings the fertilized egg back to 46.",
        3,
    ),
    (
        "A full set of chromosomes is restored when which event happens?",
        "A sperm and an egg join at fertilization",
        [
            "A skin cell divides by mitosis",
            "A leaf cell makes sugar",
            "Ice melts into liquid water",
        ],
        "Fertilization combines two half-sets of chromosomes into one complete set. That is why offspring have DNA from both parents.",
        2,
    ),
    (
        "How does meiosis differ from mitosis in the cells it produces?",
        "Meiosis creates four sex cells with half the chromosomes",
        [
            "Meiosis creates two identical body cells",
            "Meiosis happens inside chloroplasts",
            "Meiosis turns sugar into light",
        ],
        "Mitosis yields two matching body cells. Meiosis yields four sex cells, each with half the chromosomes, so fertilization can rebuild a full set.",
        3,
    ),
    (
        "Perfume scent spreading across a still room is an everyday example of what?",
        "Diffusion — particles moving from higher to lower concentration",
        [
            "Osmosis of water through a living membrane",
            "A chemical change that creates a new element",
            "Conduction of heat through a metal bar",
        ],
        "In diffusion, particles spread from where they are crowded toward where they are less crowded. No membrane is required for perfume to mix through air.",
        2,
    ),
    (
        "A dry raisin placed in a cup of plain water puffs up. What is the best explanation?",
        "Water enters the raisin by osmosis",
        [
            "The raisin creates new water atoms",
            "Sugar leaves so the skin must shrink",
            "Heat turns the water into ice",
        ],
        "The raisin’s inside is concentrated with sugar. Water crosses the cell membranes toward that saltier, sugar-rich side, so the raisin swells.",
        2,
    ),
    (
        "In osmosis, what moves across a membrane, and in which direction?",
        "Water, toward the side with more dissolved solute",
        [
            "The membrane itself crawls toward the solute",
            "Light waves push the solute uphill",
            "Entire cells swim toward fresh water",
        ],
        "Osmosis is the diffusion of water through a membrane. Water shifts toward the side with more dissolved stuff, which is the side with lower free water.",
        3,
    ),
    (
        "A drop of food coloring slowly tints an entire cup of still water. Which process is that?",
        "Diffusion of dye particles",
        [
            "The water freezing solid",
            "Magnetism lining up the dye",
            "Photosynthesis inside the cup",
        ],
        "Dye particles bounce and spread from the crowded drop into the rest of the water. That spreading from high to low concentration is diffusion.",
        2,
    ),
    (
        "Why might lettuce leaves go limp after salty dressing sits on them?",
        "Water leaves the lettuce cells by osmosis",
        [
            "Salt turns into chlorophyll",
            "Lettuce cells begin meiosis",
            "The dressing blocks every photon of light",
        ],
        "Salty dressing is more concentrated than the cells’ insides. Water leaves the lettuce, the vacuoles shrink, and the leaves lose their crispness.",
        3,
    ),
    (
        "Which condition is required for osmosis but not for dye spreading in open water?",
        "A membrane that water can cross",
        [
            "A vacuum that holds no particles",
            "A nucleus inside the liquid",
            "A chloroplast in the container",
        ],
        "Diffusion can happen in open air or water. Osmosis is specifically water moving across a semipermeable membrane toward higher solute.",
        3,
    ),
    (
        "In words, which statement best matches the photosynthesis equation?",
        "Carbon dioxide + water + light energy → sugar + oxygen",
        [
            "Sugar + oxygen → carbon dioxide + water + usable energy",
            "Nitrogen + iron → sugar + rust",
            "Ice + salt → steam + rock",
        ],
        "Plants take in carbon dioxide and water and use light to build glucose. Oxygen is released as a leftover gas. The reverse word equation is respiration.",
        2,
    ),
    (
        "In words, which statement best matches cellular respiration?",
        "Sugar + oxygen → carbon dioxide + water + usable energy",
        [
            "Carbon dioxide + water + light → sugar + oxygen",
            "Water + salt → sugar + light",
            "Rocks + heat → oxygen + DNA",
        ],
        "Cells combine glucose with oxygen and release carbon dioxide, water, and ATP energy. That word equation is the reverse of photosynthesis.",
        2,
    ),
    (
        "Which contrast between photosynthesis and respiration is accurate?",
        "Photosynthesis stores energy in sugar; respiration releases that energy",
        [
            "Respiration happens in chloroplasts and makes oxygen",
            "Photosynthesis happens in mitochondria and uses sugar",
            "Both processes create new gold atoms",
        ],
        "Photosynthesis locks light energy into sugar inside chloroplasts. Respiration unlocks that chemical energy in mitochondria so the organism can work.",
        3,
    ),
    (
        "Which gas do plants take in as a raw material for photosynthesis?",
        "Carbon dioxide",
        [
            "Nitrogen as their main food source",
            "Neon from lighted signs",
            "Argon from light bulbs",
        ],
        "Carbon dioxide from the air is the carbon source for sugar. Roots bring in water, chloroplasts trap light, and oxygen is given off.",
        2,
    ),
    (
        "Which gas is released as a leftover product of photosynthesis?",
        "Oxygen",
        [
            "Pure nitrogen",
            "Methane from the soil",
            "Water vapor and nothing else",
        ],
        "Splitting water during the light reactions frees oxygen. That leftover oxygen is the gas animals, and the plant’s own mitochondria, can breathe.",
        2,
    ),
    (
        "Which cells carry out cellular respiration?",
        "Both plant cells and animal cells, in mitochondria",
        [
            "Plant cells, but in chloroplasts",
            "Animal cells, but in the cell wall",
            "Soil bacteria and no other organisms",
        ],
        "Any cell with mitochondria can respire, including plant cells. Plants make sugar in chloroplasts, then burn some of that sugar in mitochondria.",
        3,
    ),
    (
        "A runner breathes harder during a race mainly to do what?",
        "Supply oxygen so muscle cells can release energy from sugar",
        [
            "Fill chloroplasts with extra light",
            "Stop mitochondria from working",
            "Turn muscle cells into plant cells",
        ],
        "Hard work raises the demand for ATP. Faster breathing delivers more oxygen to mitochondria so respiration can keep releasing energy from sugar.",
        2,
    ),
    (
        "Why is the sugar made in photosynthesis useful to the plant?",
        "It stores chemical energy the plant can later use",
        [
            "It replaces the plant’s need for water",
            "It turns the soil into sand",
            "It stops the plant from using oxygen",
        ],
        "Glucose is an energy-rich molecule and a building block for starch, cellulose, and other compounds. The plant later respires some of that sugar.",
        2,
    ),
    (
        "A gene is best described as what?",
        "A segment of DNA that helps determine a trait",
        [
            "A learned skill such as riding a bike",
            "A type of bone in the skeleton",
            "A short-term weather pattern",
        ],
        "A gene is a stretch of DNA with instructions for a protein or RNA product. Those products help shape traits such as pigment or enzyme activity.",
        2,
    ),
    (
        "Why is DNA useful inside a cell?",
        "It carries the instructions for building and running the organism",
        [
            "It digests food in the stomach",
            "It carries oxygen in the blood",
            "It traps sunlight in every leaf",
        ],
        "DNA’s base sequence is a code for making proteins. Those proteins become enzymes, structures, and signals that keep the organism alive.",
        2,
    ),
    (
        "Which example is an inherited trait rather than a learned behavior?",
        "A person’s blood type",
        [
            "Speaking Spanish after lessons",
            "Riding a bicycle after practice",
            "Remembering a locker combination",
        ],
        "Blood type is written in genes passed from parents. Language, bike riding, and locker codes are learned; they are not encoded as those skills in DNA.",
        2,
    ),
    (
        "Which example is a learned behavior rather than an inherited trait?",
        "A dog sitting on command after training",
        [
            "A dog’s fur color",
            "A person’s natural eye color",
            "A pea plant’s flower color",
        ],
        "Sitting on command is taught through experience. Fur color, eye color, and flower color are traits guided by genes the organism inherited.",
        2,
    ),
    (
        "In genetics, a trait is what?",
        "A characteristic that can be observed or measured",
        [
            "A layer of rock in a cliff",
            "A phase of the Moon",
            "A unit used to measure density",
        ],
        "Traits are features such as height, seed shape, or blood type. Genes influence many traits, and the environment can affect how some traits show.",
        2,
    ),
    (
        "What are chromosomes?",
        "Threadlike packages of DNA inside the nucleus",
        [
            "Holes in a plant cell wall",
            "Bubbles of oxygen in blood",
            "Layers of the atmosphere",
        ],
        "Each chromosome is DNA wrapped on proteins so it can fit in the nucleus. Humans have 46 of these packages in typical body cells.",
        2,
    ),
    (
        "Children can share features with both sides of a family because of what?",
        "Each parent passes genes to the offspring",
        [
            "Every skill is learned before birth",
            "A child copies one parent’s fingerprints exactly",
            "Offspring cannot resemble either parent",
        ],
        "You inherit a set of genes from each parent. Different combinations explain why siblings can look alike in some ways and different in others.",
        2,
    ),
    (
        "If a plant’s DNA sequence is changed, what is the most likely result?",
        "The instructions that shape the plant’s traits change",
        [
            "The planet the plant lives on changes",
            "The boiling point of pure water changes",
            "The number of moons around Earth changes",
        ],
        "A DNA change can alter a gene’s message, which may change a protein and then a trait. Orbiting moons and water’s boiling point are not written in plant DNA.",
        3,
    ),
    (
        "What is an atom?",
        "The smallest unit of an element that still is that element",
        [
            "A group of different tissues",
            "A complete living cell",
            "A layer of Earth’s crust",
        ],
        "An atom is the basic particle of an element, with a nucleus of protons and neutrons and electrons around it. Split the protons and it is no longer that element.",
        2,
    ),
    (
        "What is a molecule?",
        "Two or more atoms chemically bonded together",
        [
            "A single proton sitting by itself",
            "A type of fossil in shale",
            "A moving weather front",
        ],
        "Atoms share or transfer electrons to form chemical bonds. O₂, H₂O, and CO₂ are molecules; a lone proton is not.",
        2,
    ),
    (
        "An element is a substance that is made of what?",
        "One kind of atom",
        [
            "Many compounds stirred together",
            "A material that becomes a new element when it melts",
            "A substance that cannot exist as a solid",
        ],
        "Gold is gold atoms; oxygen gas is oxygen atoms. If more than one kind of atom is chemically bonded in a set ratio, you have a compound instead.",
        2,
    ),
    (
        "Water (H₂O) is a compound because it…",
        "Contains hydrogen and oxygen atoms bonded in a fixed ratio",
        [
            "Is a mixture you can pick apart with a magnet",
            "Is listed as a single element on the periodic table",
            "Is a form of pure oxygen",
        ],
        "A compound has two or more elements chemically joined in a definite recipe. Every water molecule is two hydrogen atoms bonded to one oxygen atom.",
        2,
    ),
    (
        "How do you calculate the density of an object?",
        "Divide its mass by its volume",
        [
            "Divide its volume by its mass",
            "Add its mass to its volume",
            "Multiply its speed by time",
        ],
        "Density = mass / volume. A rock can have less mass than a log and still sink if that mass is packed into a smaller volume.",
        2,
    ),
    (
        "A small stone sinks in a pool while a large log floats. What is the best explanation?",
        "The log is less dense than water; the stone is more dense",
        [
            "Heavier objects sink no matter their shape",
            "Larger objects must sink",
            "Liquid water has no density of its own",
        ],
        "Floating depends on density, not just size or weight. Wood’s overall density is less than water’s, so the log displaces enough water to stay up.",
        3,
    ),
    (
        "When ice melts into liquid water, what happens to the particles?",
        "They stay H₂O, but they move more freely",
        [
            "They turn into a new element",
            "They become carbon dioxide",
            "They each gain extra oxygen atoms",
        ],
        "Melting is a physical change. The molecules are still water; heat lets them slip past one another instead of staying in a rigid ice pattern.",
        2,
    ),
    (
        "A candle burns inside a sealed jar and soot forms. What happens to the total mass of the jar and its contents?",
        "It stays the same because mass is conserved",
        [
            "It doubles because fire creates matter",
            "It drops to zero once the flame dies",
            "It increases by the mass of the flame’s light",
        ],
        "In a closed system, atoms are rearranged but not created or destroyed. Soot, gases, and leftover wax together still have the original mass.",
        3,
    ),
    (
        "Which event is a physical change?",
        "Crushing an aluminum can so its shape changes",
        [
            "Burning wood into ash and gases",
            "Iron rusting in damp air",
            "Baking batter into a cake",
        ],
        "A physical change alters shape, size, or state without making a new substance. The crushed can is still aluminum; burning and rusting make new substances.",
        2,
    ),
    (
        "Which event is a chemical change?",
        "Vinegar bubbling with baking soda to make new substances",
        [
            "Ice melting on a counter",
            "Tearing paper in half",
            "Pouring water from a pitcher into a cup",
        ],
        "A chemical change produces different substances with new properties. The fizz is carbon dioxide gas forming; melting and tearing leave the same substances.",
        2,
    ),
    (
        "How do particles typically behave in a solid?",
        "They vibrate in place in a fixed arrangement",
        [
            "They fly far apart and fill any container",
            "They slide past one another like a liquid",
            "They vanish as soon as the solid is cooled",
        ],
        "In a solid, particles are packed in a fairly rigid pattern. They still vibrate, but they do not flow, which is why a solid keeps its shape.",
        2,
    ),
    (
        "How do particles typically behave in a gas?",
        "They move quickly and spread out to fill their container",
        [
            "They lock into a rigid crystal",
            "They keep a definite shape of their own",
            "They stop moving completely",
        ],
        "Gas particles are far apart and move freely. They spread until they hit the walls of a container, so a gas has no fixed shape or volume.",
        2,
    ),
    (
        "How does a compound differ from a mixture?",
        "In a compound the elements are chemically bonded in a set ratio",
        [
            "You can usually sort a compound with a filter or magnet",
            "The parts of a compound keep variable amounts and separate identities",
            "A compound contains no atoms",
        ],
        "Compounds have a fixed chemical recipe, like H₂O. Mixtures just sit together, so you can often separate them by filtering, boiling, or using a magnet.",
        3,
    ),
    (
        "If you cut a pure gold ring in half, each piece is still gold. Why?",
        "Gold is an element made of gold atoms",
        [
            "Gold is a compound of water and salt",
            "Gold is a mixture of oxygen gases",
            "Gold is a molecule of carbon dioxide",
        ],
        "An element is the same kind of atom all the way down. Cutting changes the ring’s size, not the identity of those gold atoms.",
        2,
    ),
    (
        "A rolling soccer ball has energy of motion. What kind of energy is that?",
        "Kinetic energy",
        [
            "Chemical energy stored in uncooked food",
            "Nuclear energy in a star’s core",
            "Sound energy traveling in a vacuum",
        ],
        "Kinetic energy is the energy an object has because it is moving. Faster speed or greater mass means more kinetic energy.",
        2,
    ),
    (
        "A book sitting on a high shelf has stored energy because of its position. That energy is…",
        "Gravitational potential energy",
        [
            "Kinetic energy of motion",
            "Electrical current in a wire",
            "Thermal energy of a melting solid",
        ],
        "Raised objects can do work if they fall. That stored energy of position in a gravitational field is gravitational potential energy.",
        2,
    ),
    (
        "Heat flowing along a metal spoon sitting in hot soup is mainly which process?",
        "Conduction",
        [
            "Convection currents through empty space",
            "Radiation that needs a vacuum",
            "Sound echoing in the kitchen",
        ],
        "Conduction transfers thermal energy by particle collisions in a material that is touching. Metals do this well, so the spoon handle warms.",
        2,
    ),
    (
        "Warm air rising and cooler air sinking in a room is an example of which heat transfer?",
        "Convection",
        [
            "Conduction through a solid metal bar",
            "Radiation crossing a true vacuum",
            "Reflection of a sound wave",
        ],
        "Convection is heat moved by currents in a fluid. Warm air expands, rises, cools, and sinks, stirring the room.",
        2,
    ),
    (
        "You feel warmth from a campfire even when the nearby air is still. How did most of that heat reach you?",
        "By radiation",
        [
            "By conduction through solid rock",
            "By convection inside the ground",
            "By osmosis across your skin",
        ],
        "Hot objects give off infrared radiation that can travel through air or space. You feel that radiant energy even if the air is not blowing.",
        2,
    ),
    (
        "What does it mean to say energy is transferred?",
        "Energy moves from one object or place to another",
        [
            "Brand-new energy is created from nothing",
            "Energy is destroyed as soon as it is used",
            "Mass automatically turns into a new element",
        ],
        "Energy can move or change form, but in ordinary science class it is not created or destroyed. A stove transfers thermal energy into a pan.",
        2,
    ),
    (
        "A stretched rubber band stores which kind of energy?",
        "Elastic potential energy",
        [
            "Sound energy",
            "Nuclear fusion energy",
            "Magnetic north energy",
        ],
        "Work done to stretch or compress an elastic object is stored as elastic potential energy. That energy turns back into motion when the band snaps inward.",
        2,
    ),
    (
        "As a pendulum swings, its energy at the highest point is mostly potential. At the lowest point it is mostly…",
        "Kinetic",
        [
            "Chemical",
            "Nuclear",
            "Light stored in the string",
        ],
        "At the top the bob is highest and slowest, so potential energy is greatest. At the bottom it is fastest, so most of that store has become kinetic energy.",
        3,
    ),
    (
        "Thermal energy of a substance is most closely related to what?",
        "The total kinetic energy of its particles",
        [
            "The color painted on its surface",
            "The number of protons in a gold atom",
            "The current phase of the Moon",
        ],
        "Particles jiggle and move; the total of that microscopic kinetic energy is thermal energy. Temperature measures the average, not the total.",
        3,
    ),
    (
        "A thick winter coat slows heat loss from your body mainly because it…",
        "Traps air, which is a poor conductor",
        [
            "Adds weight that produces heat",
            "Blocks oxygen from reaching your skin",
            "Sets your body temperature to zero",
        ],
        "Air trapped in fluff does not conduct heat well, so thermal energy leaves your body more slowly. The coat is insulation, not a heater.",
        2,
    ),
    (
        "Which pair lists a good thermal conductor and then a good insulator?",
        "Copper and foam",
        [
            "Wood and silver",
            "Rubber and aluminum",
            "Glass wool and iron",
        ],
        "Metals such as copper transfer heat quickly. Foam, wood, rubber, and glass wool trap air and are used as insulators.",
        3,
    ),
    (
        "A light bulb that feels hot shows that electrical energy can be transferred into what?",
        "Thermal energy and light",
        [
            "Brand-new copper atoms",
            "A stronger gravitational field",
            "An extra planet in orbit",
        ],
        "A glowing bulb converts electrical energy into light plus waste heat. Energy changes form; it does not manufacture new atoms or planets.",
        2,
    ),
    (
        "Two teams pull a rope with equal force in opposite directions. The forces on the rope are…",
        "Balanced, so the rope’s motion does not change",
        [
            "Unbalanced, so the rope must accelerate",
            "Magnetic, so the rope floats",
            "Nuclear, so atoms in the rope split",
        ],
        "Equal-and-opposite forces on one object cancel. With zero net force, the rope stays at rest or keeps a steady velocity.",
        2,
    ),
    (
        "Newton’s first law is about inertia. It says an object will…",
        "Keep its motion unless a net force acts on it",
        [
            "Speed up by itself in empty space",
            "Stop as soon as you look away",
            "Fall faster if it is a different color",
        ],
        "Inertia is the tendency to keep doing what you are already doing. A net force is needed to start, stop, or turn an object.",
        2,
    ),
    (
        "Inertia is the tendency of an object to do what?",
        "Resist a change in its motion",
        [
            "Create a gravity well on command",
            "Heat up until it melts",
            "Change color when it is pushed",
        ],
        "Massive objects are harder to speed up, slow down, or turn. That stubbornness about changing motion is inertia.",
        2,
    ),
    (
        "Newton’s second law is often written F = ma. What does that mean?",
        "A bigger net force or a smaller mass gives a bigger acceleration",
        [
            "Force equals mass divided by speed",
            "Acceleration does not depend on force",
            "Mass disappears when you push an object",
        ],
        "Acceleration equals net force divided by mass. Push harder and it speeds up faster; the same push on a bigger mass gives a smaller acceleration.",
        3,
    ),
    (
        "When you jump, you push Earth down and Earth pushes you up. That pair of forces is an example of…",
        "An action-reaction force pair",
        [
            "Two balanced forces that cancel on one object",
            "Friction disappearing from the ground",
            "Inertia turning into visible light",
        ],
        "Forces come in pairs on two different objects: you-on-Earth and Earth-on-you. Those equal-and-opposite partners are Newton’s third-law pair.",
        3,
    ),
    (
        "What does friction do when two surfaces slide against each other?",
        "It opposes the sliding",
        [
            "It pulls every mass toward Earth’s center",
            "It pushes objects apart in a vacuum",
            "It creates new mass on the surfaces",
        ],
        "Friction is a contact force that acts opposite the attempted slide. It can slow a ball, let shoes grip a floor, or wear surfaces down.",
        2,
    ),
    (
        "Why do you lurch forward when a bus stops suddenly?",
        "Your body keeps moving forward because of inertia",
        [
            "Gravity briefly switches direction",
            "The bus creates extra mass in the aisle",
            "Air pressure in the bus disappears",
        ],
        "The bus is forced to slow by the brakes, but your body tends to keep its forward speed. That is inertia until a seatbelt or seat applies a force.",
        2,
    ),
    (
        "The gravitational pull between two objects depends on what?",
        "Their masses and the distance between them",
        [
            "Their colors",
            "Whether anyone is watching",
            "The day of the week",
        ],
        "Gravity is stronger for larger masses and weaker when the objects are farther apart. Color and calendars do not set the force.",
        3,
    ),
    (
        "A ball rolls to a stop faster on grass than on a gym floor. Why?",
        "The grass produces more friction",
        [
            "Grass removes some of the ball’s mass",
            "Gravity is stronger above grass than above wood",
            "The ball loses atoms on grass",
        ],
        "Rougher contact means a larger friction force opposite the motion. That larger force slows the ball in a shorter distance.",
        2,
    ),
    (
        "If the net force on a skateboard is not zero, what will the skateboard do?",
        "Speed up, slow down, or change direction",
        [
            "Stay at rest no matter how hard you push",
            "Gain extra protons in its wheels",
            "Hover without touching the ground",
        ],
        "A nonzero net force causes acceleration: a change in speed or direction. Zero net force would leave the motion unchanged.",
        2,
    ),
    (
        "How is weight different from mass?",
        "Weight is the gravitational force on an object",
        [
            "Weight is the amount of matter, which stays the same on the Moon",
            "Weight is the object’s volume",
            "Weight is the object’s density",
        ],
        "Mass is how much matter you have. Weight is the pull of gravity on that mass, so you weigh less on the Moon even though your mass is unchanged.",
        3,
    ),
    (
        "A seatbelt helps in a crash mainly by doing what?",
        "Providing a force that slows your body with the car",
        [
            "Increasing your mass",
            "Removing your inertia",
            "Turning kinetic energy into new matter",
        ],
        "In a sudden stop your body would keep moving forward. The belt applies a force over a longer time so you decelerate with the car instead of hitting the dash.",
        2,
    ),
    (
        "Starting from Earth’s center and moving outward, what is the correct layer order?",
        "Inner core, outer core, mantle, crust",
        [
            "Crust, mantle, outer core, inner core",
            "Ocean, soil, clouds, outer space",
            "Inner core, crust, mantle, outer core",
        ],
        "A solid inner core sits inside a liquid outer core. Around those are the thick rocky mantle and the thin crust we walk on.",
        2,
    ),
    (
        "What is Earth’s crust?",
        "The thin, rocky outer layer",
        [
            "The liquid iron center",
            "The thickest layer of hot rock",
            "A layer of the atmosphere",
        ],
        "The crust is the thin shell of solid rock that includes continents and ocean floors. Compared with the mantle, it is like the skin on a fruit.",
        2,
    ),
    (
        "What is Earth’s mantle?",
        "The thick layer of hot rock beneath the crust",
        [
            "The solid iron inner core",
            "The air we breathe",
            "A weather layer above the clouds",
        ],
        "The mantle makes up most of Earth’s volume. Slow flow in the hot rock helps drag tectonic plates across the surface.",
        2,
    ),
    (
        "Why does Earth’s outer core matter to a compass?",
        "Flowing metal there helps generate Earth’s magnetic field",
        [
            "It manufactures the clouds",
            "It opens the ozone hole",
            "It freezes plate motion in place",
        ],
        "The outer core is liquid iron and nickel. Its motion drives a dynamo that produces the magnetic field a compass needle follows.",
        3,
    ),
    (
        "What is the central idea of plate tectonics?",
        "Earth’s lithosphere is broken into moving plates",
        [
            "Continents are glued in one fixed pattern",
            "Ocean basins stay one size",
            "Mountains form when clouds freeze",
        ],
        "Rigid plates of crust plus upper mantle ride on hotter rock below. Their collisions, rifts, and slides build mountains, quakes, and volcanoes.",
        2,
    ),
    (
        "Where do earthquakes happen most often?",
        "Where plates grind, collide, or pull apart",
        [
            "Wherever the weather is cloudy",
            "Whenever the Moon is full",
            "When trees drop their leaves",
        ],
        "Stuck plate edges store stress, then slip. That sudden slip sends seismic waves; that is why quakes cluster along plate boundaries.",
        2,
    ),
    (
        "Where do most volcanoes form?",
        "Where magma reaches the surface, often at plate boundaries",
        [
            "Where clouds become too heavy",
            "Where rivers freeze solid",
            "Where fossils turn into oil overnight",
        ],
        "Melting rock rises at spreading ridges, subduction zones, and some hot spots. If that magma breaks the surface, a volcano forms.",
        2,
    ),
    (
        "What does the rock cycle describe?",
        "How igneous, sedimentary, and metamorphic rocks can change into one another",
        [
            "How each rock stays one type after it forms",
            "How water skips the atmosphere",
            "How soil avoids becoming sediment",
        ],
        "Melting, cooling, weathering, burial, heat, and pressure recycle Earth materials. Any rock type can become another given the right process.",
        2,
    ),
    (
        "How is weathering different from erosion?",
        "Weathering breaks rock in place; erosion carries the pieces away",
        [
            "Weathering carries rock downhill",
            "Weathering melts rock into magma",
            "Weathering turns rock into oil",
        ],
        "Frost, roots, and chemicals can crack rock where it sits. Erosion is the pickup and transport of those bits by water, wind, ice, or gravity.",
        2,
    ),
    (
        "Sediment that is pressed and cemented into layers becomes which rock type?",
        "Sedimentary rock",
        [
            "Magma still underground",
            "A rock that melted completely",
            "A layer of the atmosphere",
        ],
        "Buried sand, mud, or shells can compact and glue together. The layered result is sedimentary rock such as sandstone or limestone.",
        2,
    ),
    (
        "Magma or lava that cools and hardens becomes which rock type?",
        "Igneous rock",
        [
            "A fossil of a living animal",
            "Condensed water in a cloud",
            "A soil horizon made of humus",
        ],
        "Igneous means “from fire.” Granite cools slowly underground; basalt cools faster at the surface. Both began as melt.",
        2,
    ),
    (
        "Heat and pressure can change limestone into marble. What kind of rock is marble?",
        "A metamorphic rock",
        [
            "An igneous rock that erupted as lava",
            "A sedimentary rock made of loose mud",
            "A type of mid-level cloud",
        ],
        "Metamorphic rocks are changed by heat and pressure without fully melting. Marble is metamorphosed limestone.",
        2,
    ),
    (
        "In the water cycle, energy from the Sun mainly drives which step?",
        "Evaporation of liquid water into vapor",
        [
            "The spinning of Earth’s solid inner core",
            "The formation of granite underground",
            "The sudden slip of a fault",
        ],
        "Sunlight adds energy so water molecules can leave oceans, lakes, and soil as vapor. Later cooling causes condensation and then precipitation.",
        2,
    ),
    (
        "What is groundwater?",
        "Water that soaks into soil and openings in rock beneath the surface",
        [
            "Water locked inside the Sun",
            "Steam that exists in outer space",
            "Liquid metal in the inner core",
        ],
        "Rain that infiltrates becomes groundwater. It can move slowly through pores and cracks and later feed wells and springs.",
        2,
    ),
    (
        "Wavelength is the distance from which point to which point on a wave?",
        "From one crest to the next crest",
        [
            "From the rest position up to a crest",
            "The time one crest takes to pass a point",
            "How far the wave travels in one second",
        ],
        "Wavelength is a length: crest to crest, or trough to trough. Amplitude is the height from rest to crest; period is a time, not a distance.",
        2,
    ),
    (
        "A taller water wave can carry more energy. The height from rest position to a crest is the wave’s…",
        "Amplitude",
        [
            "Wavelength",
            "Frequency",
            "Period",
        ],
        "Amplitude measures how far particles are displaced from rest. Larger amplitude means a more energetic wave; wavelength is the crest-to-crest distance.",
        2,
    ),
    (
        "Weather is different from climate because weather describes what?",
        "The short-term conditions outside on a given day",
        [
            "The 30-year average pattern for a region",
            "A layer of bedrock",
            "The tilt angle of Earth’s axis",
        ],
        "Weather is today’s temperature, wind, and rain. Climate is the long-term pattern of those conditions for a place.",
        2,
    ),
    (
        "Climate is best described as what?",
        "The long-term pattern of temperature and precipitation in a region",
        [
            "Tomorrow’s hourly forecast",
            "A single passing thunderstorm",
            "Tonight’s phase of the Moon",
        ],
        "Climate looks at decades, not one afternoon. A desert can have a rare downpour and still have a dry climate.",
        2,
    ),
    (
        "Starting nearest Earth’s surface, which two atmosphere layers come first?",
        "Troposphere, then stratosphere",
        [
            "Stratosphere, then troposphere",
            "Inner core, then mantle",
            "Hydrosphere, then crust",
        ],
        "We live in the troposphere, where most weather happens. The stratosphere sits above it and holds the ozone layer.",
        3,
    ),
    (
        "In which layer of the atmosphere does most weather occur?",
        "The troposphere",
        [
            "The thermosphere",
            "The inner core",
            "The asthenosphere",
        ],
        "Almost all clouds, storms, and day-to-day temperature changes are in the troposphere, the lowest layer, because that is where most air and water vapor sit.",
        2,
    ),
    (
        "The ozone layer that absorbs much ultraviolet radiation is found mainly in which layer?",
        "The stratosphere",
        [
            "The crust",
            "The outer core",
            "The hydrosphere",
        ],
        "Stratospheric ozone absorbs a large share of the Sun’s UV. That shield is why the stratosphere, not the rocky crust, is called the ozone layer’s home.",
        3,
    ),
    (
        "A barometer is the instrument that measures what?",
        "Air pressure",
        [
            "Wind direction",
            "Humidity with a strand of hair",
            "The temperature of boiling water",
        ],
        "A barometer reports atmospheric pressure. Falling pressure often hints that stormy weather is approaching.",
        2,
    ),
    (
        "Humidity refers to what in the air?",
        "The amount of water vapor",
        [
            "The speed of the wind",
            "The height of a cloud base",
            "The rock type under a city",
        ],
        "Humidity is about water in gas form mixed into the air. High humidity makes sweat evaporate slowly, so you feel sticky.",
        2,
    ),
    (
        "Why do many coastal places have milder winters than inland places at the same latitude?",
        "Large bodies of water heat and cool more slowly than land",
        [
            "The ocean removes Earth’s axial tilt",
            "Coasts have no atmosphere",
            "Inland air is left out of the water cycle",
        ],
        "Water has a high specific heat, so oceans change temperature slowly. Nearby air stays less extreme than air over quickly cooling land.",
        3,
    ),
    (
        "How does a planet differ from a star?",
        "A planet does not produce its own light by nuclear fusion",
        [
            "A planet is larger than any star",
            "A planet fuses hydrogen in its core",
            "A planet orbits a moon rather than a star",
        ],
        "Stars shine because they fuse hydrogen into helium in their cores. Planets are seen by reflected light and orbit a star.",
        2,
    ),
    (
        "Why does the Moon appear to change shape over a month?",
        "We see different amounts of the Moon’s sunlit half as it orbits Earth",
        [
            "Earth casts a new shadow on the Moon every night",
            "The Moon switches its own light on and off",
            "Clouds trim pieces off the Moon",
        ],
        "Half the Moon is always lit by the Sun. As the Moon travels around Earth, our viewing angle changes, so the lit part looks like changing phases.",
        3,
    ),
    (
        "Why does Earth have seasons?",
        "Earth’s axis is tilted as Earth orbits the Sun",
        [
            "Earth moves much closer to the Sun in July for the whole planet",
            "The Sun burns hotter every July everywhere",
            "The Moon blocks heat each winter",
        ],
        "The tilt stays pointed the same way in space. The hemisphere leaning toward the Sun gets more direct rays and longer days, which makes summer.",
        2,
    ),
    (
        "In June, why is it summer in the Northern Hemisphere?",
        "That hemisphere is tilted toward the Sun and gets more direct rays",
        [
            "Earth is then closest to the Sun, so both hemispheres bake equally",
            "The North Pole is tilted away from the Sun",
            "The Moon reflects extra heat northward",
        ],
        "June summer is about tilt and direct sunlight, not Earth being closest. The Southern Hemisphere has winter then because it is tilted away.",
        3,
    ),
    (
        "Planets stay in orbit around the Sun mainly because of which pair of ideas?",
        "The Sun’s gravity pulls inward while the planet’s inertia carries it forward",
        [
            "Magnetic rails hold each planet in a groove",
            "Invisible strings tie each planet to the Sun",
            "Air currents in space push the planets along",
        ],
        "Gravity bends the planet’s path into an orbit. Without that pull the planet would fly off in a straight line because of inertia.",
        3,
    ),
    (
        "What belongs in our solar system?",
        "The Sun, planets, moons, asteroids, and comets bound by gravity",
        [
            "Earth and its Moon and nothing else",
            "Every star in the Milky Way",
            "Galaxies beyond the Local Group",
        ],
        "The solar system is the Sun and the smaller bodies its gravity holds. Other stars and galaxies lie far outside that family.",
        2,
    ),
    (
        "A lunar eclipse can happen when which alignment occurs?",
        "Earth lines up between the Sun and the Moon and Earth’s shadow falls on the Moon",
        [
            "The Moon sits between Earth and the Sun at new moon",
            "A thick cloud covers the Moon",
            "The Moon moves behind Mars",
        ],
        "A lunar eclipse needs a full moon and a close lineup so Earth blocks sunlight from the Moon. Everyday phases are not Earth’s shadow.",
        3,
    ),
    (
        "A solar eclipse can happen when which alignment occurs?",
        "The new Moon passes between Earth and the Sun",
        [
            "Earth sits between the Sun and the full Moon",
            "Venus blocks all starlight",
            "The Sun pauses fusion for a few minutes",
        ],
        "In a solar eclipse the Moon’s shadow falls on Earth. That can occur at new moon if the Moon’s orbit lines up just right.",
        3,
    ),
    (
        "Distant stars look like tiny points compared with the Sun mainly because they are…",
        "Much farther away",
        [
            "Not made of hot gas",
            "Planets that shine by fusion",
            "Cooler than ice cubes",
        ],
        "Many stars are as large as the Sun or larger. Distance makes them look faint and pointlike; the Sun looks huge because it is so much closer.",
        2,
    ),
    (
        "One complete spin of Earth on its axis takes about how long?",
        "One day",
        [
            "One year",
            "One month",
            "One season",
        ],
        "Rotation once around the axis is a day and causes day and night. A year is one full orbit around the Sun.",
        2,
    ),
    (
        "In an ecosystem, a producer is an organism that…",
        "Makes its own food, usually by photosynthesis",
        [
            "Hunts other animals for energy",
            "Breaks down dead matter as its main role",
            "Eats both plants and meat",
        ],
        "Producers such as plants and algae capture light and build sugar. That stored energy then feeds the rest of the community.",
        2,
    ),
    (
        "How does a consumer get the energy it needs?",
        "By eating other organisms",
        [
            "By fusing hydrogen in its cells",
            "By making sugar from sunlight without eating",
            "By turning rocks into oxygen",
        ],
        "Consumers cannot photosynthesize the way plants do, so they eat producers or other consumers. Deer, hawks, and people are consumers.",
        2,
    ),
    (
        "Why is a decomposer such as a mushroom important in a forest?",
        "It breaks down dead material and returns nutrients to the soil",
        [
            "It makes all of the forest’s sugar",
            "It hunts living deer",
            "It removes nitrogen from Earth",
        ],
        "Fungi and many bacteria digest dead organisms and waste. Without them, nutrients would stay locked in dead matter instead of feeding new plants.",
        2,
    ),
    (
        "Why is a food web a better model of a real ecosystem than a single food chain?",
        "Most organisms eat, and are eaten by, more than one species",
        [
            "Energy is created at every feeding link",
            "Decomposers are not part of ecosystems",
            "Producers eat the top consumers",
        ],
        "A chain is one who-eats-whom path. A web shows the many crossing paths that actually move energy and matter through a community.",
        2,
    ),
    (
        "In a typical energy pyramid, about how much energy is available to the level above?",
        "About 10 percent",
        [
            "About 100 percent",
            "About 90 percent",
            "About 0 percent",
        ],
        "Organisms use most energy to live, and some is lost as heat. As a rough classroom rule, about one-tenth of the energy reaches the next level.",
        3,
    ),
    (
        "Why is an energy pyramid widest at the producer level?",
        "Producers capture the most energy, and each level passes on a small fraction",
        [
            "Top predators make the most food",
            "Energy increases as you move up the pyramid",
            "Decomposers sit at the peak and make sugar",
        ],
        "Sunlight energy enters at the plants. Because so much is used or lost at each step, there is far less energy — and usually less biomass — at the top.",
        3,
    ),
    (
        "Which list is made of biotic factors in a forest?",
        "Trees, insects, fungi, and deer",
        [
            "Sunlight, temperature, and rocks",
            "Rainfall and soil minerals",
            "Wind speed and hillside slope",
        ],
        "Biotic means living or once-living. Trees, animals, and fungi count; sunlight, rain, rock, and wind are abiotic.",
        2,
    ),
    (
        "Which list is made of abiotic factors in a pond?",
        "Water temperature, sunlight, and dissolved oxygen",
        [
            "Fish, frogs, and algae",
            "Bacteria and water lilies",
            "Ducks and aquatic insects",
        ],
        "Abiotic factors are the nonliving conditions. Temperature, light, and dissolved gases shape which living things can survive in the pond.",
        2,
    ),
    (
        "What is carrying capacity?",
        "The largest population an environment can support over time",
        [
            "The speed of a migrating herd",
            "The age of the oldest tree",
            "The number of food chains on Earth",
        ],
        "Food, water, space, and shelter set a limit. A population may bounce around that carrying capacity as resources and numbers change.",
        2,
    ),
    (
        "If a population grows past its food supply, what is a likely result?",
        "The population declines toward carrying capacity",
        [
            "The habitat’s resources instantly double",
            "All predators disappear",
            "Births increase without any limit",
        ],
        "When resources run short, deaths rise or births fall. The population is then pushed back toward what the habitat can support.",
        3,
    ),
    (
        "Why can losing one well-connected predator reshape a whole shoreline community?",
        "That predator can control a grazer that would otherwise wipe out habitat",
        [
            "Predators manufacture sunlight for kelp",
            "Grazers produce oxygen for rocks",
            "Shoreline habitat cannot be changed",
        ],
        "A species with an outsized role is called a keystone. Remove sea otters, for example, and urchins may mow down the kelp forest that many others need.",
        3,
    ),
    (
        "Why can a more diverse ecosystem be more resilient after a disturbance?",
        "A greater variety of species can keep important roles filled",
        [
            "Diversity reduces the number of food sources",
            "Diversity removes decomposers",
            "Diversity stops energy from flowing",
        ],
        "If several species can do similar jobs, the loss of one is less likely to collapse the system. Biodiversity is a kind of backup for the community.",
        3,
    ),
    (
        "Which pair of organisms shows mutualism?",
        "Bees get nectar and flowers get pollinated",
        [
            "A tick feeds on a dog and harms it",
            "A lion hunts a zebra",
            "A fungus decomposes a fallen log",
        ],
        "Mutualism is a partnership that helps both sides. Pollination feeds the bee and lets the plant reproduce. A tick-dog pair is parasitism.",
        2,
    ),
    (
        "When you get hot, blood vessels in your skin widen and you sweat. These responses work together to…",
        "Keep your internal temperature in a safe range",
        [
            "Stop your cells from using energy",
            "Rewrite the DNA in your skin",
            "Block every form of heat transfer",
        ],
        "Sweating and extra blood flow near the skin dump heat so your core stays near 37°C. That internal balancing act is homeostasis.",
        2,
    ),
    (
        "A good scientific hypothesis should be what?",
        "A testable possible explanation",
        [
            "A guess you refuse to test",
            "A final law that cannot be questioned",
            "A list of lab equipment",
        ],
        "A hypothesis is an if-then idea you can check with evidence. If the data disagree, you revise the idea instead of hiding the results.",
        2,
    ),
    (
        "A student tests whether fertilizer amount changes plant height. The fertilizer amount is the…",
        "Independent variable",
        [
            "Dependent variable",
            "Control group",
            "Hypothesis itself",
        ],
        "The independent variable is the one factor you change on purpose. Here that is how much fertilizer each plant receives.",
        2,
    ),
    (
        "In that fertilizer test, plant height is the…",
        "Dependent variable — what you measure",
        [
            "Independent variable you change on purpose",
            "Control group that gets no treatment",
            "A constant you decide not to record",
        ],
        "The dependent variable is the outcome you measure to see the effect. Height depends on the fertilizer amount you chose.",
        2,
    ),
    (
        "What should you do with constants in a fair experiment?",
        "Keep them the same so the test is fair",
        [
            "Change them in every trial",
            "Ignore them after you start",
            "Treat them as the measured outcome",
        ],
        "Constants are the conditions you hold steady, such as pot size, light, and water. Then any difference is more likely due to the one factor you changed.",
        2,
    ),
    (
        "Why is a control group useful?",
        "It gives a comparison that did not get the treatment",
        [
            "It receives every possible treatment at once",
            "It replaces the need to measure anything",
            "It proves a hypothesis before you collect data",
        ],
        "The control plants show what happens without fertilizer. Comparing treatment plants with that baseline tells you whether the fertilizer mattered.",
        2,
    ),
    (
        "What does replication mean in a scientific investigation?",
        "Repeating a test to see if the results hold",
        [
            "Changing every variable at the same time",
            "Publishing a guess with no data",
            "Using a brand-new question for each trial",
        ],
        "One lucky trial can mislead you. Repeating the procedure, or having other scientists repeat it, checks whether the pattern is real.",
        2,
    ),
    (
        "In a fair test, how many independent variables should you change at a time?",
        "One",
        [
            "All of them",
            "None of them",
            "As many as you can invent",
        ],
        "If you change light, water, and fertilizer together, you cannot tell which one caused a taller plant. Change one factor and keep the rest constant.",
        2,
    ),
    (
        "What should a scientist do with data that do not support the hypothesis?",
        "Report them, because they still teach you something",
        [
            "Hide them so the hypothesis looks right",
            "Rewrite them to match the prediction",
            "Delete them from the notebook",
        ],
        "Unexpected results are still evidence. Honest reporting lets you revise the idea and helps other people avoid the same dead end.",
        2,
    ),
    (
        "The three domains of life commonly taught are which set?",
        "Bacteria, Archaea, and Eukarya",
        [
            "Plant, animal, and mineral",
            "Solid, liquid, and gas",
            "Mars, Venus, and Earth",
        ],
        "Modern classification starts with three domains. Bacteria and Archaea are prokaryotes; Eukarya includes plants, animals, fungi, and protists.",
        3,
    ),
    (
        "Organisms are placed in domain Eukarya because their cells…",
        "Have a nucleus",
        [
            "Lack any DNA",
            "Are all unicellular",
            "Cannot form tissues",
        ],
        "Eukaryotic cells keep their DNA inside a nucleus. Plants, animals, fungi, and protists share that feature even though they look very different.",
        3,
    ),
    (
        "Which list names the vertebrate groups often taught in middle school?",
        "Fish, amphibians, reptiles, birds, and mammals",
        [
            "Insects, spiders, and crabs",
            "Mosses, ferns, and conifers",
            "Bacteria, archaea, and viruses",
        ],
        "Vertebrates are animals with backbones. The five groups students meet first are fish, amphibians, reptiles, birds, and mammals.",
        2,
    ),
    (
        "How are birds and mammals alike?",
        "Both are vertebrates that are typically endothermic",
        [
            "Both lay jelly-coated eggs in water",
            "Both have scales and gills as adults",
            "Both lack a backbone",
        ],
        "Endothermic animals generate enough heat to keep a fairly steady body temperature. Birds and mammals do that; both also have backbones.",
        3,
    ),
    (
        "Which description fits amphibians?",
        "Many live part of life in water and part on land and have moist skin",
        [
            "They have dry scaly skin and lay leathery eggs on land",
            "They feed milk to their young",
            "They have feathers and hollow bones",
        ],
        "Frogs and salamanders often start as aquatic larvae and later live on land. Moist skin and jelly-coated eggs are typical amphibian traits.",
        2,
    ),
    (
        "Which features best identify a mammal?",
        "Hair or fur, and young that are usually fed milk",
        [
            "Feathers and a beak",
            "Gills used throughout adult life",
            "A three-part exoskeleton",
        ],
        "Mammals are vertebrates with hair and mammary glands. Birds have feathers; adult fish use gills; insects have exoskeletons.",
        2,
    ),
    (
        "What is the nervous system’s main job?",
        "Send electrical signals that help you sense, think, and react",
        [
            "Carry oxygen in the blood",
            "Break food into nutrients",
            "Make red blood cells",
        ],
        "The brain, spinal cord, and nerves use fast electrical impulses. That network gathers information and directs muscles and glands.",
        2,
    ),
    (
        "What is the circulatory system’s main job?",
        "Transport blood, oxygen, nutrients, and wastes",
        [
            "Exchange gases in the leaves of plants",
            "Digest protein in the stomach",
            "Send messages along nerves",
        ],
        "The heart pumps blood through vessels. Blood delivers oxygen and food to cells and carries away carbon dioxide and other wastes.",
        2,
    ),
    (
        "What is the respiratory system’s main job?",
        "Bring in oxygen and release carbon dioxide",
        [
            "Pump blood through arteries",
            "Absorb nutrients from food",
            "Support the body with bones",
        ],
        "Air flows to tiny sacs in the lungs called alveoli. Oxygen enters the blood there, and carbon dioxide leaves to be exhaled.",
        2,
    ),
    (
        "The digestive system breaks food down so that what can happen?",
        "Nutrients can be absorbed into the blood",
        [
            "Oxygen can enter the lungs",
            "Signals can reach the brain",
            "Bones can produce sound",
        ],
        "Chewing, acids, and enzymes take food apart. Small nutrient molecules then cross the small intestine wall into the bloodstream.",
        2,
    ),
    (
        "What does the skeletal system do?",
        "Supports the body, protects organs, and works with muscles to move",
        [
            "Carries messages from the brain",
            "Filters urine in the kidneys",
            "Exchanges gases in the alveoli",
        ],
        "Bones form a living frame. The skull and ribs protect soft organs, and joints plus muscles let you move.",
        2,
    ),
    (
        "What is a main job of the muscular system?",
        "Contract to move the body and also move blood and food inside you",
        [
            "Store urine",
            "Make thyroid hormones",
            "Trap sunlight to build sugar",
        ],
        "Skeletal muscles pull on bones. Cardiac muscle pumps blood, and smooth muscle pushes food along the digestive tract.",
        2,
    ),
]


def _norm(text: str) -> str:
    return " ".join("".join(c.lower() for c in text if c.isalnum() or c.isspace()).split())


def _g5_science_stems():
    path = __file__.replace("_g6_science_items.py", "_g5_stems.txt")
    try:
        raw = open(path, encoding="utf-8").read()
    except OSError:
        return []
    if "## science" not in raw:
        return []
    block = raw.split("## science", 1)[1]
    if "## " in block:
        block = block.split("## ", 1)[0]
    return [_norm(line) for line in block.splitlines() if line.strip()]


if __name__ == "__main__":
    import re
    import sys

    lame = re.compile(r"\b(only|always|never|forever)\b", re.I)
    junk = {
        "gravity",
        "the sun",
        "metal",
        "helium",
        "helium balloons",
        "they create sunlight",
        "they create new sunlight",
        "they create sunlight.",
    }
    banned = [
        "newtons 3rd law",
        "newton s 3rd law",
        "osmosis is mainly",
        "mitosis is the process",
        "the sun is a star because",
        "an unbalanced force",
        "homeostasis means",
        "a keystone species",
        "what season is usually the coldest",
    ]
    errors = []
    if len(ITEMS) != 150:
        errors.append(f"expected 150 items, got {len(ITEMS)}")

    seen_q = []
    seen_norm = []
    g5 = _g5_science_stems()
    g5_set = set(g5)

    for i, row in enumerate(ITEMS, 1):
        if not isinstance(row, tuple) or len(row) != 5:
            errors.append(f"#{i}: not a 5-tuple")
            continue
        q, correct, wrongs, fact, diff = row
        tag = f"#{i} {q!r}"
        if not isinstance(q, str) or not q.strip():
            errors.append(f"{tag}: empty question")
        if not isinstance(correct, str) or not correct.strip():
            errors.append(f"{tag}: empty correct")
        if not isinstance(wrongs, list) or len(wrongs) != 3:
            errors.append(f"{tag}: need exactly 3 wrongs")
        elif any(not isinstance(w, str) or not w.strip() for w in wrongs):
            errors.append(f"{tag}: blank wrong option")
        if isinstance(wrongs, list) and correct in wrongs:
            errors.append(f"{tag}: correct also listed as wrong")
        opts = [correct, *(wrongs if isinstance(wrongs, list) else [])]
        if len(opts) == 4 and len({_norm(o) for o in opts}) != 4:
            errors.append(f"{tag}: duplicate options")
        if not isinstance(fact, str):
            errors.append(f"{tag}: fact is not a string")
        else:
            n = len(fact)
            if n < 80 or n > 220:
                errors.append(f"{tag}: fact length {n} not in 80-220")
        if diff not in (2, 3):
            errors.append(f"{tag}: difficulty {diff!r} not 2 or 3")
        blob = " ".join(
            [q, correct, fact] + (wrongs if isinstance(wrongs, list) else [])
        )
        if lame.search(blob):
            errors.append(f"{tag}: contains only/always/never/forever")
        for o in opts:
            if _norm(o) in junk or o.strip().lower() in junk:
                errors.append(f"{tag}: junk leftover option {o!r}")
        nq = _norm(q)
        for stem in banned:
            if nq.startswith(stem) or stem in nq[:40]:
                errors.append(f"{tag}: clones banned G6 stem {stem!r}")
        if nq in g5_set:
            errors.append(f"{tag}: copies a G5 science stem")
        for stem in g5:
            if stem and (nq == stem or nq.startswith(stem + " ") or stem.startswith(nq)):
                errors.append(f"{tag}: too close to G5 stem {stem!r}")
                break
        if nq in seen_norm:
            errors.append(f"{tag}: duplicate question")
        seen_q.append(q)
        seen_norm.append(nq)

    if errors:
        print(f"FAIL: {len(errors)} problem(s)")
        for e in errors[:40]:
            print(" -", e)
        if len(errors) > 40:
            print(f" ... and {len(errors) - 40} more")
        sys.exit(1)

    d2 = sum(1 for *_, d in ITEMS if d == 2)
    print(f"OK: {len(ITEMS)} items passed self-check ({d2} diff-2, {len(ITEMS) - d2} diff-3)")

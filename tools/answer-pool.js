// Answer pool for Core Sample.
//
// Each prompt lists the answers people might give, separated by ";".
// An answer is "Display name|other spelling|other spelling:weight".
// The weight is a guess at how often a random person would say it. Bigger means
// more common. Only the ratios matter. Plurals and small typos are handled by the
// game, so "Crab" also accepts "crabs".
//
// Nothing here is shown to players directly. Run `node tools/simulate.js` to
// simulate a crowd answering every prompt. That sorts the answers into rarity
// tiers and writes questions.js. The single least-picked answer in each prompt
// becomes its one Diamond.
//
// A few weights lean on real surveys (pizza toppings: Pizza Today operator
// survey 2025 and Instacart 2025; ice cream: IDFA 2026 and Instacart 2025;
// breakfast: Mintel 2025). The rest are estimates.

module.exports = [
  { q: "Name a suit", a: `
    Swimsuit|bathing suit|swim suit|swimming suit:20; Spades:18; Hearts:16; Diamonds:15; Clubs:15;
    Wetsuit|wet suit:9; Spacesuit|space suit|astronaut suit:8; Lawsuit|law suit:7;
    Tracksuit|track suit|sweatsuit|sweat suit:6; Jumpsuit|jump suit:5; Business suit|work suit|dress suit:4;
    Tuxedo|tux:4; Pantsuit|pant suit:3; Snowsuit|snow suit:2.5; Hazmat suit|hazmat:2; Zoot suit:1.5;
    Diving suit|scuba suit:1.5; Iron Man suit:1.2; Three piece suit|three piece:1; Suit of armor|armor:1;
    Bodysuit|body suit:0.6; Leisure suit:0.6; Flight suit|pilot suit:0.6; Sailor suit:0.5;
    Power suit:0.4; Monkey suit:0.4; Union suit|long johns:0.3; Penguin suit:0.3; Mascot suit|fursuit:0.3;
    Ghillie suit:0.3; Dry suit|drysuit:0.3; Catsuit:0.3; Strong suit:0.2; Pressure suit|g suit:0.15;
    Bunny suit|clean room suit:0.15; Birthday suit:0.05` },

  { q: "Name something you'd see at the beach", a: `
    Sand:30; Ocean|sea|water:22; Seashells|shells|sea shell:16; Waves:14; Umbrella|beach umbrella|parasol:12;
    Seagulls|gulls:10; Towel|beach towel:9; Sun|sunshine:9; Crabs:8; Lifeguard|lifeguard stand|lifeguard tower:7;
    Sandcastle|sand castle:7; Sunscreen|sunblock|suntan lotion|lotion:6; Surfboard|surf board:5; Surfers:4;
    Boats:4; Bikini:4; Swimsuit|bathing suit:3; Beach ball:3; Starfish|sea star:3; Seaweed|kelp:3;
    Palm trees:3; People|tourists|crowds:3; Jellyfish:2.5; Beach chair|chairs|lawn chair:2.5; Bucket|pail:2;
    Dolphins:2; Fish:2; Sunglasses|shades:2; Shovel|spade:1.5; Rocks:1.5; Volleyball|volleyball net:1.5;
    Boardwalk:1.5; Sharks:1.5; Pier:1.2; Flip flops|sandals:1.2; Lighthouse:1; Cooler:1; Kites:1; Kids|children:1;
    Dogs:0.8; Ice cream|ice cream truck:0.8; Sunset:0.8; Sand dollars:0.6; Sunburn:0.6; Driftwood:0.5;
    Sea turtles|turtles:0.5; Jet skis|jetski:0.5; Footprints:0.4; Coconuts:0.4; Hermit crabs:0.4;
    Seals|sea lions:0.4; Tide pools:0.3; Tan lines:0.3; Snorkel:0.3; Pelicans:0.3; Trash|litter:0.3;
    Metal detector:0.25; Sea glass:0.2; Sandpipers:0.15; Horizon:0.15; Message in a bottle:0.05` },

  { q: "Name something you put on pizza", a: `
    Pepperoni:45; Cheese|extra cheese:22; Sausage|italian sausage:20; Mushrooms:18; Pineapple:10;
    Onions:9; Peppers|green peppers|bell peppers:9; Bacon:8; Olives|black olives|green olives:8;
    Ham|canadian bacon:6; Sauce|tomato sauce|pizza sauce|marinara:5; Chicken|buffalo chicken:4;
    Tomatoes:4; Jalapenos:4; Anchovies:4; Mozzarella:3; Spinach:3; Basil:2; Garlic:2;
    Ground beef|beef|hamburger:2; Meatballs:1.5; Banana peppers:1.2; Parmesan|parmesan cheese:1; Ranch:1;
    Salami:0.8; Hot honey:0.7; Artichokes|artichoke hearts:0.6; BBQ sauce|barbecue sauce:0.6;
    Red pepper flakes|chili flakes|crushed red pepper:0.6; Feta:0.5; Broccoli:0.5; Prosciutto:0.5;
    Oregano:0.5; Ricotta:0.4; Pesto:0.4; Eggs:0.3; Corn:0.3; Shrimp:0.3; Arugula:0.3;
    Sun dried tomatoes:0.3; Goat cheese:0.3; Potatoes:0.2; Mac and cheese:0.15; Figs:0.15; Pickles:0.05` },

  { q: "Name something you wear on your head", a: `
    Hat:35; Baseball cap|cap|ball cap:18; Helmet|bike helmet|football helmet:12; Beanie|toque|knit hat|winter hat:10;
    Crown:7; Headband:6; Bandana|bandanna:4; Wig:4; Headphones:3; Hood|hoodie:3; Cowboy hat:3; Earmuffs:2;
    Tiara:2; Visor|sun visor:2; Top hat:2; Sunglasses:2; Scarf|headscarf:1.5; Hijab:1.5; Turban:1.2; Beret:1.2;
    Durag|du rag|do rag:1.2; Bow|hair bow|ribbon:1.2; Hard hat:1.2; Fedora:1; Hair clip|barrette:0.8;
    Sombrero:0.8; Bonnet:0.8; Bucket hat:0.8; Party hat:0.6; Veil:0.6; Ski mask|balaclava:0.6; Hairnet|hair net:0.5;
    Yarmulke|kippah:0.5; Shower cap:0.5; Headlamp|head lamp:0.4; Goggles:0.4; Swim cap:0.4;
    Graduation cap|mortarboard:0.4; Halo:0.3; Flower crown:0.3; Tinfoil hat|foil hat:0.2;
    Antlers|reindeer antlers:0.15; Lampshade:0.05` },

  { q: "Name an ice cream flavor", a: `
    Chocolate:30; Vanilla:30; Strawberry:18; Mint chocolate chip|mint chip|mint:14; Cookies and cream|cookies n cream|oreo:12;
    Cookie dough|chocolate chip cookie dough:9; Butter pecan:7; Rocky road:6; Neapolitan:4; Chocolate chip:4;
    Coffee:3; Pistachio:3; Birthday cake|cake batter:3; Salted caramel|caramel:3; Moose tracks:2; Cotton candy:2;
    Rainbow sherbet|sherbet:2; Peanut butter|peanut butter cup:2; Cherry|black cherry|cherry garcia:1.5;
    French vanilla:1.5; Mango:1; Bubblegum|bubble gum:1; Coconut:0.8; Matcha|green tea:0.8; Banana:0.6; Peach:0.6;
    Peppermint:0.6; Pumpkin:0.5; Butterscotch:0.4; Ube:0.4; Lemon:0.4; Raspberry:0.4; Brownie batter|brownie:0.4;
    Cheesecake|strawberry cheesecake:0.4; Rum raisin:0.3; Black walnut:0.3; Cinnamon:0.3; Maple walnut|maple:0.3;
    Chunky monkey:0.3; Dulce de leche:0.3; Sweet cream:0.3; Tutti frutti:0.2; Spumoni:0.2; Lavender:0.2;
    Marshmallow:0.2; Superman:0.15; Phish food:0.15; Black sesame:0.15; Garlic:0.05` },

  { q: "Name something you eat for breakfast", a: `
    Eggs|scrambled eggs|fried eggs:30;
    Cereal|cheerios|frosted flakes|lucky charms|froot loops|fruit loops|cinnamon toast crunch|corn flakes|raisin bran|rice krispies:28;
    Pancakes:18; Bacon:15; Waffles:12; Toast:10; Oatmeal|oats|porridge:8; French toast:6; Sausage:6; Bagel:6;
    Yogurt|yoghurt|greek yogurt:5; Fruit:3; Banana:3; Hash browns|hashbrowns:3; Omelet|omelette:3; Donuts|doughnuts:3;
    Muffin:2.5; Biscuits|biscuits and gravy:2.5; Grits:2; Breakfast burrito:2; Pop Tarts|poptart:2; Coffee:2;
    Granola:1.5; Croissant:1.5; Avocado toast:1.5; Orange juice|oj:1.5; Smoothie:1; Cinnamon rolls|cinnamon buns:1;
    Breakfast sandwich|egg mcmuffin|mcmuffin:1; Cold pizza|leftover pizza|pizza:0.8; Ham:0.6; Crepes:0.6;
    Eggs Benedict:0.5; Chicken and waffles:0.4; Corned beef hash|hash:0.4; Quiche:0.3; Toaster strudel:0.3;
    Scones:0.3; Danish:0.3; Steak and eggs|steak:0.3; Congee:0.2; Chilaquiles:0.2; Shakshuka:0.05` },

  { q: "Name something people are afraid of", a: `
    Spiders:25; Snakes:18; Heights:16; Clowns:10; Dark|darkness:10; Death|dying:8; Sharks:5; Ghosts:5;
    Public speaking:5; Needles|shots:5; Flying|planes:4; Bugs|insects:3; Small spaces|enclosed spaces|claustrophobia:2.5;
    Water|drowning|deep water:2.5; Rats|mice:2.5; Dogs:2; Failure:2; Thunder|lightning|storms:2; Dentist:2;
    Bees|wasps:2; Being alone|loneliness:1.5; Monsters:1.5; Ocean:1.5; Cockroaches|roaches:1.5; Fire:1; Crowds:1;
    Rejection:0.8; Doctors:0.6; Commitment:0.6; Zombies:0.6; Dolls|creepy dolls:0.6; Germs:0.6; Aliens:0.4;
    Exams|tests:0.4; Taxes|irs:0.3; Holes|trypophobia:0.3; Their mom|mom:0.3; Change:0.3; Birds:0.3;
    Elevators:0.3; Bridges:0.2; Long words:0.05` },

  { q: "Name an animal you'd find on a farm", a: `
    Cow|cattle:30; Pig|hog:22; Chicken|hen:22; Horse:18; Sheep|lamb:15; Goat:12; Duck:6; Rooster:5; Turkey:4;
    Donkey:4; Bull:3; Goose|geese:2.5; Llama:2; Dog|sheepdog:2; Mule:1.5; Alpaca:1.5; Cat|barn cat:1.5;
    Rabbit|bunny:1.5; Pony:1.5; Ox|oxen:0.8; Calf:0.6; Piglet:0.6; Bees:0.6; Mouse|mice:0.4; Buffalo|bison:0.4;
    Emu:0.3; Ostrich:0.3; Rat:0.2; Peacock:0.2; Quail:0.2; Guinea fowl:0.15; Yak:0.15; Barn owl:0.05` },

  { q: "Name something you find in a kitchen", a: `
    Fridge|refrigerator:25; Stove|range:18; Oven:16; Microwave:14; Sink:12; Knife|knives:8; Plates|dishes:6;
    Pan|frying pan|skillet:6; Toaster:6; Pot:5; Spoon:5; Fork:5; Dishwasher:5; Food:4; Spatula:3; Blender:3;
    Cabinets|cupboards:3; Cups|mugs|glasses:3; Coffee maker|coffee pot|keurig:2.5; Table|kitchen table:2; Bowls:2;
    Air fryer:2; Cutting board:1.5; Kettle|tea kettle:1.5; Trash can|garbage can|trash:1.5; Paper towels:1.5;
    Salt|salt and pepper:1; Whisk:1; Mixer|stand mixer|kitchenaid:1; Can opener:0.8; Oven mitts|pot holders:0.8;
    Sponge:0.8; Toaster oven:0.6; Spices:0.6; Colander|strainer:0.6; Crock pot|slow cooker|instant pot:0.6;
    Dish soap:0.5; Apron:0.5; Rolling pin:0.5; Cookbook|recipes:0.4; Ladle:0.4; Tongs:0.4; Grater|cheese grater:0.4;
    Measuring cups:0.4; Peeler|vegetable peeler:0.3; Junk drawer:0.3; Garbage disposal:0.3; Timer:0.2;
    Fire extinguisher:0.2; Lazy Susan:0.05` },

  { q: "Name something that's yellow", a: `
    Banana:25; Sun:22; Lemon:15; School bus|bus:10; Sunflower:6; Taxi|cab:5; Corn:5; Cheese:4;
    Duck|rubber duck|duckie:4; Mustard:4; Pencil:3; Egg yolk|yolk:3; Butter:3; SpongeBob:3; Pineapple:2; Minions:2;
    Pikachu:2; Chick|baby chick:2; Bee|bumblebee:2; Big Bird:1.5; Highlighter:1.5; Traffic light|yellow light|stoplight:1.5;
    Tennis ball:1.5; Gold:1.5; Dandelion:1.5; Smiley face|emoji:1.5; The Simpsons|simpsons|bart|homer:1.2;
    Canary:1; Caution sign|yield sign:1; Daffodil:1; Sticky note|post it:1; Lemonade:0.8; Tweety|tweety bird:0.6;
    Pee|urine:0.6; Pac-Man|pacman:0.6; Popcorn:0.5; Squash|yellow squash:0.4; Raincoat:0.4; Caution tape:0.4;
    Star:0.4; Bell pepper|yellow pepper:0.3; Hard hat:0.3; Twinkies:0.3; Mac and cheese:0.3;
    Yellowjacket|yellow jacket:0.3; Butterfly:0.2; Goldfinch:0.15; Saffron:0.05` },

  { q: "Name a sport played with a ball", a: `
    Basketball:25; Football:25; Soccer:22; Baseball:20; Tennis:10; Volleyball|beach volleyball:9; Golf:7; Softball:5;
    Bowling:4; Pickleball:4; Kickball:3; Dodgeball:3; Rugby:3; Ping pong|table tennis:3; Lacrosse:2.5; Cricket:2;
    Billiards|pool|snooker:1.5; Handball:1; Racquetball:1; Water polo:1; Field hockey:0.8; Polo:0.6; Squash:0.6;
    Bocce|bocce ball:0.6; Four square:0.6; Wiffle ball|whiffle ball:0.6; Spikeball|roundnet:0.6; Croquet:0.5;
    Tetherball:0.4; Mini golf|putt putt:0.4; Netball:0.3; Skee ball|skeeball:0.3; Paintball:0.3; Hacky sack|footbag:0.3;
    Australian rules football|aussie rules|afl:0.2; Quidditch:0.2; Jai alai:0.15; Gaelic football:0.15; Sepak takraw:0.05` },

  { q: "Name something in a bathroom", a: `
    Toilet:30; Sink:15; Shower:14; Bathtub|tub|bath:12; Toilet paper|tp:12; Toothbrush:8; Mirror:8; Towel:7; Soap:7;
    Toothpaste:5; Shampoo:4; Plunger:3; Medicine cabinet:1.5; Hair dryer|blow dryer:1.5; Razor:1.5; Scale|bathroom scale:1.5;
    Shower curtain:1.5; Comb|brush|hairbrush:1.5; Trash can|wastebasket:1; Rug|bath mat:1; Lotion:0.8; Deodorant:0.8;
    Floss|dental floss:0.6; Q-tips|qtips|cotton swabs:0.6; Mouthwash:0.6; Conditioner:0.6; Toilet brush:0.6;
    Air freshener|febreze|candle:0.6; Makeup:0.6; Body wash:0.5; Rubber duck:0.4; Loofah:0.4; Magazines|phone:0.3;
    Bidet:0.3; Fan|exhaust fan:0.3; Tweezers:0.3; Nail clippers:0.3; Cologne|perfume:0.3; Bath bombs:0.2; Mold:0.2;
    Hair gel|gel:0.2; Tile:0.2; Pumice stone|pumice:0.05` },

  { q: "Name something you bring camping", a: `
    Tent:35; Sleeping bag:20; Flashlight|torch:10; Marshmallows|smores:9; Food:6; Water:6; Bug spray|insect repellent|bug repellent:5;
    Lantern:4; Firewood|wood:4; Matches:4; Cooler:4; Hot dogs:3; Lighter:2; Chairs|camping chairs:2; Pillow:2; Blanket:2;
    Backpack:2; Knife|pocket knife:2; First aid kit:2; Camp stove|stove:1.5; Hatchet|axe|ax:1.2; Map:1; Compass:1;
    Sunscreen:1; Air mattress:1; Clothes:1; Fishing pole|fishing rod:1; Rope:0.8; Tarp:0.8; Beer:0.8; Toilet paper:0.8;
    Graham crackers:0.6; Hammock:0.6; Guitar:0.5; Playing cards|cards:0.4; Phone charger|power bank:0.4; Bear spray:0.4;
    Pots and pans:0.4; Rain jacket|poncho:0.4; Coffee:0.4; Friends|family:0.4; Dog:0.3; Binoculars:0.3; Duct tape:0.3;
    Whistle:0.2; Water filter:0.2; Camera:0.2; Hand sanitizer:0.2; Ghost stories:0.15; Banjo:0.05` },

  { q: "Name a job where you wear a uniform", a: `
    Police officer|cop|police|policeman:25; Firefighter|fireman:20; Nurse:14; Soldier|military|army:12; Doctor:8;
    Mail carrier|mailman|postal worker|postman:8; Chef|cook:5; Pilot:5; Flight attendant|stewardess:4;
    Fast food worker|mcdonalds worker:3; Waiter|waitress|server:3; Security guard:3; Sailor|navy:2; Referee|umpire:2;
    Athlete|football player|baseball player:2; Delivery driver|ups driver|fedex:2; Paramedic|emt:2; Janitor|custodian:1.5;
    Mechanic:1.5; Garbage collector|trash man|garbage man|sanitation worker:1.5; Cashier:1.5; Dentist:1; Marine:1;
    Bus driver:1; Construction worker:1; Prison guard|correctional officer:0.8; Astronaut:0.8; Train conductor|conductor:0.6;
    Park ranger:0.6; Barista:0.6; Lifeguard:0.5; Surgeon:0.5; Zookeeper:0.4; Scientist|lab tech:0.4; Crossing guard:0.4;
    Mascot:0.3; Bellhop:0.3; Judge:0.3; Pharmacist:0.3; Vet|vet tech:0.3; Priest:0.3; Butler|maid:0.3; Nun:0.2;
    Jockey:0.15; Beefeater|queens guard|kings guard:0.05` },

  { q: "Name something with wheels", a: `
    Car:35; Bike|bicycle:18; Truck:12; Bus:8; Skateboard:8; Motorcycle:6; Train:4; Scooter:4;
    Roller skates|rollerblades|skates:4; Wagon:3; Wheelchair:3; Stroller:3; Shopping cart|cart:3; Tractor:2;
    Airplane|plane:2; Van:1.5; Wheelbarrow:1.5; Suitcase|luggage:1.5; Tricycle|trike:1.5; Office chair|chair:1;
    Golf cart:1; Go kart|gokart:1; Lawn mower:1; Unicycle:1; Semi|18 wheeler|big rig:1; RV|camper:0.6; Fire truck:0.6;
    Ambulance:0.5; Hand truck|dolly:0.4; Hoverboard:0.4; Trailer:0.4; Segway:0.3; Forklift:0.3; Monster truck:0.3;
    Toy car|hot wheels:0.3; Roller coaster|rollercoaster:0.2; Ferris wheel:0.2; Pizza cutter:0.15; Cannon:0.15;
    Chariot:0.15; Rickshaw:0.15; Penny farthing:0.05` },

  { q: "Name a holiday", a: `
    Christmas|xmas|christmas day:35; Halloween:18; Thanksgiving|turkey day:18; Easter:10; Fourth of July|independence day|july 4th|4th of july:10;
    Valentine's Day|valentines:8; New Year's|new years eve|new years day|new year:7; Hanukkah|chanukah|hanukah:4;
    St. Patrick's Day|saint patricks day|st paddys day:3; Memorial Day:2.5; Labor Day:2.5; Mother's Day:2;
    Kwanzaa:1.5; MLK Day|martin luther king day|martin luther king jr day:1.5; Presidents' Day:1.2; Cinco de Mayo:1.2;
    Lunar New Year|chinese new year:1.2; Father's Day:1; Veterans Day:1; Diwali:1; Juneteenth:1; Eid|eid al fitr|eid al adha:0.8;
    April Fools' Day|april fools:0.8; Ramadan:0.6; Groundhog Day:0.6; Columbus Day|indigenous peoples day:0.6;
    Passover:0.6; Mardi Gras:0.6; Earth Day:0.5; Day of the Dead|dia de los muertos:0.5; Rosh Hashanah:0.3;
    Yom Kippur:0.3; Boxing Day:0.3; Black Friday:0.3; Birthday:0.3; Pi Day:0.2; Arbor Day:0.2; Festivus:0.15;
    Flag Day:0.15; Leap Day:0.15; Talk Like a Pirate Day:0.05` },

  { q: "Name something that's cold", a: `
    Ice|ice cube|ice cubes:30; Snow:20; Ice cream:14; Winter:10; Refrigerator|fridge:6; Freezer:6; North Pole|arctic:4;
    Antarctica|south pole:3; Popsicle:3; Water|cold water:3; Alaska:2; Snowman:2; Iceberg|glacier:2; Penguins:1.5;
    Air conditioner|ac|air conditioning:1.5; Polar bear:1; Beer|cold beer:1; Soda|pop:1; Wind:1; Slushie|slurpee|icee:0.8;
    Space|outer space:0.6; Ice pack:0.5; Milk:0.5; Feet|cold feet:0.5; Canada:0.5; Snow cone:0.4; Hail:0.4; Frost:0.4;
    My ex|ex|ex wife:0.4; Hands:0.3; Ice rink:0.3; Cold shoulder|shoulder:0.3; Heart|cold heart:0.3; Metal:0.3;
    Pluto:0.3; Siberia:0.3; Mountains:0.3; Iced tea|ice tea:0.3; Liquid nitrogen:0.3; Dry ice:0.3; Morgue:0.2;
    Gazpacho:0.05` },

  { q: "Name something you'd see at a birthday party", a: `
    Cake|birthday cake:30; Balloons:22; Presents|gifts:18; Candles:12; Ice cream:7; Party hats|hats:5; Kids:3; Friends:3;
    Pinata:3; Games:2; Clowns:2; Streamers:2; Decorations:2; Cupcakes:2; Bounce house|moon bounce|bouncy castle:2; Pizza:2;
    Music:1.5; Goody bags|party favors|favors:1.5; Cards|birthday card:1.5; Confetti:1.5; Singing|happy birthday:1.5;
    Banner|birthday banner:1; Family:1; Magician:0.8; Noisemakers|party blowers|blowers:0.8; Pin the tail on the donkey:0.5;
    Wrapping paper:0.5; Candy:0.5; Face painting:0.4; Soda|punch:0.4; Paper plates|plates:0.3; Juice boxes:0.3; Chips:0.3;
    Crying kids|crying|tantrum:0.3; Photos|camera:0.3; Musical chairs:0.3; Pony:0.3; Chuck E. Cheese:0.3; DJ:0.2;
    Sparklers:0.2; Ball pit:0.2; Hot dogs:0.2; Mariachi band|mariachi:0.05` },

  { q: "Name something you put in a sandwich", a: `
    Cheese:20; Ham:15; Turkey:15; Lettuce:12; Tomato:12; Mayo|mayonnaise:12; Peanut butter:10; Jelly|jam:8; Bacon:7;
    Mustard:6; Pickles:5; Onions:4; Roast beef:4; Bologna|baloney:3; Chicken:3; Tuna:3; Salami:2; Egg|egg salad:2;
    Avocado:2; Pastrami:1.2; Ketchup:1; Corned beef:0.8; Peppers|banana peppers:0.8; Hummus:0.6; Spinach:0.6;
    Cucumber:0.6; Pepperoni:0.6; Butter:0.5; Ranch:0.5; Sprouts:0.4; Chips:0.4; Meatballs:0.4; Sauerkraut:0.4;
    Coleslaw|slaw:0.3; Jalapenos:0.3; Oil and vinegar:0.3; Fluff|marshmallow fluff:0.3; Nutella:0.3; Bananas:0.3;
    Pesto:0.2; Mortadella:0.2; Honey:0.2; Fries|french fries:0.15; Love:0.15; Sardines:0.05` },

  { q: "Name a pet", a: `
    Dog|puppy|doggy:35; Cat|kitten|kitty:30; Fish|goldfish:14; Hamster:10; Rabbit|bunny:8; Bird:6; Turtle|tortoise:6; Guinea pig:5;
    Snake:4; Parrot|parakeet|budgie|cockatiel:4; Lizard|gecko|bearded dragon|iguana:4; Ferret:2; Mouse|mice:1.5; Rat:1.5;
    Gerbil:1.5; Horse|pony:1.5; Frog:1; Hermit crab:1; Chinchilla:0.8; Hedgehog:0.8; Pig|potbellied pig:0.6;
    Spider|tarantula:0.6; Chicken:0.5; Axolotl:0.5; Pet rock|rock:0.4; Goat:0.3; Monkey:0.3; Sugar glider:0.3;
    Canary:0.3; Ant farm|ants:0.2; Snail:0.2; Scorpion:0.15; Sea monkeys:0.05` },

  { q: "Name something that flies", a: `
    Bird:30; Airplane|plane|jet:28; Helicopter:10; Kite:6; Butterfly:5; Bat:4; Fly|flies:4; Drone:4;
    Balloon|hot air balloon:4; Bee:3; Superman:3; Rocket:3; Eagle:3; Mosquito:1.5; Dragon:1.5; Time:1.5; Frisbee:1;
    Blimp:1; Paper airplane:1; Dragonfly:1; Owl:0.8; Bug|insect:0.8; Spaceship:0.8; Pigeon:0.6; Ladybug:0.5;
    Angel:0.5; UFO:0.5; Peter Pan:0.4; Fairy|tinker bell:0.4; Seagull:0.4; Hawk:0.4; Witch|broom:0.4; Santa|reindeer:0.4;
    Parrot:0.3; Glider|hang glider:0.3; Jet pack|jetpack:0.3; Pterodactyl:0.3; Parachute:0.3; Dumbo:0.2;
    Flying squirrel:0.15; Flying fish:0.15; Mary Poppins:0.15; Magic carpet|flying carpet:0.05` },

  { q: "Name something you'd find in a school backpack", a: `
    Books|textbook:25; Pencil:15; Notebook:12; Pen:8; Laptop|computer|chromebook:8; Lunch|lunchbox|lunch box:8;
    Folder|binder:6; Water bottle|water:6; Snacks:5; Calculator:3; Paper:3; Homework:3; Eraser:2; Phone:2; Charger:2;
    Headphones|earbuds|airpods:2; Crayons:1.5; Markers:1; Highlighter:1; Ruler:1; Gum:1; Keys:1; Jacket|sweatshirt|hoodie:1;
    Pencil case|pencil pouch:0.8; Wallet:0.6; Glue stick|glue:0.6; Gym clothes:0.6; Planner|agenda:0.6; Tablet|ipad:0.6;
    Scissors:0.5; Hand sanitizer:0.4; Lip balm|chapstick:0.4; Tissues:0.3; Deodorant:0.3; Permission slip:0.3;
    Crumbs|trash:0.3; Umbrella:0.3; Sharpener|pencil sharpener:0.3; Sunglasses:0.2; Report card:0.2;
    Old banana|rotten banana:0.15; Flash drive|usb:0.15; Protractor:0.05` },

  { q: "Name a fast food chain", a: `
    McDonald's:35; Burger King:15; Wendy's:12; Taco Bell:12; Chick-fil-A|chick fil a|chickfila:12; KFC|kentucky fried chicken:8;
    Subway:8; Popeyes:5; Arby's:4; Sonic:4; Pizza Hut:4; In-N-Out|in n out:4; Chipotle:4; Five Guys:3; Domino's:3;
    Jack in the Box:3; Dairy Queen|dq:3; Panda Express:3; Carl's Jr|hardees:2; White Castle:2; Whataburger:2;
    Raising Cane's|canes:2; Shake Shack:1.5; Little Caesars:1.5; Dunkin|dunkin donuts:1.5; Culver's:1; Wingstop:1;
    Panera|panera bread:1; Starbucks:1; Del Taco:0.6; Checkers|rallys:0.6; Zaxby's:0.6; Jimmy John's:0.6;
    Jersey Mike's:0.6; Bojangles:0.5; Long John Silver's:0.4; Steak n Shake:0.4; Roy Rogers:0.4; Church's Chicken|churchs:0.3;
    El Pollo Loco:0.3; Qdoba:0.3; A&W:0.3; Krystal:0.2; Sbarro:0.2; Taco John's:0.15; Wienerschnitzel:0.05` },

  { q: "Name a color", a: `
    Blue:30; Red:28; Green:20; Purple:14; Yellow:14; Orange:10; Pink:10; Black:8; White:6; Brown:4; Gray|grey:3; Teal:2;
    Turquoise:1.5; Magenta:1.5; Maroon:1.5; Gold:1.5; Silver:1.2; Navy|navy blue:1.2; Indigo:1.2; Violet:1; Beige|tan:1;
    Cyan:0.8; Lavender:0.8; Lime|lime green:0.6; Burgundy:0.6; Aqua:0.6; Coral:0.5; Peach:0.4; Mint|mint green:0.4;
    Crimson:0.4; Fuchsia:0.4; Olive:0.3; Scarlet:0.3; Periwinkle:0.3; Mauve:0.3; Chartreuse:0.3; Ivory|cream:0.3;
    Sky blue:0.3; Hot pink:0.3; Salmon:0.2; Khaki:0.2; Rose:0.2; Amber:0.2; Cerulean:0.2; Vermilion:0.15; Ochre:0.15;
    Taupe:0.15; Burnt sienna:0.15; Puce:0.15; Eigengrau:0.05` },

  { q: "Name something that's round", a: `
    Ball|soccer ball|bowling ball|beach ball|golf ball:30; Circle:10; Wheel|tire:10; Earth|world|globe|planet:10; Sun:8; Moon:8;
    Pizza:6; Orange:5; Coin|penny|quarter:5; Plate:4; Clock:4; Ring:4; Donut|doughnut:4; Basketball:3; Bagel:2; Cookie:2;
    Bubble:2; Button:2; Eye|eyeball:1.5; Head:1; Hula hoop:1; Frisbee:1; Apple:1; CD|disc:1; Pancake:1; Marble:1; Pie:1;
    Hamburger|burger:0.6; Zero|letter o:0.6; Grape:0.5; Tomato:0.5; Lollipop:0.4; Cherry:0.4; Belly|stomach:0.4; Pearl:0.4;
    Steering wheel:0.4; Bowl:0.4; Doorknob:0.4; Manhole cover:0.3; Polka dots:0.3; Tortilla:0.3; Cheerios:0.3; Peas:0.3;
    Pupil:0.2; Drum:0.2; Life preserver|lifesaver:0.2; Wreath:0.15; Tambourine:0.05` },

  { q: "Name a body part above the neck", a: `
    Eyes:25; Nose:25; Mouth:18; Ears:18; Hair:12; Lips:6; Teeth:6; Chin:5; Forehead:5; Cheeks:5; Eyebrows:5; Tongue:4;
    Head:3; Brain:3; Eyelashes:3; Face:2; Skull:2; Jaw:2; Eyelids:1; Gums:1; Nostrils:1; Temples:1; Scalp:1; Earlobe:1;
    Beard|mustache|facial hair:1; Pupils|iris:0.6; Dimples:0.4; Tonsils:0.4; Cheekbones:0.4; Sinuses:0.3; Cornea|retina:0.3;
    Uvula:0.3; Eardrum:0.3; Wisdom teeth:0.3; Molars:0.2; Taste buds:0.2; Freckles:0.2; Jawline:0.2; Septum:0.2;
    Adenoids:0.15; Philtrum:0.05` },

  { q: "Name something you plant in a garden", a: `
    Tomatoes:25; Flowers:18; Carrots:12; Roses:10; Lettuce:8; Potatoes:6; Cucumbers:6; Peppers:6; Corn:6; Seeds:5;
    Sunflowers:5; Beans|green beans:4; Strawberries:4; Tulips:4; Peas:3; Zucchini:3; Onions:3; Pumpkins:3; Squash:2;
    Basil:2; Daisies:2; Trees:2; Herbs:1.5; Garlic:1.5; Spinach:1.5; Radishes:1.5; Watermelon:1.5; Marigolds:1.2;
    Broccoli:1; Kale:1; Mint:1; Lilies:1; Daffodils:1; Cabbage:0.8; Grass:0.6; Beets:0.6; Eggplant:0.6; Lavender:0.6;
    Hostas:0.5; Bulbs:0.5; Petunias:0.5; Hydrangeas:0.5; Celery:0.4; Rosemary:0.4; Okra:0.4; Asparagus:0.4;
    Blueberries:0.4; Shrubs|bushes:0.4; Sweet potatoes:0.3; Garden gnome|gnome:0.3; Cilantro:0.3; Parsley:0.3;
    Peonies:0.3; Dahlias:0.3; Rhubarb:0.3; Venus flytrap:0.05` },

  { q: "Name something with stripes", a: `
    Zebra:30; Tiger:22; Flag|american flag:12; Candy cane:8; Shirt|striped shirt:5; Referee|ref:5; Barber pole:4;
    Bee|bumblebee:4; Skunk:4; Crosswalk:2; Road:2; Socks:2; Prisoner|prison uniform:2; Raccoon:1.5; Chipmunk:1.5;
    Waldo|where's waldo:1.5; Fish|clownfish:1; Cat|tabby cat:1; Beach towel:0.6; Snake:0.6; Toothpaste:0.6;
    Watermelon:0.6; Rainbow:0.6; Tie|necktie:0.6; Adidas:0.6; Wallpaper:0.4; Bacon:0.4; Pajamas:0.4; Umbrella:0.4;
    Lemur|ring tailed lemur:0.4; Wasp:0.4; Barcode:0.4; Cat in the Hat|dr seuss:0.4; Peppermint:0.4; Okapi:0.3;
    Caterpillar:0.3; Pants:0.3; Beetlejuice:0.3; Jupiter:0.3; Race car:0.2; Sailor shirt:0.2; Mattress:0.2;
    Striped bass|bass:0.2; Awning:0.15; Hyena|striped hyena:0.15; Numbat:0.05` },

  { q: "Name an animal at the zoo", a: `
    Lion:25; Elephant:22; Giraffe:20; Monkey:16; Tiger:12; Zebra:10; Bear|polar bear|grizzly bear:8; Panda:6; Gorilla:6;
    Penguin:5; Hippo|hippopotamus:5; Rhino|rhinoceros:4; Kangaroo:3; Flamingo:3; Chimpanzee|chimp:3; Snake:3;
    Crocodile|alligator:2.5; Cheetah:2; Leopard:2; Koala:2; Seal|sea lion:2; Orangutan:1.5; Camel:1.5; Lemur:1.5;
    Sloth:1.5; Otter:1.5; Peacock:1; Ostrich:1; Meerkat:1; Wolf:1; Parrot:1; Jaguar:0.8; Baboon:0.8; Red panda:0.8;
    Tortoise|turtle:0.8; Capybara:0.6; Komodo dragon:0.5; Hyena:0.5; Bison|buffalo:0.4; Warthog:0.4; Anteater:0.4;
    Llama|alpaca:0.4; Gazelle|antelope:0.4; Tapir:0.3; Okapi:0.3; Porcupine:0.3; Eagle|bald eagle:0.3; Snow leopard:0.3;
    Aardvark:0.3; Wildebeest:0.2; Platypus:0.2; Bonobo:0.2; Binturong:0.05` },

  { q: "Name a drink", a: `
    Water:30; Coffee:15; Soda|pop|soft drink:14; Juice|orange juice|apple juice:12; Tea|iced tea|sweet tea:10; Milk:10;
    Beer:8; Coke|coca cola:6; Lemonade:6; Wine:6; Hot chocolate|hot cocoa:4; Gatorade|powerade|sports drink:4;
    Energy drink|red bull|monster:3; Pepsi:2; Sprite:2; Dr Pepper:2; Smoothie:2; Milkshake|shake:2; Whiskey|bourbon:1.5;
    Vodka:1.5; Kool-Aid|koolaid:1.5; Mountain Dew:1.5; Chocolate milk:1.5; Sparkling water|seltzer|la croix:1.5;
    Margarita:1; Root beer:1; Boba|bubble tea:1; Latte:1; Tequila:0.8; Cider|apple cider:0.6; Champagne:0.6;
    Ginger ale:0.6; Rum:0.5; Cappuccino|espresso:0.5; Eggnog:0.4; Kombucha:0.4; Coconut water:0.4; Slushie|icee|slurpee:0.4;
    Horchata:0.4; Martini:0.4; Fanta:0.4; Mojito:0.3; Gin:0.3; Arnold Palmer:0.3; Prime:0.3; Sake:0.2;
    Yerba mate:0.15; Mead:0.15; Kvass:0.05` },

  { q: "Name a superhero", a: `
    Superman:25; Batman:25; Spider-Man|spiderman:25; Iron Man:12; Wonder Woman:10; Captain America:8; Hulk|incredible hulk:7;
    Thor:6; Black Panther:4; The Flash|flash:4; Aquaman:3; Black Widow:3; Wolverine:3; Deadpool:3; Green Lantern:2;
    Captain Marvel:2; Ant-Man|antman:1.5; Doctor Strange|dr strange:1.5; Hawkeye:1.5; Robin:1.5; Catwoman:1; Storm:1;
    Supergirl:1; Scarlet Witch:1; Mr. Incredible|the incredibles|incredibles:1; Cyclops:0.6; Daredevil:0.6; Green Arrow:0.6;
    Shazam:0.6; Vision:0.5; Star-Lord|starlord:0.5; Groot:0.5; Ms. Marvel:0.4; She-Hulk:0.4; Falcon:0.4; Batgirl:0.4;
    Invincible:0.4; Jean Grey|phoenix:0.3; Silver Surfer:0.3; Nightwing:0.3; Rogue:0.3; Cyborg:0.3; Hellboy:0.3;
    Static Shock|static:0.2; Blue Beetle:0.2; Moon Knight:0.2; Beast Boy:0.2; Spawn:0.2; Squirrel Girl:0.05` },

  { q: "Name something that's sticky", a: `
    Glue|super glue|gorilla glue|elmers:30; Tape:20; Honey:18; Gum|chewing gum:12; Syrup|maple syrup:10;
    Sticky notes|post it|post its:5; Sap|tree sap:5; Stickers:4; Candy:3; Peanut butter:3; Caramel:3; Jam|jelly:3;
    Slime:3; Cotton candy:2; Duct tape:2; Band-Aid|bandaid|bandage:2; Molasses:1.5; Velcro:1.5; Marshmallows:1.5;
    Taffy|salt water taffy:1.5; Spider web|cobweb:1; Lollipop:1; Tar:1; Fly paper|flypaper:0.8; Soda|spilled soda:0.8;
    Sticky fingers|kids hands|hands:0.6; Cinnamon rolls|cinnamon buns:0.6; Sticky rice|rice:0.6; Toffee:0.4; Mud:0.4;
    Hot glue|glue gun:0.4; Paste:0.4; Mochi:0.4; Rubber cement:0.3; Movie theater floor|floor:0.3; Gecko feet|gecko:0.3;
    Nutella:0.3; Wax:0.3; Lint roller:0.3; Frog tongue:0.2; Slug|snail slime:0.2; Resin:0.2;
    Sticky situation|situation:0.15; Sundew:0.05` },

  { q: "Name a musical instrument", a: `
    Guitar:30; Piano:28; Drums:22; Violin:15; Flute:10; Trumpet:9; Saxophone|sax:7; Clarinet:5; Trombone:4; Cello:4;
    Harp:3; Bass|bass guitar:3; Ukulele|uke:3; Tuba:3; Harmonica:2.5; Keyboard:2; Xylophone:2; Banjo:2; Accordion:1.5;
    Tambourine:1.5; Recorder:1.5; Triangle:1.5; Oboe:1.2; French horn|horn:1.2; Viola:1; Bagpipes:1; Organ:1; Cymbals:1;
    Kazoo:0.8; Bongos:0.6; Mandolin:0.6; Bassoon:0.6; Piccolo:0.6; Maracas:0.6; Cowbell:0.5;
    Double bass|upright bass|stand up bass:0.4; Marimba:0.4; Synthesizer|synth:0.4; Glockenspiel:0.4; Harpsichord:0.4;
    Sitar:0.4; Didgeridoo:0.4; Steel drum|steel pan:0.3; Timpani|kettle drum:0.3; Bugle:0.3; Ocarina:0.3; Euphonium:0.2;
    Lute:0.2; Theremin:0.15; Washboard:0.15; Hurdy gurdy:0.15; Erhu:0.15; Nose flute:0.05` },

  { q: "Name something you see in the sky", a: `
    Sun:28; Clouds:25; Moon:20; Stars:18; Birds:14; Airplane|plane|planes|jet:12; Rainbow:6; Lightning:3; Kite:2;
    Helicopter:2; Planets:2; UFO:2; Hot air balloon|balloon:2; Shooting star|meteor:2; Fireworks:2; Blimp:1; Satellite:1;
    Comet:1; Drone:1; Rain:1; Northern lights|aurora|aurora borealis:1; Constellations|big dipper|orion:1; Snow:0.6;
    Milky Way:0.6; Eclipse:0.6; Sunset:0.6; Smoke:0.4; Contrails|chemtrails:0.4; Space station|iss:0.4; Sunrise:0.4;
    Eagle:0.4; Parachute|skydiver:0.4; Skywriting:0.3; Venus:0.3; Mars:0.3; Bats:0.3; Superman:0.3; Santa:0.3;
    Bat signal:0.15; Sky lantern|paper lantern:0.15; Sun dog:0.05` },

  { q: "Name something you'd find in a purse", a: `
    Wallet:20; Money|cash:18; Lipstick:15; Keys:15; Phone:12; Makeup:8; Gum:8; Credit cards|cards|debit card:8;
    Tissues|kleenex:6; Chapstick|lip balm:6; Sunglasses:4; Hand sanitizer:4; Brush|hairbrush|comb:4; Pen:4; Receipts:4;
    Mirror|compact:3; ID|license|drivers license:3; Hair ties|scrunchie:3; Lotion:2; Mints:2; Snacks:2; Tampons|pads:2;
    Candy:1.5; Perfume:1.5; Charger:1.5; Medicine|pills|advil|tylenol:1.5; Coins|change:1.5; Lip gloss:1.5;
    Earbuds|airpods|headphones:1.2; Glasses:1; Coupons:1; Pepper spray|mace:1; Nail file:0.6; Band-Aids|bandaids:0.6;
    Checkbook:0.6; Bobby pins:0.6; Water bottle:0.4; Umbrella:0.4; Gift cards:0.4; Wrappers|trash:0.4; Tweezers:0.3;
    Planner|calendar:0.3; Photos|pictures:0.3; Crumbs:0.3; Book:0.3; Deodorant:0.3; Lighter:0.3;
    Small dog|chihuahua:0.15; Hot sauce:0.05` },

  { q: "Name a board game", a: `
    Monopoly:30; Chess:15; Checkers:12; Scrabble:12; Clue|cluedo:10; Candy Land|candyland:8; Sorry:8; Life|game of life:8;
    Trouble:5; Battleship:5; Connect Four|connect 4:4; Risk:4; Chutes and Ladders|snakes and ladders:4; Operation:3;
    Catan|settlers of catan:3; Guess Who:3; Uno:3; Jenga:2.5; Twister:2; Backgammon:2; Trivial Pursuit:2; Mouse Trap:1.5;
    Pictionary:1.5; Yahtzee:1.5; Hungry Hungry Hippos:1.5; Ticket to Ride:1.5; Apples to Apples:1; Cards Against Humanity:1;
    Stratego:1; Mancala:1; Chinese Checkers:1; Parcheesi|ludo:0.8; Boggle:0.8; Taboo:0.8; Othello|reversi:0.6; Go:0.6;
    Pandemic:0.6; Codenames:0.6; Dominoes:0.6; Rummikub:0.5; Scattergories:0.5; Mastermind:0.4; Ouija|ouija board:0.4;
    Mahjong|mahjongg:0.4; Carcassonne:0.3; Azul:0.2; Wingspan:0.2; Kerplunk:0.2; Perfection:0.2; Pay Day:0.2;
    Splendor:0.15; Crokinole:0.05` },

  { q: "Name a vegetable", a: `
    Carrot:28; Broccoli:22; Lettuce|romaine:12; Potato:10; Corn:10; Celery:8; Spinach:8; Peas:8; Green beans|beans:7;
    Cucumber:6; Tomato:6; Onion:5; Cauliflower:5; Pepper|bell pepper:4; Brussels sprouts|brussel sprouts:4; Cabbage:3;
    Asparagus:3; Zucchini:3; Kale:3; Squash:2; Sweet potato|yam:2; Eggplant:2; Radish:1.5; Beets:1.5; Mushroom:1.5;
    Garlic:1; Artichoke:1; Okra:1; Pumpkin:1; Turnip:0.8; Leek:0.6; Collard greens|collards:0.6; Parsnip:0.6; Bok choy:0.4;
    Arugula:0.4; Rutabaga:0.4; Edamame:0.3; Chard|swiss chard:0.3; Jicama:0.2; Kohlrabi:0.2; Fennel:0.2; Shallot:0.2;
    Watercress:0.15; Daikon:0.15; Endive:0.15; Taro:0.15; Romanesco:0.05` },

  { q: "Name something you put on a hot dog", a: `
    Ketchup:30; Mustard|yellow mustard|spicy brown mustard|dijon:30; Relish:15; Onions:10; Chili:8; Cheese:5;
    Sauerkraut|kraut:5; Bun:3; Mayo|mayonnaise:2; Jalapenos|peppers:2; Pickles|pickle spear:2; Bacon:1.5; Coleslaw|slaw:1.5;
    Tomatoes:1; Hot sauce|sriracha:1; BBQ sauce|barbecue sauce:0.6; Celery salt:0.6; Sport peppers:0.4;
    Avocado|guacamole:0.4; Old Bay:0.4; Salsa:0.4; Nacho cheese:0.3; Ranch:0.3; Potato chips|chips:0.3;
    Mac and cheese:0.3; Cream cheese:0.3; Pineapple:0.2; Fries:0.2; Pico de gallo:0.2; Fried egg|egg:0.2; Kimchi:0.2;
    Peanut butter:0.15; Grape jelly:0.15; Poppy seeds:0.05` },

  { q: "Name something people collect", a: `
    Stamps:20; Coins|pennies:20; Cards|baseball cards|trading cards|pokemon cards:16; Rocks:8; Shells|seashells:6;
    Comic books|comics:6; Records|vinyl:5; Sneakers|shoes:5; Dolls|barbies:4; Action figures:3; Cars|toy cars|hot wheels:3;
    Books:3; Art|paintings:2; Antiques:2; Spoons:2; Money:2; Postcards:2; Magnets:2; Stickers:2; Beanie Babies:2;
    Funko Pops|funkos:2; Stuffed animals|teddy bears|plushies:2; Keychains:1.5; Snow globes:1.5; Bottle caps:1.5;
    Video games:1.5; Mugs|cups:1; Wine:1; Autographs:1; Legos:1; Shot glasses:1; Watches:1; Pins|enamel pins:0.8;
    Butterflies|bugs:0.6; Fossils:0.6; Figurines:0.6; Posters|movie posters:0.6; Guns:0.6; Hats:0.6; Jewelry:0.6;
    Crystals:0.6; Bobbleheads:0.5; Dust:0.4; Thimbles:0.4; Matchbooks:0.3; Rubber ducks:0.3; License plates:0.3;
    Bells:0.2; Unemployment:0.15; Belly button lint:0.05` },

  { q: "Name a candy", a: `
    Snickers:15; M&M's|m and ms|mms|m ms:15; Skittles:14; Reese's|reeses|peanut butter cups:14; Kit Kat|kitkat:10; Twix:8;
    Hershey's|hershey bar|hershey kisses|hersheys chocolate:8; Gummy bears|gummies:6; Starburst:6; Sour Patch Kids|sour patch:5; Chocolate:5;
    Lollipop|sucker:4; Twizzlers:4; Milky Way:3; Butterfinger:3; Jolly Rancher:3; Candy corn:3; Swedish Fish:3; Nerds:3;
    Tootsie Roll:3; Laffy Taffy|taffy:2; Airheads:2; Three Musketeers|3 musketeers:2; Almond Joy:2; Peeps:2; Jelly beans:2;
    Baby Ruth:1.5; Smarties:1.5; Warheads:1.5; Life Savers|lifesavers:1.2; Mike and Ike:1.2; Hot Tamales:1; Milk Duds:1;
    Whoppers:1; Junior Mints:1; Cotton candy:1; Pop Rocks:1; Ring Pop:1; Rolos:0.8; Blow Pop:0.8; Mounds:0.6; PayDay:0.6;
    Pez:0.6; Jawbreaker:0.6; York Peppermint Pattie|york:0.6; Licorice|black licorice:0.6; Fun Dip:0.6;
    Gobstopper|everlasting gobstopper:0.5; Heath:0.5; Bit-O-Honey:0.4; Necco Wafers:0.3; Good and Plenty:0.3;
    Charleston Chew:0.3; Mary Jane:0.2; Zagnut:0.15; Chick-O-Stick:0.15; Abba-Zaba:0.05` },

  { q: "Name something in the ocean", a: `
    Fish:28; Sharks:22; Whales:20; Dolphins:14; Water|salt water:6; Jellyfish:6; Seaweed|kelp:5; Octopus:5;
    Coral|coral reef:4; Crabs:4; Sea turtles|turtles:4; Starfish:3; Boats|ships:3; Waves:3; Stingray|manta ray|rays:2.5;
    Sand:2; Shells:2; Squid:2; Lobster:2; Shrimp:2; Seals:2; Seahorse|sea horse:2; Eels:1.5; Plankton:1.5; Clams|oysters:1.5;
    Trash|plastic|garbage:1.5; Orca|killer whale:1.2; Submarine:1; Shipwreck|titanic:1; Clownfish|nemo:1; Salt:0.6;
    Sea urchin:0.6; Mermaids:0.6; Anglerfish:0.4; Swimmers|surfers:0.4; Krill:0.4; Sea lions:0.4; Narwhal:0.4;
    Pufferfish|blowfish:0.4; Sea cucumber:0.3; Barnacles:0.3; Icebergs:0.3; Oil spill|oil:0.3; Islands:0.3;
    Underwater volcano|volcano:0.2; Atlantis:0.2; Kraken:0.2; Hydrothermal vents:0.15; Blobfish:0.05` },

  { q: "Name something that's hot", a: `
    Sun:30; Fire:28; Stove:10; Oven:8; Coffee:6; Summer:6; Lava|volcano:6; Peppers|chili peppers|jalapeno:5; Desert:4;
    Hot sauce:3; Soup:3; Tea:2; Grill|bbq:2; Boiling water|water:2; Iron|clothes iron:2; Candle:1.5; Fireplace:1.5;
    Hot tub:1.5; Heater|space heater:1.5; Curling iron|hair straightener:1.2; Sauna:1; Pizza:1; Asphalt|pavement|sidewalk:1;
    Hair dryer:0.8; Toaster:0.8; Car seat|car:0.6; Arizona|phoenix:0.6; Hell:0.6; Steam:0.6; Fever:0.6; Microwave:0.5;
    Texas:0.4; Florida:0.4; Death Valley:0.4; Magma:0.4; Light bulb:0.4; Chili:0.4; Coals|charcoal:0.4;
    Earth's core|core:0.4; Engine:0.3; Radiator:0.3; Ghost pepper|carolina reaper:0.3; Laptop:0.3; Slide:0.3;
    My crush|crush|boyfriend|girlfriend:0.3; Wasabi:0.2; Venus:0.15; Hot Pocket:0.05` },

  { q: "Name something with a screen", a: `
    TV|television|tv screen:30; Phone|cell phone|iphone|smartphone:28; Computer:18; Laptop:12; Tablet|ipad:10;
    Watch|smartwatch|apple watch:4; Monitor:3; Calculator|graphing calculator:2; Nintendo Switch|switch:2;
    Car|dashboard:2; ATM:2; Microwave:2; Camera:2; Movie theater|cinema:2; Kindle|e reader:1.5; Game Boy|gameboy:1;
    GPS:1; Billboard|jumbotron:0.8; Screen door:0.6; Smart fridge|fridge:0.6; Projector:0.6; Arcade game|arcade:0.6;
    Treadmill:0.6; iPod:0.6; VR headset|oculus:0.5; Window:0.4; Self checkout:0.4; Thermostat:0.4; Fitbit:0.4;
    Vending machine:0.3; Oven:0.3; Printer:0.3; Sunscreen:0.3; Doorbell|ring doorbell:0.3; Baby monitor:0.3;
    Slot machine:0.3; Washing machine:0.3; Cash register|register:0.3; Kiosk:0.2; Airplane seat:0.2; Tamagotchi:0.05` },

  { q: "Name something you'd see at a wedding", a: `
    Bride:25; Groom:18; Cake|wedding cake:18; Flowers|bouquet:12; Rings:10; Dress|wedding dress|gown:10;
    Priest|pastor|minister|officiant:5; Bridesmaids:4; Veil:3; Tuxedo|tux:3; Flower girl:3; Dancing|dance floor:3;
    DJ|band:2.5; Photographer|camera:2.5; Groomsmen:2; Ring bearer:2; Guests:2; Tears|crying:2; Champagne:2;
    Alcohol|drinks|bar:2; Kiss:1.5; Food:1.5; Gifts|presents:1.5; Church:1.5; Candles:1; Rice:1; Aisle:1; Altar:1;
    Garter:1; Best man:1; Maid of honor:1; Limo|limousine:0.8; Vows:0.8; Drunk uncle|drunk people:0.6; Toasts|speeches:0.6;
    Confetti:0.5; Arch:0.5; Mother of the bride:0.4; Doves:0.4; Sparklers:0.4; Bubbles:0.3; Centerpieces:0.3; Chairs:0.3;
    Elvis:0.15; Runaway bride:0.15; Objection:0.05` },
];

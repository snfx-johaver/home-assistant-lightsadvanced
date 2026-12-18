"""Reproducible, reviewed scene seed data (not used by the integration)."""

import colorsys
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CATALOG = ROOT / "custom_components" / "scene_library" / "catalog"

# Each palette is intentionally supplied per scene, not sampled from copyrighted assets.
DATA = {
    "sunsets": """
Savanna Sunset|Savannezonsondergang|ffb347 e66d42 9b3864 35265b|savanna acacia sunset landscape
Golden Hour|Gouden uur|ffd27f ffa449 e06b32 954732|golden hour landscape fields
Pink Dusk|Roze schemering|ffc0cb e775a4 9a5c9d 504c87|pink dusk clouds landscape
Desert Dawn|Woestijndageraad|f8cd9b eba172 bd7367 6d6584|desert dawn sand dunes
Tropical Twilight|Tropische schemering|ffb06e ef6083 9a458f 314977|tropical twilight palm beach
Red Sky|Rode hemel|ffad50 ed593a b52348 592d59|red sky sunset clouds
Lavender Sky|Lavendelhemel|dec6ef b49ad9 8d7bbd 605787|lavender sunset clouds sky
Beach Sunset|Strandzonsondergang|ffd39b f79c69 d45f71 5c6e99|beach sunset ocean landscape
Cotton Candy Sky|Suikerspinhemel|ffd2de f3acd9 c5b5f0 9ccae8|pastel pink blue clouds
Prairie Evening|Prairieavond|eec77b cd9256 9c6f65 595a78|prairie evening grass sunset
Blue Hour|Blauwe uur|adc5ed 698fcd 4962a4 34396f|blue hour mountain lake
Lake Sunset|Zonsondergang aan meer|f5bb7b ea8c70 a8759e 5a698d|lake sunset water reflection
Fiery Clouds|Vurige wolken|ffd05c ff8d35 e3472f 85365a|fiery sunset orange clouds
Afterglow|Avondgloed|f5a881 d17d91 8e679e 4b527a|afterglow sunset landscape horizon
""",
    "ocean": """
Blue Lagoon|Blauwe lagune|70e0df 2cbcc4 2686b7 37609b|blue lagoon tropical water
Coral Reef|Koraalrif|ff976e ec6280 51c9c4 287daf|coral reef underwater landscape
Deep Sea|Diepzee|174b85 12336c 265b9c 207e92|deep blue ocean underwater
Tropical Shore|Tropische kust|b7f1cf 62daca 2eb2c0 ebd5a0|tropical shore turquoise water
Waterfall|Waterval|b9e8e4 69bac4 438a99 5baf92|waterfall forest flowing water
Arctic Sea|Arctische zee|d2eff7 9cd5eb 629fc9 426d99|arctic sea ice landscape
Mediterranean|Middellandse Zee|a1dcf0 4dafd6 2277ba d7c49c|mediterranean sea rocky coast
Tide Pool|Getijdenpoel|99d6bf 4ca9a5 457c91 b39494|tide pool coastal rocks
Surf|Branding|e6f4f2 a3dfdc 56b6ce 337fb5|ocean surf wave landscape
Bioluminescence|Bioluminescentie|20f4df 1b9ccf 254f9a 35276b|bioluminescence ocean blue waves
Rainy Harbour|Regenhaven|8199af 526f8a 34556e a18b7c|rainy harbour boats landscape
Glacier Lake|Gletsjermeer|b1ebdf 70c9d0 569da9 688197|glacier lake turquoise mountain
""",
    "forest": """
Emerald Isle|Smaragden eiland|b1db61 63ab55 308e6d 256657|ireland green landscape hills
Spring Meadow|Lenteweide|dded95 a6d66e 70b987 c3d8aa|spring meadow green landscape
Rainforest|Regenwoud|91ce71 3ca46c 22785f 18564e|rainforest canopy green landscape
Moss|Mos|c9cf76 99b85b 658845 436642|moss forest green stones
Enchanted Forest|Betoverd bos|71c7a6 40958b 6c78a9 a67eb0|enchanted forest mist landscape
Bamboo Grove|Bamboebos|d6df87 9cbd56 6f9d55 3e765c|bamboo grove forest landscape
English Garden|Engelse tuin|dfb4d2 a7c78c 74ad85 ab9ec9|english garden flowers landscape
Fern Valley|Varenvallei|bed58b 7eb76e 49916c 347163|fern valley forest landscape
Pine Forest|Dennenbos|a9bc91 75977e 426f64 315550|pine forest mist landscape
Greenhouse|Kas|d3df9e 9dcb8c 63ac8d a7c8b3|greenhouse tropical plants foliage
Birch Woods|Berkenbos|e2d7a7 b9c58f 8da777 66846c|birch woods autumn landscape
Morning Mist|Ochtendmist|dce5db b4cdc7 8aada9 72908f|morning mist forest landscape
""",
    "mountains": """
Alpine Glow|Alpengloed|f7bdaf d98c98 a387ad 697c9c|alpine glow mountain sunrise
Highlands|Hooglanden|a4b686 758b74 8a7b83 565f79|scotland highlands mountain landscape
Canyon|Kloof|efbc87 d78759 b35743 774a53|canyon sandstone landscape sunset
Glacier|Gletsjer|dbf1f5 a4d8e6 6aa7c7 5b83b1|glacier ice mountain landscape
Lavender Hills|Lavendelheuvels|d8bbec ae8fce 9672b2 c7b889|lavender hills purple landscape
Volcano|Vulkaan|ffae41 f36a2f b73338 572a4c|volcano lava landscape night
Dolomites|Dolomieten|f1c8b1 d4a296 a68e9d 77849b|dolomites mountain sunset landscape
Fjord|Fjord|abd7de 75aebf 4b7f95 4f8075|norway fjord mountain landscape
Sand Dunes|Zandduinen|f4d0a1 dfad78 c78b60 9b6d59|sand dunes desert landscape
Tundra|Toendra|bfc29c 98a58a 7a9194 74809b|tundra mountain landscape autumn
Misty Peaks|Mistige toppen|d3d5df a6b3cd 8295b4 657b96|misty peaks mountain landscape
Red Rocks|Rode rotsen|f1a66e db7853 b84b3e 863c46|red rocks desert landscape
""",
    "cities": """
Tokyo|Tokio|ff589e d548b4 7658d3 3abacc|tokyo skyline neon night
Amsterdam Canals|Amsterdamse grachten|edb66c c68363 60899d 3d627c|amsterdam canal night reflections
Neon Seoul|Neon Seoel|ff6ba8 b74ed0 585ddd 2fc7d6|seoul skyline night lights
Paris Evening|Parijse avond|f5d399 dca96f aa8083 5d698c|paris skyline evening river
Manhattan Night|Manhattan bij nacht|edc37f c88c73 697fb4 384f80|manhattan skyline night panorama
London Fog|Londense mist|c4c6cc a2acba 7c91a5 a9998c|london skyline fog river
Hong Kong Harbour|Haven van Hongkong|ef74a9 b36bb6 527fbd 36acbd|hong kong harbour night
Rome Golden|Gouden Rome|f5d299 dfac6c c38258 926259|rome skyline golden sunset
Las Vegas|Las Vegas|fc6f9b e64db7 9a52d4 45add4|las vegas skyline night
Copenhagen|Kopenhagen|eab99e d08f85 8fb5bd 6e929f|copenhagen harbour colourful buildings
Venice|Venetie|f5c99c e1a485 ad8d98 729eac|venice canal sunset panorama
Dubai Dusk|Dubai in schemering|ecb2a1 ce91b5 9479bb 617ca7|dubai skyline dusk landscape
San Francisco|San Francisco|e9b18b d68171 829bad 5d84a0|san francisco bridge sunset
Rio Nights|Nachten in Rio|e9c477 96ba83 4e9e9a 416e9b|rio skyline night panorama
""",
    "space": """
Arctic Aurora|Arctisch noorderlicht|75efb4 28bdad 4678bb a16ddd|arctic aurora borealis landscape
Nebula|Nevel|e48ac4 ac59ba 6953ac 407cad|nebula deep space astronomy
Milky Way|Melkweg|d4b8db 9d91c9 666fa7 3e598c|milky way night landscape
Lunar|Maanlicht|d9e3f2 b8c8e0 96abcc 788fb2|moon lunar surface landscape
Galaxy|Sterrenstelsel|f2b1d4 b67ac9 7860b2 4662a1|spiral galaxy space astronomy
Northern Lights Purple|Paars noorderlicht|d396ee ab68d2 7751b5 4f7bb8|purple aurora borealis landscape
Starfield|Sterrenveld|b4c6ee 889bd7 5a6eb3 344781|starfield night sky astronomy
Mars|Mars|f3b07b dd895c b75b4b 843c45|mars surface planet landscape
Eclipse|Eclips|e7bb8a a8849b 60578c 333759|solar eclipse sky corona
Comet|Komeet|bfe6e9 88c1db 6689c3 5458a0|comet night sky astronomy
Saturn|Saturnus|ead6b0 ceb58f a59696 7c809b|saturn planet rings astronomy
Deep Space|Diepe ruimte|7152a1 4d3e84 343970 28547b|deep space galaxy astronomy
""",
    "seasons": """
Autumn Gold|Herfstgoud|f4cc63 e6a246 ca713b 954c43|autumn gold forest leaves
Winter Frost|Winterrijp|e3f0f3 bcdce9 94bfd7 7d9bbf|winter frost tree landscape
Cherry Spring|Kersenbloesem|ffe1e7 f5b6ce d994b6 b4b6d4|cherry blossom spring landscape
Summer Haze|Zomernevel|f4dca8 ebc38c c9c79d 9fbab5|summer haze meadow landscape
Harvest|Oogst|f1ce7b dba34f b67e44 8e663e|harvest wheat field landscape
First Snow|Eerste sneeuw|e8eaf2 c9d4e6 a7b9d1 909fbd|first snow forest landscape
April Showers|Aprilbuien|c6d9df 9bbeb8 75a89d 8e9cbd|april rain spring landscape
Indian Summer|Nazomer|efbd78 dc9355 b87452 a36768|indian summer autumn landscape
Midsummer|Midzomer|f3dfaa d5d798 9cc799 7caaa5|midsummer meadow evening landscape
Frozen Lake|Bevroren meer|d9ecf0 a8d1e0 80adc9 668db3|frozen lake winter landscape
Spring Morning|Lenteochtend|e1edaf bbd895 94c89e c4d6c6|spring morning orchard landscape
Autumn Rain|Herfstregen|caa77c ab866b 84908a 687c8b|autumn rain forest landscape
""",
    "holidays": """
Christmas|Kerstmis|e9584b b93c44 55a877 e7c875|christmas tree lights bokeh
Frosty Xmas|IJzige kerst|d9edf5 a8d9eb 87b3dc bba9de|winter frost christmas lights
Halloween|Halloween|ff9a32 e66526 8b49a7 52377d|halloween pumpkin still life
King's Day|Koningsdag|ffb14d f38b24 e36b25 52a9cb|orange tulips flower field
Diwali|Divali|ffd165 ff993e eb6189 a454b6|diwali lamps still life
Lunar New Year|Chinees nieuwjaar|f3c45d e89737 dc4940 a73045|red lanterns night lights
Valentine|Valentijn|ffd3df f59ab9 e36696 b7447f|pink roses flower bouquet
New Year's Eve|Oudejaarsavond|f1cd74 dd92c6 a274cd 64afd0|fireworks night sky colourful
Easter|Pasen|f5df9e c9dfa6 b6d7ef e5b9df|spring daffodils flower garden
Carnival|Carnaval|ffcc58 ee6a98 6bbfc2 b680d0|colourful confetti still life
Hanukkah|Chanoeka|e2e8ef a6c9e6 6196cb e5c77d|blue candles still life
Sinterklaas|Sinterklaas|ecbc63 d9594e 9f3452 ad87bb|red gold still life
Pride|Pride|ef5a5a f4c756 64c98d 5e9fdb b575cc|rainbow coloured light reflection
Holi|Holi|f997c2 efbf4f 7ac69a 64b9d4 b478ce|colourful pigment powder bowls
""",
    "flowers": """
Tulip Fields|Tulpenvelden|f7a4bd e15b81 f6ce71 7ebc87|tulip fields spring landscape
Lavender|Lavendel|ddc5f0 b393d5 9776bd 7d98b7|lavender field summer landscape
Sunflower|Zonnebloem|ffe07b f3bd43 d69438 95ac68|sunflower field yellow landscape
Orchid|Orchidee|f1cbec d795d5 b769ba 8564a7|purple orchid flower macro
Rose Garden|Rozentuin|f5b5c7 de7d9c bc557f 8fb18e|rose garden pink flowers
Hydrangea|Hortensia|c9c9ee a4b0dc b6a0d4 e1b9dd|hydrangea blue pink flowers
Poppy Field|Klaprozenveld|ff9b71 ec6550 c8464b 98b56e|poppy field red landscape
Lotus|Lotus|f8d4e3 e8abc6 c882ad 8ab5a4|lotus flower pond landscape
Wildflowers|Veldbloemen|f3c67d e5a3c0 b4a6d7 9fc391|wildflowers meadow summer landscape
Magnolia|Magnolia|f5e1e9 e7bfd6 d29fbe a7b9b0|magnolia pink blossom tree
Dahlia|Dahlia|f7b78a e88980 d26b98 a475b0|dahlia flower macro orange
Cactus Bloom|Cactusbloesem|efbad5 de82b8 ba5c9a 83b298|cactus pink flower macro
""",
    "relax": """
Spa|Wellness|c7e4dc 9ac6c1 77a9b0 decba9|spa stones water still
Zen Garden|Zentuin|e0d3b1 bcc49d 90aa91 739a96|zen garden rocks landscape
Meditation|Meditatie|d6b5d8 b39bc9 8d96bd a4c0bf|calm lake dawn landscape
Soft Pastel|Zachte pastel|f6d5df e1c7ea c5d6ef c4e5db|pastel clouds soft sky
Hot Springs|Warmwaterbronnen|c2e0d5 8dc3bc 79a4ac d6c0a5|hot springs steam landscape
Sauna|Sauna|ebc597 d6a16e b88355 977051|wood sauna warm interior
Calm Lake|Rustig meer|d3e4e6 a5ccd4 82aabf 7b94b0|calm lake morning reflections
Yoga Morning|Ochtendyoga|f4d7b6 dac8b4 b5c9b8 9db9ba|morning sunrise quiet beach
Tea Ceremony|Theeceremonie|dfcba7 c5b68f 9caf8e 8c9d88|tea ceramic cup still
Rain Window|Regenraam|c0cddd 9cadc5 7f98b5 727da3|rain window water droplets
Himalayan Salt|Himalayazout|ffd4ae f2b08b e38d78 c97778|himalayan salt lamp glow
Moonlit Bath|Maanlichtbad|ccc5e4 a7a6ce 858fb8 6e7c9f|moonlight lake night reflection
""",
    "party": """
Disco|Disco|f461bc c15cdb 6d7cde 4ed5cd|disco ball colourful lights
Festival|Festival|ffb55b f272a9 aa6cd7 56b8d5|colourful light beams night
Tropical Party|Tropisch feest|ffb974 f889ac 9ad58e 58c9cb|tropical colourful fruit still
Rainbow|Regenboog|f96868 f1c75d 72cb8c 5ca7dc b076d2|rainbow colourful sky landscape
Karaoke|Karaoke|f97fbf c564d3 8a73d5 64b7d8|colourful bokeh light background
Pool Party|Zwembadfeest|8de6da 49c5db 6b9ce0 f6bc9d|swimming pool blue water
Club|Club|e75ed1 b549cb 7658d3 3e98d1|purple blue light beams
Birthday|Verjaardag|facf77 f49dbd c0b1ea 90d2cf|colourful balloons still life
Fiesta|Fiesta|f9ba4e f47b52 d85485 8bbd77|mexican colourful flowers still
Glow Party|Lichtfeest|bce775 5bd4b2 59b6e3 c875dc|fluorescent colourful light trails
Game Night|Spelletjesavond|f8c56d d88bbd 8d86d4 63afca|colourful dice still life
Lounge|Lounge|d9b786 c79484 a8759d 7b80a7|warm lounge interior lights
""",
    "art": """
Pop Art|Popart|f5d354 ef719d 65bdd0 b88cce|colourful abstract paint texture
Bauhaus|Bauhaus|edbf55 d76553 5b85bb e3d7b9|geometric colourful architecture facade
Impressionist|Impressionisme|e6c79c c6b8c5 a0c5ae 8faec5|water lily pond reflection
Art Deco|Art deco|e3c88a b7b99b 7aa7a7 6d7b9d|art deco building detail
Stained Glass|Glas in lood|e897ae b583d1 669ed4 75c5b2 e6c56a|stained glass coloured light
Watercolour|Aquarel|efc9d9 dac4e8 b7d6e5 b8dece|watercolour pastel paper texture
Neon Art|Neonkunst|f871b3 cb62d3 8c71d4 58bad0|neon abstract light trails
Mosaic|Mozaiek|dca887 c8859b a290ba 80b5b4|colourful mosaic tile detail
Graffiti|Graffiti|f5a25c ed719e a274c9 65b7c1|abstract colourful wall texture
Ink Wash|Inktwassing|d7dce2 b0bdca 8c9cae 718393|ink water abstract texture
Delft Blue|Delfts blauw|e1eaf2 b6d1e7 83aed0 5288b9|delft blue ceramic detail
Golden Age|Gouden eeuw|ebcf8b d1ab62 af874d 8b6a48|golden landscape dutch sunset
""",
    "food": """
Cocktail Bar|Cocktailbar|edb96e e4869d ae7fbc 72b3b7|colourful cocktail glasses still
Berry Smoothie|Bessensmoothie|efadc8 d97faa b65a96 8e5686|berry smoothie fruit still
Espresso|Espresso|dbbc94 bc946c 977451 765b44|espresso coffee cup still
Citrus|Citrus|f9d76c efbb4e f09d50 b8cb76|citrus fruit orange lemon
Wine Cellar|Wijnkelder|d9a090 b67585 90546f 714665|wine cellar bottles still
Macarons|Macarons|f2c4d6 e5d19c b8d8bc bfbde0|pastel macarons still life
Tea Time|Theetijd|e9d0a6 cfba8a adc196 8da99e|tea cup leaves still
Watermelon|Watermeloen|f7a29d ed7e88 adce8e 75b78e|watermelon fruit still life
Chocolate|Chocolade|e4c49e c7a178 a77d59 845f48|chocolate cocoa still life
Mojito|Mojito|e4eeb9 b9d88a 81bd87 86c8b0|mojito lime mint still
Spice Market|Specerijenmarkt|ebc06e d99b4d c27646 a65c4e|spice market bowls colourful
Ice Cream|IJs|f6d7b2 efbacc d2c5e8 bfe0d3|pastel ice cream still
""",
    "travel": """
Marrakech|Marrakesh|e7ae78 ce805a b36562 86a1a0|marrakech architecture courtyard garden
Santorini|Santorini|e7eaf1 b5d8ea 75b4d9 4a8fcb|santorini blue dome landscape
Havana|Havana|edc199 e3a4b0 9bc9c2 85aad0|havana colourful buildings street
Kyoto Temple|Tempel in Kyoto|e4bd8e cc8d71 9fa97b 729a91|kyoto temple autumn garden
Bali|Bali|b7d99d 7fbd93 4a9e8b d9be8a|bali rice terrace landscape
Iceland|IJsland|badbd5 87b6bd 6e91ad 8fa48c|iceland mountain waterfall landscape
Taj Mahal|Taj Mahal|f0d9c9 d4bfd3 a9bfd9 98c9ca|taj mahal sunrise reflection
Istanbul|Istanboel|e5b28a c8877e 9a91b2 71a5b7|istanbul skyline sunset bosphorus
Tuscany|Toscane|e9ca8a c8b178 9aab75 7b967b|tuscany rolling hills landscape
Mexico|Mexico|f0b575 e18a88 bb81b6 70b9ae|mexico colourful architecture landscape
Sahara|Sahara|f5ce92 e1a665 cc8050 a65f4b|sahara sand dunes sunset
Lapland|Lapland|d3e6ee aac8e3 8cadd6 b1a2d4|lapland winter snow landscape
""",
    "kids": """
Unicorn|Eenhoorn|f9c5e1 e5b4ed c6c4f4 aee4df|pastel rainbow clouds sky
Candy Land|Snoepland|fac19f f69ec4 d1b2ec 9fd8de|colourful candy still life
Synthwave|Synthwave|fa78b5 ce5bcb 8b62d3 5388ce|purple sunset mountain landscape
Cyberpunk|Cyberpunk|f566b1 b844ce 555acf 2ebcc8|neon city night skyline
Arcade|Arcade|ee7caf b47bd4 6f9cdb 5acbbd|colourful arcade lights bokeh
Under the Sea|Onder de zee|92dfd5 4bc1c9 3d92bf 697bc3|underwater coral blue ocean
Dinosaur|Dinosaurus|c9df8b 8cc36b 5ea77a 63a0a5|prehistoric fern forest landscape
Fairy Tale|Sprookje|f4c8dd d1acdf a6b9df a8d5c6|misty forest pastel sunrise
Space Adventure|Ruimteavontuur|c59de9 9768c9 6377c2 43b4c2|colourful nebula space astronomy
Dragon|Draak|ffb653 ed7c42 ce4853 8f4e9c|volcano red lava landscape
Mermaid|Zeemeermin|a5e5dd 6ac8ce 91b5e3 c59fd8|turquoise ocean underwater light
Pixel Quest|Pixelavontuur|e9cb77 a3ca89 71b0c7 a68acb|colourful crystal mineral macro
Bedtime Stars|Slaapsterren|d4b8df b092ca 8b87b6 697b9e|stars quiet night sky
Superhero|Superheld|f5cc60 e97268 6da9d6 827bc4|sunrise dramatic clouds sky
""",
}

EVERYDAY = [
    ("Energize", "Energie", 6500, 100), ("Concentrate", "Concentreren", 4300, 100),
    ("Read", "Lezen", 2900, 80), ("Relax", "Ontspannen", 2400, 55),
    ("Dimmed", "Gedimd", 2200, 30), ("Bright", "Helder", 4000, 100),
    ("Rest", "Rusten", 2200, 20), ("Morning Coffee", "Ochtendkoffie", 3000, 70),
    ("Cooking", "Koken", 4000, 100), ("Movie Night", "Filmavond", 2200, 15),
    ("Gentle Wake", "Zacht ontwaken", 2700, 40),
]
SPECIAL = [
    ("Sleep", "Slapen", "sleep"), ("Natural Light", "Natuurlijk licht", "balanced"),
    ("Warm Day", "Warme dag", "warm"), ("Cool Day", "Koele dag", "cool"),
    ("Wake Up", "Ontwaken", "wake_up"), ("Wind Down", "Afbouwen", "wind_down"),
]
EFFECTS = [
    ("Candle", "Kaars"), ("Fireplace", "Open haard"), ("Sparkle", "Fonkel"),
    ("Prism", "Prisma"), ("Opal", "Opaal"), ("Underwater", "Onderwater"),
    ("Cosmos", "Kosmos"), ("Thunderstorm", "Onweer"), ("Breathe", "Ademen"),
    ("Party Pulse", "Feestpuls"), ("Glisten", "Glinsteren"), ("Enchant", "Betovering"),
    ("Sunbeam", "Zonnestraal"),
]
FAVOURITES = {
    "space-arctic-aurora", "sunsets-savanna-sunset", "sunsets-tropical-twilight",
    "seasons-cherry-spring", "cities-tokyo", "ocean-blue-lagoon", "forest-emerald-isle",
    "flowers-lavender", "relax-spa", "travel-santorini", "holidays-christmas", "kids-unicorn",
}
WINDOWS = {
    "christmas": "12-01/12-31", "frosty-xmas": "12-01/12-31",
    "halloween": "10-15/11-01", "king-s-day": "04-20/04-28",
    "sinterklaas": "11-15/12-06", "valentine": "02-01/02-15",
    "new-year-s-eve": "12-26/01-02", "pride": "06-01/06-30",
}


def slug(name):
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def scene(category, name, dutch, *, palette=None, query=None, kind="palette", **extra):
    identifier = f"{category}-{slug(name)}"
    palette = palette or []
    hsv = [colorsys.rgb_to_hsv(*(int(c[i:i+2], 16) / 255 for i in (0, 2, 4))) for c in palette]
    saturation = sum(c[1] for c in hsv) / max(1, len(hsv))
    hue = sum(c[0] for c in hsv) / max(1, len(hsv))
    moods = (
        ["calm"] if category == "relax"
        else ["party"] if category == "party"
        else ["playful"] if category == "kids"
        else ["focus"] if name == "Concentrate"
        else ["energize"] if name == "Energize"
        else ["cozy"] if name in ("Relax", "Dimmed")
        else ["party"] if saturation > .6
        else ["dreamy"] if saturation < .3
        else ["calm"] if .25 < hue < .65
        else ["cozy"]
    )
    style = (
        "white" if category in ("everyday", "daylight") else "city" if category == "cities"
        else "space" if category == "space" else "art" if category == "art"
        else "pastel" if saturation < .3 else "vivid" if category in ("party", "kids", "effects")
        else "nature"
    )
    rooms = (
        ["office", "kitchen"] if name in ("Concentrate", "Energize", "Cooking", "Bright")
        else ["bedroom", "bathroom"] if category in ("relax", "daylight")
        else ["kids"] if category == "kids"
        else ["living", "dining", "outdoor"] if category in ("sunsets", "party", "holidays")
        else ["any"]
    )
    result = {
        "id": identifier, "name": {"en": name, "nl": dutch}, "category": category,
        "type": kind, "brightness": 70 if category not in ("space", "relax") else 45,
        "moods": moods, "occasions": [slug(name)] if category == "holidays" else [],
        "style": style, "fanFavourite": identifier in FAVOURITES, "roomFit": rooms,
        "image": {"query": query or "soft sunlight landscape nature", "files": {},
                  "focus": [.5, .5], "credit": None}, "imagePalette": [],
    }
    if palette:
        result["palette"] = ["#" + colour for colour in palette]
    if category == "sunsets":
        result["spread"] = {"mode": "gradient", "angle": 270}
    elif category in ("ocean", "forest", "space"):
        result["spread"] = {"mode": "height"}
    if category == "holidays" and slug(name) in WINDOWS:
        result["season"] = WINDOWS[slug(name)]
    elif category == "seasons":
        result["season"] = (
            "09-01/11-30" if any(word in name for word in ("Autumn", "Harvest", "Indian"))
            else "12-01/02-28" if any(word in name for word in ("Winter", "Snow", "Frozen"))
            else "03-01/05-31" if any(word in name for word in ("Spring", "Cherry", "April"))
            else "06-01/08-31"
        )
    return result | extra


def build():
    scenes = [
        scene("everyday", name, dutch, kind="white", kelvin=kelvin, brightness=brightness,
              query="warm sunlight quiet interior")
        for name, dutch, kelvin, brightness in EVERYDAY
    ]
    for name, dutch, preset in SPECIAL:
        routine = preset in ("wake_up", "wind_down")
        scenes.append(scene("daylight", name, dutch, kind="routine" if routine else "daylight",
                            **({"routine": preset} if routine else {"preset": preset})))
    for name, dutch in EFFECTS:
        scenes.append(scene("effects", name, dutch, kind="effect", effect=slug(name),
                            query="colourful natural light bokeh"))
    for category, rows in DATA.items():
        for row in rows.strip().splitlines():
            name, dutch, palette, query = row.split("|")
            scenes.append(scene(category, name, dutch, palette=palette.split(), query=query))
    overrides = json.loads((ROOT / "tools" / "tags.json").read_text())
    for entry in scenes:
        entry.update(overrides.get(entry["id"], {}))
    assert len(scenes) == len({s["id"] for s in scenes}) == 218
    assert len({s["category"] for s in scenes}) == 18
    CATALOG.mkdir(parents=True, exist_ok=True)
    text = json.dumps(scenes, ensure_ascii=False, indent=2) + "\n"
    (ROOT / "tools" / "catalog_source.json").write_text(text, encoding="utf-8")
    destination = CATALOG / "catalog.json"
    if not destination.exists():
        destination.write_text(text, encoding="utf-8")
    return scenes


if __name__ == "__main__":
    build()

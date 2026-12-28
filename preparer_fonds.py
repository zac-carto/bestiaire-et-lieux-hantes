"""Prépare les fonds d'un pays (contour, régions, voisins, fleuves, lacs), ou de l'outre-mer français.
Usage : python preparer_fonds.py DOSSIER_SOURCES xx     (xx : be, ch, nl, ad, mc, li, ca, us, nr, gb, ie, se, no, dk, fi, is, es, pt, it, sm, va, ou fr pour l'outre-mer). Demande shapely.
Sources : Natural Earth 1:10 000 000 (régions : adm1.json) ; Andorre, Liechtenstein, Monaco, Nauru, Saint-Marin et le Vatican, trop petits pour lui : OpenStreetMap (osm.json, ODbL) ;
départements d'outre-mer : france-geojson. Pour un nouveau pays, ajouter un bloc à REGLAGES : cadre, régions (code, nom français, nom local), fleuves."""
import json, math, os, pathlib, sys
import shapely
from shapely.geometry import shape, mapping, box, MultiPolygon, Polygon, LineString, Point
from shapely.ops import unary_union, linemerge, polylabel
S, code = sys.argv[1:3]
ici = pathlib.Path(__file__).resolve().parent
R = lambda t: {l.split('|')[0]: l.split('|')[1:] for l in t.strip().split('\n')}
REGLAGES = {
 'be': dict(iso='BEL', nom='Belgique', vue=(2.4, 49.4, 6.5, 51.6), regions=R("""VWV|Flandre-Occidentale|West Flanders|VWV
VOV|Flandre-Orientale|East Flanders
VAN|Anvers|Antwerp
VLI|Limbourg|Limburg
VBR|Brabant flamand|Flemish Brabant
BRU|Bruxelles|Brussels
WBR|Brabant wallon|Walloon Brabant
WHT|Hainaut|Hainaut
WNA|Namur|Namur
WLG|Liège|Liège
WLX|Luxembourg|Luxembourg""")),
 'ch': dict(iso='CHE', nom='Suisse', vue=(5.8, 45.7, 10.6, 47.9), regions=R("""ZH|Zurich|Zurich
BE|Berne|Bern
LU|Lucerne|Lucerne
UR|Uri|Uri
SZ|Schwytz|Schwyz
OW|Obwald|Obwalden
NW|Nidwald|Nidwalden
GL|Glaris|Glarus
ZG|Zoug|Zug
FR|Fribourg|Fribourg
SO|Soleure|Solothurn
BS|Bâle-Ville|Basel City
BL|Bâle-Campagne|Basel Country
SH|Schaffhouse|Schaffhausen
AR|Appenzell Rhodes-Extérieures|Appenzell Outer Rhodes
AI|Appenzell Rhodes-Intérieures|Appenzell Inner Rhodes
SG|Saint-Gall|St. Gallen
GR|Grisons|Grisons
AG|Argovie|Aargau
TG|Thurgovie|Thurgau
TI|Tessin|Ticino
VD|Vaud|Vaud
VS|Valais|Valais
NE|Neuchâtel|Neuchâtel
GE|Genève|Geneva
JU|Jura|Jura""")),
 'nl': dict(iso='NLD', nom='Pays-Bas', vue=(3.2, 50.7, 7.3, 53.6), regions=R("""GR|Groningue|Groningen
FR|Frise|Friesland
DR|Drenthe|Drenthe
OV|Overijssel|Overijssel
FL|Flevoland|Flevoland
GE|Gueldre|Gelderland
UT|Utrecht|Utrecht
NH|Hollande-Septentrionale|North Holland
ZH|Hollande-Méridionale|South Holland
ZE|Zélande|Zeeland
NB|Brabant-Septentrional|North Brabant
LI|Limbourg|Limburg"""), ailleurs=R("""AW|Aruba|Aruba|aw
CW|Curaçao|Curaçao|cw
SX|Sint Maarten|Sint Maarten|sx
BO|Bonaire|Bonaire|NL-BQ1
SA|Saba|Saba|NL-BQ2
SE|Saint-Eustache|Sint Eustatius|NL-BQ3""")),
 'ad': dict(iso='AND', nom='Andorre', osm=1, vue=(1.4, 42.42, 1.8, 42.66), regions=R("""CA|Canillo|Canillo|Canillo
EN|Encamp|Encamp|Encamp
OR|Ordino|Ordino|Ordino
MA|La Massana|La Massana|La Massana
AN|Andorre-la-Vieille|Andorra la Vella|Andorra la Vella
SJ|Sant Julià de Lòria|Sant Julià de Lòria|Sant Julià de Lòria
EE|Escaldes-Engordany|Escaldes-Engordany|Escaldes-Engordany""")),
 'li': dict(iso='LIE', nom='Liechtenstein', osm=1, vue=(9.46, 47.04, 9.65, 47.28), regions=R('\n'.join(f'{c}|{n}|{n}|{n}' for c, n in zip('BA TN TB VA SN PL ES MA GA RU SB'.split(), 'Balzers Triesen Triesenberg Vaduz Schaan Planken Eschen Mauren Gamprin Ruggell Schellenberg'.split())))),
 'mc': dict(iso='MCO', nom='Monaco', osm=1, vue=(7.408, 43.723, 7.441, 43.752), regions=R("""MV|Monaco-Ville|Monaco-Ville|Monaco-Ville
MO|Monte-Carlo|Monte Carlo|Monte-Carlo
CO|La Condamine|La Condamine|La Condamine
FO|Fontvieille|Fontvieille|Fontvieille
LA|Larvotto|Larvotto|Larvotto
MG|Les Moneghetti|Les Moneghetti|Les Moneghetti
RO|La Rousse|La Rousse|La Rousse
JA|Jardin exotique|Jardin Exotique|Jardin Exotique
SD|Ravin de Sainte-Dévote|Ravin de Sainte-Dévote|Ravin de Sainte-Dévote""")),
 'ca': dict(iso='CAN', nom='Canada', vue=(-141, 41.6, -52.5, 72), tol=.03, mini=.02, lac=.12, trait=1.5, regions=R("""BC|Colombie-Britannique|British Columbia
AB|Alberta|Alberta
SK|Saskatchewan|Saskatchewan
MB|Manitoba|Manitoba
ON|Ontario|Ontario
QC|Québec|Quebec
NB|Nouveau-Brunswick|New Brunswick
NS|Nouvelle-Écosse|Nova Scotia
PE|Île-du-Prince-Édouard|Prince Edward Island
NL|Terre-Neuve-et-Labrador|Newfoundland and Labrador
YT|Yukon|Yukon
NT|Territoires du Nord-Ouest|Northwest Territories
NU|Nunavut|Nunavut""")),
 'us': dict(iso='USA', nom='États-Unis', vue=(-124.9, 24.4, -66.8, 49.5), tol=.02, mini=.0008, lac=.05, trait=1.2, regions=R("""AL|Alabama|Alabama
AK|Alaska|Alaska
AZ|Arizona|Arizona
AR|Arkansas|Arkansas
CA|Californie|California
NC|Caroline du Nord|North Carolina
SC|Caroline du Sud|South Carolina
CO|Colorado|Colorado
CT|Connecticut|Connecticut
ND|Dakota du Nord|North Dakota
SD|Dakota du Sud|South Dakota
DE|Delaware|Delaware
DC|District de Columbia|District of Columbia
FL|Floride|Florida
GA|Géorgie|Georgia
HI|Hawaï|Hawaii
ID|Idaho|Idaho
IL|Illinois|Illinois
IN|Indiana|Indiana
IA|Iowa|Iowa
KS|Kansas|Kansas
KY|Kentucky|Kentucky
LA|Louisiane|Louisiana
ME|Maine|Maine
MD|Maryland|Maryland
MA|Massachusetts|Massachusetts
MI|Michigan|Michigan
MN|Minnesota|Minnesota
MS|Mississippi|Mississippi
MO|Missouri|Missouri
MT|Montana|Montana
NE|Nebraska|Nebraska
NV|Nevada|Nevada
NH|New Hampshire|New Hampshire
NJ|New Jersey|New Jersey
NM|Nouveau-Mexique|New Mexico
NY|New York|New York
OH|Ohio|Ohio
OK|Oklahoma|Oklahoma
OR|Oregon|Oregon
PA|Pennsylvanie|Pennsylvania
RI|Rhode Island|Rhode Island
TN|Tennessee|Tennessee
TX|Texas|Texas
UT|Utah|Utah
VT|Vermont|Vermont
VA|Virginie|Virginia
WV|Virginie-Occidentale|West Virginia
WA|Washington|Washington
WI|Wisconsin|Wisconsin
WY|Wyoming|Wyoming"""), ailleurs=R("""PR|Porto Rico|Puerto Rico|pr
VI|Îles Vierges américaines|U.S. Virgin Islands|vi
GU|Guam|Guam|gu
MP|Îles Mariannes du Nord|Northern Mariana Islands|mp
AS|Samoa américaines|American Samoa|as""")),
 'gb': dict(iso='GBR', nom='Royaume-Uni', vue=(-8.7, 49.8, 1.8, 60.9), tol=.004, mini=.0001, lac=.004, trait=.35, regions=R("""BDF|Bedfordshire|Bedfordshire|BDF CBF LUT
BRK|Berkshire|Berkshire|WBK WOK BRC WNM SLG RDG
BKM|Buckinghamshire|Buckinghamshire|BKM MIK
CAM|Cambridgeshire|Cambridgeshire|CAM PTE
CHS|Cheshire|Cheshire|CHW CHE HAL WRT
CON|Cornouailles|Cornwall|CON IOS
CMA|Cumbria|Cumbria
DBY|Derbyshire|Derbyshire|DBY DER
DEV|Devon|Devon|DEV TOB PLY
DOR|Dorset|Dorset|DOR BMH POL
DUR|Durham|County Durham|DUR HPL STT DAL
ESS|Essex|Essex|ESS SOS THR
GLS|Gloucestershire|Gloucestershire|GLS SGC
BST|Bristol|Bristol
GTL|Grand Londres|Greater London|*
GTM|Grand Manchester|Greater Manchester|WGN SKP SLF BOL TRF MAN OLD RCH TAM BUR
HAM|Hampshire|Hampshire|HAM POR STH
HEF|Herefordshire|Herefordshire
HRT|Hertfordshire|Hertfordshire
IOW|Île de Wight|Isle of Wight
KEN|Kent|Kent|KEN MDW
LAN|Lancashire|Lancashire|LAN BPL BBD
LEI|Leicestershire|Leicestershire|LEC LCE
LIN|Lincolnshire|Lincolnshire|LIN NLN NEL
MSY|Merseyside|Merseyside|WRL KWL LIV SFT SHN
WMD|Midlands de l'Ouest|West Midlands|SOL COV BIR SAW DUD WLL WLV
NFK|Norfolk|Norfolk
NTH|Northamptonshire|Northamptonshire
NBL|Northumberland|Northumberland
NTT|Nottinghamshire|Nottinghamshire|NTT NGM
OXF|Oxfordshire|Oxfordshire
RUT|Rutland|Rutland
SHR|Shropshire|Shropshire|SHR TFW
SOM|Somerset|Somerset|SOM NSM BAS
STS|Staffordshire|Staffordshire|STS STE
SFK|Suffolk|Suffolk
SRY|Surrey|Surrey
ESX|Sussex de l'Est|East Sussex|ESX BNH
WSX|Sussex de l'Ouest|West Sussex
TWR|Tyne et Wear|Tyne and Wear|NTY STY SND GAT NET
WAR|Warwickshire|Warwickshire
WIL|Wiltshire|Wiltshire|WIL SWD
WOR|Worcestershire|Worcestershire
NYK|Yorkshire du Nord|North Yorkshire|NYK YOR RCC MDB
SYK|Yorkshire du Sud|South Yorkshire|DNC ROT SHF BNS
WYK|Yorkshire de l'Ouest|West Yorkshire|CLD KIR LDS BRD WKF
ERY|Yorkshire de l'Est|East Riding of Yorkshire|ERY KHL
HLD|Highland|Highland
GMP|Aberdeen et Moray|Aberdeen and Moray|ABD ABE MRY
TAY|Tayside|Tayside|ANS DND PKN
FIF|Fife|Fife
CEN|Stirling et Falkirk|Stirling and Falkirk|CLK STG FAL
LTN|Édimbourg et Lothian|Edinburgh and Lothian|WLN EDH MLN ELN
BOR|Borders|Scottish Borders|SCB
DGY|Dumfries et Galloway|Dumfries and Galloway
SCD|Glasgow, Argyll et Ayrshire|Glasgow, Argyll and Ayrshire|AGB SAY NAY IVC RFW WDU NLK EDU GLG ERW EAY SLK
WIS|Hébrides extérieures|Outer Hebrides|ELS
ORK|Orcades|Orkney|ORK
SHT|Shetland|Shetland|ZET
GWN|Gwynedd et Anglesey|Gwynedd and Anglesey|GWN AGY
CWD|Clwyd|Clwyd|FLN WRX CWY DEN
POW|Powys|Powys
DFD|Dyfed|Dyfed|CMN PEM CGN
WGM|Swansea et Neath|Swansea and Neath|NTL SWA
MGM|Vallées de Glamorgan|Glamorgan Valleys|BGE RCT MTY CAY
SGM|Cardiff et Vale de Glamorgan|Cardiff and Vale of Glamorgan|CRF VGL
GNT|Gwent|Gwent|MON NWP TOF BGW
ANT|Antrim|Antrim|MYL BLY BLA LRN CKF NTA ANT LSB BFS
ARM|Armagh|Armagh|ARM CGV
DOW|Down|Down|NDN ARD DOW CSR BNB NYM
FER|Fermanagh|Fermanagh
LDY|Londonderry|Londonderry|DRY LMV CLR MFT
TYR|Tyrone|Tyrone|STB OMH DGN CKT"""), ailleurs=R("""IOM|Île de Man|Isle of Man|im
JEY|Jersey|Jersey|je
GGY|Guernesey|Guernsey|gg
GIB|Gibraltar|Gibraltar|gi
BMU|Bermudes|Bermuda|bm
CYM|Îles Caïmans|Cayman Islands|ky
VGB|Îles Vierges britanniques|British Virgin Islands|vg
AIA|Anguilla|Anguilla|ai
MSR|Montserrat|Montserrat|ms
TCA|Îles Turks-et-Caïcos|Turks and Caicos Islands|tc
FLK|Îles Malouines|Falkland Islands|fk
SHN|Sainte-Hélène, Ascension et Tristan da Cunha|Saint Helena, Ascension and Tristan da Cunha|sh
PCN|Îles Pitcairn|Pitcairn Islands|pn
SGS|Géorgie du Sud|South Georgia|gs""")),
 'ie': dict(iso='IRL', nom='Irlande', vue=(-10.6, 51.4, -5.9, 55.45), mini=.0001, regions=R("""CW|Carlow|Carlow
CN|Cavan|Cavan
CE|Clare|Clare
CO|Cork|Cork
DL|Donegal|Donegal
D|Dublin|Dublin
G|Galway|Galway
KY|Kerry|Kerry
KE|Kildare|Kildare
KK|Kilkenny|Kilkenny
LS|Laois|Laois
LM|Leitrim|Leitrim
LK|Limerick|Limerick
LD|Longford|Longford
LH|Louth|Louth
MO|Mayo|Mayo
MH|Meath|Meath
MN|Monaghan|Monaghan
OY|Offaly|Offaly
RN|Roscommon|Roscommon
SO|Sligo|Sligo
TA|Tipperary|Tipperary
WD|Waterford|Waterford
WH|Westmeath|Westmeath
WX|Wexford|Wexford
WW|Wicklow|Wicklow""")),
 'se': dict(iso='SWE', nom='Suède', vue=(10.8, 55.2, 24.3, 69.2), tol=.012, mini=.0008, lac=.02, trait=.8, regions=R("""BD|Norrbotten|Norrbotten
AC|Västerbotten|Västerbotten
Z|Jämtland|Jämtland
Y|Västernorrland|Västernorrland
X|Gävleborg|Gävleborg
W|Dalécarlie|Dalarna
S|Värmland|Värmland
T|Örebro|Örebro
U|Västmanland|Västmanland
C|Uppsala|Uppsala
AB|Stockholm|Stockholm
D|Södermanland|Södermanland
E|Östergötland|Östergötland
O|Västra Götaland|Västra Götaland
F|Jönköping|Jönköping
G|Kronoberg|Kronoberg
H|Kalmar|Kalmar
I|Gotland|Gotland
N|Halland|Halland
K|Blekinge|Blekinge
M|Scanie|Skåne""")),
 'no': dict(iso='NOR', nom='Norvège', vue=(4.4, 57.8, 31.3, 71.3), tol=.014, mini=.0025, lac=.02, trait=.8, regions=R("""OF|Østfold|Østfold|01
AK|Akershus|Akershus|02
OS|Oslo|Oslo|03
IN|Innlandet|Innlandet|04 05
BU|Buskerud|Buskerud|06
VF|Vestfold|Vestfold|07
TE|Telemark|Telemark|08
AG|Agder|Agder|09 10
RO|Rogaland|Rogaland|11
VL|Vestland|Vestland|12 14
MR|Møre et Romsdal|Møre og Romsdal|15
TR|Trøndelag|Trøndelag|16 17
NL|Nordland|Nordland|18
TM|Troms|Troms|19
FM|Finnmark|Finnmark|20"""), ailleurs=R("""SV|Svalbard|Svalbard|NO-21
BV|Île Bouvet|Bouvet Island|NO-X01~
JM|Jan Mayen|Jan Mayen|NO-18""")),
 'dk': dict(iso='DNK', nom='Danemark', vue=(7.9, 54.4, 15.3, 57.9), tol=.004, mini=.0004, lac=.004, regions=R("""HO|Hovedstaden|Capital Region|84
SJ|Sjælland|Zealand|85
SY|Danemark-du-Sud|Southern Denmark|83
MJ|Jutland central|Central Jutland|82
NJ|Jutland du Nord|North Jutland|81"""), ailleurs=R("""FO|Îles Féroé|Faroe Islands|fo
GL|Groenland|Greenland|gl""")),
 'fi': dict(iso='FIN', nom='Finlande', vue=(19.3, 59.6, 31.7, 70.2), tol=.012, mini=.0008, lac=.02, trait=.8, regions=R("""LA|Laponie|Lapland|10
PP|Ostrobotnie du Nord|North Ostrobothnia|14
KA|Kainuu|Kainuu|05
PK|Carélie du Nord|North Karelia|13
EK|Carélie du Sud|South Karelia|02
KY|Vallée de la Kymi|Kymenlaakso|09
UU|Uusimaa|Uusimaa|18
VS|Finlande du Sud-Ouest|Southwest Finland|19
SA|Satakunta|Satakunta|17
PO|Ostrobotnie|Ostrobothnia|12
KP|Ostrobotnie centrale|Central Ostrobothnia|07
PS|Savonie du Nord|North Savo|15
ES|Savonie du Sud|South Savo|04
KS|Finlande centrale|Central Finland|08
EP|Ostrobotnie du Sud|South Ostrobothnia|03
PI|Pirkanmaa|Pirkanmaa|11
KH|Kanta-Häme|Kanta-Häme|06
PH|Päijät-Häme|Päijät-Häme|16"""), ailleurs=R("""AX|Îles Åland|Åland Islands|ax""")),
 'is': dict(iso='ISL', nom='Islande', vue=(-24.7, 63.2, -13.3, 66.7), tol=.006, mini=.0006, lac=.01, regions=R("""RK|Région de Reykjavik|Capital Region|0 1
SN|Suðurnes|Southern Peninsula|2
VL|Ouest|West|3
VF|Fjords de l’Ouest|Westfjords|4
NV|Nord-Ouest|Northwest|5
NE|Nord-Est|Northeast|6
AL|Est|East|7
SL|Sud|South|8""")),
 'es': dict(iso='ESP', nom='Espagne', vue=(-9.4, 35.9, 4.4, 43.9), tol=.006, mini=.0008, lac=.004, trait=.7, regions=R("""GA|Galice|Galicia|C LU OR PO
AS|Asturies|Asturias|O
CB|Cantabrie|Cantabria|S
PV|Pays basque|Basque Country|BI SS VI
NC|Navarre|Navarre|NA
RI|La Rioja|La Rioja|LO
AR|Aragon|Aragon|HU TE Z
CT|Catalogne|Catalonia|B GI L T
CL|Castille-et-León|Castile and León|AV BU LE P SA SG SO VA ZA
MD|Madrid|Madrid|M
CM|Castille-La Manche|Castilla–La Mancha|AB CR CU GU TO
EX|Estrémadure|Extremadura|BA CC
VC|Communauté valencienne|Valencian Community|A CS V
MC|Murcie|Murcia|MU
AN|Andalousie|Andalusia|AL CA CO GR H J MA SE
IB|Îles Baléares|Balearic Islands|PM"""), ailleurs=R("""ICA|Îles Canaries|Canary Islands|ES-GC ES-TF
CEU|Ceuta|Ceuta|ES-CE
MEL|Melilla|Melilla|ES-ML""")),
 'pt': dict(iso='PRT', nom='Portugal', vue=(-9.6, 36.9, -6.1, 42.2), tol=.004, mini=.0004, lac=.004, trait=.5, regions=R("""VI|Viana do Castelo|Viana do Castelo|16
BR|Braga|Braga|03
VR|Vila Real|Vila Real|17
BA|Bragance|Bragança|04
PO|Porto|Porto|13
AV|Aveiro|Aveiro|01
VS|Viseu|Viseu|18
GU|Guarda|Guarda|09
CO|Coimbra|Coimbra|06
CB|Castelo Branco|Castelo Branco|05
LE|Leiria|Leiria|10
SA|Santarém|Santarém|14
LI|Lisbonne|Lisbon|11
PG|Portalegre|Portalegre|12
SE|Setúbal|Setúbal|15
EV|Évora|Évora|07
BE|Beja|Beja|02
FA|Faro (Algarve)|Faro (Algarve)|08"""), ailleurs=R("""ACO|Açores|Azores|PT-20
MAD|Madère|Madeira|PT-30""")),
 'it': dict(iso='ITA', nom='Italie', vue=(6.6, 35.4, 18.6, 47.1), tol=.006, mini=.0006, lac=.004, trait=.6, regions=R("""VA|Vallée d’Aoste|Aosta Valley|AO
PI|Piémont|Piedmont|VB CN TO AT VC NO AL BI
LG|Ligurie|Liguria|IM SP GE SV
LM|Lombardie|Lombardy|VA CO SO BG BS CR MN MI LC MB LO PV
TA|Trentin-Haut-Adige|Trentino-South Tyrol|BZ TN
VE|Vénétie|Veneto|BL VE PD RO VI VR TV
FV|Frioul-Vénétie Julienne|Friuli-Venezia Giulia|UD GO TS PN
ER|Émilie-Romagne|Emilia-Romagna|RN FE RA FC PC PR RE MO BO
TO|Toscane|Tuscany|GR LI PI LU MS SI AR FI PT PO
OM|Ombrie|Umbria|TR PG
MA|Marches|Marche|PU AN MC FM AP
LA|Latium|Lazio|LT RM VT RI FR
AB|Abruzzes|Abruzzo|TE PE CH AQ
MO|Molise|Molise|CB IS
CA|Campanie|Campania|SA NA CE BN AV
PU|Pouilles|Apulia|FG BT BA BR LE TA
BA|Basilicate|Basilicata|MT PZ
CL|Calabre|Calabria|CS KR CZ RC VV
SI|Sicile|Sicily|TP ME PA AG CL RG SR CT EN
SA|Sardaigne|Sardinia|CI SS NU OT OR VS CA OG""")),
 'sm': dict(iso='SMR', nom='Saint-Marin', osm=1, vue=(12.40, 43.89, 12.52, 43.995), regions=R("""SM|Città di San Marino|Città di San Marino|Città di San Marino
BM|Borgo Maggiore|Borgo Maggiore|Borgo Maggiore
SE|Serravalle|Serravalle|Serravalle
DO|Domagnano|Domagnano|Domagnano
FA|Faetano|Faetano|Faetano
FI|Fiorentino|Fiorentino|Fiorentino
CH|Chiesanuova|Chiesanuova|Chiesanuova
AC|Acquaviva|Acquaviva|Acquaviva
MO|Montegiardino|Montegiardino|Montegiardino""")),
 'va': dict(iso='VAT', nom='Vatican', osm=1, vue=(12.445, 41.899, 12.459, 41.908), regions=R("""PL|Place Saint-Pierre|Saint Peter’s Square|PL
BA|Basilique Saint-Pierre|Saint Peter’s Basilica|BA
MU|Palais et musées|Palace and Museums|MU
JA|Jardins du Vatican|Vatican Gardens|JA""")),
 'nr': dict(iso='NRU', nom='Nauru', osm=1, vue=(166.9, -0.56, 166.965, -0.5), regions=R('\n'.join(f'{c}|{n}|{n}|{n}' for c, n in zip('AI AB AN AR BA BO BU DE EW IJ ME NI UA YA'.split(), 'Aiwo Anabar Anetan Anibare Baitsi Boe Buada Denigomodu Ewa Ijuw Meneng Nibok Uaboe Yaren'.split())))),
}
FLEUVES = [ # noms dans Natural Earth, français, anglais, rang (petit = large)
 (('Rhine', 'Rhin', 'Rhein', 'Nederrijn', 'Waal', 'Lek'), 'Rhin', 'Rhine', 4), (('Maas', 'Meuse'), 'Meuse', 'Meuse', 5), (('Schelde', 'Escaut', 'Scheldt'), 'Escaut', 'Scheldt', 5), (('IJssel', 'Ijssel'), 'IJssel', 'IJssel', 6), (('Leie', 'Lys'), 'Lys', 'Lys', 8), (('Sambre',), 'Sambre', 'Sambre', 8), (('Ourthe',), 'Ourthe', 'Ourthe', 8), (('Semois',), 'Semois', 'Semois', 9), (('Dender', 'Dendre'), 'Dendre', 'Dender', 9),
 (('Rhone', 'Rhône'), 'Rhône', 'Rhône', 5), (('Aare',), 'Aar', 'Aare', 6), (('Reuss',), 'Reuss', 'Reuss', 7), (('Inn',), 'Inn', 'Inn', 7), (('Ticino',), 'Tessin', 'Ticino', 7), (('Limmat',), 'Limmat', 'Limmat', 9), (('Doubs',), 'Doubs', 'Doubs', 8), (('Vecht',), 'Vecht', 'Vecht', 9),
 (('Mississippi',), 'Mississippi', 'Mississippi', 4), (('Missouri',), 'Missouri', 'Missouri', 5), (('Ohio',), 'Ohio', 'Ohio', 5), (('Colorado',), 'Colorado', 'Colorado', 5), (('Rio Grande',), 'Rio Grande', 'Rio Grande', 5), (('Columbia',), 'Columbia', 'Columbia', 5), (('Arkansas',), 'Arkansas', 'Arkansas', 6), (('Snake',), 'Snake', 'Snake', 6), (('Red',), 'Rivière Rouge', 'Red River', 6), (('Tennessee',), 'Tennessee', 'Tennessee', 7), (('Hudson',), 'Hudson', 'Hudson', 7), (('Platte',), 'Platte', 'Platte', 7),
 (('Thames',), 'Tamise', 'Thames', 6), (('Severn',), 'Severn', 'Severn', 6), (('Trent',), 'Trent', 'Trent', 7), (('Great Ouse', 'Ouse'), 'Ouse', 'Ouse', 8), (('Tay',), 'Tay', 'Tay', 7), (('Clyde',), 'Clyde', 'Clyde', 8), (('Tweed',), 'Tweed', 'Tweed', 8), (('Wye',), 'Wye', 'Wye', 8), (('Mersey',), 'Mersey', 'Mersey', 8), (('Tyne',), 'Tyne', 'Tyne', 8), (('Spey',), 'Spey', 'Spey', 8), (('Shannon',), 'Shannon', 'Shannon', 6), (('Barrow',), 'Barrow', 'Barrow', 8), (('Blackwater',), 'Blackwater', 'Blackwater', 8), (('Lee',), 'Lee', 'Lee', 9), (('Bann',), 'Bann', 'Bann', 8), (('Boyne',), 'Boyne', 'Boyne', 8), (('Suir',), 'Suir', 'Suir', 8),
 (('Göta älv', 'Gta lv', 'Göta'), 'Göta älv', 'Göta älv', 7), (('Dalälven', 'Dalalven', 'Österdalälven'), 'Dalälven', 'Dalälven', 6), (('Klarälven', 'Klaralven', 'Klarälven/Trysilelva', 'Klarlven'), 'Klarälven', 'Klarälven', 7), (('Ångermanälven', 'Angermanalven', 'Ångermanalven', 'ngermanlven'), 'Ångermanälven', 'Ångermanälven', 6), (('Indalsälven', 'Indalsalven'), 'Indalsälven', 'Indalsälven', 7), (('Umeälven', 'Umealven', 'Umea'), 'Umeälven', 'Umeälven', 6), (('Luleälven', 'Lulealven', 'Lule lv', 'Lule älv'), 'Luleälven', 'Luleälven', 6), (('Torneälven', 'Tornealven', 'Torne', 'Tornionjoki', 'Muonio', 'Muonioälven'), 'Torne', 'Torne', 6), (('Glomma', 'Glåma'), 'Glomma', 'Glomma', 6), (('Lågen', 'Gudbrandsdalslågen'), 'Lågen', 'Lågen', 7), (('Tana', 'Tenojoki'), 'Tana', 'Tana', 7), (('Kemijoki', 'Kemi'), 'Kemijoki', 'Kemijoki', 6), (('Oulujoki', 'Oulu'), 'Oulujoki', 'Oulujoki', 7), (('Kokemäenjoki', 'Kokemaen', 'Kokemenjoki'), 'Kokemäenjoki', 'Kokemäenjoki', 8), (('Gudenå', 'Guden'), 'Gudenå', 'Gudenå', 8), (('Þjórsá', 'Thjórsá', 'Pjórsá', 'Þjorsá'), 'Þjórsá', 'Þjórsá', 7), (('Jökulsá á Fjöllum', 'Jokulsa a Fjollum', 'Jökulsá'), 'Jökulsá á Fjöllum', 'Jökulsá á Fjöllum', 7),
 (('Yukon',), 'Yukon', 'Yukon', 4), (('Mackenzie',), 'Mackenzie', 'Mackenzie', 4), (('St. Lawrence', 'Saint Lawrence'), 'Saint-Laurent', 'St. Lawrence', 4), (('Fraser',), 'Fraser', 'Fraser', 6), (('Saskatchewan', 'South Saskatchewan', 'North Saskatchewan'), 'Saskatchewan', 'Saskatchewan', 6), (('Nelson',), 'Nelson', 'Nelson', 6), (('Peace',), 'Rivière de la Paix', 'Peace', 6), (('Slave',), 'Rivière des Esclaves', 'Slave', 6), (('Churchill',), 'Churchill', 'Churchill', 6), (('Ottawa',), 'Outaouais', 'Ottawa', 6),
 (('Tajo', 'Tejo', 'Tagus'), 'Tage', 'Tagus', 5), (('Ebro',), 'Èbre', 'Ebro', 5), (('Duero', 'Douro'), 'Douro', 'Douro', 5), (('Guadalquivir',), 'Guadalquivir', 'Guadalquivir', 5), (('Guadiana',), 'Guadiana', 'Guadiana', 5), (('Júcar', 'Jucar'), 'Júcar', 'Júcar', 7), (('Segura',), 'Segura', 'Segura', 7), (('Miño', 'Minho', 'Mino'), 'Minho', 'Minho', 7), (('Mondego',), 'Mondego', 'Mondego', 7), (('Sado',), 'Sado', 'Sado', 8), (('Genil',), 'Genil', 'Genil', 8), (('Sil',), 'Sil', 'Sil', 9), (('Esla',), 'Esla', 'Esla', 8), (('Segre',), 'Sègre', 'Segre', 8), (('Turia',), 'Turia', 'Turia', 8), (('Zêzere', 'Zezere'), 'Zêzere', 'Zêzere', 8),
 (('Po',), 'Pô', 'Po', 4), (('Tevere', 'Tiber'), 'Tibre', 'Tiber', 5), (('Arno',), 'Arno', 'Arno', 6), (('Adige', 'Etsch'), 'Adige', 'Adige', 6), (('Piave',), 'Piave', 'Piave', 7), (('Tagliamento',), 'Tagliamento', 'Tagliamento', 8), (('Adda',), 'Adda', 'Adda', 7), (('Tanaro',), 'Tanaro', 'Tanaro', 7), (('Volturno',), 'Volturno', 'Volturno', 7), (('Ofanto',), 'Ofanto', 'Ofanto', 8), (('Oglio',), 'Oglio', 'Oglio', 8), (('Mincio',), 'Mincio', 'Mincio', 8), (('Reno',), 'Reno', 'Reno', 8)]
arr = lambda g, n: json.loads(json.dumps(mapping(g)), parse_float=lambda x: round(float(x), n))
lit = lambda n: [f for f in json.load(open(f'{S}/{n}.json'))['features'] if f['geometry']]
polys = lambda g: MultiPolygon([p for p in getattr(g, 'geoms', [g]) if p.geom_type == 'Polygon'])
centre = lambda g: polylabel(max(g.geoms, key=lambda p: p.area), max(g.area ** .5 / 60, 1e-4))
def ecrire(D, n, fs, dec=4):
    D.mkdir(exist_ok=True, parents=True); p = D / f'{n}.geojson'
    p.write_text(json.dumps({'type': 'FeatureCollection', 'features': [{'type': 'Feature', 'properties': q, 'geometry': arr(g, dec)} for g, q in fs]}, ensure_ascii=False, separators=(',', ':')), 'utf8'); print(n, len(fs), p.stat().st_size // 1024, 'ko')
def sil(g): # silhouette pour les boutons, dans un carré de 24
    g = max(g.geoms, key=lambda p: p.area); m = lambda x, y: (x * math.pi / 180, math.asinh(math.tan(y * math.pi / 180)))
    c = LineString([m(*q) for q in g.exterior.coords]); x0, y0, x1, y1 = c.bounds; k = 20 / max(x1 - x0, y1 - y0)
    c = LineString([(12 + (x - (x0 + x1) / 2) * k, 12 - (y - (y0 + y1) / 2) * k) for x, y in c.coords]).simplify(.35)
    return 'M' + 'L'.join(f'{x:.1f} {y:.1f}' for x, y in c.coords[:-1]) + 'z'
def adm(iso): # une région peut être en plusieurs morceaux, sous le même code
    d = {}
    for f in lit('adm1'):
        if f['properties']['iso_a2'] == iso.upper(): d.setdefault(f['properties']['iso_3166_2'], []).append(shape(f['geometry']).buffer(0))
    return {k: unary_union(v) if len(v) > 1 else v[0] for k, v in d.items()}
def raccorder(pays, cadre, iso, jeu): # la bande de terres voisines qui touche le pays : aucune mer ne se glisse entre les deux
    v = [shape(f['geometry']).buffer(0).intersection(cadre) for f in lit('ne_10m_admin_0_countries') if f['properties']['ADM0_A3'] != iso]
    v = unary_union([g for g in v if not g.is_empty]).intersection(pays.buffer(jeu * 40))
    b, g = (2, unary_union([v, pays.intersection(v.buffer(jeu * 8))])) if 'tol' in REGLAGES.get(code, {}) else (16, unary_union([v, pays]))
    return polys(g.buffer(jeu, b).buffer(-jeu, b).difference(pays.buffer(-jeu)).simplify(max(jeu / 5, P.get('tol', 0) / 2 if code != 'fr' else 0)))

if code == 'fr': # Outre-mer : ajouté aux fonds de la métropole (dossier allege/)
    D = ici / 'donnees' / 'allege'; pm, pf, nc, wf, bl, mf, tf = (adm(c) for c in ('pm', 'pf', 'nc', 'wf', 'bl', 'mf', 'tf')); tf = {k: g for k, g in tf.items() if g.centroid.y < -30}
    T = [('971', 'Guadeloupe', '971-guadeloupe'), ('972', 'Martinique', '972-martinique'), ('973', 'Guyane', '973-guyane'), ('974', 'La Réunion', '974-la-reunion'), ('976', 'Mayotte', '976-mayotte'),
         ('975', 'Saint-Pierre-et-Miquelon', pm), ('977', 'Saint-Barthélemy', bl), ('978', 'Saint-Martin', mf), ('984', 'Terres australes et antarctiques', tf), ('986', 'Wallis-et-Futuna', wf), ('987', 'Polynésie française', pf), ('988', 'Nouvelle-Calédonie', nc)]
    regs = []
    for c, n, s in T:
        g = shape(json.load(open(f'{S}/{s}.json')).get('geometry')) if isinstance(s, str) else unary_union(list(s.values()))
        g = polys(shapely.make_valid(g.buffer(0))); g = polys(shapely.make_valid(g.simplify({'973': .006, '988': .004, '984': .006}.get(c, .0012)))); m = max(p.area for p in g.geoms)
        g = MultiPolygon([p for p in g.geoms if p.area > (0 if c in ('987', '986') else m * 2e-4)]); p = centre(g) if c != '987' else Point(-149.45, -17.65)
        regs.append((g, {'code': c, 'nom': n, 'x': round(p.x, 3), 'y': round(p.y, 3), 'om': 1}))
    for n, plus in (('departements', regs), ('pays', [(polys(unary_union([p for g, _ in regs for p in g.geoms])), {'om': 1})])):
        f = D / f'{n}.geojson'; d = json.loads(f.read_text('utf8')); d['features'] = [x for x in d['features'] if not x['properties'].get('om')] + [{'type': 'Feature', 'properties': q, 'geometry': arr(g, 4)} for g, q in plus]
        f.write_text(json.dumps(d, ensure_ascii=False, separators=(',', ':')), 'utf8'); print(n, len(d['features']), f.stat().st_size // 1024, 'ko')
    g = next(g for g, q in regs if q['code'] == '973'); f = D / 'raccord.geojson'; d = json.loads(f.read_text('utf8'))
    d['features'] = [x for x in d['features'] if not x['properties'].get('om')] + [{'type': 'Feature', 'properties': {'om': 1}, 'geometry': arr(raccorder(g, box(-60, 0, -48, 9), 'FRA', .02), 4)}]
    f.write_text(json.dumps(d, ensure_ascii=False, separators=(',', ':')), 'utf8')
    for g, q in regs: print(q['code'], [round(v, 2) for v in g.bounds], sil(g)[:40])
    sys.exit()

P = REGLAGES[code]; D = ici / 'donnees' / code; petit = P.get('osm'); jeu = .0006 if petit else .015; vue = box(*P['vue'])
x0, y0, x1, y1 = P['vue']; cadre = box(x0 - 8, y0 - 6, x1 + 8, y1 + 6)
if petit:
    o = json.load(open(f'{S}/osm.json')); G = [polys(shape(o[f'{code}|{v[2]}']).buffer(0)) for v in P['regions'].values()]
    if code == 'mc': # les quartiers d'OpenStreetMap se recouvrent parfois d'un trait, et débordent sur le port
        for i in range(len(G)): G[i] = polys(G[i].difference(unary_union(G[:i])).buffer(0)) if i else G[0]
else:
    a = adm(code); pre = {k.split('-')[1]: g for k, g in a.items()}; 
    G = [[*v[2:3], c][0].split() for c, v in P['regions'].items()]; pris = {k for g in G for k in g}; londres = [k for k, g in pre.items() if box(-.52, 51.28, .34, 51.7).contains(g) and k not in pris]
    G = [polys(unary_union([pre[k] for k in (londres if g == ['*'] else g)]).buffer(1e-6)) for g in G] # une région peut réunir plusieurs codes (comtés d'Angleterre) ; « * » : les arrondissements de Londres
    if code in ('gb', 'ie'): print('codes sans région', [k for k in pre if k not in pris and k not in londres])
    G = [MultiPolygon([shapely.transform(p, lambda q: q - [360, 0]) if code == 'us' and p.centroid.x > 0 else p for p in g.geoms]) for g in G] # les Aléoutiennes passent la ligne de changement de date
if code == 'no': G = [MultiPolygon([p for p in g.geoms if p.centroid.x > 0]) for g in G] # Jan Mayen est rattachée au Nordland, bien plus loin
G = [polys(shapely.make_valid(g)) for g in shapely.coverage_simplify([g for g in G], {'mc': 1e-5, 'va': 5e-6, 'sm': 5e-5, 'nr': 5e-5}.get(code, 2e-4) if petit else P.get('tol', .002))]
regions = []
for (c, (fr, en, *_)), g in zip(P['regions'].items(), G):
    g = MultiPolygon([p for p in g.geoms if p.area > (1e-9 if petit else P.get('mini', 1e-5)) or p.area == max(q.area for q in g.geoms)]); p = centre(g)
    regions.append((g, {'code': c, 'nom': fr, 'nom_en': en, 'x': round(p.x, 4), 'y': round(p.y, 4)}))
# Les îles lointaines du pays : dessinées avec le reste, marquées « om » (elles ne comptent pas dans le cadre du pays)
loin = []
for c, (fr, en, src) in P.get('ailleurs', {}).items():
    g = adm(src[:2] if '-' in src else src); g = unary_union([g[k] for k in src.split()]) if '-' in src else unary_union(list(g.values())); g = MultiPolygon([p for p in g.geoms if p.centroid.x < 0]) if c == 'JM' else g; g = polys(shapely.make_valid(polys(g).simplify(.03 if c == 'GL' else .01 if c == 'SV' else .002))); g = MultiPolygon([p for p in g.geoms if p.area > (.01 if c == 'GL' else .002 if c == 'SV' else 0)]); p = centre(g)
    loin.append((g, {'code': c, 'nom': fr, 'nom_en': en, 'x': round(p.x, 3), 'y': round(p.y, 3), 'om': 1})); print(c, [round(v, 2) for v in g.bounds])
e = jeu / 20; gros = 'tol' in P; J = dict(join_style='mitre') if gros else {}; pays = polys(unary_union([g.buffer(e, **J) for g, _ in regions]).buffer(-e, **J))
pays = MultiPolygon([Polygon(p.exterior, [i for i in p.interiors if Polygon(i).area > (1e-6 if petit else .002)]) for p in pays.geoms]); dec = 5 if petit else 3 if gros else 4
ecrire(D, 'departements', regions + loin, dec); ecrire(D, 'pays', [(pays, {'nom': P['nom']})] + ([(polys(unary_union([p for g, _ in loin for p in g.geoms])), {'om': 1})] if loin else []), dec); ecrire(D, 'raccord', [(raccorder(pays, cadre, P['iso'], jeu), {})], dec)
fr = [shape(f['geometry']).intersection(cadre).difference(pays.buffer(jeu * 3)) for f in lit('ne_10m_admin_0_boundary_lines_land')]
ecrire(D, 'frontieres_ne', [(g.simplify(max(.004, P.get('tol', 0) / 2)), {}) for g in fr if not g.is_empty and 'Line' in g.geom_type])
riv = [(f['properties'].get('name'), shape(f['geometry'])) for n in ('ne_10m_rivers_lake_centerlines', 'ne_10m_rivers_europe') for f in lit(n)]
def lisse(c, k=3):
    for _ in range(k): c = [c[0]] + [q for a, b in zip(c, c[1:]) for q in ((.75 * a[0] + .25 * b[0], .75 * a[1] + .25 * b[1]), (.25 * a[0] + .75 * b[0], .25 * a[1] + .75 * b[1]))] + [c[-1]]
    return c
eau, noms = [], []
for ns, f, en, rang in FLEUVES:
    g = [x.intersection(cadre) for n, x in riv if n in ns]; g = [x for x in g if x.intersects(vue)]
    if not g: continue
    g = unary_union(g); g = linemerge(g) if g.geom_type == 'MultiLineString' else g; q = {'nom': f, 'nom_en': en, 'rang': rang}; eau.append((g.simplify(max(.002, P.get('tol', .002) / 2)), q))
    dans = g.intersection(pays.buffer(.05)); dans = linemerge(dans) if dans.geom_type == 'MultiLineString' else dans
    noms += [(LineString(lisse(list(l.simplify(max(.025, P.get('tol', 0) * 3)).coords), 2 if gros else 3)), q) for l in getattr(dans, 'geoms', [dans]) if l.geom_type == 'LineString' and l.length > P.get('trait', .35)]
ecrire(D, 'cours_eau_ne', eau, min(dec, 4)); ecrire(D, 'cours_eau_etiquettes', noms, min(dec, 4)); print([q['nom'] for _, q in eau], sorted({n for n, x in riv if n and x.intersects(vue)}))
ecrire(D, 'lacs', [(shape(f['geometry']).simplify(P.get('tol', .002)), {}) for n in ('ne_10m_lakes', 'ne_10m_lakes_europe') for f in lit(n) if shape(f['geometry']).intersects(vue) and shape(f['geometry']).area > P.get('lac', .002)])
print('dessin', sil(pays)); print('vue', [round(v, 3) for v in pays.bounds]) # à recopier dans LISTE, js/pays.js

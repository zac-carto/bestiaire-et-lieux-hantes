"""Prépare les fonds d'un pays (contour, régions, voisins, fleuves, lacs) à partir de Natural Earth et d'un fichier de régions.
Usage : python preparer_fonds.py DOSSIER_SOURCES DOSSIER_DU_PAYS. Demande shapely. Réglages en tête, à copier pour un nouveau pays."""
import json,sys,os
from shapely.geometry import shape,mapping,box,MultiPolygon,LineString,MultiLineString
from shapely.ops import unary_union,linemerge,polylabel
S,D=sys.argv[1:3]
ISO,CADRE='DEU',box(-12,38,34,64)
VUE=box(5.2,46.8,15.6,55.4)
NOMS={'Baden-Württemberg':'Bade-Wurtemberg','Bayern':'Bavière','Berlin':'Berlin','Brandenburg':'Brandebourg','Bremen':'Brême','Hamburg':'Hambourg','Hessen':'Hesse','Mecklenburg-Vorpommern':'Mecklembourg-Poméranie','Niedersachsen':'Basse-Saxe','Nordrhein-Westfalen':'Rhénanie-du-Nord-Westphalie','Rheinland-Pfalz':'Rhénanie-Palatinat','Saarland':'Sarre','Sachsen-Anhalt':'Saxe-Anhalt','Sachsen':'Saxe','Schleswig-Holstein':'Schleswig-Holstein','Thüringen':'Thuringe'}
FLEUVES=[ # noms dans Natural Earth, français, anglais, rang (petit = large)
 (('Rhine','Rhin','Rhein','Nederrijn'),'Rhin','Rhine',4),(('Elbe',),'Elbe','Elbe',5),(('Donau',),'Danube','Danube',4),(('Oder',),'Oder','Oder',5),(('Weser',),'Weser','Weser',6),(('Main',),'Main','Main',7),
 (('Mosel','Moselle'),'Moselle','Moselle',7),(('Ems',),'Ems','Ems',8),(('Inn',),'Inn','Inn',7),(('Maas','Meuse'),'Meuse','Meuse',8),(('Vltava',),'Vltava','Vltava',9),(('Neckar',),'Neckar','Neckar',8),(('Saale',),'Saale','Saale',8),(('Spree',),'Spree','Spree',9),(('Isar',),'Isar','Isar',8),(('Aller',),'Aller','Aller',9),(('Fulda',),'Fulda','Fulda',9),(('Werra',),'Werra','Werra',9),(('Havel',),'Havel','Havel',9),(('Lippe',),'Lippe','Lippe',9),(('Sarre',),'Sarre','Saar',9),(('Luzicka Nisa',),'Neisse','Neisse',9),(('Unstrut',),'Unstrut','Unstrut',10),(('Regnitz',),'Regnitz','Regnitz',10)]
r=lambda g,n=4:json.loads(json.dumps(mapping(g)),parse_float=lambda x:round(float(x),n))
def ecrire(n,fs):
    json.dump({'type':'FeatureCollection','features':[{'type':'Feature','properties':p,'geometry':r(g)} for g,p in fs]},open(f'{D}/{n}.geojson','w'),ensure_ascii=False,separators=(',',':'));print(n,len(fs),os.path.getsize(f'{D}/{n}.geojson')//1024,'ko')
lit=lambda n:[f for f in json.load(open(f'{S}/{n}.json'))['features'] if f['geometry']]
polys=lambda g:MultiPolygon([p for p in getattr(g,'geoms',[g]) if p.geom_type=='Polygon'])
import shapely
regs=lit('laender');cov=[shape(f['geometry']).buffer(0) for f in regs]
cov=shapely.coverage_simplify(cov,.004) if hasattr(shapely,'coverage_simplify') else cov
regions=[]
for f,g in zip(regs,cov):
    n=f['properties']['name'];g=polys(shapely.make_valid(g));h=g
    if n=='Brandenburg':h=max((p for p in getattr(shapely.difference(g,box(12.7,52.2,13.9,52.8)),'geoms',[g])),key=lambda p:p.area)
    c=polylabel(max(getattr(h,'geoms',[h]),key=lambda p:p.area),.01)
    if n=='Brandenburg':c=shapely.Point(13.6,51.95)
    if n=='Bremen':c=shapely.Point(8.8,53.08)
    if n=='Niedersachsen':c=shapely.Point(9.3,52.7)
    regions.append((MultiPolygon([p for p in g.geoms if p.area>2e-5]),{'code':f['properties']['id'][3:],'nom':NOMS[n],'nom_de':n,'x':round(c.x,3),'y':round(c.y,3)}))
pays=polys(unary_union([g.buffer(.0008) for g,_ in regions]).buffer(-.0008))
pays=MultiPolygon([shapely.Polygon(p.exterior,[i for i in p.interiors if shapely.Polygon(i).area>.002]) for p in pays.geoms if p.area>3e-5])
ecrire('departements',regions);ecrire('pays',[(pays,{'nom':'Allemagne'})])
b=unary_union([g.boundary for g,_ in regions]);inner=b.difference(pays.boundary.buffer(.006));ecrire('limites_departements',[(linemerge(inner) if inner.geom_type!='LineString' else inner,{})])
v=[shape(f['geometry']).buffer(0).intersection(CADRE) for f in lit('ne_10m_admin_0_countries') if f['properties']['ADM0_A3']!=ISO];v=unary_union([g for g in v if not g.is_empty])
v=unary_union([v,pays]).buffer(.015).buffer(-.015).simplify(.004);v=MultiPolygon([p for p in polys(v).geoms if p.area>.0008]);ecrire('pays_voisins_ne',[(v,{})])
fr=[shape(f['geometry']).intersection(CADRE).difference(pays.buffer(.05)) for f in lit('ne_10m_admin_0_boundary_lines_land')];ecrire('frontieres_ne',[(g.simplify(.004),{}) for g in fr if not g.is_empty and 'Line' in g.geom_type])
riv=[(f['properties'].get('name'),shape(f['geometry'])) for n in('ne_10m_rivers_lake_centerlines','ne_10m_rivers_europe') for f in lit(n)]
def lisse(c,k=2):
    for _ in range(k):c=[c[0]]+[q for a,b in zip(c,c[1:]) for q in((.75*a[0]+.25*b[0],.75*a[1]+.25*b[1]),(.25*a[0]+.75*b[0],.25*a[1]+.75*b[1]))]+[c[-1]]
    return c
eau,noms=[],[]
for ns,f,e,rang in FLEUVES:
    g=[x.intersection(CADRE) for n,x in riv if n in ns]
    g=[x for x in g if x.intersects(VUE)]
    if not g:print('absent',ns);continue
    g=unary_union(g);g=linemerge(g) if g.geom_type=='MultiLineString' else g
    P={'nom':f,'nom_en':e,'rang':rang};eau.append((g.simplify(.002),P))
    dans=g.intersection(pays.buffer(.05));dans=linemerge(dans) if dans.geom_type=='MultiLineString' else dans
    for l in getattr(dans,'geoms',[dans]):
        if l.geom_type=='LineString' and l.length>.5:noms.append((LineString(lisse(list(l.simplify(.035).coords),3)),P))
ecrire('cours_eau_ne',eau);ecrire('cours_eau_etiquettes',noms)
la=[(shape(f['geometry']).simplify(.002),{}) for n in('ne_10m_lakes','ne_10m_lakes_europe') for f in lit(n) if shape(f['geometry']).intersects(VUE) and shape(f['geometry']).area>.004 and f['properties'].get('name')!='IJsselmeer'];ecrire('lacs',la)
# Silhouette du pays, pour le bouton « tout le pays » et le choix du pays (carré de 24)
import math
def sil(g):
    g=max(g.geoms,key=lambda p:p.area) if g.geom_type=='MultiPolygon' else g
    m=lambda x,y:(x*math.pi/180,math.asinh(math.tan(y*math.pi/180)));c=LineString([m(*q) for q in g.exterior.coords]);x0,y0,x1,y1=c.bounds;k=20/max(x1-x0,y1-y0);c=LineString([(12+(x-(x0+x1)/2)*k,12-(y-(y0+y1)/2)*k) for x,y in c.coords]).simplify(.35);return 'M'+'L'.join(f'{x:.1f} {y:.1f}' for x,y in c.coords[:-1])+'z'
print(sil(pays))  # à coller dans « dessin », js/pays.js

# Ordre des 26 provinces = ordre de carte/COD.json n[0] (geoBoundaries)
PROV=['Bas-Uélé','Haut-Katanga','Haut-Lomami','Haut-Uélé','Ituri','Kasaï','Kasaï-Central','Kasaï-Oriental','Kinshasa (ville-province)','Kongo-Central','Kwango','Kwilu','Lomami','Lualaba','Mai-Ndombe','Maniema','Mongala','Nord-Kivu','Nord-Ubangi','Sankuru','Sud-Kivu','Sud-Ubangi','Tanganyika','Tshopo','Tshuapa','Équateur']
CHEF={'Bas-Uélé':'Buta','Haut-Katanga':'Lubumbashi','Haut-Lomami':'Kamina','Haut-Uélé':'Isiro','Ituri':'Bunia','Kasaï':'Tshikapa','Kasaï-Central':'Kananga','Kasaï-Oriental':'Mbuji-Mayi','Kinshasa (ville-province)':'Kinshasa','Kongo-Central':'Matadi','Kwango':'Kenge','Kwilu':'Bandundu','Lomami':'Kabinda','Lualaba':'Kolwezi','Mai-Ndombe':'Inongo','Maniema':'Kindu','Mongala':'Lisala','Nord-Kivu':'Goma','Nord-Ubangi':'Gbadolite','Sankuru':'Lusambo','Sud-Kivu':'Bukavu','Sud-Ubangi':'Gemena','Tanganyika':'Kalemie','Tshopo':'Kisangani','Tshuapa':'Boende','Équateur':'Mbandaka'}
# Valeurs EDS-RDC 2023-2024 (DHS CD2023DHS), lignes « préférées », recopiées du connecteur DHS le 25 déc. 2026
# ordre de saisie ci-dessous :
ORD=['Kinshasa (ville-province)','Kongo-Central','Kwango','Kwilu','Mai-Ndombe','Équateur','Mongala','Nord-Ubangi','Sud-Ubangi','Tshuapa','Bas-Uélé','Haut-Uélé','Ituri','Tshopo','Nord-Kivu','Maniema','Sud-Kivu','Haut-Katanga','Haut-Lomami','Lualaba','Tanganyika','Kasaï-Oriental','Lomami','Sankuru','Kasaï','Kasaï-Central']
RAW={
'CM_ECMR_C_U5M':[52,55,68,64,44,59,160,65,110,124,54,41,84,83,41,109,89,94,127,127,68,95,96,126,95,138],
'CN_NUTS_C_HA2':[14.2,45.5,59.5,46.2,38.7,34.8,43.1,50.3,53.6,44,47.2,34.5,51.2,45,55.9,56.7,48,44.1,45.5,50.9,45.9,46.1,40,42.7,42.4,52.5],
'CN_NUTS_C_WH2':[5.1,8.8,14.7,10,16.1,7.4,6,4.8,2.3,8.1,13.3,5,3.8,9,2.3,8.8,6.7,5.3,8.4,6.5,5.4,8.5,8.4,6.3,14.5,5.3],
'CN_ANMC_C_ANY':[61.2,67.8,75.1,78.5,59.2,75.2,58.5,50.4,61.1,80.4,69.4,56.2,58.1,64.2,45.8,70.9,59.1,55.2,63.1,71.8,71.2,66.3,61.6,70.2,60.8,65.8],
'ML_PMAL_C_RDT':[5.1,50.8,50.2,29.6,15.4,21.7,11.9,23.7,26.1,42,61,20.4,33.7,43.8,8.5,57.4,22.6,20.5,44.2,50.2,44.8,43.1,52.1,41.9,37.5,58.3],
'ML_NETC_C_ITN':[38.1,56.9,41.7,74.3,88.4,75.6,80.2,85.7,75.5,55.7,51.2,83.4,35.6,72,36,48.3,47.2,82.8,84.9,71.6,69.9,62.4,56.8,33.1,40,35.9],
'CH_VACC_C_BAS':[41.6,18.9,13.7,13.4,14.9,9.7,2.3,24.3,11.3,1,4.2,4.4,24.7,6.4,38.4,2.5,23.8,20.5,16.3,20.1,12.4,26.1,13.8,17.1,16.1,41.3],
'CH_VACC_C_NON':[0.8,36.3,22.4,16.9,37,39.8,50.2,30.7,50.8,43.1,38,37.5,10.6,27.9,2.3,47.5,17.1,18.1,29.7,18.8,41,10.7,22.6,43.5,39.1,4.6],
'CH_DIAR_C_DIA':[11.8,5.2,12.1,10.7,7.2,11.4,14.3,15.6,14.9,18.6,20,21.9,20.7,14.8,10.5,15.5,14.4,14.1,15.2,16.7,5.7,22.1,9.6,10.1,18.3,24.4],
'RH_ANCN_W_N4P':[69.2,46.6,28.5,49.3,62.4,48.7,45.6,40.7,39.7,23.8,23.8,30.5,39.3,49.3,50.6,29.7,61.3,48,34.4,56.8,25,34.7,31.7,14.1,26.5,43.3],
'RH_DELP_C_DHF':[97.4,94.6,76.8,92.4,92.2,63.4,63.3,69.3,71.1,38.1,59.1,73,96,72.6,98.9,71.4,97.4,91.6,64.5,90.4,39,87.5,75.6,42.4,84.3,91.3],
'FP_CUSM_W_MOD':[17.8,10.8,6.3,11,11.3,14.7,9,7.4,11.6,11,1.6,13.3,14.7,9.1,19.7,5.5,5.5,17.7,3.1,4.2,1.9,6.1,3.6,3.4,7.4,11.7],
}
NAT={'CM_ECMR_C_U5M':93,'CN_NUTS_C_HA2':44.7,'CN_NUTS_C_WH2':7.2,'CN_ANMC_C_ANY':63.6,'ML_PMAL_C_RDT':32.8,'ML_NETC_C_ITN':57,'CH_VACC_C_BAS':20.9,'CH_VACC_C_NON':22.7,'CH_DIAR_C_DIA':14.1,'RH_ANCN_W_N4P':44.9,'RH_DELP_C_DHF':83.3,'FP_CUSM_W_MOD':10.7}
# id, libellé court, définition, unité, sens (+1 plus haut = mieux, -1 plus haut = pire), groupe
IND=[
('ML_PMAL_C_RDT','Paludisme chez l’enfant','Enfants de 6 à 59 mois dont le test de diagnostic rapide du paludisme est positif','%',-1,'Maladies'),
('CH_DIAR_C_DIA','Diarrhée chez l’enfant','Enfants de moins de 5 ans qui ont eu la diarrhée dans les deux semaines avant l’enquête','%',-1,'Maladies'),
('CN_ANMC_C_ANY','Anémie chez l’enfant','Enfants de 6 à 59 mois atteints d’anémie (tous degrés)','%',-1,'Maladies'),
('CN_NUTS_C_HA2','Malnutrition chronique','Enfants de moins de 5 ans en retard de croissance (taille trop petite pour l’âge)','%',-1,'Nutrition'),
('CN_NUTS_C_WH2','Malnutrition aiguë','Enfants de moins de 5 ans émaciés (poids trop faible pour la taille)','%',-1,'Nutrition'),
('CM_ECMR_C_U5M','Mortalité des moins de 5 ans','Décès avant 5 ans pour 1 000 naissances vivantes, période de 10 ans avant l’enquête','‰',-1,'Mortalité'),
('CH_VACC_C_BAS','Enfants complètement vaccinés','Enfants de 12 à 23 mois qui ont reçu les 8 vaccins de base','%',1,'Prévention'),
('CH_VACC_C_NON','Enfants « zéro dose »','Enfants de 12 à 23 mois qui n’ont reçu aucun vaccin','%',-1,'Prévention'),
('ML_NETC_C_ITN','Moustiquaire imprégnée','Enfants de moins de 5 ans qui ont dormi sous une moustiquaire imprégnée la nuit avant l’enquête','%',1,'Prévention'),
('RH_ANCN_W_N4P','Consultations prénatales (4 ou plus)','Femmes ayant accouché dans les deux ans avant l’enquête qui ont fait au moins 4 consultations prénatales','%',1,'Santé maternelle'),
('RH_DELP_C_DHF','Accouchement en établissement de santé','Naissances des deux ans avant l’enquête qui ont eu lieu dans un établissement de santé','%',1,'Santé maternelle'),
('FP_CUSM_W_MOD','Contraception moderne','Femmes en union qui utilisent une méthode contraceptive moderne','%',1,'Santé maternelle'),
]
NOTE_NAT={'CM_ECMR_C_U5M':'Moyenne nationale sur 5 ans avant l’enquête (les provinces portent sur 10 ans, pour avoir assez de naissances).'}
SRC_EDS={'t':'Enquête démographique et de santé de la RDC (EDS-RDC) 2023-2024, Institut national de la statistique et ministère de la Santé, avec The DHS Program. Données publiées le 18 août 2025 ; lues le 25 décembre 2026.','u':'https://dhsprogram.com/'}

# Épidémies
SRC_DON={'t':'OMS, Disease Outbreak News « Ebola disease caused by Bundibugyo virus – Democratic Republic of the Congo », publié le 18 décembre 2026 (chiffres au 15 décembre 2026).','u':'https://www.who.int/emergencies/disease-outbreak-news/item/2026-DON636'}
SRC_CDC={'t':'CDC (États-Unis), « History of Ebola Disease Outbreaks », page consultée le 25 décembre 2026.','u':'https://www.cdc.gov/ebola/outbreaks'}
SRC_CHOL={'t':'ONU Info, « RDC : le choléra progresse sur fond d’épidémie d’Ebola », 14 octobre 2026, chiffres de l’OMS.','u':'https://news.un.org/fr/story/2026/10/1159662'}
SRC_MPOX={'t':'OMS, Mpox : rapport de situation multi-pays n° 69, publié le 14 septembre 2026.','u':'https://cdn.who.int/media/docs/default-source/_sage-2026/multi-country-outbreak-of-mpox--external-situation-report_69.pdf'}
EBOLA26={'Ituri':8647,'Nord-Kivu':3982,'Haut-Uélé':613,'Tshopo':121,'Bas-Uélé':13,'Nord-Ubangi':11,'Sud-Kivu':3,'Sud-Ubangi':2}
EBOLA26_TOT={'cas':13392,'deces':6710,'zones':69,'au':'15 décembre 2026'}
# Épidémies passées (CDC), rattachées aux provinces actuelles
EBOLA_HIST=[
(1976,'Près de Yambuku (ancienne province de l’Équateur, aujourd’hui Mongala)','Mongala',318,280,'Ebola Zaïre'),
(1977,'Village de Tandala (aujourd’hui Sud-Ubangi)','Sud-Ubangi',1,1,'Ebola Zaïre'),
(1995,'Kikwit et environs (aujourd’hui Kwilu)','Kwilu',315,254,'Ebola Zaïre'),
(2007,'Zones de santé de Luebo et Mweka (ancien Kasaï-Occidental, aujourd’hui Kasaï)','Kasaï',264,187,'Ebola Zaïre'),
(2008,'Zones de santé de Mweka et Luebo (aujourd’hui Kasaï)','Kasaï',32,15,'Ebola Zaïre'),
(2012,'Zone de santé d’Isiro (ancienne Province Orientale, aujourd’hui Haut-Uélé)','Haut-Uélé',62,34,'Ebola Bundibugyo'),
(2014,'Environs de Boende (aujourd’hui Tshuapa)','Tshuapa',69,49,'Ebola Zaïre'),
(2017,'Zone de santé de Likati, Bas-Uélé','Bas-Uélé',8,4,'Ebola Zaïre'),
(2018,'Région de Bikoro, Équateur','Équateur',54,33,'Ebola Zaïre'),
(2018,'Nord-Kivu, avec des cas en Ituri et au Sud-Kivu (épidémie de 2018 à 2020)','Nord-Kivu',3481,2299,'Ebola Zaïre'),
(2020,'Mbandaka, Équateur','Équateur',130,55,'Ebola Zaïre'),
(2021,'Zone de santé de Biena, Nord-Kivu (février à mai)','Nord-Kivu',12,6,'Ebola Zaïre'),
(2021,'Zone de santé de Beni, Nord-Kivu (octobre à décembre)','Nord-Kivu',11,9,'Ebola Zaïre'),
(2022,'Ville de Mbandaka, Équateur (avril à juillet)','Équateur',5,5,'Ebola Zaïre'),
(2022,'Zone de santé de Beni, Nord-Kivu (août à septembre)','Nord-Kivu',1,1,'Ebola Zaïre'),
(2025,'Zone de santé de Bulape, Kasaï (septembre à décembre)','Kasaï',64,45,'Ebola Zaïre'),
]
EBOLA_2018_AUSSI=['Ituri','Sud-Kivu']
CHOL_TOP=['Sud-Kivu','Nord-Kivu','Haut-Katanga']
CHOL={'cas':'plus de 51 412','deces':'1 487','periode':'du début de 2026 à fin septembre 2026','prov':21}
MPOX={'mois':'juillet 2026','cas':85,'deces':0}

import collections
rows=collections.OrderedDict()
h=None
for l in open('log.txt'):
    l=l.rstrip('\n')
    if l.startswith('@ '):
        p=l.split(' ',3); h=(p[2],p[1][:8])
    elif '/' not in l and h and h[0]>='13:30':
        rows.setdefault(l,[]).append(h)
K={
'GLASS_COUNT_FORECAST':('forecast',''),
'GLASS_COUNT_READ':('MEASURED by a tool, the script own count; no cloth posed',''),
'SLEEVE_THROUGH_GLASS_BY_FILE':('BY FILE',''),
'SLEEVE_UNDER_CLOTH_LEFT_FORECAST':('forecast',''),
'SLEEVE_UNDER_CLOTH_LEFT_READ':('MEASURED BY CLOTH, left arm, rough tier',''),
'SLEEVE_IN_THINGS_BY_RECORD':('BY RECORD','by its title, the four finds of cloth inside a thing: the lines (a) to (d) of the NOT MET list'),
'TAKE_ALL_CLOTHS_FORECAST':('forecast',''),
'TAKE_ALL_CLOTHS_READ':('MEASURED BY CLOTH, 100 starts, both tiers',''),
'WAY_COUNTS_ARM_ON_PAPER':('ON PAPER: BY FILE and BY RECORD, with forecasts','B6508 (2): the paper widths stay as written, no trial opens'),
'SLEEVE_RUN_ON_FORECAST':('forecast',''),
'SLEEVE_RUN_ON_READ':('MEASURED BY CLOTH, right, rough tier',''),
'ARM_SUM_FORECAST':('forecast',''),
'ARM_SUM_READ':('BY SUM beside the cloth ticks on record',''),
'ARM_WIDTHS_FORECAST':('forecast',''),
'ARM_WIDTHS_READ':('BY SUM','B6508 (2): the widths stay as written, no trial opens'),
'CLOTH_NEAR_DIE_FORECAST':('forecast (two pushes)',''),
'CLOTH_NEAR_DIE_READ':('MEASURED BY CLOTH, left, dice.0','bears on line (d) of the NOT MET list'),
'KEEP_OUT_FORECAST':('forecast',''),
'KEEP_OUT_BY_SUM':('BY SUM ON BALLS','B6545 (1): a sum and no more. Its lift row read on cloth at 3:32 PM: the cloth 9.55 to 20.69 mm off where the sum says 0 (ELBOW_ON_CLOTH_READ)'),
'OVER_CLOTH_FORECAST':('forecast',''),
'OVER_CLOTH_READ':('MEASURED BY CLOTH','B6530 (2): nothing more of it runs; it does not open (c); no height is offered'),
'PLACES_FARTHER_FORECAST':('forecast',''),
'PLACES_FARTHER_READ':('BY SUM ON BALLS','B6538 (1) took it by sum; B6538 (3) closed a move along the line as a road, by sum; the cloth read of 2:59 PM (inside in 41 of 41) fell against it; B6545 (1): the balls do not stand for the cloth there'),
'PLACES_ACROSS_FORECAST':('forecast',''),
'PLACES_ACROSS_READ':('BY SUM ON BALLS','B6545 (2) took it as a sum on balls; the cloth read of 3:13 PM stands beside it to -1 to 3 mm (B6555 (1))'),
'CLOTH_AT_MOVED_PLACE_FORECAST':('forecast',''),
'CLOTH_AT_MOVED_PLACE_READ':('MEASURED BY CLOTH','B6545 (1) took it as MEASURED; B6538 (3) had struck further cloth reads past the middle; its WHY read at 3:27 PM (WHERE_ON_THE_CLOTH_READ)'),
'ELBOW_ALONE_FORECAST':('forecast',''),
'ELBOW_ALONE_READ':('BY SUM ON BALLS and BY FILE','B6555 (2): the elbow is closed as a road, by sum and by file'),
'CLOTH_ACROSS_FORECAST':('forecast',''),
'CLOTH_ACROSS_READ':('MEASURED BY CLOTH','B6555 (1) took it as MEASURED on cloth. Its own 2 mm gate was a guess (my miss); the gate since: 0.05 mm against step and turn (TOOL_MOVE_SOUND_READ)'),
'ROADS_SIDE_BY_SIDE':('BY RECORD','B6555 (3): taken as the table B6545 (5) asked. Written before the reads of 3:27 and 3:32 PM: its elbow and along-the-line rows carry sums alone'),
'TOOL_MOVE_SOUND_FORECAST':('forecast',''),
'TOOL_MOVE_SOUND_READ':('MEASURED BY CLOTH','B6555 (1): taken; the 0.05 mm gate stands for every cloth tool of mine'),
'LINE_A_BY_PLACE':('BY RECORD and BY FILE, sums on balls (four pushes)','my 3:20 PM words on serveSide were wrong (said in it); a time set right; B6555 (4): YES, with the added part of 3:37 PM'),
'WHERE_ON_THE_CLOTH_FORECAST':('forecast',''),
'WHERE_ON_THE_CLOTH_READ':('MEASURED BY CLOTH, totals BY PRINT','the tool stopped on a gate of mine (said in it); B6555 (3) asked a smaller read of the same after it had run; not run again'),
'ELBOW_ON_CLOTH_FORECAST':('forecast',''),
'ELBOW_ON_CLOTH_READ':('MEASURED BY CLOTH (two pushes; a time set right)','B6555 (2) struck this read after it had run; given as made, opens nothing'),
'BALLS_AGAINST_CLOTH':('BY RECORD',''),
'BALLS_AND_CLOTH_BY_FILE':('BY FILE, guesses marked (two pushes; a number set right)',''),
}
miss=[n for n in rows if n[:-3] not in K]
print('| first pushed | paper | commits | what it is | a later word or read that changed, struck or took it (on my record) |')
print('|---|---|---|---|---|')
for n,hs in sorted(rows.items(),key=lambda kv:min(kv[1])):
    k=K.get(n[:-3],('UNKNOWN',''))
    hs=sorted(set(hs))
    print('| %s | %s | %s | %s | %s |'%(hs[0][0],n,', '.join(x[1] for x in hs),k[0],k[1] or 'none on my record'))
print('PAPERS',len(rows),'NOT IN MY TABLE',miss)

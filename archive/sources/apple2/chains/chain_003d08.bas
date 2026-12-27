2030 GOTO 2000
3800 IF S = 0 OR S = 3 THEN 200
3810 P(1) = 1: IF PF% = 0 THEN NP = 1
3815 GOSUB 40000
3820 HOME : VTAB 21: PRINT "You are outside the shed.": PRINT "Which way do you want to move?": PRINT "South, East, West, Into the shed."
3827 VTAB 24: HTAB 1: PRINT Q$;" ";
3830 E1 = 201:E2 = 233:X = 136:Y = 35: GOSUB 1200: ON M GOTO 3840,3850,3860,3870 = 1 TO 14
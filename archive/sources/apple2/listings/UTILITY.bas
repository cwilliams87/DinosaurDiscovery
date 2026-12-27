2079 
10471 13); CHR$ (27); CHR$ (17); CHR$ (141)
2 HOME : TEXT : GOSUB 200: POKE 43624,1:Z$ =  CHR$ (13) +  CHR$ (4): VTAB 12: PRINT "Checking drives.": PRINT  CHR$ (13); CHR$ (4);"PR#0"
3 ONERR  GOTO 6
4 DR = 1: PRINT Z$;"VERIFY R,D2"
5 DR = 2: GOTO 10
6 ONERR  GOTO 10
7 PRINT Z$;"VERIFY R,D1"
10 ONERR  GOTO 400
20 TEXT : HOME : GOSUB 200
21 POKE  - 16368,0
30 VTAB 10: PRINT " You may     Print the tide tables,
40 PRINT : HTAB 14: PRINT "Make new games file, or
50 PRINT : HTAB 14: PRINT "Start Dinosaur Discovery.
120 VTAB 17: HTAB 1: PRINT "Which?->"; SPC( 80)
130 VTAB 17: HTAB 10: GET A$: VTAB 17: HTAB 10
131 IF A$ = "S" OR A$ = "s" THEN  PRINT "Start Dinosaur Discovery": GOTO 140
132 IF A$ = "P" OR A$ = "p" THEN  PRINT "Print the tide tables": GOTO 140
133 IF A$ = "M" OR A$ = "m" THEN  PRINT "Make new games file": GOTO 140
134 IF A$ =  CHR$ (18) THEN 1800
136 GOTO 120
140 A =  PEEK ( - 16384): IF A < 128 THEN 140
142 IF A = 255 OR A = 136 THEN 120
144 IF A <  > 141 THEN 140
150 IF A$ = "P" OR A$ = "p" THEN 6800
160 IF A$ = "M" OR A$ = "m" THEN 1000
170 IF A$ = "S" OR A$ = "s" THEN  HOME : VTAB 10: HTAB 14: PRINT "Please wait.": PRINT  CHR$ (13); CHR$ (4);"RUN HELLO,D1"
190 GOTO 140
200 FOR J = 2 TO 38: VTAB 1: HTAB J: PRINT "_": VTAB 6: HTAB J: PRINT "_": NEXT : FOR J = 2 TO 6: VTAB J: HTAB 1: PRINT "|";: HTAB 39: PRINT "|": NEXT
202 VTAB 3: HTAB 7: PRINT "DINOSAUR DISCOVERY UTILITY"
203 VTAB 5: HTAB 3: PRINT "Copyright Jacaranda Wiley Ltd 1985"
204 RETURN
400 ER =  PEEK (222): TEXT : HOME
410 IF ER = 8 THEN  PRINT "There seems to be a problem with the    disk drive. Please check the drive door.": GOTO 800
420 IF ER <  > 6 THEN  PRINT "The error is code number ";ER;" and     should not have occurred.": PRINT "Either this program has been altered or the information on the disk has been    corrupted.": GOTO 800
430 IF ER = 6 THEN  HOME : GOSUB 200: VTAB 10: PRINT "There is a file missing.": PRINT "If the records file, called R, has been removed from the game disk, use the     option Make new games file."
440 PRINT : PRINT "This option will restore the records andall necessary information to ensure the game runs correctly."
450 PRINT "Push 'C' if you would like to see a     Catalog of the disk, or push the SPACE  BAR to continue."
460 GET T$: IF T$ = "C" OR T$ = "c" THEN  PRINT Z$;"CATALOG": GET T$: GOTO 10
470 IF T$ <  > " " THEN 460
480 GOTO 10
800 VTAB 23: PRINT "Please push the SPACE BAR to try again.": GET T$: IF T$ <  > " " THEN 800
810 GOTO 2
1000 IF DR = 2 THEN 1100
1002 HOME : GOSUB 200
1010 VTAB 8: PRINT "Please remove the": PRINT : PRINT "DINOSAUR DISCOVERY STARTUP DISK": PRINT : PRINT "and insert the": PRINT : PRINT "DINOSAUR DISCOVERY GAME DISK."
1020 VTAB 17: PRINT "Press the SPACE BAR to continue."
1024 POKE  - 16368,0
1030 A =  PEEK ( - 16384): IF A < 128 THEN 1030
1040 POKE  - 16368,0: IF A = 160 THEN 1100
1050 IF A = 155 OR A = 255 THEN 2
1060 GOTO 1030
1100 HOME : GOSUB 200: VTAB 12: PRINT "Checking records file now."
1101 ONERR  GOTO 1104
1102 PRINT Z$;"VERIFYR,D";DR
1103 GOTO 1105
1104 DR = 1
1105 ONERR  GOTO 5000
1106 IF A$ = "3" THEN  ONERR  GOTO 400
1110 PRINT Z$;"UNLOCK R,D";DR
1120 PRINT Z$;"OPEN R,L104"
1130 PRINT Z$;"READ R,R0"
1140 INPUT AA$
1145 PRINT Z$;"CLOSE";Z$;"LOCK R"
1148 IF AA$ = "STARTUP DISK" THEN 1400
1149 AA = 0
1150 FOR J = 1 TO  LEN (AA$) - 2
1160 IF  MID$ (AA$,J + 1,1) = "1" THEN AA = AA + 1
1170 NEXT
1175 ONERR  GOTO 400
1180 VTAB 14: PRINT "There are ";AA;" records presently in play."
1185 IF A$ = "3" THEN 2000
1190 VTAB 16: PRINT "This utility creates a new, blank game  saving file on the disk."
1192 PRINT : PRINT "The game file that already exists will  be rubbed out, and a new empty one will be created instead."
1200 PRINT : PRINT "Press the SPACE BAR to go ahead or ESC  to cancel.";: HTAB 1: VTAB 1: POKE  - 16368,0
1210 A =  PEEK ( - 16384): IF A < 128 THEN 1210
1220 IF A = 155 THEN  PRINT Z$;"CLOSE": PRINT Z$;"LOCKR": GOTO 10
1230 IF A <  > 160 THEN 1210
1250 VTAB 22: CALL  - 958: VTAB 23: PRINT "PROCEEDING": VTAB 8
1260 AA$ = "": FOR J = 1 TO 101:AA$ = AA$ + "0": NEXT
1262 ONERR  GOTO 1310
1264 PRINT Z$;"UNLOCK R,D";DR
1268 PRINT Z$;"OPEN R,L104": PRINT Z$;"READ R,R0": INPUT T$: IF T$ = "STARTUP DISK" THEN 1400
1270 PRINT Z$;"WRITE R,R0"
1280 PRINT AA$
1290 PRINT Z$;"CLOSE": PRINT Z$"LOCK R"
1292 VTAB 7: CALL  - 958: VTAB 14: PRINT "A new, empty game file has been created."
1294 GOSUB 8900: GOTO 10
1310 ER =  PEEK (222): ONERR  GOTO 400
1320 IF ER <  > 6 THEN 400
1330 HOME : GOSUB 200: VTAB 12: PRINT "The records file is being re-establishednow!"
1334 VTAB 14: PRINT "It was missing or corrupted on this disk"
1336 ONERR  GOTO 1339
1338 PRINT Z$;"DELETE R"
1339 ONERR  GOTO 400
1340 PRINT Z$;"OPEN R,L104"
1350 A$ = "": FOR J = 1 TO 101:A$ = A$ + "0": NEXT
1360 PRINT Z$;"WRITE R,R0"
1370 PRINT A$
1380 PRINT Z$;"CLOSE";Z$;"LOCK R"
1382 VTAB 20: PRINT "DONE": GOSUB 8900: GOTO 10
1390 GOTO 10
1400 HOME : TEXT : GOSUB 200: VTAB 24: HTAB 1: PRINT "  The STARTUP DISK is in drive 1.";: HTAB 1: GOTO 1010
1800 GET A$: IF A$ <  >  CHR$ (82) AND A$ <  >  CHR$ (114) THEN 130
1810 GET A$: IF A$ <  >  CHR$ (18) THEN 130
1820 HOME : GOSUB 200
2000 VTAB 8: PRINT "This function allows the restoration of games erased through inadvertent play   or key presses. It should only be used  in special cases, as the spirit of the  game really calls for lost or tampered  with games to be lost";
2001 PRINT " for good."
2002 PRINT : PRINT : PRINT "GAME DISK ASSUMED IN DRIVE ";DR
2010 VTAB 22: PRINT "Press ESC to cancel, RETURN to continue."
2011 POKE  - 16368,0
2020 A =  PEEK ( - 16384): IF A < 128 THEN 2020
2030 POKE  - 16368,0: IF A = 155 THEN 10
2040 IF A <  > 141 THEN 2020
2050 HOME : GOSUB 200
2060 VTAB 8: PRINT "Game file:"
2070 VTAB 9: PRINT "  0 1 2 3 4 5 6 7 8 9 "
2080 VTAB 11: HTAB 1: PRINT " |";: HTAB 23: PRINT "|": FOR J = 1 TO 9: VTAB 11 + J: HTAB 1: PRINT J;"|";: HTAB 23: PRINT "|": NEXT
2090 VTAB 10: PRINT " ----------------------"
2095 VTAB 22: ONERR  GOTO 400
2100 PRINT Z$;"UNLOCK R,D";DR;Z$;"OPEN R,L104"
2104 PRINT Z$;"READ R,R0"
2105 INPUT AA$
2106 JJ = 1:F = 0
2110 VTAB 22: PRINT Z$;"READ R,R";JJ
2112 IF  MID$ (AA$,JJ + 1,1) = "1" THEN 2130
2118 ONERR  GOTO 2160
2120 FOR K = 1 TO 33: INPUT B$: NEXT
2122 AA$ =  LEFT$ (AA$,JJ) + "3" +  RIGHT$ (AA$,100 - JJ)
2123 F = 1
2130 VTAB 11 +  INT (JJ / 10): HTAB (JJ -  INT (JJ / 10) * 10) * 2 + 3: PRINT "P";: IF  MID$ (AA$,JJ + 1,1) = "3" THEN  PRINT  CHR$ (8);"N";
2140 JJ = JJ + 1: GOTO 2110
2160 PRINT Z$;"CLOSE":JJ = JJ - 1
2162 IF  PEEK (222) <  > 5 AND  PEEK (222) <  > 42 THEN 5000
2165 ONERR  GOTO 400
2170 VTAB 10: HTAB 24: PRINT "P=game in play.": HTAB 24: PRINT "N=not in play.": HTAB 24: PRINT "Push:": HTAB 24: PRINT "C:change game to": HTAB 26: PRINT "in play.": HTAB 24: PRINT "N:change game to": HTAB 26: PRINT "not in play."
2171 PRINT : HTAB 24: PRINT "<- -> to move.": HTAB 24: PRINT "ESC to cancel."
2180 VTAB 21: HTAB 1: PRINT "Games in play (P) cannot be changed.": PRINT "When finished, push RETURN to change themarked (C) games."
2190 J = 1: IF  NOT F THEN  VTAB 21: PRINT "There are no files that can be changed.": PRINT  SPC( 78);: HTAB 1: GOTO 2780
2200 VTAB  INT (J / 10) + 11: HTAB (J -  INT (J / 10) * 10) * 2 + 3: IF  MID$ (AA$,J + 1,1) = "1" THEN 2400
2210 FLASH : PRINT "N";: IF  MID$ (AA$,J + 1,1) = "2" THEN  PRINT  CHR$ (8);"C";
2211 POKE  - 16368,0: NORMAL
2220 A =  PEEK ( - 16384): IF A < 128 THEN 2220
2230 POKE  - 16368,0
2240 IF A = 155 THEN 10
2241 IF A = 141 THEN 2600
2242 IF A = 136 THEN 2300
2244 IF A = 149 THEN 2350
2249 FLASH
2250 IF A = 195 OR A = 227 THEN  PRINT  CHR$ (8);"C";:AA$ =  LEFT$ (AA$,J) + "2" +  RIGHT$ (AA$,100 - J)
2260 IF A = 238 OR A = 206 THEN  PRINT  CHR$ (8);"N";:AA$ =  LEFT$ (AA$,J) + "3" +  RIGHT$ (AA$,100 - J)
2261 NORMAL
2290 GOTO 2220
2300 PRINT  CHR$ (8);"N";: IF  MID$ (AA$,J + 1,1) = "2" THEN  PRINT  CHR$ (8);"C";
2310 J = J - 1: IF J = 0 THEN J = JJ
2320 IF  MID$ (AA$,J + 1,1) = "2" OR  MID$ (AA$,J + 1,1) = "3" THEN 2200
2330 GOTO 2310
2350 PRINT  CHR$ (8);"N";: IF  MID$ (AA$,J + 1,1) = "2" THEN  PRINT  CHR$ (8);"C";
2360 J = J + 1: IF J = JJ + 1 THEN J = 1
2370 IF  MID$ (AA$,J + 1,1) = "2" OR  MID$ (AA$,J + 1,1) = "3" THEN 2200
2380 GOTO 2360
2400 J = J + 1: IF J = JJ + 1 THEN J = 1
2410 GOTO 2200
2600 VTAB 21: HTAB 1: CALL  - 958
2610 PRINT "Please wait : preparing information now."
2620 FOR J = 1 TO JJ
2630 IF  MID$ (AA$,J + 1,1) = "2" THEN AA$ =  LEFT$ (AA$,J) + "1" +  RIGHT$ (AA$,100 - J): GOTO 2650
2640 IF  MID$ (AA$,J + 1,1) = "3" THEN AA$ =  LEFT$ (AA$,J) + "0" +  RIGHT$ (AA$,100 - J)
2650 NEXT
2660 VTAB 23: PRINT "Setting up file now."
2669 VTAB 1
2670 PRINT Z$;"UNLOCK R,D";DR
2680 PRINT Z$;"OPEN R,L104"
2690 PRINT Z$;"WRITE R,R0"
2700 PRINT AA$
2710 PRINT Z$;"CLOSE"
2720 PRINT Z$;"LOCK R"
2730 VTAB 21: CALL  - 958: INVERSE : PRINT "DONE": NORMAL
2780 VTAB 23: PRINT "Press the SPACE BAR to continue.   ";: HTAB 1: VTAB 22
2781 POKE  - 16368,0
2790 GET A$: IF A$ <  > " " THEN 2780
2800 GOTO 10
5000 ER =  PEEK (222)
5010 IF ER = 5 OR ER = 6 THEN ER = 6: GOTO 1330
5020 GOTO 400
6000 HOME : GOSUB 200: IF DR = 2 THEN  GOTO 6060
6020 VTAB 10: PRINT "Please insert the": PRINT "DINOSAUR DISCOVERY STARTUP DISK": PRINT "in the disk drive."
6030 VTAB 14: PRINT "Press the SPACE BAR when ready."
6050 GOSUB 8900
6060 PRINT Z$;"RUN HELLO,D1"
6800 HOME : GOSUB 200
6810 VTAB 10: PRINT "This utility produces tide tables for   Stegosaurus Straits."
6820 PRINT : PRINT "You may print on the   Screen, or": PRINT : HTAB 24: PRINT "Printer."
6830 VTAB 17: HTAB 1: PRINT "Which?->"; SPC( 8): VTAB 17: HTAB 10
6840 GET A$: IF A$ =  CHR$ (27) OR A$ =  CHR$ (127) THEN 10
6850 IF A$ = "S" OR A$ = "s" THEN  PRINT "Screen": GOTO 6900
6860 IF A$ = "P" OR A$ = "p" THEN  PRINT "Printer": GOTO 6900
6870 GOTO 6830
6900 POKE  - 16368,0
6910 A =  PEEK ( - 16384): IF A < 128 THEN 6910
6915 POKE  - 16368,0
6920 IF A = 136 OR A = 255 THEN 6830
6925 IF A = 155 THEN 10
6930 IF A <  > 141 THEN 6910
7000 HOME : IF A$ = "S" OR A$ = "s" THEN X$ = "": GOTO 7160
7005 GOSUB 200
7020 VTAB 8: PRINT "Please enter the slot number of your    printer (usually 1) and press RETURN    or press ESC to cancel."
7060 VTAB 12: HTAB 1: PRINT "Slot ->    "
7070 VTAB 12: HTAB 9: GET A$
7080 IF A$ =  CHR$ (27) THEN 10
7090 IF A$ < "1" OR A$ > "6" THEN 7060
7091 A =  VAL (A$): POKE  - 16368,0: PRINT A
7092 B =  PEEK ( - 16384): IF B < 127 THEN 7092
7093 IF B = 255 OR B = 136 THEN 7000
7094 IF B = 155 THEN 10
7096 IF B <  > 141 THEN 7092
7099 C$ = ""
7100 VTAB 12: HTAB 9: PRINT A$
7101 VTAB 14: PRINT "Now please enter the number of copies   you require (1-20).
7102 VTAB 17: HTAB 1: PRINT "Copies -> ";C$;"  "
7103 VTAB 17: HTAB 11 +  LEN (C$): GET A$: IF A$ =  CHR$ (27) THEN 7000
7104 IF A$ =  CHR$ (13) THEN 7116
7105 IF (A$ =  CHR$ (127) OR A$ =  CHR$ (8)) AND  LEN (C$) = 1 THEN C$ = "": GOTO 7102
7106 IF (A$ =  CHR$ (127) OR A$ =  CHR$ (8)) AND  LEN (C$) = 2 THEN C$ =  LEFT$ (C$,1): GOTO 7102
7110 IF A$ < "0" OR A$ > "9" THEN 7103
7114 IF  LEN (C$) < 2 THEN C$ = C$ + A$
7115 GOTO 7102
7116 C =  VAL (C$): VTAB 17: HTAB 11: PRINT C: IF C < 1 OR C > 20 THEN C$ = "": GOTO 7101
7118 VTAB 19: PRINT "Please make sure your printer is turned on, has paper in and has the paper      adjusted."
7120 VTAB 23: PRINT "Press the SPACE BAR when ready or": PRINT "ESC to cancel.";: HTAB 1
7130 VTAB 22: GET A$: IF A$ =  CHR$ (27) THEN 10
7140 IF A$ <  >  CHR$ (32) THEN 7120
7142 J = 0
7150 VTAB 21: PRINT Z$;"PR#";A
7155 X$ = "         ": PRINT
7160 PRINT X$;"________________________________________";: IF X$ <  > "" THEN  PRINT
7166 PRINT X$;"|                                      |";: IF X$ <  > "" THEN  PRINT
7170 PRINT X$;"| Tide Tables for Stegosaurus Straits. |";: IF X$ <  > "" THEN  PRINT
7180 PRINT X$;"|                                      |";: IF X$ <  > "" THEN  PRINT
7190 PRINT X$;"|        for the month of July         |";: IF X$ <  > "" THEN  PRINT
7200 PRINT X$;"|--------------------------------------|";: IF X$ <  > "" THEN  PRINT
7210 PRINT X$;"| Times of high tides are shown below. |";: IF X$ <  > "" THEN  PRINT
7220 PRINT X$;"|--------------------------------------|";: IF X$ <  > "" THEN  PRINT
7230 PRINT X$;"|Date| High Tides  ||Date| High Tides  |";: IF X$ <  > "" THEN  PRINT
7240 PRINT X$;"|    | a.m.   p.m. ||    | a.m.   p.m. |";: IF X$ <  > "" THEN  PRINT
7242 PRINT X$;"|----|------|------||----|------|------|";: IF X$ <  > "" THEN  PRINT
7260 PRINT X$;"|  1 | 3.40 | 4.06 || 17 | 4.47 | 5.12 |";: IF X$ <  > "" THEN  PRINT
7270 PRINT X$;"|  2 | 4.31 | 4.56 || 18 | 5.38 | 6.03 |";: IF X$ <  > "" THEN  PRINT
7280 PRINT X$;"|  3 | 5.22 | 5.47 || 19 | 6.28 | 6.54 |";: IF X$ <  > "" THEN  PRINT
7290 PRINT X$;"|  4 | 6.12 | 6.38 || 20 | 7.19 | 7.45 |";: IF X$ <  > "" THEN  PRINT
7300 PRINT X$;"|  5 | 7.03 | 7.29 || 21 | 8.10 | 8.35 |";: IF X$ <  > "" THEN  PRINT
7310 PRINT X$;"|  6 | 7.54 | 8.19 || 22 | 9.01 | 9.26 |";: IF X$ <  > "" THEN  PRINT
7320 PRINT X$;"|  7 | 8.45 | 9.10 || 23 | 9.52 |10.17 |";: IF X$ <  > "" THEN  PRINT
7330 PRINT X$;"|  8 | 9.36 |10.01 || 24 |10.42 |11.08 |";: IF X$ <  > "" THEN  PRINT
7340 PRINT X$;"|  9 |10.26 |10.52 || 25 |11.33 |11.58 |";: IF X$ <  > "" THEN  PRINT
7350 PRINT X$;"| 10 |11.17 |11.42 || 26 |      |12.24 |";: IF X$ <  > "" THEN  PRINT
7355 IF A$ = "S" OR A$ = "s" THEN  GOSUB 8900: POKE 34,21: HOME : POKE 34,11: POKE  - 16368,0: VTAB 22
7360 PRINT X$;"| 11 |      |12.08 || 27 |12.49 | 1.15 |";: IF X$ <  > "" THEN  PRINT
7370 PRINT X$;"| 12 |12.33 |12.59 || 28 | 1.40 | 2.05 |";: IF X$ <  > "" THEN  PRINT
7380 PRINT X$;"| 13 | 1.24 | 1.49 || 29 | 2.31 | 2.56 |";: IF X$ <  > "" THEN  PRINT
7390 PRINT X$;"| 14 | 2.15 | 2.40 || 30 | 3.21 | 3.47 |";: IF X$ <  > "" THEN  PRINT
7400 PRINT X$;"| 15 | 3.05 | 3.31 || 31 | 4.12 | 4.38 |";: IF X$ <  > "" THEN  PRINT
7410 PRINT X$;"| 16 | 3.56 | 4.22 ||    |      |      |";: IF X$ <  > "" THEN  PRINT
7420 PRINT X$;"|____|______|______||____|______|______|"
7426 IF X$ = "" THEN  GOSUB 8900: GOTO 10
7430 PRINT : PRINT : PRINT
7431 IF  PEEK ( - 16384) = 155 THEN  POKE  - 16368,0: GOTO 7495
7432 IF J > 0 OR C = 1 THEN 7490
7440 PRINT  CHR$ (4);"PR#0"
7450 VTAB 8: CALL  - 958
7460 VTAB 17: PRINT "Is that printout OK? (";C - 1;" to go)."
7462 VTAB 19: PRINT "Press ESC to stop or": PRINT "SPACE BAR to continue."
7463 GET A$: IF A$ =  CHR$ (27) THEN 7495
7464 IF A$ <  >  CHR$ (32) THEN 7463
7490 J = J + 1: IF J < C THEN 7150
7495 VTAB 21: PRINT Z$;"PR#0"
7500 GOTO 10
8000 HOME : VTAB 10: PRINT  PEEK ( - 16384): GOTO 8000
8900 VTAB 24: HTAB 1: PRINT "Press the SPACE BAR to continue.";: HTAB 1: POKE  - 16368,0
8910 A =  PEEK ( - 16384): IF A < 128 THEN 8910
8920 POKE  - 16368,0: IF A = 155 THEN  POP : GOTO 10
8940 IF A <  > 160 THEN 8910
8950 RETURN
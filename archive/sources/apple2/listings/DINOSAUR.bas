2060 
14904 ONERR  GOTO 5
1 Z$ =  CHR$ (13) +  CHR$ (4): PRINT Z$"BLOADH3,D1";Z$;"BLOADTRY.TRY": POKE 104,96: GOTO 4
5 HOME : PRINT "Please insert the STARTUP DISK in": PRINT "drive 1.": GOSUB 500: PRINT Z$;"RUN DINOSAUR,D1"
10 HIMEM: 6850
12 ONERR  GOTO 50000
20 DIM A%(8,8),B%(8,8),P(21),T$(14),U(14)
70 RESTORE : FOR R = 1 TO 14: READ T$(R): NEXT :Q$ = "Which?->":Z$ =  CHR$ (13) +  CHR$ (4): POKE 232,13: POKE 233,27:OS = 53248:NS = 34000:PS = OS
90 DATA Compass,Rope,Watch,Axe,Bag,Torch,Key,Sea chart,Orange crystals,Green crystals,Violet crystals,Egg (orange),Egg (green),Egg (violet)
100 GOSUB 200: ONERR  GOTO 50000
102 SCALE= 1: ROT= 0:NP = 1:PG = 2: POKE 49239,0: POKE 49236,0: POKE 49235,0: POKE 230,32
104 VTAB 9: HTAB 1: PRINT "What are you doing?": POKE 32,9: PRINT : PRINT "Starting a new game, or": PRINT "Continuing a saved game.": PRINT "(If you aren't sure, type S.)": POKE 32,0
108 VTAB 21: PRINT "To answer questions like this you must  type the FIRST LETTER of the answer you want. So you must type S or C now."
109 VTAB 18: PRINT Q$;: HTAB 10: GET A$: IF A$ > "a" AND A$ < "z" THEN A$ =  CHR$ ( ASC (A$) - 32)
112 VTAB 19: CALL  - 958: VTAB 18: HTAB 10: IF A$ = "C" THEN  PRINT "Continuing a saved game": GOTO 121
114 IF A$ = "S" THEN  PRINT "Starting a new game": GOTO 121
120 GOTO 104
121 VTAB 21: PRINT "Now press RETURN": PRINT "   (the big key on the right),": PRINT "or  press the LEFT ARROW or DELETE key": PRINT "   (if you made a mistake).";: HTAB 1
122 A =  PEEK ( - 16384): IF A < 128 THEN 122
123 POKE  - 16368,0: IF A = 136 OR A = 255 THEN 100
124 IF A <  > 141 THEN 122
127 IF A$ = "S" THEN  GOSUB 200: VTAB 21: PRINT "Please wait.";Z$;"BLOADSTART.BIN": POKE 104,66: GOTO 10
128 GOTO 4000
200 TEXT : HOME : FOR J = 2 TO 38: VTAB 1: HTAB J: PRINT "_": VTAB 6: HTAB J: PRINT "_": NEXT : FOR J = 2 TO 6: VTAB J: HTAB 1: PRINT "|";: HTAB 39: PRINT "|": NEXT
202 VTAB 3: HTAB 11: PRINT "DINOSAUR DISCOVERY": VTAB 5: HTAB 4: PRINT "Copyright Jacaranda Wiley Ltd 1985": RETURN
300 VTAB 8: PRINT Z$;"UNLOCKR": PRINT Z$;"OPENR,L104": RETURN
310 A =  FRE (0): VTAB 22: PRINT Z$"READR,R0": INPUT A$: RETURN
320 VTAB 8: PRINT Z$;"WRITER,R0": PRINT A$: RETURN
330 VTAB 8: PRINT Z$;"CLOSE": PRINT Z$;"LOCKR":A$ = "": RETURN
500 POKE  - 16368,0: VTAB 21: HTAB 1: PRINT "Press the SPACE BAR when ready.";: HTAB 1: GET T$: IF T$ <  > " " THEN 500
510 RETURN
1000 ONERR  GOTO 50000
1001 EP = 1: GOSUB 200: VTAB 10: PRINT "Saving your game now.": GOSUB 300: GOSUB 310: IF GN% > 0 THEN 1080
1060 FOR J = 2 TO  LEN (A$): IF  MID$ (A$,J,1) = "0" THEN GN% = J - 1:J =  LEN (A$)
1070 NEXT : IF GN% = 100 THEN  VTAB 10: PRINT "The disk is full. Your game cannot be   saved.": GOTO 1160
1080 A$ =  LEFT$ (A$,GN%) + "1" +  RIGHT$ (A$,100 - GN%)
1082 VTAB 10: PRINT "Your game number is ";GN%;".": PRINT : PRINT "Please write it down for future use."
1090 GOSUB 320: PRINT Z$;"WRITE R,R";GN%
1130 PRINT K%: PRINT S%: PRINT S: PRINT P: PRINT X: PRINT Y: PRINT G
1140 FOR J = 1 TO 14: PRINT U(J): PRINT P(J): NEXT : PRINT P(15): PRINT P(16)
1160 GOSUB 330:EP = 0: GOSUB 500: GOTO 70
4000 GOSUB 200: VTAB 8:F = 0: PRINT "Here is a list of the saved games:": GOSUB 300: GOSUB 310: FOR J = 1 TO 99: HTAB (J -  INT (J / 10) * 10) * 4 + 1: VTAB  INT (J / 10) + 10: IF  MID$ (A$,J + 1,1) = "1" THEN  PRINT J:F = 1
4003 NEXT :AA$ = A$: GOSUB 330:A$ = AA$: VTAB 18: IF  NOT F THEN  PRINT "There are no saved games on this disk.": GOSUB 500: GOTO 70
4006 PRINT : PRINT : PRINT "Please enter the number of your saved": PRINT "game and press RETURN.":T$ = "": POKE  - 16368,0
4010 VTAB 23: HTAB 1: PRINT "Enter here ->";"   "; CHR$ (8); CHR$ (8);T$: VTAB 23: HTAB 15 +  LEN (T$): GET AA$: IF AA$ =  CHR$ (27) THEN 100
4025 IF AA$ =  CHR$ (8) OR AA$ =  CHR$ (127) THEN 4060
4030 IF AA$ =  CHR$ (13) AND T$ > "" THEN 4200
4040 IF AA$ < "0" OR AA$ > "9" THEN 4010
4050 IF  LEN (T$) < 2 THEN T$ = T$ + AA$
4052 GOTO 4010
4060 IF  LEN (T$) < 2 THEN T$ = ""
4070 IF  LEN (T$) > 1 THEN T$ =  LEFT$ (T$,1)
4100 GOTO 4010
4200 GN% =  VAL (T$): IF  MID$ (A$,GN% + 1,1) = "0" OR GN% = 0 THEN 4600
4210 VTAB 23: HTAB 1: PRINT "Getting game record ";GN%;" now.": GOSUB 300
4350 PRINT Z$;"READ R,R";GN%
4360 INPUT K%,S%,S,P,X,Y,G
4370 FOR J = 1 TO 14: INPUT U(J): INPUT P(J): NEXT : INPUT P(15): INPUT P(16)
4400 A$ =  LEFT$ (A$,GN%) + "0" +  RIGHT$ (A$,100 - GN%): GOSUB 320: GOSUB 330:PF% = 0:PG% = 0
4510 HOME : VTAB 10: HTAB 15: PRINT "Please wait.": POKE 104,96: GOTO 100
4600 HOME : VTAB 18: PRINT "There is no record for game number ";GN%;".": GOSUB 330: GOSUB 500: GOTO 100
50000 A =  FRE (0): HOME :R =  PEEK (222): PRINT "ERROR ";R;" in line "; PEEK (218) +  PEEK (219) * 256: POKE 216,0: IF R = 5 THEN  GOSUB 330: PRINT "The records file appears corrupted."
50002 IF R = 4 THEN  PRINT "Your disk is write protected."
50003 IF R = 8 THEN  PRINT "Please check the disk drive door."
50020 GOSUB 500: IF EP THEN 1000
50024 GOTO 70
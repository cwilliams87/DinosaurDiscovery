2592 
12336 
20 ONERR  GOTO 100
30 VTAB 8
70 PRINT  CHR$ (13); CHR$ (4);"VERIFY R,D1": VTAB 8
80 PRINT  CHR$ (13); CHR$ (4);"VERIFY R,D2"
90 GOTO 118
100 ONERR  GOTO 105
101 VTAB 8
102 PRINT  CHR$ (13); CHR$ (4);"VERIFY TRY.TRY,D1"
105 ONERR  GOTO 400
106 HOME : TEXT : GOSUB 200
110 VTAB 9: PRINT "Please remove the": PRINT : PRINT "DINOSAUR DISCOVERY STARTUP DISK": PRINT : PRINT "and insert the": PRINT : PRINT "DINOSAUR DISCOVERY GAME DISK."
112 VTAB 21: HTAB 3: PRINT "Press the SPACE BAR when ready."
113 POKE  - 16368,0: ONERR  GOTO 400
114 A =  PEEK ( - 16384): IF A < 128 THEN 114
115 IF A = 213 OR A = 245 THEN  HOME : GOSUB 200: VTAB 12: PRINT "Loading UTILITY now.": PRINT  CHR$ (13); CHR$ (4);"RUN UTILITY,D1"
116 IF A <  > 160 THEN 112
118 VTAB 21: HTAB 3: PRINT "Checking disk, please wait.         ": VTAB 8: ONERR  GOTO 400
119 VTAB 8: PRINT  CHR$ (13); CHR$ (4);"UNLOCK R"
120 VTAB 8: PRINT  CHR$ (13); CHR$ (4);"OPEN R,L104"
121 POKE 32,6: POKE 33,30
122 ONERR  GOTO 400
130 VTAB 8: PRINT  CHR$ (13); CHR$ (4);"READ R,R0"
140 INPUT A$
150 VTAB 8: PRINT  CHR$ (13); CHR$ (4);"CLOSE"
152 VTAB 8: PRINT  CHR$ (13); CHR$ (4);"LOCKR"
153 POKE 32,0: POKE 33,40
154 IF  LEN (A$) <  > 101 THEN 500
156 IF  PEEK (43624) = 2 THEN  VTAB 21: HTAB 3: PRINT "Press the SPACE BAR to continue.": HTAB 2: GET A$: IF A$ <  > " " THEN 156
160 POKE 104,8: GOTO 10
200 HOME : TEXT : FOR J = 2 TO 38: VTAB 1: HTAB J: PRINT "_": VTAB 6: HTAB J: PRINT "_": NEXT : FOR J = 2 TO 6: VTAB J: HTAB 1: PRINT "|";: HTAB 39: PRINT "|": NEXT
202 VTAB 3: HTAB 11: PRINT "DINOSAUR DISCOVERY"
203 VTAB 5: HTAB 4: PRINT "Copyright Jacaranda Wiley Ltd 1985"
204 RETURN
400 ER =  PEEK (222): TEXT : HOME
406 IF ER > 0 AND ER < 16 THEN  PRINT  CHR$ (13); CHR$ (4);"CLOSE"
410 IF ER = 8 THEN  PRINT "There seems to be a problem with the    disk drive. Please check the drive door.": GOTO 800
420 IF ER <  > 6 THEN  PRINT "The error is code number ";ER;" and     should not have occurred.": PRINT "Either this program has been altered or the information on the disk has been    corrupted.": GOTO 800
430 IF A = 213 OR A = 245 THEN  HOME : PRINT "The UTILITY program is not present on    this disk.": PRINT "Please insert the DINOSAUR STARTUP DISK in Drive 1,": PRINT "to use UTILITY.": GOTO 800
440 VTAB 20: PRINT "The GAME RECORDS (text file R) does not exist on this disk. Are you sure the    disk is the DINOSAUR GAME DISK?": GOTO 800
500 TEXT : HOME
502 IF A$ = "STARTUP DISK" THEN  PRINT "You still have the STARTUP DISK in.": GOTO 800
510 REM
520 PRINT : PRINT
800 VTAB 23: PRINT "Please press the SPACE BAR to try again.": GET T$: IF T$ <  > " " THEN 800
810 GOTO 10
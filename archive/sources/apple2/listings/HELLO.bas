2072 
12584 3); CHR$ (4);"PR#0"
10 HIMEM: 35500
12 GOSUB 1000
20 ROT= 0: SCALE= 1
23 TEXT : HOME : GOSUB 200: VTAB 10: HTAB 15: PRINT "Please wait.": PRINT  CHR$ (13); CHR$ (4);"BLOAD D.PIC": POKE 49232,0: POKE 49234,0: POKE 49237,0: POKE 49239,0
33 FOR I = 771 TO 796: READ P: POKE I,P: NEXT : RESTORE
34 GOSUB 1000
80 OS = 53248:NS = 8192:PS = OS
90 POKE 49281,1: POKE 49281,1
100 PRINT  CHR$ (13); CHR$ (4);"BLOAD MAP,A";PS
102 POKE 49289,1: POKE 49289,1
104 PRINT  CHR$ (13); CHR$ (4);"BLOAD MAP2,A";PS
105 A =  PEEK ( - 16254)
106 GOSUB 1000
110 PRINT  CHR$ (13); CHR$ (4);"BLOAD C.T"
120 GOSUB 1000
122 TEXT : HOME : GOSUB 200
127 POKE 32,2
128 VTAB 10: PRINT "Authors:             R. B. Cosgrove
130 PRINT "                     E. A. Hartley
132 PRINT "                     J. M. Pitot
134 PRINT "                     P. Pryce-Davies
136 PRINT "                     R. Thrupp
138 PRINT : PRINT "Software design:     David L. Smith
140 PRINT : PRINT "Apple programming:   Brian Christmas
141 PRINT "Extra programming:   Geoff Body
142 POKE 32,0: VTAB 8
160 VTAB 21: HTAB 1: PRINT "| Please wait.                        "
170 POKE 104,8: POKE 103,1: POKE 2048,0: PRINT  CHR$ (13); CHR$ (4);"RUN DINOSAUR"
180 DATA   173,48,192,136,208,5,206,2,3,240,9,202,208,245,174,0,3,184,80,236,206,1,3,208,234,96
200 FOR J = 2 TO 39: VTAB 1: HTAB J: PRINT "_": VTAB 6: HTAB J: PRINT "_": NEXT : FOR J = 2 TO 6: VTAB J: HTAB 1: PRINT "|";: HTAB 40: PRINT "|": NEXT
201 FOR J = 7 TO 23: VTAB J: HTAB 1: PRINT "|";: HTAB 40: PRINT "|";: NEXT : VTAB 23: HTAB 1: PRINT "|______________________________________|";: HTAB 1
202 VTAB 3: HTAB 11: PRINT "DINOSAUR DISCOVERY"
203 VTAB 5: HTAB 4: PRINT "Copyright Jacaranda Wiley Ltd 1985": VTAB 8
204 RETURN
400 ER =  PEEK (222): POKE 216,0: TEXT : HOME
410 IF ER = 8 THEN  PRINT "There seems to be a problem with the    disk drive. Please check the drive door.": GOTO 800
420 IF ER <  > 6 THEN  PRINT "The error is code number ";ER;" and     should not have occurred.": PRINT "Either this program has been altered or the information on the disk has been    corrupted.": GOTO 800
440 VTAB 20: PRINT "There is a file missing. Has the disk   been tampered with?": GOTO 800
800 VTAB 23: PRINT "Press the SPACE BAR to try again.": GET T$: IF T$ <  > " " THEN 800
810 RUN
1000 A =  PEEK ( - 16384): IF A = 213 OR A = 245 THEN  TEXT : HOME : GOSUB 200: VTAB 12: HTAB 3: PRINT "Loading UTILITY now.": PRINT  CHR$ (13); CHR$ (4);"RUN UTILITY,D1"
1010 RETURN
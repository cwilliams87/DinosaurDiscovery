4510 HOME : VTAB 10: HTAB 15: PRINT "Please wait.": POKE 104,96: GOTO 100
4600 HOME : VTAB 18: PRINT "There is no record for game number ";GN%;".": GOSUB 330: GOSUB 500: GOTO 100
50000 A =  FRE (0): HOME :R =  PEEK (222): PRINT "ERROR ";R;" in line "; PEEK (218) +  PEEK (219) * 256
50001 IF R = 5 THEN  GOSUB 330: PRINT "The records file appears corrupted."
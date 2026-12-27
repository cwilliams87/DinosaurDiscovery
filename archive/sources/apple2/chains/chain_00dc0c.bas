1310 ER =  PEEK (222): ONERR  GOTO 400
1320 IF ER <  > 6 THEN 400
1330 HOME : GOSUB 200: VTAB 12: PRINT "The records file is being re-establishednow!"
1334 VTAB 14: PRINT "It was missing or corrupted on this disk"
1336 ONERR  GOTO 1339
1338 PRINT Z$;"DELETE R"
1339 ONERR  GOTO 400
1340 PRINT Z$;"OPEN R,L104"
1350 A$ = "": FOR J = 1 TO 101:A$ = A$ + "0": NEXT